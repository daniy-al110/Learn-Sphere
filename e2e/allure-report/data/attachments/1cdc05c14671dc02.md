# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-tenancy-security.spec.ts >> Module 3 & 11: Multi-Tenant Workspace Isolation & Security >> [TEN-007] Switch between workspaces using one account
- Location: tests\02-tenancy-security.spec.ts:127:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: undefined
```

# Test source

```ts
  48  | 
  49  |     const stuEmail = uniqueEmail("stu004b");
  50  |     const addRes = await apiPost(
  51  |       request,
  52  |       "/api/admin/add-student",
  53  |       { name: "Student B", email: stuEmail, degree_program: "O-Level" },
  54  |       wsB.admin,
  55  |     );
  56  |     const addBody = await addRes.json();
  57  |     const stuBId = addBody.student_id;
  58  | 
  59  |     await test.step("Admin A lists students and cannot see Student B", async () => {
  60  |       const listA = await apiGet(request, "/api/admin/students", wsA.admin);
  61  |       const listBody = await listA.json();
  62  |       const idsA = (listBody.students || []).map((s: any) => Number(s.student_id));
  63  |       expect(idsA).not.toContain(Number(stuBId));
  64  |     });
  65  | 
  66  |     await test.step("Admin A attempts to generate a fee challan for Student B", async () => {
  67  |       const challanRes = await apiPost(
  68  |         request,
  69  |         "/api/admin/fee-challans/generate",
  70  |         { student_id: stuBId, billing_period: "Dec 2026", due_date: "2026-12-30" },
  71  |         wsA.admin,
  72  |       );
  73  |       expect(challanRes.status()).toBe(403);
  74  |     });
  75  |   });
  76  | 
  77  |   test("[TEN-005] Teacher accesses another workspace's attendance (direct API)", async ({ request }) => {
  78  |     const wsA = await createWorkspaceAdmin(request, "ten005A");
  79  |     const wsB = await createWorkspaceAdmin(request, "ten005B");
  80  |     const teacherAEmail = uniqueEmail("t005a");
  81  |     const tRes = await apiPost(
  82  |       request,
  83  |       "/api/admin/add-teacher",
  84  |       { name: "Teacher A", email: teacherAEmail, department: "Math" },
  85  |       wsA.admin,
  86  |     );
  87  |     const tBody = await tRes.json();
  88  | 
  89  |     await test.step("Teacher A queries /api/schedule with teacher headers", async () => {
  90  |       const schedRes = await apiGet(request, "/api/schedule", {
  91  |         userId: tBody.teacher_id || 999999,
  92  |         email: teacherAEmail,
  93  |         role: "teacher",
  94  |       });
  95  |       expect(schedRes.status()).toBe(200);
  96  |       const schedBody = await schedRes.json();
  97  |       const courseIds = (schedBody.schedule || []).map((c: any) => Number(c.course_id));
  98  |       expect(courseIds).not.toContain(Number(wsB.courseId));
  99  |     });
  100 |   });
  101 | 
  102 |   test("[TEN-006] Student accesses another workspace's course (direct API)", async ({ request }) => {
  103 |     const wsA = await createWorkspaceAdmin(request, "ten006A");
  104 |     const wsB = await createWorkspaceAdmin(request, "ten006B");
  105 | 
  106 |     const stuRes = await apiPost(
  107 |       request,
  108 |       "/api/admin/add-student",
  109 |       { name: "Student A", email: uniqueEmail("stu006a"), degree_program: "O-Level" },
  110 |       wsA.admin,
  111 |     );
  112 |     const stuBody = await stuRes.json();
  113 | 
  114 |     await test.step("Student A calls /api/student/:id/courses and /api/schedule", async () => {
  115 |       const cRes = await apiGet(request, `/api/student/${stuBody.student_id}/courses`, {
  116 |         userId: stuBody.student_id,
  117 |         email: "stu006a@qa-academy.test",
  118 |         role: "student",
  119 |       });
  120 |       const cBody = await cRes.json();
  121 |       const cIds = (cBody.courses || []).map((c: any) => Number(c.course_id));
  122 |       expect(cIds).toContain(Number(wsA.courseId));
  123 |       expect(cIds).not.toContain(Number(wsB.courseId));
  124 |     });
  125 |   });
  126 | 
  127 |   test("[TEN-007] Switch between workspaces using one account", async ({ request }) => {
  128 |     const wsA = await createWorkspaceAdmin(request, "ten007A");
  129 |     const wsB = await createWorkspaceAdmin(request, "ten007B");
  130 |     const sharedEmail = uniqueEmail("shared007");
  131 | 
  132 |     await test.step("Add same student to Workspace A and Workspace B", async () => {
  133 |       const r1 = await apiPost(
  134 |         request,
  135 |         "/api/admin/add-student",
  136 |         { name: "Shared Student", email: sharedEmail, degree_program: "O-Level" },
  137 |         wsA.admin,
  138 |       );
  139 |       const b1 = await r1.json();
  140 |       const r2 = await apiPost(
  141 |         request,
  142 |         "/api/admin/add-student",
  143 |         { name: "Shared Student", email: sharedEmail, degree_program: "O-Level" },
  144 |         wsB.admin,
  145 |       );
  146 |       const b2 = await r2.json();
  147 |       expect(Number(b2.student_id)).toBe(Number(b1.student_id));
> 148 |       expect(b2.linked_existing).toBe(true);
      |                                  ^ Error: expect(received).toBe(expected) // Object.is equality
  149 | 
  150 |       const coursesRes = await apiGet(request, `/api/student/${b1.student_id}/courses`, {
  151 |         userId: b1.student_id,
  152 |         email: sharedEmail,
  153 |         role: "student",
  154 |       });
  155 |       const cBody = await coursesRes.json();
  156 |       const ids = (cBody.courses || []).map((c: any) => Number(c.course_id));
  157 |       expect(ids).toContain(Number(wsA.courseId));
  158 |       expect(ids).toContain(Number(wsB.courseId));
  159 |     });
  160 |   });
  161 | 
  162 |   test("[TEN-008] Disable a workspace feature using feature toggles", async ({ request }) => {
  163 |     const ws = await createWorkspaceAdmin(request, "ten008");
  164 |     await test.step("Disable sections and enrollment requests via /api/admin/config", async () => {
  165 |       const res = await apiPost(
  166 |         request,
  167 |         "/api/admin/config",
  168 |         { sectionsEnabled: false, degreesEnabled: false, enrollmentRequestsEnabled: false },
  169 |         ws.admin,
  170 |       );
  171 |       expect(res.status()).toBe(200);
  172 |       const getRes = await apiGet(request, "/api/admin/config", ws.admin);
  173 |       const body = await getRes.json();
  174 |       expect(body.sectionsEnabled).toBe(false);
  175 |       expect(body.degreesEnabled).toBe(false);
  176 |       expect(body.enrollmentRequestsEnabled).toBe(false);
  177 |     });
  178 |   });
  179 | 
  180 |   test("[TEN-009] Workspace Admin attempts to access Platform Super Admin controls", async ({ request }) => {
  181 |     const ws = await createWorkspaceAdmin(request, "ten009");
  182 |     await test.step("Call /api/super-admin/platform/overview as regular Workspace Admin", async () => {
  183 |       const res = await apiGet(request, "/api/super-admin/platform/overview", ws.admin);
  184 |       expect(res.status()).toBe(403);
  185 |     });
  186 |   });
  187 | 
  188 |   test("[TEN-010] Platform Super Admin accesses platform control center", async ({ request }) => {
  189 |     await test.step("Call /api/super-admin/platform/overview with Platform Super Admin email", async () => {
  190 |       const res = await apiGet(request, "/api/super-admin/platform/overview", {
  191 |         userId: 1,
  192 |         email: "kradtech4@gmail.com",
  193 |         role: "admin",
  194 |       });
  195 |       expect(res.status()).toBe(200);
  196 |       const body = await res.json();
  197 |       expect(body.success).toBe(true);
  198 |     });
  199 |   });
  200 | 
  201 |   test("[TEN-011] Update workspace information", async ({ request }) => {
  202 |     const ws = await createWorkspaceAdmin(request, "ten011");
  203 |     await test.step("Update organization_name via challan settings", async () => {
  204 |       const res = await apiPost(
  205 |         request,
  206 |         "/api/admin/fee-challans/settings",
  207 |         { organization_name: "Updated QA Coaching" },
  208 |         ws.admin,
  209 |       );
  210 |       expect(res.status()).toBe(200);
  211 |       const body = await res.json();
  212 |       expect(body.settings.organization_name).toBe("Updated QA Coaching");
  213 |     });
  214 |   });
  215 | 
  216 |   test("[TEN-012] Delete or deactivate a workspace", async ({ request }) => {
  217 |     const ws = await createWorkspaceAdmin(request, "ten012");
  218 |     await test.step("Verify workspace exists in platform overview for super admin", async () => {
  219 |       const res = await apiGet(request, "/api/super-admin/platform/overview", {
  220 |         userId: 1,
  221 |         email: "kradtech4@gmail.com",
  222 |         role: "admin",
  223 |       });
  224 |       expect(res.status()).toBe(200);
  225 |       expect(ws.admin.userId).toBeTruthy();
  226 |     });
  227 |   });
  228 | 
  229 |   // Security & API Testing (SEC-001..SEC-015)
  230 |   test("[SEC-001] Access protected API without token", async ({ request }) => {
  231 |     await test.step("Call /api/admin/students with no auth headers", async () => {
  232 |       const res = await request.get(`${BACKEND_URL}/api/admin/students`);
  233 |       expect(res.status()).toBe(401);
  234 |     });
  235 |   });
  236 | 
  237 |   test("[SEC-002] Use invalid JWT", async ({ request }) => {
  238 |     await test.step("Call /api/super-admin/platform/overview with invalid Bearer token", async () => {
  239 |       const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
  240 |         headers: { Authorization: "Bearer invalid.jwt.token" },
  241 |       });
  242 |       expect([401, 403]).toContain(res.status());
  243 |     });
  244 |   });
  245 | 
  246 |   test("[SEC-003] Use expired JWT", async ({ request }) => {
  247 |     await test.step("Call protected super-admin endpoint with expired/unverified header", async () => {
  248 |       const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
```