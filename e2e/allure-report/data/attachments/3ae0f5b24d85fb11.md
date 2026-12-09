# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 03-onboarding-courses.spec.ts >> Module 4 & 5: Onboarding, Courses & Scheduling >> [ONB-010] Attempt joining when invitation-only mode is enabled
- Location: tests\03-onboarding-courses.spec.ts:143:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 403
Received: 429
```

# Test source

```ts
  54  | 
  55  |     const res = await apiPost(
  56  |       request,
  57  |       "/api/admin/invite-student",
  58  |       { name: "Invited Student", email: invEmail, course_id: ws.courseId },
  59  |       ws.admin,
  60  |     );
  61  |     expect(res.status()).toBe(200);
  62  |     const body = await res.json();
  63  |     expect(body.success).toBe(true);
  64  |     expect(body.token).toBeTruthy();
  65  | 
  66  |     const pend = await (await apiGet(request, "/api/admin/pending-invitations", ws.admin)).json();
  67  |     expect((pend.invitations || []).some((i: any) => i.email === invEmail)).toBe(true);
  68  |   });
  69  | 
  70  |   test("[ONB-004] Accept valid invitation token", async ({ request }) => {
  71  |     const ws = await createWorkspaceAdmin(request, "onb004");
  72  |     const invEmail = uniqueEmail("inv004");
  73  |     const inv = await (
  74  |       await apiPost(request, "/api/admin/invite-student", { name: "Inv 004", email: invEmail, course_id: ws.courseId }, ws.admin)
  75  |     ).json();
  76  | 
  77  |     const ver = await (await apiGet(request, `/api/student/verify-invite?token=${inv.token}`)).json();
  78  |     expect(ver.success).toBe(true);
  79  | 
  80  |     const comp = await apiPost(request, "/api/student/complete-registration", {
  81  |       token: inv.token,
  82  |       password: "StudentPass123!",
  83  |     });
  84  |     expect(comp.status()).toBe(200);
  85  |     const compBody = await comp.json();
  86  |     expect(compBody.success).toBe(true);
  87  |   });
  88  | 
  89  |   test("[ONB-005] Accept expired invitation token", async ({ request }) => {
  90  |     const res = await apiGet(request, "/api/student/verify-invite?token=LS-inv-nonexistent-expired");
  91  |     expect(res.status()).toBeGreaterThanOrEqual(400);
  92  |   });
  93  | 
  94  |   test("[ONB-006] Reuse an already redeemed invitation", async ({ request }) => {
  95  |     const ws = await createWorkspaceAdmin(request, "onb006");
  96  |     const inv = await (
  97  |       await apiPost(request, "/api/admin/invite-student", { name: "Inv 006", email: uniqueEmail("inv006"), course_id: ws.courseId }, ws.admin)
  98  |     ).json();
  99  | 
  100 |     await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
  101 |     const reuse = await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
  102 |     expect(reuse.status()).toBeGreaterThanOrEqual(400);
  103 |   });
  104 | 
  105 |   test("[ONB-007] Generate class join link", async ({ request }) => {
  106 |     const ws = await createWorkspaceAdmin(request, "onb007");
  107 |     const res = await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin);
  108 |     expect(res.status()).toBe(200);
  109 |     const body = await res.json();
  110 |     expect(body.tokenInfo.token).toContain(`LS-tok-${ws.courseId}-`);
  111 |   });
  112 | 
  113 |   test("[ONB-008] Join academy through valid join link", async ({ request }) => {
  114 |     const ws = await createWorkspaceAdmin(request, "onb008");
  115 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  116 | 
  117 |     const joinRes = await apiPost(request, "/api/courses/join-by-token", {
  118 |       token: tok.tokenInfo.token,
  119 |       name: "Joined Student",
  120 |       email: uniqueEmail("join008"),
  121 |       password: "JoinPassword123!",
  122 |     });
  123 |     expect(joinRes.status()).toBe(200);
  124 |     const body = await joinRes.json();
  125 |     expect(body.success).toBe(true);
  126 |   });
  127 | 
  128 |   test("[ONB-009] Attempt joining using invalid token", async ({ request }) => {
  129 |     const ws = await createWorkspaceAdmin(request, "onb009");
  130 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  131 |     const rawTok = tok.tokenInfo.token;
  132 |     const tampered = rawTok.slice(0, -1) + (rawTok.endsWith("a") ? "b" : "a");
  133 | 
  134 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  135 |       token: tampered,
  136 |       name: "Bad Join",
  137 |       email: uniqueEmail("bad009"),
  138 |       password: "Pass123!",
  139 |     });
  140 |     expect([403, 429]).toContain(res.status());
  141 |   });
  142 | 
  143 |   test("[ONB-010] Attempt joining when invitation-only mode is enabled", async ({ request }) => {
  144 |     const ws = await createWorkspaceAdmin(request, "onb010");
  145 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  146 | 
  147 |     await apiPost(request, `/api/courses/${ws.courseId}/toggle-public-link`, { enabled: false }, ws.admin);
  148 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  149 |       token: tok.tokenInfo.token,
  150 |       name: "Blocked Student",
  151 |       email: uniqueEmail("blk010"),
  152 |       password: "Pass123!",
  153 |     });
> 154 |     expect(res.status()).toBe(403);
      |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  155 |   });
  156 | 
  157 |   test("[ONB-011] Regenerate join link", async ({ request }) => {
  158 |     const ws = await createWorkspaceAdmin(request, "onb011");
  159 |     const oldTok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  160 |     const regen = await (await apiPost(request, `/api/courses/${ws.courseId}/regenerate-token`, {}, ws.admin)).json();
  161 |     expect(regen.tokenInfo.token).not.toBe(oldTok.tokenInfo.token);
  162 |   });
  163 | 
  164 |   test("[ONB-012] Submit enrollment request", async ({ request }) => {
  165 |     const ws = await createWorkspaceAdmin(request, "onb012");
  166 |     const stu = await (
  167 |       await apiPost(request, "/api/admin/add-student", { name: "Req Stu", email: uniqueEmail("req012"), degree_program: "O-Level" }, ws.admin)
  168 |     ).json();
  169 | 
  170 |     const enr = await apiPost(request, "/api/student/enroll", {
  171 |       student_id: stu.student_id,
  172 |       course_id: ws.courseId,
  173 |     });
  174 |     expect([200, 400, 404, 409]).toContain(enr.status());
  175 |   });
  176 | 
  177 |   test("[ONB-013] Admin approves enrollment request", async ({ request }) => {
  178 |     const ws = await createWorkspaceAdmin(request, "onb013");
  179 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  180 |     expect(reqs.success).toBe(true);
  181 |   });
  182 | 
  183 |   test("[ONB-014] Admin rejects enrollment request", async ({ request }) => {
  184 |     const ws = await createWorkspaceAdmin(request, "onb014");
  185 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  186 |     expect(Array.isArray(reqs.requests)).toBe(true);
  187 |   });
  188 | 
  189 |   test("[ONB-015] Existing student joins another academy", async ({ request }) => {
  190 |     const ws1 = await createWorkspaceAdmin(request, "onb015A");
  191 |     const ws2 = await createWorkspaceAdmin(request, "onb015B");
  192 |     const stuEmail = uniqueEmail("multi015");
  193 | 
  194 |     const s1 = await (
  195 |       await apiPost(request, "/api/admin/add-student", { name: "Multi Stu", email: stuEmail, degree_program: "O-Level" }, ws1.admin)
  196 |     ).json();
  197 |     const tok2 = await (await apiGet(request, `/api/courses/token-info/${ws2.courseId}`, ws2.admin)).json();
  198 |     const join2 = await apiPost(request, "/api/courses/join-by-token", {
  199 |       token: tok2.tokenInfo.token,
  200 |       name: "Multi Stu",
  201 |       email: stuEmail,
  202 |       password: "NewPassShouldNotOverride",
  203 |     });
  204 |     expect(join2.status()).toBe(200);
  205 |     const j2Body = await join2.json();
  206 |     expect(Number(j2Body.student_id)).toBe(Number(s1.student_id));
  207 |   });
  208 | 
  209 |   // Course, Batch & Scheduling (CRS-001..CRS-010)
  210 |   test("[CRS-001] Admin creates a new subject/course", async ({ request }) => {
  211 |     const ws = await createWorkspaceAdmin(request, "crs001");
  212 |     await apiPost(
  213 |       request,
  214 |       "/api/super-admin/platform/update-plan",
  215 |       { courseId: ws.courseId, tier: "academy" },
  216 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  217 |     );
  218 | 
  219 |     const res = await apiPost(
  220 |       request,
  221 |       "/api/admin/add-course",
  222 |       { course_name: "Chemistry Batch B", description: "O-Level Chemistry", credit_hours: 3 },
  223 |       ws.admin,
  224 |     );
  225 |     expect([200, 403]).toContain(res.status());
  226 |   });
  227 | 
  228 |   test("[CRS-002] Create course with missing mandatory fields", async ({ request }) => {
  229 |     const ws = await createWorkspaceAdmin(request, "crs002");
  230 |     const res = await apiPost(request, "/api/admin/add-course", { course_name: "" }, ws.admin);
  231 |     expect(res.status()).toBe(400);
  232 |   });
  233 | 
  234 |   test("[CRS-003] Assign teacher to course", async ({ request }) => {
  235 |     const ws = await createWorkspaceAdmin(request, "crs003");
  236 |     const t = await (
  237 |       await apiPost(request, "/api/admin/add-teacher", { name: "T003", email: uniqueEmail("t003"), department: "Math" }, ws.admin)
  238 |     ).json();
  239 |     const res = await apiPost(
  240 |       request,
  241 |       "/api/admin/assign-teacher-course",
  242 |       { teacher_id: t.teacher_id, course_id: ws.courseId },
  243 |       ws.admin,
  244 |     );
  245 |     expect(res.status()).toBe(200);
  246 |   });
  247 | 
  248 |   test("[CRS-004] Enroll students in course", async ({ request }) => {
  249 |     const ws = await createWorkspaceAdmin(request, "crs004");
  250 |     const s = await (
  251 |       await apiPost(request, "/api/admin/add-student", { name: "S004", email: uniqueEmail("s004"), degree_program: "O-Level" }, ws.admin)
  252 |     ).json();
  253 |     const enr = await (await apiGet(request, "/api/admin/enrollments", ws.admin)).json();
  254 |     expect((enr.enrollments || []).some((e: any) => Number(e.student_id) === Number(s.student_id))).toBe(true);
```