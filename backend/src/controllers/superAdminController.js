const { supabase, db } = require('../config/db');
const { computeOpenEnrollmentState, getCourseCreditHours, buildChallanNumber, parseChallanRow, validateTeacherIds, syncCourseTeachers, getOpenEnrollmentWindow, requireOpenEnrollmentWindow, getStudentFeeBreakdown, issueFeeChallan } = require('../utils/helpers');
const bcrypt = require('bcryptjs');
const emailService = require('../../emailService');
const planUpgrades = require('../utils/planUpgrades');
const { isPlatformSuperAdmin, getWorkspaceSettings, updateWorkspaceSettings, resolveWorkspaceMembers, addWorkspaceMember } = require('../utils/workspaces');

exports.requirePlatformOwner = async (req, res, next) => {
  try {
    const email = (req.headers['x-user-email'] || '').toLowerCase().trim();
    if (!email) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    if (isPlatformSuperAdmin(email, null)) return next();

    const { data: admin } = await supabase
      .from('admins')
      .select('role_id')
      .eq('email', email)
      .maybeSingle();

    if (admin && Number(admin.role_id) === 1) return next();
    return res.status(403).json({ success: false, error: 'Platform Super Admin access required' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

exports.get_api_super_admin_roles = async (req, res) => {
  try {
    const { data: roles, error: rolesErr } = await supabase.from('roles').select('*');
    if (rolesErr) throw rolesErr;
    
    const { data: rolePerms, error: rpErr } = await supabase.from('role_permissions').select('role_id, permission_id, permissions(permission_name)');
    if (rpErr) throw rpErr;

    const mappedRoles = roles.map(r => ({
      ...r,
      permissions: rolePerms
        .filter(rp => rp.role_id === r.role_id)
        .map(rp => ({
          role_id: rp.role_id,
          permission_id: rp.permission_id,
          permission_name: rp.permissions?.permission_name
        }))
    }));
    res.json({ success: true, roles: mappedRoles });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.post_api_super_admin_roles = async (req, res) => {
  try {
    const { role_name, description } = req.body;
    const { error } = await supabase.from('roles').insert([{ role_name, description }]);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.put_api_super_admin_roles_id_permissions = async (req, res) => {
  try {
    const roleId = req.params.id;
    const { permission_ids } = req.body; // array of IDs
    await supabase.from('role_permissions').delete().eq('role_id', roleId);
    
    if (Array.isArray(permission_ids) && permission_ids.length > 0) {
      const inserts = permission_ids.map(pId => ({ role_id: roleId, permission_id: pId }));
      const { error } = await supabase.from('role_permissions').insert(inserts);
      if (error) throw error;
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.get_api_super_admin_permissions = async (req, res) => {
  try {
    const { data: permissions, error } = await supabase.from('permissions').select('*');
    if (error) throw error;
    res.json({ success: true, permissions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.get_api_super_admin_admins = async (req, res) => {
  try {
    const reqEmail = (req.headers['x-user-email'] || '').toLowerCase().trim();
    const reqId = req.headers['x-user-id'];
    const isMaster = isPlatformSuperAdmin(reqEmail, null);

    if (!isMaster && !reqEmail && !reqId) {
      return res.json({ success: true, admins: [] });
    }

    const { data, error } = await supabase.from('admins').select('admin_id, name, email, role_id, roles(role_name)');
    if (error) throw error;
    
    let admins = data.map(a => ({
      admin_id: a.admin_id,
      name: a.name,
      email: a.email,
      role_id: a.role_id,
      role_name: a.roles?.role_name
    }));

    if (!isMaster) {
      const ws = await resolveWorkspaceMembers(reqId, reqEmail);
      const allowedIds = new Set(ws.adminIds.map(Number));
      admins = admins.filter(a =>
        (reqId && Number(a.admin_id) === Number(reqId)) ||
        (reqEmail && (a.email || '').toLowerCase().trim() === reqEmail) ||
        allowedIds.has(Number(a.admin_id))
      );
    }

    res.json({ success: true, admins });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.post_api_super_admin_admins = async (req, res) => {
  try {
    const reqEmail = (req.headers['x-user-email'] || '').toLowerCase().trim();
    const reqId = req.headers['x-user-id'];
    const isMaster = isPlatformSuperAdmin(reqEmail, null);
    const { name, email, role_id } = req.body;

    if (!isMaster && Number(role_id) === 1) {
      return res.status(403).json({ success: false, error: "Workspace admins cannot assign Platform Super Admin role" });
    }
    
    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashed = await bcrypt.hash(tempPassword, 10);

    const { data: created, error } = await supabase
      .from('admins')
      .insert([{ name, email: email.toLowerCase().trim(), password: hashed, role_id }])
      .select('admin_id')
      .single();
    if (error) throw error;

    if (!isMaster && created?.admin_id) {
      await addWorkspaceMember(reqId, reqEmail, 'admin_ids', created.admin_id);
    }
    
    try {
      await emailService.sendWelcomeEmail(email, name, email, tempPassword);
    } catch (emailErr) {
      console.error("Failed to send welcome email to admin:", emailErr);
    }

    res.json({ success: true, message: "Admin created and email sent" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.delete_api_super_admin_admins_id = async (req, res) => {
  try {
    const reqEmail = (req.headers['x-user-email'] || '').toLowerCase().trim();
    const reqId = req.headers['x-user-id'];
    const targetId = Number(req.params.id);
    const isMaster = isPlatformSuperAdmin(reqEmail, null);

    if (!isMaster) {
      if (reqId && targetId === Number(reqId)) {
        return res.status(403).json({ success: false, error: "You cannot remove your own workspace admin account" });
      }
      const ws = await resolveWorkspaceMembers(reqId, reqEmail);
      if (!ws.adminIds.includes(targetId)) {
        return res.status(403).json({ success: false, error: "You can only remove admins belonging to your workspace" });
      }
    }

    const { error } = await supabase.from('admins').delete().eq('admin_id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/super-admin/platform/overview - View all platform classes, total students, teachers, and active plans
exports.get_api_super_admin_platform_overview = async (req, res) => {
  try {
    const data = await planUpgrades.getPlatformOverview();
    res.json(data);
  } catch (err) {
    console.error('Super admin platform overview error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/super-admin/platform/my-plan - Get active plan tier & feature toggles for authenticated admin
exports.get_api_super_admin_my_plan = async (req, res) => {
  try {
    const email = req.headers['x-user-email'] || req.query.email || '';
    const adminId = req.headers['x-user-id'] || req.query.adminId || null;
    const isMaster = isPlatformSuperAdmin(email, null);
    const tier = isMaster ? 'academy' : await planUpgrades.getAdminActivePlan(email);
    if (tier === 'free') {
      return res.json({
        success: true,
        tier,
        sectionsEnabled: false,
        degreesEnabled: false,
        enrollmentRequestsEnabled: false,
        isPlatformAdmin: isMaster,
      });
    }
    const settings = await getWorkspaceSettings(adminId, email);
    res.json({
      success: true,
      tier,
      sectionsEnabled: settings.sectionsEnabled,
      degreesEnabled: settings.degreesEnabled,
      enrollmentRequestsEnabled: settings.enrollmentRequestsEnabled,
      isPlatformAdmin: isMaster,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/super-admin/platform/workspace-settings - Toggle sections/degrees/enrollmentRequests for Tuition & Academy Pro admins
exports.post_api_super_admin_workspace_settings = async (req, res) => {
  try {
    const email = req.headers['x-user-email'] || '';
    const adminId = req.headers['x-user-id'] || null;
    const isMaster = isPlatformSuperAdmin(email, null);
    const tier = isMaster ? 'academy' : await planUpgrades.getAdminActivePlan(email);
    if (tier === 'free') {
      return res.status(403).json({
        success: false,
        error: 'Workspace module toggles require Tuition Center or Academy Pro plan.',
      });
    }
    const { sectionsEnabled, degreesEnabled, enrollmentRequestsEnabled } = req.body;
    const updated = await updateWorkspaceSettings(adminId, email, { sectionsEnabled, degreesEnabled, enrollmentRequestsEnabled });
    res.json({ success: true, ...updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/super-admin/platform/upgrade-requests - View all upgrade requests with payment screenshots
exports.get_api_super_admin_upgrade_requests = async (req, res) => {
  try {
    const requests = await planUpgrades.readRequests();
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/super-admin/platform/submit-upgrade - Academy admin submits plan upgrade with receipt screenshot
exports.post_api_super_admin_submit_upgrade = async (req, res) => {
  try {
    const contactEmail = req.body.contact_email || req.headers['x-user-email'] || '';
    const request = await planUpgrades.submitUpgradeRequest({ ...req.body, contact_email: contactEmail });
    res.json({ success: true, message: 'Upgrade request submitted for review', request });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/super-admin/platform/approve-upgrade - Super Super Admin approves upgrade after checking screenshot
exports.post_api_super_admin_approve_upgrade = async (req, res) => {
  try {
    const { requestId } = req.body;
    if (!requestId) return res.status(400).json({ success: false, error: 'requestId is required' });
    const result = await planUpgrades.approveRequest(requestId);
    if (!result.success) return res.status(404).json(result);
    res.json({ success: true, message: 'Plan upgrade approved successfully', request: result.request });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/super-admin/platform/reject-upgrade - Super Super Admin rejects upgrade
exports.post_api_super_admin_reject_upgrade = async (req, res) => {
  try {
    const { requestId, reason } = req.body;
    if (!requestId) return res.status(400).json({ success: false, error: 'requestId is required' });
    const result = await planUpgrades.rejectRequest(requestId, reason);
    if (!result.success) return res.status(404).json(result);
    res.json({ success: true, message: 'Plan upgrade request rejected', request: result.request });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/super-admin/platform/update-plan - Manual plan tier override for a class/academy
exports.post_api_super_admin_update_plan = async (req, res) => {
  try {
    const { courseId, tier } = req.body;
    if (!courseId || !tier) {
      return res.status(400).json({ success: false, error: 'courseId and tier are required' });
    }
    const result = await planUpgrades.updateCoursePlan(courseId, tier);
    if (!result.success) return res.status(400).json(result);
    res.json({ success: true, message: `Plan updated to ${tier.toUpperCase()}`, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/super-admin/platform/create-super-admin - Can ONLY be created from Super Super Admin Platform
exports.post_api_super_admin_create_super_admin = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Name, email, and password are required' });
  }

  try {
    const cleanEmail = email.toLowerCase().trim();
    const { data: existing } = await supabase
      .from('admins')
      .select('admin_id')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ success: false, error: 'An admin with this email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    // Role 1 is designated Super Super Admin
    const { data: newAdmin, error: createErr } = await supabase
      .from('admins')
      .insert([{ name: name.trim(), email: cleanEmail, password: hashed, role_id: 1 }])
      .select('admin_id, name, email, role_id')
      .single();

    if (createErr) throw createErr;

    res.json({
      success: true,
      message: 'New Super Super Admin created successfully',
      admin: {
        ...newAdmin,
        is_super_admin: true
      }
    });
  } catch (err) {
    console.error('Create super admin error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};
