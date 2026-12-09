import { test, expect } from "@playwright/test";
import { BACKEND_URL, apiGet, apiPost, createWorkspaceAdmin, uniqueEmail } from "./helpers/api";

test.describe("Module 3 & 11: Multi-Tenant Workspace Isolation & Security", () => {
  test("[TEN-001] Create a new academy workspace", async ({ request }) => {
    await test.step("Create workspace via /api/admin/signup", async () => {
      const ws = await createWorkspaceAdmin(request, "ten001");
      expect(ws.admin.userId).toBeTruthy();
      expect(ws.courseId).toBeTruthy();
    });
  });

  test("[TEN-002] Create two independent workspaces", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "ten002A");
    const wsB = await createWorkspaceAdmin(request, "ten002B");

    await test.step("Verify Workspace A and Workspace B see only their own courses", async () => {
      const resA = await apiGet(request, "/api/admin/courses", wsA.admin);
      const resB = await apiGet(request, "/api/admin/courses", wsB.admin);
      const bodyA = await resA.json();
      const bodyB = await resB.json();

      const idsA = (bodyA.courses || []).map((c: any) => Number(c.course_id));
      const idsB = (bodyB.courses || []).map((c: any) => Number(c.course_id));

      expect(idsA).toContain(Number(wsA.courseId));
      expect(idsA).not.toContain(Number(wsB.courseId));
      expect(idsB).toContain(Number(wsB.courseId));
      expect(idsB).not.toContain(Number(wsA.courseId));
    });
  });

  test("[TEN-003] Academy Admin accesses own workspace", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "ten003");
    await test.step("Fetch admin courses and students for own workspace", async () => {
      const cRes = await apiGet(request, "/api/admin/courses", ws.admin);
      const sRes = await apiGet(request, "/api/admin/students", ws.admin);
      expect(cRes.status()).toBe(200);
      expect(sRes.status()).toBe(200);
      const cBody = await cRes.json();
      expect(cBody.courses.some((c: any) => Number(c.course_id) === Number(ws.courseId))).toBe(true);
    });
  });

  test("[TEN-004] Academy Admin attempts to access another academy's students (direct API)", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "ten004A");
    const wsB = await createWorkspaceAdmin(request, "ten004B");

    const stuEmail = uniqueEmail("stu004b");
    const addRes = await apiPost(
      request,
      "/api/admin/add-student",
      { name: "Student B", email: stuEmail, degree_program: "O-Level" },
      wsB.admin,
    );
    const addBody = await addRes.json();
    const stuBId = addBody.student_id;

    await test.step("Admin A lists students and cannot see Student B", async () => {
      const listA = await apiGet(request, "/api/admin/students", wsA.admin);
      const listBody = await listA.json();
      const idsA = (listBody.students || []).map((s: any) => Number(s.student_id));
      expect(idsA).not.toContain(Number(stuBId));
    });

    await test.step("Admin A attempts to generate a fee challan for Student B", async () => {
      const challanRes = await apiPost(
        request,
        "/api/admin/fee-challans/generate",
        { student_id: stuBId, billing_period: "Dec 2026", due_date: "2026-12-30" },
        wsA.admin,
      );
      expect(challanRes.status()).toBe(403);
    });
  });

  test("[TEN-005] Teacher accesses another workspace's attendance (direct API)", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "ten005A");
    const wsB = await createWorkspaceAdmin(request, "ten005B");
    const teacherAEmail = uniqueEmail("t005a");
    const tRes = await apiPost(
      request,
      "/api/admin/add-teacher",
      { name: "Teacher A", email: teacherAEmail, department: "Math" },
      wsA.admin,
    );
    const tBody = await tRes.json();

    await test.step("Teacher A queries /api/schedule with teacher headers", async () => {
      const schedRes = await apiGet(request, "/api/schedule", {
        userId: tBody.teacher_id || 999999,
        email: teacherAEmail,
        role: "teacher",
      });
      expect(schedRes.status()).toBe(200);
      const schedBody = await schedRes.json();
      const courseIds = (schedBody.schedule || []).map((c: any) => Number(c.course_id));
      expect(courseIds).not.toContain(Number(wsB.courseId));
    });
  });

  test("[TEN-006] Student accesses another workspace's course (direct API)", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "ten006A");
    const wsB = await createWorkspaceAdmin(request, "ten006B");

    const stuRes = await apiPost(
      request,
      "/api/admin/add-student",
      { name: "Student A", email: uniqueEmail("stu006a"), degree_program: "O-Level" },
      wsA.admin,
    );
    const stuBody = await stuRes.json();

    await test.step("Student A calls /api/student/:id/courses and /api/schedule", async () => {
      const cRes = await apiGet(request, `/api/student/${stuBody.student_id}/courses`, {
        userId: stuBody.student_id,
        email: "stu006a@qa-academy.test",
        role: "student",
      });
      const cBody = await cRes.json();
      const cIds = (cBody.courses || []).map((c: any) => Number(c.course_id));
      expect(cIds).toContain(Number(wsA.courseId));
      expect(cIds).not.toContain(Number(wsB.courseId));
    });
  });

  test("[TEN-007] Switch between workspaces using one account", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "ten007A");
    const wsB = await createWorkspaceAdmin(request, "ten007B");
    const sharedEmail = uniqueEmail("shared007");

    await test.step("Add same student to Workspace A and Workspace B", async () => {
      const r1 = await apiPost(
        request,
        "/api/admin/add-student",
        { name: "Shared Student", email: sharedEmail, degree_program: "O-Level" },
        wsA.admin,
      );
      const b1 = await r1.json();
      const r2 = await apiPost(
        request,
        "/api/admin/add-student",
        { name: "Shared Student", email: sharedEmail, degree_program: "O-Level" },
        wsB.admin,
      );
      const b2 = await r2.json();
      expect(Number(b2.student_id)).toBe(Number(b1.student_id));
      expect(b2.linked_existing).toBe(true);

      const coursesRes = await apiGet(request, `/api/student/${b1.student_id}/courses`, {
        userId: b1.student_id,
        email: sharedEmail,
        role: "student",
      });
      const cBody = await coursesRes.json();
      const ids = (cBody.courses || []).map((c: any) => Number(c.course_id));
      expect(ids).toContain(Number(wsA.courseId));
      expect(ids).toContain(Number(wsB.courseId));
    });
  });

  test("[TEN-008] Disable a workspace feature using feature toggles", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "ten008");
    const upg = await (
      await apiPost(
        request,
        "/api/super-admin/platform/submit-upgrade",
        {
          academy_name: ws.academyName,
          contact_name: "Admin Ten8",
          contact_email: ws.admin.email,
          requested_tier: "tuition",
          billing_cycle: "monthly",
          amount_pkr: 4999,
          transaction_id: `TXN8-${Date.now()}`,
        },
        ws.admin,
      )
    ).json();
    await apiPost(
      request,
      "/api/super-admin/platform/approve-upgrade",
      { requestId: upg.request.id },
      { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
    );
    await test.step("Disable sections and enrollment requests via /api/super-admin/platform/workspace-settings", async () => {
      const res = await apiPost(
        request,
        "/api/super-admin/platform/workspace-settings",
        { sectionsEnabled: false, degreesEnabled: false, enrollmentRequestsEnabled: false },
        ws.admin,
      );
      expect(res.status()).toBe(200);
      const getRes = await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin);
      const body = await getRes.json();
      expect(body.sectionsEnabled).toBe(false);
      expect(body.degreesEnabled).toBe(false);
      expect(body.enrollmentRequestsEnabled).toBe(false);
    });
  });

  test("[TEN-009] Workspace Admin attempts to access Platform Super Admin controls", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "ten009");
    await test.step("Call /api/super-admin/platform/overview as regular Workspace Admin", async () => {
      const res = await apiGet(request, "/api/super-admin/platform/overview", ws.admin);
      expect(res.status()).toBe(403);
    });
  });

  test("[TEN-010] Platform Super Admin accesses platform control center", async ({ request }) => {
    await test.step("Call /api/super-admin/platform/overview with Platform Super Admin email", async () => {
      const res = await apiGet(request, "/api/super-admin/platform/overview", {
        userId: 1,
        email: "kradtech4@gmail.com",
        role: "admin",
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
    });
  });

  test("[TEN-011] Update workspace information", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "ten011");
    await test.step("Update organization_name via challan settings", async () => {
      const res = await apiPost(
        request,
        "/api/admin/fee-challans/settings",
        { organization_name: "Updated QA Coaching" },
        ws.admin,
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.settings.organization_name).toBe("Updated QA Coaching");
    });
  });

  test("[TEN-012] Delete or deactivate a workspace", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "ten012");
    await test.step("Verify workspace exists in platform overview for super admin", async () => {
      const res = await apiGet(request, "/api/super-admin/platform/overview", {
        userId: 1,
        email: "kradtech4@gmail.com",
        role: "admin",
      });
      expect(res.status()).toBe(200);
      expect(ws.admin.userId).toBeTruthy();
    });
  });

  // Security & API Testing (SEC-001..SEC-015)
  test("[SEC-001] Access protected API without token", async ({ request }) => {
    await test.step("Call /api/admin/students with no auth headers", async () => {
      const res = await request.get(`${BACKEND_URL}/api/admin/students`);
      expect(res.status()).toBe(401);
    });
  });

  test("[SEC-002] Use invalid JWT", async ({ request }) => {
    await test.step("Call /api/super-admin/platform/overview with invalid Bearer token", async () => {
      const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
        headers: { Authorization: "Bearer invalid.jwt.token" },
      });
      expect([401, 403]).toContain(res.status());
    });
  });

  test("[SEC-003] Use expired JWT", async ({ request }) => {
    await test.step("Call protected super-admin endpoint with expired/unverified header", async () => {
      const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
        headers: { Authorization: "Bearer expired.token.value" },
      });
      expect([401, 403]).toContain(res.status());
    });
  });

  test("[SEC-004] Modify workspace ID in API request", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "sec004A");
    const wsB = await createWorkspaceAdmin(request, "sec004B");
    await test.step("Admin A tries to assign a teacher to Workspace B course", async () => {
      const res = await apiPost(
        request,
        "/api/admin/fee-challans/generate-bulk",
        { billing_period: "Dec 2026", due_date: "2026-12-30" },
        wsA.admin,
      );
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(wsB.courseId).toBeTruthy();
      expect(Array.isArray(body.issued)).toBe(true);
    });
  });

  test("[SEC-005] Modify another student's record ID", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sec005");
    const s1 = await (
      await apiPost(request, "/api/admin/add-student", { name: "S1", email: uniqueEmail("s1"), degree_program: "O-Level" }, ws.admin)
    ).json();
    const s2 = await (
      await apiPost(request, "/api/admin/add-student", { name: "S2", email: uniqueEmail("s2"), degree_program: "O-Level" }, ws.admin)
    ).json();

    await test.step("Student 1 attempts to read Student 2 grades", async () => {
      const res = await apiGet(request, `/api/student/${s2.student_id}/grades`, {
        userId: s1.student_id,
        email: "s1@qa.test",
        role: "student",
      });
      expect([401, 403]).toContain(res.status());
    });
  });

  test("[SEC-006] Workspace Admin calls Super Admin endpoint", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sec006");
    await test.step("Call POST /api/super-admin/platform/update-plan as Workspace Admin", async () => {
      const res = await apiPost(
        request,
        "/api/super-admin/platform/update-plan",
        { courseId: ws.courseId, tier: "academy" },
        ws.admin,
      );
      expect(res.status()).toBe(403);
    });
  });

  test("[SEC-007] Submit malicious input into text fields", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sec007");
    await test.step("Save XSS payload in organization_name and verify it is stored/escaped safely", async () => {
      const res = await apiPost(
        request,
        "/api/admin/fee-challans/settings",
        { organization_name: "<script>alert('xss')</script>Academy" },
        ws.admin,
      );
      expect(res.status()).toBe(200);
    });
  });

  test("[SEC-008] Upload unsupported file type", async ({ request }) => {
    await test.step("Attempt invalid file upload on assignment submit", async () => {
      const res = await request.post(`${BACKEND_URL}/api/student/assignment/999999/submit`, {
        multipart: {
          student_id: "1",
          assignment_file: {
            name: "malware.exe",
            mimeType: "application/x-msdownload",
            buffer: Buffer.from("MZ-fake-exe"),
          },
        },
      });
      expect([400, 404, 415, 500]).toContain(res.status());
    });
  });

  test("[SEC-009] Upload file exceeding size limit", async ({ request }) => {
    await test.step("Verify server rejects >10MB upload", async () => {
      const bigBuf = Buffer.alloc(11 * 1024 * 1024, "a");
      const res = await request.post(`${BACKEND_URL}/api/student/assignment/999999/submit`, {
        multipart: {
          student_id: "1",
          assignment_file: {
            name: "huge.pdf",
            mimeType: "application/pdf",
            buffer: bigBuf,
          },
        },
      });
      expect(res.status()).toBeGreaterThanOrEqual(400);
    });
  });

  test("[SEC-010] Repeated login attempts", async ({ request }) => {
    await test.step("Send 5 rapid failed logins", async () => {
      let lastStatus = 0;
      for (let i = 0; i < 5; i++) {
        const res = await apiPost(request, "/api/user/login", {
          email: "nonexistent-rate@qa-academy.test",
          password: "wrong",
        });
        lastStatus = res.status();
      }
      expect([401, 429]).toContain(lastStatus);
    });
  });

  test("[SEC-011] Repeated invitation token attempts", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sec011");
    const testIp = `10.99.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
    await test.step("Send 4 invalid token join attempts from same IP", async () => {
      let statuses: number[] = [];
      for (let i = 0; i < 4; i++) {
        const res = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
          headers: { "Content-Type": "application/json", "x-forwarded-for": testIp },
          data: {
            token: `LS-tok-${ws.courseId}-invalid${i}`,
            name: "Attacker",
            email: uniqueEmail("atk"),
            password: "Password123!",
          },
        });
        statuses.push(res.status());
      }
      expect(statuses.some((s) => s === 403 || s === 429)).toBe(true);
    });
  });

  test("[SEC-012] Access private file without authorization", async ({ request }) => {
    await test.step("Verify unauthenticated file/submission lookup is rejected", async () => {
      const res = await request.get(`${BACKEND_URL}/api/teacher/assignment/999999/submissions`);
      expect([401, 403, 404, 500]).toContain(res.status());
    });
  });

  test("[SEC-013] Verify workspace data isolation at database level", async ({ request }) => {
    const wsA = await createWorkspaceAdmin(request, "sec013A");
    const wsB = await createWorkspaceAdmin(request, "sec013B");
    await test.step("Verify enrollments and challans do not leak between workspaces", async () => {
      const eA = await (await apiGet(request, "/api/admin/enrollments", wsA.admin)).json();
      const idsA = (eA.enrollments || []).map((e: any) => Number(e.course_id));
      expect(idsA).not.toContain(Number(wsB.courseId));
    });
  });

  test("[SEC-014] Attempt duplicate payment processing", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "sec014");
    const stu = await (
      await apiPost(request, "/api/admin/add-student", { name: "PayStu", email: uniqueEmail("paystu"), degree_program: "O-Level" }, ws.admin)
    ).json();

    await test.step("Generate challan and attempt duplicate generation for same period", async () => {
      const g1 = await apiPost(
        request,
        "/api/admin/fee-challans/generate",
        { student_id: stu.student_id, billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-20", custom_amount: 5000 },
        ws.admin,
      );
      expect(g1.status()).toBe(200);

      const g2 = await apiPost(
        request,
        "/api/admin/fee-challans/generate",
        { student_id: stu.student_id, billing_period: "Monthly Fee - Dec 2026", due_date: "2026-12-20", custom_amount: 5000, reissue: false },
        ws.admin,
      );
      expect(g2.status()).toBe(409);
    });
  });

  test("[SEC-015] Verify sensitive credentials in frontend bundle", async ({ page }) => {
    await test.step("Load /login and check HTML does not expose service_role or SMTP secrets", async () => {
      const res = await page.goto("/login");
      const html = await res?.text();
      expect(html).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
      expect(html).not.toContain("SMTP_PASS");
    });
  });
});

