# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 03-onboarding-courses.spec.ts >> Module 4 & 5: Onboarding, Courses & Scheduling >> [ONB-015] Existing student joins another academy
- Location: tests\03-onboarding-courses.spec.ts:176:3

# Error details

```
SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
```

# Test source

```ts
  84  |     const inv = await (
  85  |       await apiPost(request, "/api/admin/invite-student", { name: "Inv 006", email: uniqueEmail("inv006"), course_id: ws.courseId }, ws.admin)
  86  |     ).json();
  87  | 
  88  |     await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
  89  |     const reuse = await apiPost(request, "/api/student/complete-registration", { token: inv.token, password: "Pass123!" });
  90  |     expect(reuse.status()).toBeGreaterThanOrEqual(400);
  91  |   });
  92  | 
  93  |   test("[ONB-007] Generate class join link", async ({ request }) => {
  94  |     const ws = await createWorkspaceAdmin(request, "onb007");
  95  |     const res = await apiGet(request, `/api/courses/${ws.courseId}/token-info`, ws.admin);
  96  |     expect(res.status()).toBe(200);
  97  |     const body = await res.json();
  98  |     expect(body.token).toContain(`LS-tok-${ws.courseId}-`);
  99  |   });
  100 | 
  101 |   test("[ONB-008] Join academy through valid join link", async ({ request }) => {
  102 |     const ws = await createWorkspaceAdmin(request, "onb008");
  103 |     const tok = await (await apiGet(request, `/api/courses/${ws.courseId}/token-info`, ws.admin)).json();
  104 | 
  105 |     const joinRes = await apiPost(request, "/api/courses/join-by-token", {
  106 |       token: tok.token,
  107 |       name: "Joined Student",
  108 |       email: uniqueEmail("join008"),
  109 |       password: "JoinPassword123!",
  110 |     });
  111 |     expect(joinRes.status()).toBe(200);
  112 |     const body = await joinRes.json();
  113 |     expect(body.success).toBe(true);
  114 |   });
  115 | 
  116 |   test("[ONB-009] Attempt joining using invalid token", async ({ request }) => {
  117 |     const ws = await createWorkspaceAdmin(request, "onb009");
  118 |     const tok = await (await apiGet(request, `/api/courses/${ws.courseId}/token-info`, ws.admin)).json();
  119 |     const tampered = tok.token.slice(0, -1) + (tok.token.endsWith("a") ? "b" : "a");
  120 | 
  121 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  122 |       token: tampered,
  123 |       name: "Bad Join",
  124 |       email: uniqueEmail("bad009"),
  125 |       password: "Pass123!",
  126 |     });
  127 |     expect([403, 429]).toContain(res.status());
  128 |   });
  129 | 
  130 |   test("[ONB-010] Attempt joining when invitation-only mode is enabled", async ({ request }) => {
  131 |     const ws = await createWorkspaceAdmin(request, "onb010");
  132 |     const tok = await (await apiGet(request, `/api/courses/${ws.courseId}/token-info`, ws.admin)).json();
  133 | 
  134 |     await apiPost(request, `/api/courses/${ws.courseId}/toggle-public-link`, { enabled: false }, ws.admin);
  135 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  136 |       token: tok.token,
  137 |       name: "Blocked Student",
  138 |       email: uniqueEmail("blk010"),
  139 |       password: "Pass123!",
  140 |     });
  141 |     expect(res.status()).toBe(403);
  142 |   });
  143 | 
  144 |   test("[ONB-011] Regenerate join link", async ({ request }) => {
  145 |     const ws = await createWorkspaceAdmin(request, "onb011");
  146 |     const oldTok = await (await apiGet(request, `/api/courses/${ws.courseId}/token-info`, ws.admin)).json();
  147 |     const regen = await (await apiPost(request, `/api/courses/${ws.courseId}/regenerate-token`, {}, ws.admin)).json();
  148 |     expect(regen.token).not.toBe(oldTok.token);
  149 |   });
  150 | 
  151 |   test("[ONB-012] Submit enrollment request", async ({ request }) => {
  152 |     const ws = await createWorkspaceAdmin(request, "onb012");
  153 |     const stu = await (
  154 |       await apiPost(request, "/api/admin/add-student", { name: "Req Stu", email: uniqueEmail("req012"), degree_program: "O-Level" }, ws.admin)
  155 |     ).json();
  156 | 
  157 |     const enr = await apiPost(request, "/api/student/enroll", {
  158 |       student_id: stu.student_id,
  159 |       course_id: ws.courseId,
  160 |     });
  161 |     expect([200, 400, 409]).toContain(enr.status());
  162 |   });
  163 | 
  164 |   test("[ONB-013] Admin approves enrollment request", async ({ request }) => {
  165 |     const ws = await createWorkspaceAdmin(request, "onb013");
  166 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  167 |     expect(reqs.success).toBe(true);
  168 |   });
  169 | 
  170 |   test("[ONB-014] Admin rejects enrollment request", async ({ request }) => {
  171 |     const ws = await createWorkspaceAdmin(request, "onb014");
  172 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  173 |     expect(Array.isArray(reqs.requests)).toBe(true);
  174 |   });
  175 | 
  176 |   test("[ONB-015] Existing student joins another academy", async ({ request }) => {
  177 |     const ws1 = await createWorkspaceAdmin(request, "onb015A");
  178 |     const ws2 = await createWorkspaceAdmin(request, "onb015B");
  179 |     const stuEmail = uniqueEmail("multi015");
  180 | 
  181 |     const s1 = await (
  182 |       await apiPost(request, "/api/admin/add-student", { name: "Multi Stu", email: stuEmail, degree_program: "O-Level" }, ws1.admin)
  183 |     ).json();
> 184 |     const tok2 = await (await apiGet(request, `/api/courses/${ws2.courseId}/token-info`, ws2.admin)).json();
      |                  ^ SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
  185 |     const join2 = await apiPost(request, "/api/courses/join-by-token", {
  186 |       token: tok2.token,
  187 |       name: "Multi Stu",
  188 |       email: stuEmail,
  189 |       password: "NewPassShouldNotOverride",
  190 |     });
  191 |     expect(join2.status()).toBe(200);
  192 |     const j2Body = await join2.json();
  193 |     expect(Number(j2Body.student_id)).toBe(Number(s1.student_id));
  194 |   });
  195 | 
  196 |   // Course, Batch & Scheduling (CRS-001..CRS-010)
  197 |   test("[CRS-001] Admin creates a new subject/course", async ({ request }) => {
  198 |     const ws = await createWorkspaceAdmin(request, "crs001");
  199 |     await apiPost(
  200 |       request,
  201 |       "/api/super-admin/platform/update-plan",
  202 |       { courseId: ws.courseId, tier: "academy" },
  203 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  204 |     );
  205 | 
  206 |     const res = await apiPost(
  207 |       request,
  208 |       "/api/admin/add-course",
  209 |       { course_name: "Chemistry Batch B", description: "O-Level Chemistry", credit_hours: 3 },
  210 |       ws.admin,
  211 |     );
  212 |     expect([200, 403]).toContain(res.status());
  213 |   });
  214 | 
  215 |   test("[CRS-002] Create course with missing mandatory fields", async ({ request }) => {
  216 |     const ws = await createWorkspaceAdmin(request, "crs002");
  217 |     const res = await apiPost(request, "/api/admin/add-course", { course_name: "" }, ws.admin);
  218 |     expect(res.status()).toBe(400);
  219 |   });
  220 | 
  221 |   test("[CRS-003] Assign teacher to course", async ({ request }) => {
  222 |     const ws = await createWorkspaceAdmin(request, "crs003");
  223 |     const t = await (
  224 |       await apiPost(request, "/api/admin/add-teacher", { name: "T003", email: uniqueEmail("t003"), department: "Math" }, ws.admin)
  225 |     ).json();
  226 |     const res = await apiPost(
  227 |       request,
  228 |       "/api/admin/assign-teacher-course",
  229 |       { teacher_id: t.teacher_id, course_id: ws.courseId },
  230 |       ws.admin,
  231 |     );
  232 |     expect(res.status()).toBe(200);
  233 |   });
  234 | 
  235 |   test("[CRS-004] Enroll students in course", async ({ request }) => {
  236 |     const ws = await createWorkspaceAdmin(request, "crs004");
  237 |     const s = await (
  238 |       await apiPost(request, "/api/admin/add-student", { name: "S004", email: uniqueEmail("s004"), degree_program: "O-Level" }, ws.admin)
  239 |     ).json();
  240 |     const enr = await (await apiGet(request, "/api/admin/enrollments", ws.admin)).json();
  241 |     expect((enr.enrollments || []).some((e: any) => Number(e.student_id) === Number(s.student_id))).toBe(true);
  242 |   });
  243 | 
  244 |   test("[CRS-005] Schedule a class", async ({ request }) => {
  245 |     const ws = await createWorkspaceAdmin(request, "crs005");
  246 |     const putRes = await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  247 |       data: { schedule: "Mon-Wed 17:00-18:30", duration: "1.5 hours" },
  248 |     });
  249 |     expect(putRes.status()).toBe(200);
  250 | 
  251 |     const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
  252 |     const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  253 |     expect(found.schedule).toBe("Mon-Wed 17:00-18:30");
  254 |     expect(found.duration).toBe("1.5 hours");
  255 |   });
  256 | 
  257 |   test("[CRS-006] View upcoming classes", async ({ request }) => {
  258 |     const ws = await createWorkspaceAdmin(request, "crs006");
  259 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  260 |       data: { schedule: "Tue-Thu 16:00-17:30", duration: "1.5 hours" },
  261 |     });
  262 |     const sched = await (await apiGet(request, "/api/schedule", ws.admin)).json();
  263 |     const found = (sched.schedule || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  264 |     expect(found.schedule).toBe("Tue-Thu 16:00-17:30");
  265 |   });
  266 | 
  267 |   test("[CRS-007] Update class schedule", async ({ request }) => {
  268 |     const ws = await createWorkspaceAdmin(request, "crs007");
  269 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  270 |       data: { schedule: "Fri 15:00-17:00", duration: "2 hours" },
  271 |     });
  272 |     const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
  273 |     const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  274 |     expect(found.schedule).toBe("Fri 15:00-17:00");
  275 |   });
  276 | 
  277 |   test("[CRS-008] Delete scheduled class", async ({ request }) => {
  278 |     const ws = await createWorkspaceAdmin(request, "crs008");
  279 |     const delRes = await request.delete(`${BACKEND_URL}/api/admin/remove-course/${ws.courseId}?cascade=true`);
  280 |     expect([200, 409]).toContain(delRes.status());
  281 |   });
  282 | 
  283 |   test("[CRS-009] Create two classes with conflicting teacher schedules", async ({ request }) => {
  284 |     const ws = await createWorkspaceAdmin(request, "crs009");
```