const fs = require('fs');
const path = require('path');
const { supabase, runAsync } = require('../config/db');

const LEGACY_WORKSPACE_FILE = path.resolve(__dirname, '../data/workspaces.json');

let tableInitPromise = null;
let tableMissingWarned = false;

function readLocalWorkspaces() {
  try {
    if (!fs.existsSync(LEGACY_WORKSPACE_FILE)) return {};
    return JSON.parse(fs.readFileSync(LEGACY_WORKSPACE_FILE, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function writeLocalWorkspaces(data) {
  try {
    const dir = path.dirname(LEGACY_WORKSPACE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LEGACY_WORKSPACE_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.warn('Local workspace fallback write error:', e.message);
  }
}

async function ensureWorkspacesTable() {
  if (tableInitPromise) return tableInitPromise;
  tableInitPromise = (async () => {
    try {
      const { error: checkErr } = await supabase.from('workspaces').select('workspace_key').limit(1);
      if (!checkErr) {
        // Table exists in Supabase! Migrate any legacy workspaces.json rows once via Supabase HTTPS client.
        const legacy = readLocalWorkspaces();
        const entries = Object.entries(legacy);
        if (entries.length > 0) {
          const rows = entries.map(([key, val]) => ({
            workspace_key: String(key).toLowerCase(),
            admin_id: val.admin_id ? Number(val.admin_id) : null,
            admin_email: (val.admin_email || '').toLowerCase().trim(),
            academy_name: val.academy_name || 'My Academy',
            course_ids: Array.isArray(val.course_ids) ? val.course_ids : [],
            teacher_ids: Array.isArray(val.teacher_ids) ? val.teacher_ids : [],
            student_ids: Array.isArray(val.student_ids) ? val.student_ids : [],
            created_at: val.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
          }));
          await supabase.from('workspaces').upsert(rows, { onConflict: 'workspace_key', ignoreDuplicates: true });
        }
        return true;
      }

      if (checkErr.code === 'PGRST205') {
        if (!tableMissingWarned) {
          tableMissingWarned = true;
          console.warn('⚠️ Supabase table "public.workspaces" not found yet. Run the CREATE TABLE workspaces SQL in Supabase SQL Editor to enable DB persistence.');
        }
        return false;
      }
      return false;
    } catch {
      tableInitPromise = null;
      return false;
    }
  })();
  return tableInitPromise;
}

function parseIdArray(val) {
  if (Array.isArray(val)) return val.map(Number).filter(n => !Number.isNaN(n));
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map(Number).filter(n => !Number.isNaN(n)) : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function findWorkspaceRow(adminId, adminEmail) {
  const hasDbTable = await ensureWorkspacesTable();
  const cleanEmail = adminEmail ? String(adminEmail).toLowerCase().trim() : '';
  const numId = adminId ? Number(adminId) : null;

  if (!hasDbTable) {
    const ws = readLocalWorkspaces();
    const idKey = numId ? String(numId) : null;
    if (idKey && ws[idKey]) return { workspace_key: idKey, ...ws[idKey] };
    if (cleanEmail && ws[cleanEmail]) return { workspace_key: cleanEmail, ...ws[cleanEmail] };
    for (const [k, val] of Object.entries(ws)) {
      if ((numId && Number(val.admin_id) === numId) || (cleanEmail && val.admin_email === cleanEmail)) {
        return { workspace_key: k, ...val };
      }
    }
    return null;
  }

  if (numId) {
    const { data } = await supabase
      .from('workspaces')
      .select('*')
      .eq('admin_id', numId)
      .maybeSingle();
    if (data) return data;
  }

  if (cleanEmail) {
    const { data } = await supabase
      .from('workspaces')
      .select('*')
      .eq('admin_email', cleanEmail)
      .maybeSingle();
    if (data) return data;
  }

  return null;
}

async function registerAdminWorkspace(adminId, adminEmail, academyName, initialCourseId) {
  const hasDbTable = await ensureWorkspacesTable();
  const cleanEmail = (adminEmail || '').toLowerCase().trim();
  const key = String(adminId || cleanEmail).toLowerCase();
  const row = {
    workspace_key: key,
    admin_id: adminId ? Number(adminId) : null,
    admin_email: cleanEmail,
    academy_name: academyName || 'My Academy',
    course_ids: initialCourseId ? [Number(initialCourseId)] : [],
    teacher_ids: [],
    student_ids: [],
    sections_enabled: true,
    degrees_enabled: true,
    enrollment_requests_enabled: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (!hasDbTable) {
    const ws = readLocalWorkspaces();
    ws[key] = row;
    writeLocalWorkspaces(ws);
    return row;
  }

  const { data, error } = await supabase
    .from('workspaces')
    .upsert([row], { onConflict: 'workspace_key' })
    .select('*')
    .single();

  if (error) {
    console.error('Error registering workspace in DB:', error.message);
    return row;
  }
  return data;
}

async function addWorkspaceMember(adminId, adminEmail, field, memberId) {
  if ((!adminId && !adminEmail) || !memberId) return;
  const validFields = ['course_ids', 'teacher_ids', 'student_ids', 'admin_ids'];
  if (!validFields.includes(field)) return;

  const hasDbTable = await ensureWorkspacesTable();
  const cleanEmail = adminEmail ? String(adminEmail).toLowerCase().trim() : '';
  const numId = adminId ? Number(adminId) : null;
  const numMemberId = Number(memberId);

  let row = await findWorkspaceRow(numId, cleanEmail);
  if (!row) {
    row = await registerAdminWorkspace(numId, cleanEmail, 'My Academy', null);
  }

  const currentList = parseIdArray(row[field]);
  if (!currentList.includes(numMemberId)) {
    const updatedList = [...currentList, numMemberId];
    if (!hasDbTable) {
      const ws = readLocalWorkspaces();
      ws[row.workspace_key] = { ...row, [field]: updatedList, updated_at: new Date().toISOString() };
      writeLocalWorkspaces(ws);
      return;
    }
    const { error } = await supabase
      .from('workspaces')
      .update({ [field]: updatedList, updated_at: new Date().toISOString() })
      .eq('workspace_key', row.workspace_key);
    if (error) {
      console.error(`Error updating workspace ${field} in DB:`, error.message);
    }
  }
}

async function resolveWorkspaceCourseIds(adminId, adminEmail) {
  const row = await findWorkspaceRow(adminId, adminEmail);
  const courseIds = new Set(row ? parseIdArray(row.course_ids) : []);

  try {
    let academyName = row ? row.academy_name : null;
    if (!academyName && adminEmail) {
      const { data: adminRow } = await supabase
        .from('admins')
        .select('name')
        .eq('email', String(adminEmail).toLowerCase().trim())
        .maybeSingle();
      if (adminRow && adminRow.name) {
        academyName = adminRow.name;
      }
    }

    if (academyName) {
      const cleanName = academyName.trim();
      const { data: matchedCourses } = await supabase
        .from('courses')
        .select('course_id, description')
        .ilike('description', `%${cleanName}%`);
      if (matchedCourses) {
        matchedCourses.forEach(c => courseIds.add(c.course_id));
      }
    }
  } catch (err) {
    console.error('Error resolving workspace courses:', err.message);
  }

  return Array.from(courseIds);
}

async function resolveWorkspaceMembers(adminId, adminEmail) {
  const row = await findWorkspaceRow(adminId, adminEmail);
  const courseIds = await resolveWorkspaceCourseIds(adminId, adminEmail);
  return {
    courseIds,
    teacherIds: row ? parseIdArray(row.teacher_ids) : [],
    studentIds: row ? parseIdArray(row.student_ids) : [],
    adminIds: row ? parseIdArray(row.admin_ids) : [],
  };
}

function isPlatformSuperAdmin(email, roleId) {
  if (!email && !roleId) return false;
  const clean = (email || '').toLowerCase().trim();
  return clean === 'kradtech4@gmail.com' || clean === 'admin@kradtech.com' || clean === 'admin@learnsphere.com' || Number(roleId) === 1;
}

async function getWorkspaceSettings(adminId, adminEmail) {
  const row = await findWorkspaceRow(adminId, adminEmail);
  return {
    sectionsEnabled: row && row.sections_enabled !== undefined ? Boolean(row.sections_enabled) : true,
    degreesEnabled: row && row.degrees_enabled !== undefined ? Boolean(row.degrees_enabled) : true,
    enrollmentRequestsEnabled: row && row.enrollment_requests_enabled !== undefined ? Boolean(row.enrollment_requests_enabled) : true,
  };
}

async function updateWorkspaceSettings(adminId, adminEmail, { sectionsEnabled, degreesEnabled, enrollmentRequestsEnabled }) {
  const hasDbTable = await ensureWorkspacesTable();
  const cleanEmail = adminEmail ? String(adminEmail).toLowerCase().trim() : '';
  const numId = adminId ? Number(adminId) : null;
  let row = await findWorkspaceRow(numId, cleanEmail);
  if (!row) {
    row = await registerAdminWorkspace(numId, cleanEmail, 'My Academy', null);
  }
  const nextSections = sectionsEnabled !== undefined ? Boolean(sectionsEnabled) : (row.sections_enabled !== false);
  const nextDegrees = degreesEnabled !== undefined ? Boolean(degreesEnabled) : (row.degrees_enabled !== false);
  const nextEnrollmentRequests = enrollmentRequestsEnabled !== undefined
    ? Boolean(enrollmentRequestsEnabled)
    : (row.enrollment_requests_enabled !== false);

  if (!hasDbTable) {
    const ws = readLocalWorkspaces();
    ws[row.workspace_key] = {
      ...row,
      sections_enabled: nextSections,
      degrees_enabled: nextDegrees,
      enrollment_requests_enabled: nextEnrollmentRequests,
      updated_at: new Date().toISOString(),
    };
    writeLocalWorkspaces(ws);
    return { sectionsEnabled: nextSections, degreesEnabled: nextDegrees, enrollmentRequestsEnabled: nextEnrollmentRequests };
  }

  const { error } = await supabase
    .from('workspaces')
    .update({
      sections_enabled: nextSections,
      degrees_enabled: nextDegrees,
      enrollment_requests_enabled: nextEnrollmentRequests,
      updated_at: new Date().toISOString(),
    })
    .eq('workspace_key', row.workspace_key);

  if (error) {
    const ws = readLocalWorkspaces();
    ws[row.workspace_key] = {
      ...row,
      sections_enabled: nextSections,
      degrees_enabled: nextDegrees,
      enrollment_requests_enabled: nextEnrollmentRequests,
      updated_at: new Date().toISOString(),
    };
    writeLocalWorkspaces(ws);
  }
  return { sectionsEnabled: nextSections, degreesEnabled: nextDegrees, enrollmentRequestsEnabled: nextEnrollmentRequests };
}

async function findWorkspaceByCourseId(courseId) {
  const numCourseId = Number(courseId);
  if (!numCourseId) return null;
  const hasDb = await ensureWorkspacesTable();
  let allWorkspaces = [];
  if (hasDb) {
    const { data } = await supabase.from('workspaces').select('*');
    allWorkspaces = data || [];
  } else {
    allWorkspaces = Object.values(readLocalWorkspaces());
  }
  return allWorkspaces.find(w => parseIdArray(w.course_ids).includes(numCourseId)) || null;
}

const DEFAULT_CHALLAN_SETTINGS = {
  organization_name: '',
  fee_mode: 'per_course',
  default_fee_pkr: 5000,
  payment_method: 'Bank Transfer',
  bank_name: '',
  account_title: '',
  account_number: '',
  payment_instructions: '',
};

function normalizeChallanSettings(row, localRow = null) {
  const rawDb = row && typeof row.challan_settings === 'object' && row.challan_settings !== null ? row.challan_settings : {};
  const rawLocal = localRow && typeof localRow.challan_settings === 'object' && localRow.challan_settings !== null ? localRow.challan_settings : {};
  const merged = {
    ...DEFAULT_CHALLAN_SETTINGS,
    ...rawLocal,
    ...rawDb,
  };
  const fallbackOrg = (row && row.academy_name) || (localRow && localRow.academy_name) || 'My Academy';
  return {
    organization_name: String(merged.organization_name || fallbackOrg).trim() || 'My Academy',
    fee_mode: merged.fee_mode === 'flat_monthly' ? 'flat_monthly' : 'per_course',
    default_fee_pkr: Number(merged.default_fee_pkr) >= 0 ? Number(merged.default_fee_pkr) : 5000,
    payment_method: String(merged.payment_method || 'Bank Transfer').trim(),
    bank_name: String(merged.bank_name || '').trim(),
    account_title: String(merged.account_title || '').trim(),
    account_number: String(merged.account_number || '').trim(),
    payment_instructions: String(merged.payment_instructions || '').trim(),
  };
}

async function getWorkspaceChallanSettings(adminId, adminEmail) {
  const row = await findWorkspaceRow(adminId, adminEmail);
  const ws = readLocalWorkspaces();
  const localRow = row && row.workspace_key ? ws[row.workspace_key] : null;
  return normalizeChallanSettings(row, localRow);
}

async function updateWorkspaceChallanSettings(adminId, adminEmail, incoming = {}) {
  const hasDbTable = await ensureWorkspacesTable();
  const cleanEmail = adminEmail ? String(adminEmail).toLowerCase().trim() : '';
  const numId = adminId ? Number(adminId) : null;
  let row = await findWorkspaceRow(numId, cleanEmail);
  if (!row) {
    row = await registerAdminWorkspace(numId, cleanEmail, incoming.organization_name || 'My Academy', null);
  }

  const ws = readLocalWorkspaces();
  const localRow = row && row.workspace_key ? ws[row.workspace_key] : null;
  const current = normalizeChallanSettings(row, localRow);

  const nextSettings = {
    organization_name: incoming.organization_name !== undefined ? String(incoming.organization_name).trim() || current.organization_name : current.organization_name,
    fee_mode: incoming.fee_mode === 'flat_monthly' ? 'flat_monthly' : (incoming.fee_mode === 'per_course' ? 'per_course' : current.fee_mode),
    default_fee_pkr: incoming.default_fee_pkr !== undefined && Number(incoming.default_fee_pkr) >= 0 ? Number(incoming.default_fee_pkr) : current.default_fee_pkr,
    payment_method: incoming.payment_method !== undefined ? String(incoming.payment_method).trim() : current.payment_method,
    bank_name: incoming.bank_name !== undefined ? String(incoming.bank_name).trim() : current.bank_name,
    account_title: incoming.account_title !== undefined ? String(incoming.account_title).trim() : current.account_title,
    account_number: incoming.account_number !== undefined ? String(incoming.account_number).trim() : current.account_number,
    payment_instructions: incoming.payment_instructions !== undefined ? String(incoming.payment_instructions).trim() : current.payment_instructions,
  };

  if (!hasDbTable) {
    ws[row.workspace_key] = {
      ...row,
      academy_name: nextSettings.organization_name || row.academy_name,
      challan_settings: nextSettings,
      updated_at: new Date().toISOString(),
    };
    writeLocalWorkspaces(ws);
    return nextSettings;
  }

  const { error } = await supabase
    .from('workspaces')
    .update({
      academy_name: nextSettings.organization_name || row.academy_name,
      challan_settings: nextSettings,
      updated_at: new Date().toISOString(),
    })
    .eq('workspace_key', row.workspace_key);

  if (error) {
    // Graceful fallback if challan_settings column hasn't been added in Supabase yet
    ws[row.workspace_key] = {
      ...(localRow || row),
      academy_name: nextSettings.organization_name || row.academy_name,
      challan_settings: nextSettings,
      updated_at: new Date().toISOString(),
    };
    writeLocalWorkspaces(ws);
  }
  return nextSettings;
}

async function findWorkspaceByStudentId(studentId) {
  const numStudentId = Number(studentId);
  if (!numStudentId) return null;
  const hasDb = await ensureWorkspacesTable();
  let allWorkspaces = [];
  if (hasDb) {
    const { data } = await supabase.from('workspaces').select('*');
    allWorkspaces = data || [];
  } else {
    allWorkspaces = Object.values(readLocalWorkspaces());
  }

  const localWs = readLocalWorkspaces();
  let match = allWorkspaces.find(w => parseIdArray(w.student_ids).includes(numStudentId)) || null;

  if (!match) {
    const { data: enrRows } = await supabase
      .from('enrollments')
      .select('course_id')
      .eq('student_id', numStudentId);
    const enrolledCourseIds = new Set((enrRows || []).map(e => Number(e.course_id)));
    if (enrolledCourseIds.size > 0) {
      match = allWorkspaces.find(w => parseIdArray(w.course_ids).some(cid => enrolledCourseIds.has(cid))) || null;
    }
  }

  if (!match) return null;
  const localRow = match.workspace_key ? localWs[match.workspace_key] : null;
  return {
    workspace: match,
    challanSettings: normalizeChallanSettings(match, localRow),
  };
}

async function resolveUserWorkspaceScope(userRole, userId, userEmail) {
  const numId = userId ? Number(userId) : null;
  const cleanEmail = userEmail ? String(userEmail).toLowerCase().trim() : '';
  const role = (userRole || '').toLowerCase().trim();

  if (role === 'admin' && isPlatformSuperAdmin(cleanEmail, null)) {
    return { isMaster: true };
  }

  const courseSet = new Set();
  const teacherSet = new Set();
  const studentSet = new Set();
  const adminSet = new Set();

  if (role === 'admin') {
    const ws = await resolveWorkspaceMembers(numId, cleanEmail);
    ws.courseIds.forEach(id => courseSet.add(Number(id)));
    ws.teacherIds.forEach(id => teacherSet.add(Number(id)));
    ws.studentIds.forEach(id => studentSet.add(Number(id)));
    ws.adminIds.forEach(id => adminSet.add(Number(id)));
    if (numId) adminSet.add(numId);
  } else {
    // Teacher or student: find their courses, then find matching workspace(s)
    if (role === 'teacher' && numId) {
      teacherSet.add(numId);
      const { data: directCourses } = await supabase.from('courses').select('course_id').eq('teacher_id', numId);
      (directCourses || []).forEach(c => courseSet.add(Number(c.course_id)));
      const { data: ctRows } = await supabase.from('course_teachers').select('course_id').eq('teacher_id', numId);
      (ctRows || []).forEach(c => courseSet.add(Number(c.course_id)));
    } else if (role === 'student' && numId) {
      studentSet.add(numId);
      const { data: enrRows } = await supabase.from('enrollments').select('course_id').eq('student_id', numId);
      (enrRows || []).forEach(e => courseSet.add(Number(e.course_id)));
    }

    const hasDb = await ensureWorkspacesTable();
    let allWorkspaces = [];
    if (hasDb) {
      const { data } = await supabase.from('workspaces').select('*');
      allWorkspaces = data || [];
    } else {
      allWorkspaces = Object.values(readLocalWorkspaces());
    }

    for (const w of allWorkspaces) {
      const wCourses = parseIdArray(w.course_ids);
      const wTeachers = parseIdArray(w.teacher_ids);
      const wStudents = parseIdArray(w.student_ids);
      const matches =
        (role === 'teacher' && numId && wTeachers.includes(numId)) ||
        (role === 'student' && numId && wStudents.includes(numId)) ||
        wCourses.some(cid => courseSet.has(cid));
      if (matches) {
        if (w.admin_id) adminSet.add(Number(w.admin_id));
        parseIdArray(w.admin_ids).forEach(id => adminSet.add(id));
        wCourses.forEach(id => courseSet.add(id));
        wTeachers.forEach(id => teacherSet.add(id));
        wStudents.forEach(id => studentSet.add(id));
      }
    }
  }

  const courseIds = Array.from(courseSet);
  if (courseIds.length > 0) {
    const { data: cRows } = await supabase.from('courses').select('teacher_id').in('course_id', courseIds);
    (cRows || []).forEach(c => { if (c.teacher_id) teacherSet.add(Number(c.teacher_id)); });
    const { data: ctRows } = await supabase.from('course_teachers').select('teacher_id').in('course_id', courseIds);
    (ctRows || []).forEach(r => { if (r.teacher_id) teacherSet.add(Number(r.teacher_id)); });
    const { data: eRows } = await supabase.from('enrollments').select('student_id').in('course_id', courseIds);
    (eRows || []).forEach(e => { if (e.student_id) studentSet.add(Number(e.student_id)); });
  }

  return {
    isMaster: false,
    adminIds: adminSet,
    teacherIds: teacherSet,
    studentIds: studentSet,
    courseIds: courseSet,
  };
}

module.exports = {
  ensureWorkspacesTable,
  registerAdminWorkspace,
  resolveWorkspaceCourseIds,
  resolveWorkspaceMembers,
  resolveUserWorkspaceScope,
  addWorkspaceMember,
  getWorkspaceSettings,
  updateWorkspaceSettings,
  getWorkspaceChallanSettings,
  updateWorkspaceChallanSettings,
  findWorkspaceByCourseId,
  findWorkspaceByStudentId,
  isPlatformSuperAdmin
};
