const { db, supabase } = require('../config/db');

function computeOpenEnrollmentState(windowRow) {
  if (!windowRow) {
    return { ...windowRow, is_open_now: false };
  }

  const now = new Date();
  const openAt = windowRow.open_at ? new Date(windowRow.open_at) : null;
  const closeAt = windowRow.close_at ? new Date(windowRow.close_at) : null;
  const isActive = windowRow.is_active !== false && windowRow.is_active !== 0 && windowRow.is_active !== '0';
  const isOpenNow = Boolean(isActive && openAt && closeAt && now >= openAt && now <= closeAt);

  return {
    ...windowRow,
    is_open_now: isOpenNow,
    open_at_iso: openAt ? openAt.toISOString() : null,
    close_at_iso: closeAt ? closeAt.toISOString() : null,
  };
}

function getCourseCreditHours(course) {
  if (!course) return 3;
  if (course.credit_hours) return Number(course.credit_hours);
  return 3;
}

function buildChallanNumber(studentId) {
  const ts = Date.now().toString().slice(-6);
  const st = String(studentId).slice(-4).padStart(4, '0');
  return `FEE-${ts}-${st}`;
}

function parseChallanRow(row) {
  let details = null;
  try {
    details = JSON.parse(row.course_name || '{}');
  } catch (e) {
    details = null;
  }

  const status = String(row.status || 'pending').toLowerCase();
  const normalizedStatus = status === 'paid' ? 'Paid' : 'Pending';
  const billingPeriod = (details && details.billing_period) || row.semester || 'Monthly Fee';
  const amount = row.amount ? Number(row.amount) : (details && details.total_amount ? Number(details.total_amount) : 0);

  return {
    ...row,
    student_id: row.student_id ?? (details && details.student_id) ?? null,
    student_name: row.student_name || (details && details.student_name) || '',
    student_email: row.student_email || (details && details.student_email) || '',
    due_date: row.due_date || (details && details.due_date) || '',
    semester: row.semester || billingPeriod,
    status: normalizedStatus,
    amount,
    total_amount: details && details.total_amount !== undefined ? Number(details.total_amount) : amount,
    billing_period: billingPeriod,
    organization_name: (details && details.organization_name) || '',
    fee_mode: (details && details.fee_mode) || 'per_course',
    fee_per_course: (details && details.fee_per_course) || 0,
    payment_details: (details && details.payment_details) || null,
    courses: (details && Array.isArray(details.items)) ? details.items : [],
    details: details,
  };
}

async function validateTeacherIds(teacherIds = []) {
  const uniqueTeacherIds = [...new Set((Array.isArray(teacherIds) ? teacherIds : [teacherIds])
    .map(id => Number(id))
    .filter(id => Number.isFinite(id) && id > 0))];

  if (!uniqueTeacherIds.length) return uniqueTeacherIds;

  const { data, error } = await supabase
    .from('teachers')
    .select('teacher_id')
    .in('teacher_id', uniqueTeacherIds);

  if (error) throw error;
  if ((data || []).length !== uniqueTeacherIds.length) {
    throw new Error("One or more selected teachers do not exist");
  }

  return uniqueTeacherIds;
}

async function syncCourseTeachers(courseId, teacherIds = []) {
  const uniqueTeacherIds = await validateTeacherIds(teacherIds);

  try {
    const { error: deleteError } = await supabase.from('course_teachers').delete().eq('course_id', courseId);
    if (deleteError && !deleteError.message.includes("schema cache")) {
      throw deleteError;
    }

    if (uniqueTeacherIds.length > 0) {
      const rows = uniqueTeacherIds.map(teacher_id => ({ course_id: Number(courseId), teacher_id }));
      const { error: insertError } = await supabase.from('course_teachers').insert(rows);
      if (insertError && !insertError.message.includes("schema cache")) {
        throw insertError;
      }
    }
  } catch (tblErr) {
    console.warn("⚠️ course_teachers sync in syncCourseTeachers skipped:", tblErr.message);
  }

  return uniqueTeacherIds;
}

async function getOpenEnrollmentWindow() {
  const { data, error } = await supabase
    .from('open_enrollment_windows')
    .select('*')
    .eq('window_id', 1)
    .maybeSingle();

  if (error) throw error;
  return computeOpenEnrollmentState(data || null);
}

async function requireOpenEnrollmentWindow() {
  const windowRow = await getOpenEnrollmentWindow();
  if (!windowRow || !windowRow.is_open_now) {
    const err = new Error('Open enrollment is currently closed');
    err.statusCode = 403;
    throw err;
  }
  return windowRow;
}

async function getStudentFeeBreakdown(studentId, billingPeriod = 'Monthly Fee', dueDate = null, options = {}) {
  const { customAmount = null, workspaceSettings = null, workspaceCourseIds = null } = options || {};
  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('student_id, name, email, degree_program')
    .eq('student_id', studentId)
    .single();

  if (studentError) throw studentError;
  if (!student) throw new Error('Student not found');

  const { data: enrollments, error: enrollError } = await supabase
    .from('enrollments')
    .select('*, courses(*)')
    .eq('student_id', studentId);

  if (enrollError) throw enrollError;

  let validEnrollments = (enrollments || []).filter(e => e.status !== 'dropped' && e.courses);
  if (Array.isArray(workspaceCourseIds) && workspaceCourseIds.length > 0) {
    const allowed = new Set(workspaceCourseIds.map(Number));
    validEnrollments = validEnrollments.filter(e => allowed.has(Number(e.course_id)));
  }

  const items = validEnrollments.map(e => {
    const course = e.courses || {};
    return {
      course_id: course.course_id || course.id || e.course_id,
      course_name: course.course_name || course.name || `Course #${e.course_id}`,
      course_code: course.course_code || course.code || '',
    };
  });

  const wsSettings = workspaceSettings || {};
  const organizationName = String(wsSettings.organization_name || 'My Academy').trim() || 'My Academy';
  const feeMode = wsSettings.fee_mode === 'flat_monthly' ? 'flat_monthly' : 'per_course';
  const defaultFee = Number(wsSettings.default_fee_pkr) >= 0 ? Number(wsSettings.default_fee_pkr) : 5000;

  let totalAmount = 0;
  if (customAmount !== null && customAmount !== undefined && customAmount !== '' && Number(customAmount) > 0) {
    totalAmount = Number(customAmount);
  } else if (feeMode === 'flat_monthly') {
    totalAmount = defaultFee;
  } else {
    totalAmount = items.length * defaultFee;
  }

  let finalDueDate = dueDate;
  if (!finalDueDate) {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    finalDueDate = d.toISOString().split('T')[0];
  }

  const paymentDetails = {
    payment_method: wsSettings.payment_method || 'Bank Transfer',
    bank_name: wsSettings.bank_name || '',
    account_title: wsSettings.account_title || '',
    account_number: wsSettings.account_number || '',
    payment_instructions: wsSettings.payment_instructions || '',
  };

  return {
    student_id: studentId,
    student_name: student.name || '',
    student_email: student.email,
    program: student.degree_program || '',
    organization_name: organizationName,
    billing_period: billingPeriod,
    semester: billingPeriod,
    due_date: finalDueDate,
    fee_mode: feeMode,
    fee_per_course: defaultFee,
    tuition_fee: totalAmount,
    total_amount: totalAmount,
    payment_details: paymentDetails,
    items: items
  };
}

async function issueFeeChallan({ studentId, semester, billingPeriod, dueDate, reissue = false, customAmount = null, workspaceSettings = null, workspaceCourseIds = null }) {
  const period = String(billingPeriod || semester || 'Monthly Fee').trim() || 'Monthly Fee';
  const breakdown = await getStudentFeeBreakdown(studentId, period, dueDate, {
    customAmount,
    workspaceSettings,
    workspaceCourseIds,
  });

  if (breakdown.total_amount <= 0) {
    throw new Error('Fee amount is 0; no challan generated.');
  }

  const studentName = breakdown.student_name || breakdown.student_email || `Student #${studentId}`;
  const { data: existingRows, error: checkErr } = await supabase
    .from('fee_challans')
    .select('*')
    .eq('student_name', studentName);

  if (checkErr) throw checkErr;

  const existing = (existingRows || [])
    .map(parseChallanRow)
    .find(challan => String(challan.student_id) === String(studentId) && (challan.billing_period === period || challan.semester === period));

  if (existing && !reissue) {
    const err = new Error('A challan already exists for this student and billing period');
    err.statusCode = 409;
    err.existing = existing;
    throw err;
  }

  const challanNumber = buildChallanNumber(studentId);

  const newChallan = {
    challan_number: challanNumber,
    student_name: studentName,
    course_name: JSON.stringify(breakdown),
    amount: breakdown.total_amount,
    status: 'Pending',
  };

  const { data, error } = await supabase
    .from('fee_challans')
    .insert([newChallan])
    .select()
    .single();

  if (error) {
    if (error.message.includes('schema cache')) {
      return parseChallanRow({ ...newChallan, id: Math.floor(Math.random() * 100000) });
    }
    throw error;
  }

  return parseChallanRow(data);
}

module.exports = {
  computeOpenEnrollmentState,
  getCourseCreditHours,
  buildChallanNumber,
  parseChallanRow,
  validateTeacherIds,
  syncCourseTeachers,
  getOpenEnrollmentWindow,
  requireOpenEnrollmentWindow,
  getStudentFeeBreakdown,
  issueFeeChallan
};
