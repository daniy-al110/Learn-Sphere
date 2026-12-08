const fs = require('fs');
const path = require('path');
const { supabase } = require('../config/db');
const { resolveWorkspaceMembers, isPlatformSuperAdmin } = require('./workspaces');

const PLAN_LIMITS = {
  free: { name: 'Free Starter Plan', maxStudents: 10, maxTeachers: 1, maxCourses: 1 },
  tuition: { name: 'Tuition Center Plan', maxStudents: 50, maxTeachers: 5, maxCourses: 5 },
  academy: { name: 'Academy Pro Plan', maxStudents: 999999, maxTeachers: 999999, maxCourses: 999999 },
};

const DATA_FILE = path.resolve(__dirname, '../data/plan_upgrade_requests.json');
const COURSE_PLANS_FILE = path.resolve(__dirname, '../data/course_plans.json');

function readLocalJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8') || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function writeLocalJson(filePath, data) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Fallback JSON write error:', err.message);
  }
}

async function readCoursePlans() {
  const { data, error } = await supabase.from('course_plans').select('course_id, tier');
  if (error && error.code === 'PGRST205') {
    return readLocalJson(COURSE_PLANS_FILE, {});
  }
  if (error) throw error;
  const map = {};
  for (const row of data || []) {
    map[String(row.course_id)] = row.tier;
  }
  return map;
}

async function readRequests() {
  const { data, error } = await supabase
    .from('plan_upgrade_requests')
    .select('*')
    .order('submitted_at', { ascending: false });

  if (error && error.code === 'PGRST205') {
    return readLocalJson(DATA_FILE, []);
  }
  if (error) throw error;
  return data || [];
}

async function getPlatformOverview() {
  const { data: courses } = await supabase
    .from('courses')
    .select('course_id, course_name, description, credit_hours, teacher_id, status, category, created_at');

  const { data: teachers } = await supabase
    .from('teachers')
    .select('teacher_id, name, email, department');

  const { count: studentCount } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true });

  const { count: enrollCount } = await supabase
    .from('enrollments')
    .select('*', { count: 'exact', head: true });

  const requests = await readRequests();
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const coursePlans = await readCoursePlans();

  const formattedCourses = (courses || []).map(c => {
    const teacher = (teachers || []).find(t => t.teacher_id === c.teacher_id);
    const prefix = (c.course_name || 'CLS').substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
    const overrideTier = coursePlans[String(c.course_id)];
    return {
      ...c,
      teacher_name: teacher ? teacher.name : 'Unassigned',
      teacher_email: teacher ? teacher.email : '',
      join_code: `LS-${c.course_id}-${prefix}`,
      active_plan: overrideTier || (c.credit_hours > 3 ? 'tuition' : 'free'),
    };
  });

  return {
    success: true,
    stats: {
      total_courses: (courses || []).length,
      total_teachers: (teachers || []).length,
      total_students: studentCount || 0,
      total_enrollments: enrollCount || 0,
      pending_upgrade_requests: pendingCount,
    },
    courses: formattedCourses,
    recent_requests: requests,
  };
}

async function submitUpgradeRequest({
  academy_name,
  contact_name,
  contact_email,
  phone,
  requested_tier,
  billing_cycle,
  amount_pkr,
  transaction_id,
  screenshot_base64,
  notes,
}) {
  const newRequest = {
    id: 'REQ-' + Date.now(),
    academy_name: academy_name || 'My Academy',
    contact_name: contact_name || 'Admin',
    contact_email: (contact_email || '').toLowerCase().trim(),
    phone: phone || '',
    requested_tier: requested_tier || 'tuition',
    billing_cycle: billing_cycle || 'monthly',
    amount_pkr: Number(amount_pkr) || (requested_tier === 'academy' ? 4499 : 1999),
    transaction_id: transaction_id || 'TRX-' + Math.floor(100000 + Math.random() * 900000),
    status: 'pending',
    submitted_at: new Date().toISOString(),
    screenshot_url: screenshot_base64 || '',
    notes: notes || 'Payment submitted via online transfer.',
  };

  const { data, error } = await supabase
    .from('plan_upgrade_requests')
    .insert([newRequest])
    .select('*')
    .single();

  if (error && error.code === 'PGRST205') {
    const requests = readLocalJson(DATA_FILE, []);
    requests.unshift(newRequest);
    writeLocalJson(DATA_FILE, requests);
    return newRequest;
  }
  if (error) throw error;
  return data;
}

async function approveRequest(requestId) {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('plan_upgrade_requests')
    .update({ status: 'approved', approved_at: now })
    .eq('id', requestId)
    .select('*')
    .maybeSingle();

  if (error && error.code === 'PGRST205') {
    const requests = readLocalJson(DATA_FILE, []);
    const req = requests.find(r => r.id === requestId);
    if (!req) return { success: false, error: 'Request not found' };
    req.status = 'approved';
    req.approved_at = now;
    writeLocalJson(DATA_FILE, requests);
    return { success: true, request: req };
  }
  if (error) throw error;
  if (!data) return { success: false, error: 'Request not found' };
  return { success: true, request: data };
}

async function rejectRequest(requestId, reason) {
  const now = new Date().toISOString();
  const cleanReason = reason || 'Payment could not be verified.';
  const { data, error } = await supabase
    .from('plan_upgrade_requests')
    .update({ status: 'rejected', rejected_at: now, rejection_reason: cleanReason })
    .eq('id', requestId)
    .select('*')
    .maybeSingle();

  if (error && error.code === 'PGRST205') {
    const requests = readLocalJson(DATA_FILE, []);
    const req = requests.find(r => r.id === requestId);
    if (!req) return { success: false, error: 'Request not found' };
    req.status = 'rejected';
    req.rejected_at = now;
    req.rejection_reason = cleanReason;
    writeLocalJson(DATA_FILE, requests);
    return { success: true, request: req };
  }
  if (error) throw error;
  if (!data) return { success: false, error: 'Request not found' };
  return { success: true, request: data };
}

async function updateCoursePlan(courseId, tier) {
  const validTiers = ['free', 'tuition', 'academy'];
  if (!validTiers.includes(tier)) {
    return { success: false, error: 'Invalid plan tier. Must be free, tuition, or academy.' };
  }
  const numId = Number(courseId);
  const now = new Date().toISOString();

  const { error } = await supabase
    .from('course_plans')
    .upsert([{ course_id: numId, tier, updated_at: now }], { onConflict: 'course_id' });

  if (error && error.code === 'PGRST205') {
    const plans = readLocalJson(COURSE_PLANS_FILE, {});
    plans[String(numId)] = tier;
    writeLocalJson(COURSE_PLANS_FILE, plans);
    return { success: true, courseId: numId, tier };
  }
  if (error) throw error;
  return { success: true, courseId: numId, tier };
}

async function getAdminActivePlan(adminEmail) {
  const cleanEmail = (adminEmail || '').toLowerCase().trim();
  if (!cleanEmail) return 'free';

  const requests = await readRequests();
  const approved = requests.find(
    r => r.status === 'approved' && (r.contact_email || '').toLowerCase().trim() === cleanEmail
  );
  if (approved && ['free', 'tuition', 'academy'].includes(approved.requested_tier)) {
    return approved.requested_tier;
  }
  return 'free';
}

async function checkWorkspaceQuota(adminId, adminEmail, resourceType) {
  if (isPlatformSuperAdmin(adminEmail, null)) {
    return { allowed: true };
  }
  const tier = await getAdminActivePlan(adminEmail);
  const limits = PLAN_LIMITS[tier] || PLAN_LIMITS.free;
  const ws = await resolveWorkspaceMembers(adminId, adminEmail);

  let currentCount = 0;
  let maxAllowed = 0;
  let label = '';

  if (resourceType === 'teachers') {
    const teacherSet = new Set(ws.teacherIds.map(Number));
    if (ws.courseIds.length > 0) {
      const { data: courseRows } = await supabase
        .from('courses')
        .select('teacher_id')
        .in('course_id', ws.courseIds);
      (courseRows || []).forEach(c => {
        if (c.teacher_id) teacherSet.add(Number(c.teacher_id));
      });
    }
    currentCount = teacherSet.size;
    maxAllowed = limits.maxTeachers;
    label = 'teacher seat(s)';
  } else if (resourceType === 'students') {
    const studentSet = new Set(ws.studentIds.map(Number));
    if (ws.courseIds.length > 0) {
      const { data: enrollRows } = await supabase
        .from('enrollments')
        .select('student_id')
        .in('course_id', ws.courseIds);
      (enrollRows || []).forEach(e => {
        if (e.student_id) studentSet.add(Number(e.student_id));
      });
    }
    currentCount = studentSet.size;
    maxAllowed = limits.maxStudents;
    label = 'student(s)';
  } else if (resourceType === 'courses') {
    currentCount = ws.courseIds.length;
    maxAllowed = limits.maxCourses;
    label = 'course(s)/batch(es)';
  }

  if (currentCount >= maxAllowed) {
    return {
      allowed: false,
      status: 403,
      error: `Plan Limit Reached: Your ${limits.name} allows a maximum of ${maxAllowed} ${label}. Please upgrade your plan at /admin/plan.`,
      tier,
      currentCount,
      maxAllowed,
    };
  }
  return { allowed: true, tier, currentCount, maxAllowed };
}

module.exports = {
  PLAN_LIMITS,
  getPlatformOverview,
  readRequests,
  submitUpgradeRequest,
  approveRequest,
  rejectRequest,
  updateCoursePlan,
  getAdminActivePlan,
  checkWorkspaceQuota,
};
