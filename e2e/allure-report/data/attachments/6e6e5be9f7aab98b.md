# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-tenancy-security.spec.ts >> Module 3 & 11: Multi-Tenant Workspace Isolation & Security >> [TEN-008] Disable a workspace feature using feature toggles
- Location: tests\02-tenancy-security.spec.ts:162:3

# Error details

```
TypeError: Cannot read properties of undefined (reading 'sectionsEnabled')
```

# Test source

```ts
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
  164 |     const upg = await (
  165 |       await apiPost(
  166 |         request,
  167 |         "/api/super-admin/platform/submit-upgrade",
  168 |         {
  169 |           academy_name: ws.academyName,
  170 |           contact_name: "Admin Ten8",
  171 |           contact_email: ws.admin.email,
  172 |           requested_tier: "tuition",
  173 |           billing_cycle: "monthly",
  174 |           amount_pkr: 4999,
  175 |           transaction_id: `TXN8-${Date.now()}`,
  176 |         },
  177 |         ws.admin,
  178 |       )
  179 |     ).json();
  180 |     await apiPost(
  181 |       request,
  182 |       "/api/super-admin/platform/approve-upgrade",
  183 |       { requestId: upg.request.id },
  184 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  185 |     );
  186 |     await test.step("Disable sections and enrollment requests via /api/super-admin/platform/workspace-settings", async () => {
  187 |       const res = await apiPost(
  188 |         request,
  189 |         "/api/super-admin/platform/workspace-settings",
  190 |         { sectionsEnabled: false, degreesEnabled: false, enrollmentRequestsEnabled: false },
  191 |         ws.admin,
  192 |       );
  193 |       expect(res.status()).toBe(200);
  194 |       const getRes = await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin);
  195 |       const body = await getRes.json();
> 196 |       expect(body.settings.sectionsEnabled).toBe(false);
      |                            ^ TypeError: Cannot read properties of undefined (reading 'sectionsEnabled')
  197 |       expect(body.settings.degreesEnabled).toBe(false);
  198 |       expect(body.settings.enrollmentRequestsEnabled).toBe(false);
  199 |     });
  200 |   });
  201 | 
  202 |   test("[TEN-009] Workspace Admin attempts to access Platform Super Admin controls", async ({ request }) => {
  203 |     const ws = await createWorkspaceAdmin(request, "ten009");
  204 |     await test.step("Call /api/super-admin/platform/overview as regular Workspace Admin", async () => {
  205 |       const res = await apiGet(request, "/api/super-admin/platform/overview", ws.admin);
  206 |       expect(res.status()).toBe(403);
  207 |     });
  208 |   });
  209 | 
  210 |   test("[TEN-010] Platform Super Admin accesses platform control center", async ({ request }) => {
  211 |     await test.step("Call /api/super-admin/platform/overview with Platform Super Admin email", async () => {
  212 |       const res = await apiGet(request, "/api/super-admin/platform/overview", {
  213 |         userId: 1,
  214 |         email: "kradtech4@gmail.com",
  215 |         role: "admin",
  216 |       });
  217 |       expect(res.status()).toBe(200);
  218 |       const body = await res.json();
  219 |       expect(body.success).toBe(true);
  220 |     });
  221 |   });
  222 | 
  223 |   test("[TEN-011] Update workspace information", async ({ request }) => {
  224 |     const ws = await createWorkspaceAdmin(request, "ten011");
  225 |     await test.step("Update organization_name via challan settings", async () => {
  226 |       const res = await apiPost(
  227 |         request,
  228 |         "/api/admin/fee-challans/settings",
  229 |         { organization_name: "Updated QA Coaching" },
  230 |         ws.admin,
  231 |       );
  232 |       expect(res.status()).toBe(200);
  233 |       const body = await res.json();
  234 |       expect(body.settings.organization_name).toBe("Updated QA Coaching");
  235 |     });
  236 |   });
  237 | 
  238 |   test("[TEN-012] Delete or deactivate a workspace", async ({ request }) => {
  239 |     const ws = await createWorkspaceAdmin(request, "ten012");
  240 |     await test.step("Verify workspace exists in platform overview for super admin", async () => {
  241 |       const res = await apiGet(request, "/api/super-admin/platform/overview", {
  242 |         userId: 1,
  243 |         email: "kradtech4@gmail.com",
  244 |         role: "admin",
  245 |       });
  246 |       expect(res.status()).toBe(200);
  247 |       expect(ws.admin.userId).toBeTruthy();
  248 |     });
  249 |   });
  250 | 
  251 |   // Security & API Testing (SEC-001..SEC-015)
  252 |   test("[SEC-001] Access protected API without token", async ({ request }) => {
  253 |     await test.step("Call /api/admin/students with no auth headers", async () => {
  254 |       const res = await request.get(`${BACKEND_URL}/api/admin/students`);
  255 |       expect(res.status()).toBe(401);
  256 |     });
  257 |   });
  258 | 
  259 |   test("[SEC-002] Use invalid JWT", async ({ request }) => {
  260 |     await test.step("Call /api/super-admin/platform/overview with invalid Bearer token", async () => {
  261 |       const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
  262 |         headers: { Authorization: "Bearer invalid.jwt.token" },
  263 |       });
  264 |       expect([401, 403]).toContain(res.status());
  265 |     });
  266 |   });
  267 | 
  268 |   test("[SEC-003] Use expired JWT", async ({ request }) => {
  269 |     await test.step("Call protected super-admin endpoint with expired/unverified header", async () => {
  270 |       const res = await request.get(`${BACKEND_URL}/api/super-admin/platform/overview`, {
  271 |         headers: { Authorization: "Bearer expired.token.value" },
  272 |       });
  273 |       expect([401, 403]).toContain(res.status());
  274 |     });
  275 |   });
  276 | 
  277 |   test("[SEC-004] Modify workspace ID in API request", async ({ request }) => {
  278 |     const wsA = await createWorkspaceAdmin(request, "sec004A");
  279 |     const wsB = await createWorkspaceAdmin(request, "sec004B");
  280 |     await test.step("Admin A tries to assign a teacher to Workspace B course", async () => {
  281 |       const res = await apiPost(
  282 |         request,
  283 |         "/api/admin/fee-challans/generate-bulk",
  284 |         { billing_period: "Dec 2026", due_date: "2026-12-30" },
  285 |         wsA.admin,
  286 |       );
  287 |       expect(res.status()).toBe(200);
  288 |       const body = await res.json();
  289 |       expect(wsB.courseId).toBeTruthy();
  290 |       expect(Array.isArray(body.issued)).toBe(true);
  291 |     });
  292 |   });
  293 | 
  294 |   test("[SEC-005] Modify another student's record ID", async ({ request }) => {
  295 |     const ws = await createWorkspaceAdmin(request, "sec005");
  296 |     const s1 = await (
```