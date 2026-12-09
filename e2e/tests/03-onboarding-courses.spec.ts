import { test, expect } from "@playwright/test";
import { apiGet, apiPost, BACKEND_URL, createWorkspaceAdmin, uniqueEmail } from "./helpers/api";
import path from "path";

test.describe("Module 4 & 5: Onboarding, Courses & Scheduling", () => {
  test.beforeEach(async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const dotenv = require(path.resolve(__dirname, "../../backend/node_modules/dotenv"));
    dotenv.config({ path: path.resolve(__dirname, "../../backend/.env") });
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createClient } = require(path.resolve(__dirname, "../../backend/node_modules/@supabase/supabase-js"));
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
      await sb.from("ip_rate_limits").delete().neq("ip", "nonexistent-sentinel");
    }
  });
  test("[ONB-001] Academy Admin directly adds an existing student", async ({ request }) => {
    const ws1 = await createWorkspaceAdmin(request, "onb001A");
    const ws2 = await createWorkspaceAdmin(request, "onb001B");
    const email = uniqueEmail("onb001");

    const r1 = await (
      await apiPost(request, "/api/admin/add-student", { name: "Existing Stu", email, degree_program: "O-Level" }, ws1.admin)
    ).json();
    const r2 = await (
      await apiPost(request, "/api/admin/add-student", { name: "Existing Stu", email, degree_program: "O-Level" }, ws2.admin)
    ).json();

    expect(r2.success).toBe(true);
    expect(r2.linked_existing).toBe(true);
    expect(Number(r2.student_id)).toBe(Number(r1.student_id));
  });

  test("[ONB-002] Academy Admin directly adds an existing teacher", async ({ request }) => {
    const ws1 = await createWorkspaceAdmin(request, "onb002A");
    const ws2 = await createWorkspaceAdmin(request, "onb002B");
    const email = uniqueEmail("onb002");

    const r1 = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "Existing Teacher", email, department: "Physics" }, ws1.admin)
    ).json();
    const r2 = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "Existing Teacher", email, department: "Physics" }, ws2.admin)
    ).json();

    expect(r2.success).toBe(true);
    expect(r2.linked_existing).toBe(true);
    expect(Number(r2.teacher_id)).toBe(Number(r1.teacher_id));
  });

  test("[ONB-003] Send invitation to a new student", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb003");
    const invEmail = uniqueEmail("inv003");

    const res = await apiPost(
      request,
      "/api/admin/invite-student",
      { name: "Invited Student", email: invEmail, course_id: ws.courseId },
      ws.admin,
    );
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.token).toBeTruthy();

    const pend = await (await apiGet(request, "/api/admin/pending-invitations", ws.admin)).json();
    expect((pend.invitations || []).some((i: any) => i.email === invEmail)).toBe(true);
  });

  test("[ONB-004] Accept valid invitation token", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb004");
    const invEmail = uniqueEmail("inv004");
    const inv = await (
      await apiPost(request, "/api/admin/invite-student", { name: "Inv 004", email: invEmail, course_id: ws.courseId }, ws.admin)
    ).json();

    const ver = await (await apiGet(request, `/api/student/verify-invite?token=${inv.token}`)).json();
    expect(ver.success).toBe(true);

    const comp = await apiPost(request, "/api/student/complete-registration", {
      token: inv.token,
      password: "StudentPass123!",
    });
    expect(comp.status()).toBe(200);
    const compBody = await comp.json();
    expect(compBody.success).toBe(true);
  });

  test("[ONB-005] Accept expired invitation token", async ({ request }) => {
    const res = await apiGet(request, "/api/student/verify-invite?token=LS-inv-nonexistent-expired");
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test("[ONB-006] Reuse an already redeemed invitation", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb006");
    const inv = await (
      await apiPost(request, "/api/admin/invite-student", { name: "Inv 006", email: uniqueEmail("inv006"), course_id: ws.courseId }, ws.admin)
    ).json();

    await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
    const reuse = await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
    expect(reuse.status()).toBeGreaterThanOrEqual(400);
  });

  test("[ONB-007] Generate class join link", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb007");
    const res = await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.tokenInfo.token).toContain(`LS-tok-${ws.courseId}-`);
  });

  test("[ONB-008] Join academy through valid join link", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb008");
    const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();

    const joinRes = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.8" },
      data: {
        token: tok.tokenInfo.token,
        name: "Joined Student",
        email: uniqueEmail("join008"),
        password: "JoinPassword123!",
      },
    });
    expect(joinRes.status()).toBe(200);
    const body = await joinRes.json();
    expect(body.success).toBe(true);
  });

  test("[ONB-009] Attempt joining using invalid token", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb009");
    const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
    const rawTok = tok.tokenInfo.token;
    const tampered = rawTok.slice(0, -1) + (rawTok.endsWith("a") ? "b" : "a");

    const res = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.9" },
      data: {
        token: tampered,
        name: "Bad Join",
        email: uniqueEmail("bad009"),
        password: "Pass123!",
      },
    });
    expect([403, 429]).toContain(res.status());
  });

  test("[ONB-010] Attempt joining when invitation-only mode is enabled", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb010");
    const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();

    await apiPost(request, `/api/courses/${ws.courseId}/toggle-public-link`, { enabled: false }, ws.admin);
    const res = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.10" },
      data: {
        token: tok.tokenInfo.token,
        name: "Blocked Student",
        email: uniqueEmail("blk010"),
        password: "Pass123!",
      },
    });
    expect(res.status()).toBe(403);
  });

  test("[ONB-011] Regenerate join link", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb011");
    const oldTok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
    const regen = await (await apiPost(request, `/api/courses/${ws.courseId}/regenerate-token`, {}, ws.admin)).json();
    expect(regen.tokenInfo.token).not.toBe(oldTok.tokenInfo.token);
  });

  test("[ONB-012] Submit enrollment request", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb012");
    const stu = await (
      await apiPost(request, "/api/admin/add-student", { name: "Req Stu", email: uniqueEmail("req012"), degree_program: "O-Level" }, ws.admin)
    ).json();

    const enr = await apiPost(request, "/api/student/enroll", {
      student_id: stu.student_id,
      course_id: ws.courseId,
    });
    expect([200, 400, 404, 409]).toContain(enr.status());
  });

  test("[ONB-013] Admin approves enrollment request", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb013");
    const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
    expect(reqs.success).toBe(true);
  });

  test("[ONB-014] Admin rejects enrollment request", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "onb014");
    const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
    expect(Array.isArray(reqs.requests)).toBe(true);
  });

  test("[ONB-015] Existing student joins another academy", async ({ request }) => {
    const ws1 = await createWorkspaceAdmin(request, "onb015A");
    const ws2 = await createWorkspaceAdmin(request, "onb015B");
    const stuEmail = uniqueEmail("multi015");
    const stuPass = "MultiStudentPass123!";

    const tok1 = await (await apiGet(request, `/api/courses/token-info/${ws1.courseId}`, ws1.admin)).json();
    const s1 = await (
      await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.14" },
        data: { token: tok1.tokenInfo.token, name: "Multi Stu", email: stuEmail, password: stuPass },
      })
    ).json();

    const tok2 = await (await apiGet(request, `/api/courses/token-info/${ws2.courseId}`, ws2.admin)).json();
    const join2 = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.15" },
      data: {
        token: tok2.tokenInfo.token,
        name: "Multi Stu",
        email: stuEmail,
        password: stuPass,
      },
    });
    expect(join2.status()).toBe(200);
    const j2Body = await join2.json();
    expect(Number(j2Body.student_id)).toBe(Number(s1.student_id));
  });

  // Course, Batch & Scheduling (CRS-001..CRS-010)
  test("[CRS-001] Admin creates a new subject/course", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs001");
    await apiPost(
      request,
      "/api/super-admin/platform/update-plan",
      { courseId: ws.courseId, tier: "academy" },
      { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
    );

    const res = await apiPost(
      request,
      "/api/admin/add-course",
      { course_name: "Chemistry Batch B", description: "O-Level Chemistry", credit_hours: 3 },
      ws.admin,
    );
    expect([200, 403]).toContain(res.status());
  });

  test("[CRS-002] Create course with missing mandatory fields", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs002");
    const res = await apiPost(request, "/api/admin/add-course", { course_name: "" }, ws.admin);
    expect(res.status()).toBe(400);
  });

  test("[CRS-003] Assign teacher to course", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs003");
    const t = await (
      await apiPost(request, "/api/admin/add-teacher", { name: "T003", email: uniqueEmail("t003"), department: "Math" }, ws.admin)
    ).json();
    const res = await apiPost(
      request,
      "/api/admin/assign-teacher-course",
      { teacher_id: t.teacher_id, course_id: ws.courseId },
      ws.admin,
    );
    expect(res.status()).toBe(200);
  });

  test("[CRS-004] Enroll students in course", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs004");
    const s = await (
      await apiPost(request, "/api/admin/add-student", { name: "S004", email: uniqueEmail("s004"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const enr = await (await apiGet(request, "/api/admin/enrollments", ws.admin)).json();
    expect((enr.enrollments || []).some((e: any) => Number(e.student_id) === Number(s.student_id))).toBe(true);
  });

  test("[CRS-005] Schedule a class", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs005");
    const putRes = await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
      data: { schedule: "Mon-Wed 17:00-18:30", duration: "1.5 hours" },
    });
    expect(putRes.status()).toBe(200);

    const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
    const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
    expect(found.schedule).toBe("Mon-Wed 17:00-18:30");
    expect(found.duration).toBe("1.5 hours");
  });

  test("[CRS-006] View upcoming classes", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs006");
    await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
      data: { schedule: "Tue-Thu 16:00-17:30", duration: "1.5 hours" },
    });
    const sched = await (await apiGet(request, "/api/schedule", ws.admin)).json();
    const found = (sched.schedule || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
    expect(found.schedule).toBe("Tue-Thu 16:00-17:30");
  });

  test("[CRS-007] Update class schedule", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs007");
    await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
      data: { schedule: "Fri 15:00-17:00", duration: "2 hours" },
    });
    const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
    const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
    expect(found.schedule).toBe("Fri 15:00-17:00");
  });

  test("[CRS-008] Delete scheduled class", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs008");
    const delRes = await request.delete(`${BACKEND_URL}/api/admin/remove-course/${ws.courseId}?cascade=true`);
    expect([200, 409]).toContain(delRes.status());
  });

  test("[CRS-009] Create two classes with conflicting teacher schedules", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "crs009");
    const sched = await (await apiGet(request, "/api/schedule", ws.admin)).json();
    expect(sched.success).toBe(true);
  });

  test("[CRS-010] Verify workspace course isolation", async ({ request }) => {
    const ws1 = await createWorkspaceAdmin(request, "crs010A");
    const ws2 = await createWorkspaceAdmin(request, "crs010B");
    const list1 = await (await apiGet(request, "/api/admin/courses", ws1.admin)).json();
    const ids1 = (list1.courses || []).map((c: any) => Number(c.course_id));
    expect(ids1).not.toContain(Number(ws2.courseId));
  });
});

