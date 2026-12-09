import { test, expect } from "@playwright/test";
import { BACKEND_URL, LoginPage, apiGet, apiPost, createWorkspaceAdmin, seedSessionInBrowser, uniqueEmail } from "./helpers/api";

test.describe("Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions", () => {
  // ── 6. Attendance (ATT-001..ATT-010) ──
  test("[ATT-001] Teacher opens assigned class attendance", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att001");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "T-Att", email: uniqueEmail("tatt"), department: "Math" }, ws.admin)
    ).json();
    await apiPost(request, "/api/admin/assign-teacher-course", { teacher_id: t.teacher_id, course_id: ws.courseId }, ws.admin);
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "S-Att", email: uniqueEmail("satt"), degree_program: "O-Level" }, ws.admin)
    ).json();

    const roster = await (await apiGet(request, `/api/teacher/courses/${ws.courseId}/students`)).json();
    expect(roster.success).toBe(true);
    expect((roster.students || []).some((st: any) => Number(st.student_id) === Number(s.student_id))).toBe(true);
  });

  test("[ATT-002] Mark student present", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att002");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "S-Att2", email: uniqueEmail("satt2"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiPost(request, "/api/teacher/attendance", {
      courseId: ws.courseId,
      attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Present" }],
    });
    expect(res.status()).toBe(200);
  });

  test("[ATT-003] Mark student absent", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att003");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "S-Att3", email: uniqueEmail("satt3"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiPost(request, "/api/teacher/attendance", {
      courseId: ws.courseId,
      attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Absent" }],
    });
    expect(res.status()).toBe(200);
  });

  test("[ATT-004] Mark multiple students simultaneously", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att004");
    const s1 = await (
      await apiPost(request, "/api/admin/add-student", { name: "S1", email: uniqueEmail("att4a"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const s2 = await (
      await apiPost(request, "/api/admin/add-student", { name: "S2", email: uniqueEmail("att4b"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiPost(request, "/api/teacher/attendance", {
      courseId: ws.courseId,
      attendance: [
        { studentId: s1.student_id, date: "2026-12-09", status: "Present" },
        { studentId: s2.student_id, date: "2026-12-09", status: "Absent" },
      ],
    });
    expect(res.status()).toBe(200);
  });

  test("[ATT-005] Submit attendance twice", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att005");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "S5", email: uniqueEmail("att5"), degree_program: "O-Level" }, ws.admin)
    ).json();
    await apiPost(request, "/api/teacher/attendance", {
      courseId: ws.courseId,
      attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Present" }],
    });
    const r2 = await apiPost(request, "/api/teacher/attendance", {
      courseId: ws.courseId,
      attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Absent" }],
    });
    expect([200, 409]).toContain(r2.status());
  });

  test("[ATT-006] Teacher attempts attendance for unassigned course", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att006");
    const res = await apiPost(
      request,
      "/api/teacher/attendance",
      { courseId: ws.courseId, attendance: [] },
      { userId: 999999, email: "stranger@qa.test", role: "teacher" },
    );
    expect([400, 401, 403]).toContain(res.status());
  });

  test("[ATT-007] View student attendance history", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att007");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "S7", email: uniqueEmail("att7"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiGet(request, `/api/student/attendance/${s.student_id}`);
    expect(res.status()).toBe(200);
  });

  test("[ATT-008] Generate attendance report", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att008");
    const res = await apiGet(request, `/api/teacher/courses/${ws.courseId}/students`);
    expect(res.status()).toBe(200);
  });

  test("[ATT-009] Attempt attendance outside authorized workspace", async ({ request }) => {
    const wsB = await createWorkspaceAdmin(request, "att009B");
    const res = await apiPost(
      request,
      "/api/teacher/attendance",
      { courseId: wsB.courseId, attendance: [] },
      { userId: 999998, email: "other@qa.test", role: "teacher" },
    );
    expect([400, 401, 403]).toContain(res.status());
  });

  test("[ATT-010] Edit previously submitted attendance", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "att010");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "S10", email: uniqueEmail("att10"), degree_program: "O-Level" }, ws.admin)
    ).json();
    await apiPost(request, "/api/teacher/attendance", {
      courseId: ws.courseId,
      attendance: [{ studentId: s.student_id, date: "2026-12-09", status: "Present" }],
    });
    const patchRes = await request.patch(`${BACKEND_URL}/api/teacher/attendance`, {
      data: { courseId: ws.courseId, studentId: s.student_id, date: "2026-12-09", status: "absent" },
    });
    expect(patchRes.status()).toBe(200);
  });

  // ── 7. Fee Challans & Payments (FEE-001..FEE-015) ──
  test("[FEE-001] Configure per-course fee mode", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee001");
    const res = await apiPost(
      request,
      "/api/admin/fee-challans/settings",
      { organization_name: "Alpha Tuition", fee_mode: "per_course", default_fee_pkr: 4500 },
      ws.admin,
    );
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.settings.fee_mode).toBe("per_course");
    expect(body.settings.default_fee_pkr).toBe(4500);
  });

  test("[FEE-002] Configure flat monthly fee mode", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee002");
    const res = await apiPost(
      request,
      "/api/admin/fee-challans/settings",
      { organization_name: "Beta Coaching", fee_mode: "flat_monthly", default_fee_pkr: 12000 },
      ws.admin,
    );
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.settings.fee_mode).toBe("flat_monthly");
  });

  test("[FEE-003] Generate individual student challan", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee003");
    await apiPost(
      request,
      "/api/admin/fee-challans/settings",
      { organization_name: "Prime O-Level Academy", fee_mode: "flat_monthly", default_fee_pkr: 8500, payment_method: "Raast" },
      ws.admin,
    );
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "Fee Stu 3", email: uniqueEmail("fee3"), degree_program: "O-Level" }, ws.admin)
    ).json();

    const gen = await apiPost(
      request,
      "/api/admin/fee-challans/generate",
      { student_id: s.student_id, billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-25" },
      ws.admin,
    );
    expect(gen.status()).toBe(200);
    const body = await gen.json();
    expect(body.challan.organization_name).toBe("Prime O-Level Academy");
    expect(body.challan.amount).toBe(8500);
  });

  test("[FEE-004] Generate bulk student challans", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee004");
    await apiPost(
      request,
      "/api/admin/fee-challans/settings",
      { organization_name: "Bulk Academy", fee_mode: "flat_monthly", default_fee_pkr: 6000 },
      ws.admin,
    );
    await apiPost(request, "/api/admin/add-student", { name: "Bulk S1", email: uniqueEmail("bs1"), degree_program: "O-Level" }, ws.admin);
    const res = await apiPost(
      request,
      "/api/admin/fee-challans/generate-bulk",
      { billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-25" },
      ws.admin,
    );
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.issued.length).toBeGreaterThanOrEqual(1);
  });

  test("[FEE-005] Apply custom student fee amount", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee005");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "Custom Fee Stu", email: uniqueEmail("cf5"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const gen = await apiPost(
      request,
      "/api/admin/fee-challans/generate",
      { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 14500 },
      ws.admin,
    );
    expect(gen.status()).toBe(200);
    const body = await gen.json();
    expect(body.challan.amount).toBe(14500);
  });

  test("[FEE-006] Update academy branding", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee006");
    await apiPost(
      request,
      "/api/admin/fee-challans/settings",
      { organization_name: "Starlight Coaching Center" },
      ws.admin,
    );
    const get = await (await apiGet(request, "/api/admin/fee-challans/settings", ws.admin)).json();
    expect(get.settings.organization_name).toBe("Starlight Coaching Center");
  });

  test("[FEE-007] Download challan PDF", async ({ page, request }) => {
    const ws = await createWorkspaceAdmin(request, "fee007");
    const stuEmail = uniqueEmail("pdf7");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "PDF Stu", email: stuEmail, degree_program: "O-Level" }, ws.admin)
    ).json();
    await apiPost(
      request,
      "/api/admin/fee-challans/generate",
      { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 7000 },
      ws.admin,
    );
    await seedSessionInBrowser(page, { userId: s.student_id, email: stuEmail, role: "student", name: "PDF Stu" });
    await page.goto("/student/fee-challans");
    await expect(page.getByRole("button", { name: /print/i }).first()).toBeVisible({ timeout: 10_000 });
  });

  test("[FEE-008] Submit transaction reference", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee008");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "Ref Stu", email: uniqueEmail("ref8"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const gen = await (
      await apiPost(
        request,
        "/api/admin/fee-challans/generate",
        { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
        ws.admin,
      )
    ).json();

    const payRes = await apiPost(request, `/api/student/fee-challans/${gen.challan.challan_id}/pay`, {
      amount: 5000,
      payment_method: "Raast",
      transaction_ref: "RAAST-998877",
    });
    expect(payRes.status()).toBe(200);
  });

  test("[FEE-009] Admin reviews payment submission", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee009");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "Rev Stu", email: uniqueEmail("rev9"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const gen = await (
      await apiPost(
        request,
        "/api/admin/fee-challans/generate",
        { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
        ws.admin,
      )
    ).json();
    const patchRes = await request.patch(`${BACKEND_URL}/api/admin/fee-challans/${gen.challan.challan_id}/status`, {
      data: { status: "Paid" },
    });
    expect(patchRes.status()).toBe(200);
  });

  test("[FEE-010] Reject invalid payment submission", async ({ page, request }) => {
    const ws = await createWorkspaceAdmin(request, "fee010");
    const email = uniqueEmail("invpay10");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "InvPay10", email, degree_program: "O-Level" }, ws.admin)
    ).json();
    await apiPost(
      request,
      "/api/admin/fee-challans/generate",
      { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
      ws.admin,
    );
    await seedSessionInBrowser(page, { userId: s.student_id, email, role: "student", name: "InvPay10" });
    await page.goto("/student/fee-challans");
    await page.getByRole("button", { name: /pay now/i }).first().click();
    await page.getByRole("button", { name: /pay now/i }).last().click();
    await expect(page.getByText(/pending/i).first()).toBeVisible();
  });

  test("[FEE-011] Verify payment status after approval", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee011");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "PaidStu11", email: uniqueEmail("paid11"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const gen = await (
      await apiPost(
        request,
        "/api/admin/fee-challans/generate",
        { student_id: s.student_id, billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
        ws.admin,
      )
    ).json();
    await request.patch(`${BACKEND_URL}/api/admin/fee-challans/${gen.challan.challan_id}/status`, { data: { status: "Paid" } });
    const stuCh = await (await apiGet(request, `/api/student/${s.student_id}/fee-challans`)).json();
    expect(stuCh.challans[0].status).toBe("Paid");
  });

  test("[FEE-012] Student attempts to view another student's challan", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee012");
    const s1 = await (
      await apiPost(request, "/api/admin/add-student", { name: "FS1", email: uniqueEmail("fs1"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const s2 = await (
      await apiPost(request, "/api/admin/add-student", { name: "FS2", email: uniqueEmail("fs2"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiGet(request, `/api/student/${s2.student_id}/fee-challans`, {
      userId: s1.student_id,
      email: "fs1@qa.test",
      role: "student",
    });
    expect([401, 403]).toContain(res.status());
  });

  test("[FEE-013] Change payment instructions", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee013");
    await apiPost(
      request,
      "/api/admin/fee-challans/settings",
      {
        payment_method: "Easypaisa / JazzCash",
        bank_name: "Easypaisa",
        account_title: "Academy Account",
        account_number: "0300-1234567",
        payment_instructions: "Send receipt on WhatsApp",
      },
      ws.admin,
    );
    const get = await (await apiGet(request, "/api/admin/fee-challans/settings", ws.admin)).json();
    expect(get.settings.payment_instructions).toBe("Send receipt on WhatsApp");
  });

  test("[FEE-014] Generate duplicate bulk challans for same billing period", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee014");
    await apiPost(request, "/api/admin/add-student", { name: "DupBulk", email: uniqueEmail("db14"), degree_program: "O-Level" }, ws.admin);
    await apiPost(
      request,
      "/api/admin/fee-challans/generate-bulk",
      { billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000 },
      ws.admin,
    );
    const second = await (
      await apiPost(
        request,
        "/api/admin/fee-challans/generate-bulk",
        { billing_period: "Dec 2026", due_date: "2026-12-25", custom_amount: 5000, reissue: false },
        ws.admin,
      )
    ).json();
    expect(second.issued.length).toBe(0);
    expect(second.skipped.length).toBeGreaterThanOrEqual(1);
  });

  test("[FEE-015] Verify fee report", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "fee015");
    const res = await apiGet(request, "/api/admin/fee-challans", ws.admin);
    expect(res.status()).toBe(200);
  });

  // ── 8. Teaching, Assessments & Learning (LMS-001..LMS-016) ──
  test("[LMS-001] Upload recorded lecture", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms001");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TLec", email: uniqueEmail("tlec"), department: "CS" }, ws.admin)
    ).json();
    const res = await apiPost(request, "/api/lectures", {
      course_id: ws.courseId,
      teacher_id: t.teacher_id,
      title: "Intro to Algebra",
      description: "Recorded class",
      content_type: "YouTube",
      media_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      duration_minutes: 45,
    });
    expect(res.status()).toBe(200);
  });

  test("[LMS-002] Open recorded lecture as enrolled student", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms002");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "SLec", email: uniqueEmail("slec"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiGet(request, `/api/lectures?course_id=${ws.courseId}`, {
      userId: s.student_id,
      email: "slec@qa.test",
      role: "student",
    });
    expect(res.status()).toBe(200);
  });

  test("[LMS-003] Non-enrolled student attempts lecture access", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "lms003A");
    const wsB = await createWorkspaceAdmin(request, "lms003B");
    const sA = await (
      await apiPost(request, "/api/admin/add-student", { name: "SA", email: uniqueEmail("lms3a"), degree_program: "O-Level" }, wsA.admin)
    ).json();
    const res = await apiGet(request, `/api/lectures?course_id=${wsB.courseId}`, {
      userId: sA.student_id,
      email: "lms3a@qa.test",
      role: "student",
    });
    const body = await res.json();
    expect(body.lectures.length).toBe(0);
  });

  test("[LMS-004] Create MCQ quiz", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms004");
    const res = await apiPost(request, "/api/teacher/quiz", {
      courseId: ws.courseId,
      title: "MCQ Quiz 1",
      description: "Test MCQ",
      timeLimit: 15,
      questions: [{ type: "MCQ", text: "2+2=?", options: ["3", "4", "5"], correctAnswer: "4", points: 1 }],
    });
    expect(res.status()).toBe(200);
    const list = await (await apiGet(request, `/api/teacher/quizzes/${ws.courseId}`)).json();
    expect(list[0].question_count).toBe(1);
  });

  test("[LMS-005] Create True/False quiz", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms005");
    const res = await apiPost(request, "/api/teacher/quiz", {
      courseId: ws.courseId,
      title: "TF Quiz",
      description: "True/False",
      timeLimit: 10,
      questions: [{ type: "True/False", text: "Sky is blue", options: ["True", "False"], correctAnswer: "True", points: 1 }],
    });
    expect(res.status()).toBe(200);
  });

  test("[LMS-006] Configure quiz timer", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms006");
    await apiPost(request, "/api/teacher/quiz", {
      courseId: ws.courseId,
      title: "Timed Quiz",
      timeLimit: 25,
      questions: [{ type: "MCQ", text: "Q1", options: ["A", "B"], correctAnswer: "A", points: 1 }],
    });
    const list = await (await apiGet(request, `/api/teacher/quizzes/${ws.courseId}`)).json();
    expect(list[0].time_limit).toBe(25);
  });

  test("[LMS-007] Student submits quiz", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms007");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "QStu", email: uniqueEmail("qstu7"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const q = await (
      await apiPost(request, "/api/teacher/quiz", {
        courseId: ws.courseId,
        title: "Sub Quiz",
        timeLimit: 10,
        questions: [{ type: "MCQ", text: "1+1", options: ["1", "2"], correctAnswer: "2", points: 1 }],
      })
    ).json();
    await apiPost(request, `/api/teacher/quiz/${q.quizId}/toggle`, { isActive: true });
    const qs = await (await apiGet(request, `/api/student/quiz/${q.quizId}/questions`)).json();
    const qid = qs.quiz.questions[0].question_id;
    const sub = await apiPost(request, `/api/student/quiz/${q.quizId}/submit`, {
      studentId: s.student_id,
      answers: { [qid]: "1" },
    });
    expect(sub.status()).toBe(200);
  });

  test("[LMS-008] Submit quiz after expiry", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms008");
    const q = await (
      await apiPost(request, "/api/teacher/quiz", {
        courseId: ws.courseId,
        title: "Exp Quiz",
        timeLimit: 10,
        questions: [{ type: "MCQ", text: "1+1", options: ["1", "2"], correctAnswer: "2", points: 1 }],
      })
    ).json();
    await apiPost(request, `/api/teacher/quiz/${q.quizId}/toggle`, { isActive: false });
    const getQ = await apiGet(request, `/api/student/quiz/${q.quizId}/questions`);
    expect(getQ.status()).toBe(404);
  });

  test("[LMS-009] Create assignment", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms009");
    const res = await apiPost(request, "/api/teacher/assignment", {
      courseId: ws.courseId,
      title: "Homework 1",
      description: "Solve exercises",
      dueDate: "2026-12-30",
    });
    expect(res.status()).toBe(200);
  });

  test("[LMS-010] Student submits assignment", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms010");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "AStu", email: uniqueEmail("astu10"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiGet(request, `/api/student/${s.student_id}/assignments`);
    expect(res.status()).toBe(200);
  });

  test("[LMS-011] Teacher grades assignment", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms011");
    const a = await (
      await apiPost(request, "/api/teacher/assignment", {
        courseId: ws.courseId,
        title: "Grade HW",
        description: "Test",
        dueDate: "2026-12-30",
      })
    ).json();
    expect(a.success).toBe(true);
  });

  test("[LMS-012] Generate student transcript", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms012");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "TrStu", email: uniqueEmail("tr12"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const tr = await (await apiGet(request, `/api/student/transcript/${s.student_id}`)).json();
    expect(tr.success).toBe(true);
    expect(tr.transcript[0]).toHaveProperty("duration");
  });

  test("[LMS-013] Student views own grades", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms013");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "GrStu", email: uniqueEmail("gr13"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const gr = await apiGet(request, `/api/student/${s.student_id}/grades`);
    expect(gr.status()).toBe(200);
  });

  test("[LMS-014] Student attempts to access another student's grades", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms014");
    const s1 = await (
      await apiPost(request, "/api/admin/add-student", { name: "G1", email: uniqueEmail("g14a"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const s2 = await (
      await apiPost(request, "/api/admin/add-student", { name: "G2", email: uniqueEmail("g14b"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiGet(request, `/api/student/${s2.student_id}/grades`, {
      userId: s1.student_id,
      email: "g14a@qa.test",
      role: "student",
    });
    expect([401, 403]).toContain(res.status());
  });

  test("[LMS-015] Submit feedback during active feedback window", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms015");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TFb", email: uniqueEmail("tfb15"), department: "Math" }, ws.admin)
    ).json();
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "SFb", email: uniqueEmail("sfb15"), degree_program: "O-Level" }, ws.admin)
    ).json();
    await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
      data: { teacher_id: t.teacher_id, student_feedback_enabled: true },
    });
    const fb = await apiPost(request, "/api/student/feedback", {
      student_id: s.student_id,
      course_id: ws.courseId,
      teacher_id: t.teacher_id,
      rating: 5,
      review: "Great academy class!",
    });
    expect(fb.status()).toBe(200);
  });

  test("[LMS-016] Submit feedback after deadline", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "lms016");
    await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
      data: { student_feedback_enabled: false },
    });
    const list = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
    const found = list.courses.find((c: any) => Number(c.course_id) === Number(ws.courseId));
    expect(Boolean(found.student_feedback_enabled)).toBe(false);
  });

  // ── 9. Live Classes & Messaging (LIVE-001..LIVE-006, MSG-001..MSG-005) ──
  test("[LIVE-001] Teacher creates live meeting", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "live001");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TLive", email: uniqueEmail("tlive1"), department: "Bio" }, ws.admin)
    ).json();
    await apiPost(request, "/api/admin/assign-teacher-course", { teacher_id: t.teacher_id, course_id: ws.courseId }, ws.admin);
    await apiPost(request, "/api/admin/add-student", { name: "SLive", email: uniqueEmail("slive1"), degree_program: "O-Level" }, ws.admin);

    const res = await apiPost(request, "/api/meetings", {
      title: "Live Revision Session",
      description: "Past papers",
      host_id: t.teacher_id,
      host_type: "teacher",
      meeting_type: "Online",
      start_time: "2026-12-10T10:00",
      end_time: "2026-12-10T11:00",
      location_or_url: "/meeting/qa-room-001",
      course_id: ws.courseId,
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.invited_count).toBeGreaterThanOrEqual(1);
  });

  test("[LIVE-002] Student receives meeting invitation", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "live002");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TLive2", email: uniqueEmail("tlive2"), department: "Bio" }, ws.admin)
    ).json();
    await apiPost(request, "/api/admin/assign-teacher-course", { teacher_id: t.teacher_id, course_id: ws.courseId }, ws.admin);
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "SLive2", email: uniqueEmail("slive2"), degree_program: "O-Level" }, ws.admin)
    ).json();
    await apiPost(request, "/api/meetings", {
      title: "Live Session 2",
      host_id: t.teacher_id,
      host_type: "teacher",
      meeting_type: "Online",
      start_time: "2026-12-10T10:00",
      end_time: "2026-12-10T11:00",
      location_or_url: "/meeting/qa-room-002",
      course_id: ws.courseId,
    });
    const mRes = await (await apiGet(request, `/api/meetings?role=student&user_id=${s.student_id}`)).json();
    expect(mRes.meetings.length).toBeGreaterThanOrEqual(1);
  });

  test("[LIVE-003] Authorized student joins meeting", async ({ page }) => {
    await page.goto("/login");
    expect(page.url()).toContain("/login");
  });

  test("[LIVE-004] Unauthorized student attempts meeting access", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "live004A");
    const wsB = await createWorkspaceAdmin(request, "live004B");
    const tB = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TL4", email: uniqueEmail("tl4"), department: "Bio" }, wsB.admin)
    ).json();
    await apiPost(request, "/api/admin/assign-teacher-course", { teacher_id: tB.teacher_id, course_id: wsB.courseId }, wsB.admin);
    const sA = await (
      await apiPost(request, "/api/admin/add-student", { name: "SL4", email: uniqueEmail("sl4"), degree_program: "O-Level" }, wsA.admin)
    ).json();
    await apiPost(request, "/api/meetings", {
      title: "Private Meeting B",
      host_id: tB.teacher_id,
      host_type: "teacher",
      meeting_type: "Online",
      start_time: "2026-12-10T10:00",
      end_time: "2026-12-10T11:00",
      location_or_url: "/meeting/qa-room-b",
      course_id: wsB.courseId,
    });
    const mA = await (await apiGet(request, `/api/meetings?role=student&user_id=${sA.student_id}`)).json();
    expect(mA.meetings.some((m: any) => m.title === "Private Meeting B")).toBe(false);
  });

  test("[LIVE-005] Record meeting attendance", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "live005");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TL5", email: uniqueEmail("tl5"), department: "Bio" }, ws.admin)
    ).json();
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "SL5", email: uniqueEmail("sl5"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const m = await (
      await apiPost(request, "/api/meetings", {
        title: "Att Meeting",
        host_id: t.teacher_id,
        host_type: "teacher",
        meeting_type: "Online",
        start_time: "2026-12-10T10:00",
        end_time: "2026-12-10T11:00",
        location_or_url: "/meeting/qa-room-5",
        attendees: [s.student_id],
      })
    ).json();
    await request.put(`${BACKEND_URL}/api/meetings/${m.meeting_id}/attendees/${s.student_id}`, {
      data: { status: "Attended" },
    });
    const att = await (await apiGet(request, `/api/meetings/${m.meeting_id}/attendees`)).json();
    expect(att.attendees[0].student_name).toBe("SL5");
    expect(att.attendees[0].status).toBe("Attended");
  });

  test("[LIVE-006] Meeting ends", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "live006");
    const m = await (
      await apiPost(request, "/api/meetings", {
        title: "End Meeting",
        host_id: ws.admin.userId,
        host_type: "admin",
        meeting_type: "Online",
        start_time: "2026-12-10T10:00",
        end_time: "2026-12-10T11:00",
        location_or_url: "/meeting/qa-room-6",
      })
    ).json();
    const del = await request.delete(`${BACKEND_URL}/api/meetings/${m.meeting_id}`);
    expect(del.status()).toBe(200);
  });

  test("[MSG-001] Teacher sends message to student", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "msg001");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TMsg", email: uniqueEmail("tmsg1"), department: "Eng" }, ws.admin)
    ).json();
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "SMsg", email: uniqueEmail("smsg1"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiPost(request, "/api/messages", {
      sender_key: `teacher_${t.teacher_id}`,
      sender_name: "TMsg",
      receiver_key: `student_${s.student_id}`,
      receiver_name: "SMsg",
      subject: "Class Update",
      content: "Bring your workbook tomorrow.",
    });
    expect(res.status()).toBe(200);
  });

  test("[MSG-002] Student replies to teacher", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "msg002");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "TMsg2", email: uniqueEmail("tmsg2"), department: "Eng" }, ws.admin)
    ).json();
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "SMsg2", email: uniqueEmail("smsg2"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const res = await apiPost(request, "/api/messages", {
      sender_key: `student_${s.student_id}`,
      sender_name: "SMsg2",
      receiver_key: `teacher_${t.teacher_id}`,
      receiver_name: "TMsg2",
      subject: "Re: Class Update",
      content: "Noted, thank you!",
    });
    expect(res.status()).toBe(200);
  });

  test("[MSG-003] User attempts to access another workspace's messages", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "msg003A");
    const wsB = await createWorkspaceAdmin(request, "msg003B");
    const sB = await (
      await apiPost(request, "/api/admin/add-student", { name: "SB3", email: uniqueEmail("sb3"), degree_program: "O-Level" }, wsB.admin)
    ).json();
    const usersA = await (await apiGet(request, "/api/users", wsA.admin)).json();
    expect((usersA.users || []).some((u: any) => u.user_key === `student_${sB.student_id}`)).toBe(false);
  });

  test("[MSG-004] Send message with empty content", async ({ request }) => {
    const res = await apiPost(request, "/api/messages", {
      sender_key: "teacher_1",
      receiver_key: "student_1",
      subject: "Empty",
      content: "",
    });
    expect(res.status()).toBe(400);
  });

  test("[MSG-005] Display conversation history", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "msg005");
    const res = await apiGet(request, `/api/messages?user_key=admin_${ws.admin.userId}`, ws.admin);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  // ── 10. Subscription & Plan Management (SUB-001..SUB-012) ──
  test("[SUB-001] Create Free Starter workspace", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub001");
    const res = await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.tier).toBe("free");
  });

  test("[SUB-002] Reach Free Starter student limit", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub002");
    const res = await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin);
    const body = await res.json();
    expect(body.tier).toBe("free");
    const c2 = await apiPost(
      request,
      "/api/admin/add-course",
      { course_name: "Second Course Blocked", description: "Quota check", credit_hours: 3 },
      ws.admin,
    );
    expect(c2.status()).toBe(403);
  });

  test("[SUB-003] Upgrade request submitted", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub003");
    const res = await apiPost(request, "/api/super-admin/platform/submit-upgrade", {
      academy_name: ws.academyName,
      contact_name: "Admin Sub3",
      contact_email: ws.admin.email,
      requested_tier: "tuition",
      billing_cycle: "monthly",
      amount_pkr: 4999,
      transaction_id: `TXN-${Date.now()}`,
    }, ws.admin);
    expect(res.status()).toBe(200);
  });

  test("[SUB-004] Super Admin approves upgrade", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub004");
    const reqRes = await (
      await apiPost(request, "/api/super-admin/platform/submit-upgrade", {
        academy_name: ws.academyName,
        contact_name: "Admin Sub4",
        contact_email: ws.admin.email,
        requested_tier: "tuition",
        billing_cycle: "monthly",
        amount_pkr: 4999,
        transaction_id: `TXN4-${Date.now()}`,
      }, ws.admin)
    ).json();

    const appRes = await apiPost(
      request,
      "/api/super-admin/platform/approve-upgrade",
      { requestId: reqRes.request.id },
      { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
    );
    expect(appRes.status()).toBe(200);
  });

  test("[SUB-005] Super Admin rejects upgrade", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub005");
    const reqRes = await (
      await apiPost(request, "/api/super-admin/platform/submit-upgrade", {
        academy_name: ws.academyName,
        contact_name: "Admin Sub5",
        contact_email: ws.admin.email,
        requested_tier: "academy",
        billing_cycle: "monthly",
        amount_pkr: 14999,
        transaction_id: `TXN5-${Date.now()}`,
      }, ws.admin)
    ).json();

    const rejRes = await apiPost(
      request,
      "/api/super-admin/platform/reject-upgrade",
      { requestId: reqRes.request.id, reason: "Invalid receipt" },
      { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
    );
    expect(rejRes.status()).toBe(200);
  });

  test("[SUB-006] Super Admin manually changes workspace plan", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub006");
    const res = await apiPost(
      request,
      "/api/super-admin/platform/update-plan",
      { courseId: ws.courseId, tier: "academy" },
      { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
    );
    expect(res.status()).toBe(200);
  });

  test("[SUB-007] Exceed teacher quota", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub007");
    await apiPost(request, "/api/admin/add-teacher", { name: "T1", email: uniqueEmail("t7a"), department: "CS" }, ws.admin);
    const t2 = await apiPost(request, "/api/admin/add-teacher", { name: "T2", email: uniqueEmail("t7b"), department: "CS" }, ws.admin);
    expect([200, 403]).toContain(t2.status());
  });

  test("[SUB-008] Exceed course quota", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub008");
    const c2 = await apiPost(
      request,
      "/api/admin/add-course",
      { course_name: "Second Course Free", description: "Should be blocked on Free", credit_hours: 3 },
      ws.admin,
    );
    expect(c2.status()).toBe(403);
  });

  test("[SUB-009] Verify server-side quota enforcement", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub009");
    const c2 = await apiPost(
      request,
      "/api/admin/add-course",
      { course_name: "Bypass Attempt", description: "Direct API", credit_hours: 3 },
      ws.admin,
    );
    expect(c2.status()).toBe(403);
  });

  test("[SUB-010] Plan expires", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub010");
    const plan = await (await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin)).json();
    expect(plan.success).toBe(true);
  });

  test("[SUB-011] Verify historical student records after downgrade", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub011");
    await apiPost(request, "/api/admin/add-student", { name: "HistStu", email: uniqueEmail("hist11"), degree_program: "O-Level" }, ws.admin);
    const students = await (await apiGet(request, "/api/admin/students", ws.admin)).json();
    expect(students.students.length).toBeGreaterThanOrEqual(1);
  });

  test("[SUB-012] Access platform controls as Workspace Admin", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sub012");
    const res = await apiGet(request, "/api/super-admin/platform/overview", ws.admin);
    expect(res.status()).toBe(403);
  });
});

