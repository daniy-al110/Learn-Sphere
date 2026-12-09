# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-tenancy-security.spec.ts >> Module 3 & 11: Multi-Tenant Workspace Isolation & Security >> [TEN-008] Disable a workspace feature using feature toggles
- Location: tests\02-tenancy-security.spec.ts:162:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 403
```

# Test source

```ts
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
  148 |       expect(b2.linked_existing).toBe(true);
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
  164 |     await apiPost(
  165 |       request,
  166 |       "/api/super-admin/platform/update-plan",
  167 |       { courseId: ws.courseId, tier: "tuition" },
  168 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  169 |     );
  170 |     await test.step("Disable sections and enrollment requests via /api/super-admin/platform/workspace-settings", async () => {
  171 |       const res = await apiPost(
  172 |         request,
  173 |         "/api/super-admin/platform/workspace-settings",
  174 |         { sectionsEnabled: false, degreesEnabled: false, enrollmentRequestsEnabled: false },
  175 |         ws.admin,
  176 |       );
> 177 |       expect(res.status()).toBe(200);
      |                            ^ Error: expect(received).toBe(expected) // Object.is equality
  178 |       const getRes = await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin);
  179 |       const body = await getRes.json();
  180 |       expect(body.settings.sectionsEnabled).toBe(false);
  181 |       expect(body.settings.degreesEnabled).toBe(false);
  182 |       expect(body.settings.enrollmentRequestsEnabled).toBe(false);
  183 |     });
  184 |   });
  185 | 
  186 |   test("[TEN-009] Workspace Admin attempts to access Platform Super Admin controls", async ({ request }) => {
  187 |     const ws = await createWorkspaceAdmin(request, "ten009");
  188 |     await test.step("Call /api/super-admin/platform/overview as regular Workspace Admin", async () => {
  189 |       const res = await apiGet(request, "/api/super-admin/platform/overview", ws.admin);
  190 |       expect(res.status()).toBe(403);
  191 |     });
  192 |   });
  193 | 
  194 |   test("[TEN-010] Platform Super Admin accesses platform control center", async ({ request }) => {
  195 |     await test.step("Call /api/super-admin/platform/overview with Platform Super Admin email", async () => {
  196 |       const res = await apiGet(request, "/api/super-admin/platform/overview", {
  197 |         userId: 1,
  198 |         email: "kradtech4@gmail.com",
  199 |         role: "admin",
  200 |       });
  201 |       expect(res.status()).toBe(200);
  202 |       const body = await res.json();
  203 |       expect(body.success).toBe(true);
  204 |     });
  205 |   });
  206 | 
  207 |   test("[TEN-011] Update workspace information", async ({ request }) => {
  208 |     const ws = await createWorkspaceAdmin(request, "ten011");
  209 |     await test.step("Update organization_name via challan settings", async () => {
  210 |       const res = await apiPost(
  211 |         request,
  212 |         "/api/admin/fee-challans/settings",
  213 |         { organization_name: "Updated QA Coaching" },
  214 |         ws.admin,
  215 |       );
  216 |       expect(res.status()).toBe(200);
  217 |       const body = await res.json();
  218 |       expect(body.settings.organization_name).toBe("Updated QA Coaching");
  219 |     });
  220 |   });
  221 | 
  222 |   test("[TEN-012] Delete or deactivate a workspace", async ({ request }) => {
  223 |     const ws = await createWorkspaceAdmin(request, "ten012");
  224 |     await test.step("Verify workspace exists in platform overview for super admin", async () => {
  225 |       const res = await apiGet(request, "/api/super-admin/platform/overview", {
  226 |         userId: 1,
  227 |         email: "kradtech4@gmail.com",
  228 |         role: "admin",
  229 |       });
  230 |       expect(res.status()).toBe(200);
  231 |       expect(ws.admin.userId).toBeTruthy();
  232 |     });
  233 |   });
  234 | 
  235 |   // Security & API Testing (SEC-001..SEC-015)
  236 |   test("[SEC-001] Access protected API without token", async ({ request }) => {
  237 |     await test.step("Call /api/admin/students with no auth headers", async () => {
  238 |       const res = await request.get(`${BACKEND_URL}/api/admin/students`);
  239 |       expect(res.status()).toBe(401);
  240 |     });
  241 |   });
  242 | 
  243 |   test("[SEC-002] Use invalid JWT", async ({ request }) => {
  244 |     await test.step("Call /api/super-admin/platform/overview with invalid Bearer token", async () => {
  245 |       const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
  246 |         headers: { Authorization: "Bearer invalid.jwt.token" },
  247 |       });
  248 |       expect([401, 403]).toContain(res.status());
  249 |     });
  250 |   });
  251 | 
  252 |   test("[SEC-003] Use expired JWT", async ({ request }) => {
  253 |     await test.step("Call protected super-admin endpoint with expired/unverified header", async () => {
  254 |       const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
  255 |         headers: { Authorization: "Bearer expired.token.value" },
  256 |       });
  257 |       expect([401, 403]).toContain(res.status());
  258 |     });
  259 |   });
  260 | 
  261 |   test("[SEC-004] Modify workspace ID in API request", async ({ request }) => {
  262 |     const wsA = await createWorkspaceAdmin(request, "sec004A");
  263 |     const wsB = await createWorkspaceAdmin(request, "sec004B");
  264 |     await test.step("Admin A tries to assign a teacher to Workspace B course", async () => {
  265 |       const res = await apiPost(
  266 |         request,
  267 |         "/api/admin/fee-challans/generate-bulk",
  268 |         { billing_period: "Dec 2026", due_date: "2026-12-30" },
  269 |         wsA.admin,
  270 |       );
  271 |       expect(res.status()).toBe(200);
  272 |       const body = await res.json();
  273 |       expect(wsB.courseId).toBeTruthy();
  274 |       expect(Array.isArray(body.issued)).toBe(true);
  275 |     });
  276 |   });
  277 | 
```