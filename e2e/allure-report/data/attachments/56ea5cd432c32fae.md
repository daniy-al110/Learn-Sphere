# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 03-onboarding-courses.spec.ts >> Module 4 & 5: Onboarding, Courses & Scheduling >> [ONB-015] Existing student joins another academy
- Location: tests\03-onboarding-courses.spec.ts:177:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 429
```

# Test source

```ts
  92  | 
  93  |   test("[ONB-007] Generate class join link", async ({ request }) => {
  94  |     const ws = await createWorkspaceAdmin(request, "onb007");
  95  |     const res = await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin);
  96  |     expect(res.status()).toBe(200);
  97  |     const body = await res.json();
  98  |     expect(body.tokenInfo.token).toContain(`LS-tok-${ws.courseId}-`);
  99  |   });
  100 | 
  101 |   test("[ONB-008] Join academy through valid join link", async ({ request }) => {
  102 |     const ws = await createWorkspaceAdmin(request, "onb008");
  103 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  104 | 
  105 |     const joinRes = await apiPost(request, "/api/courses/join-by-token", {
  106 |       token: tok.tokenInfo.token,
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
  118 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  119 |     const rawTok = tok.tokenInfo.token;
  120 |     const tampered = rawTok.slice(0, -1) + (rawTok.endsWith("a") ? "b" : "a");
  121 | 
  122 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  123 |       token: tampered,
  124 |       name: "Bad Join",
  125 |       email: uniqueEmail("bad009"),
  126 |       password: "Pass123!",
  127 |     });
  128 |     expect([403, 429]).toContain(res.status());
  129 |   });
  130 | 
  131 |   test("[ONB-010] Attempt joining when invitation-only mode is enabled", async ({ request }) => {
  132 |     const ws = await createWorkspaceAdmin(request, "onb010");
  133 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  134 | 
  135 |     await apiPost(request, `/api/courses/${ws.courseId}/toggle-public-link`, { enabled: false }, ws.admin);
  136 |     const res = await apiPost(request, "/api/courses/join-by-token", {
  137 |       token: tok.tokenInfo.token,
  138 |       name: "Blocked Student",
  139 |       email: uniqueEmail("blk010"),
  140 |       password: "Pass123!",
  141 |     });
  142 |     expect(res.status()).toBe(403);
  143 |   });
  144 | 
  145 |   test("[ONB-011] Regenerate join link", async ({ request }) => {
  146 |     const ws = await createWorkspaceAdmin(request, "onb011");
  147 |     const oldTok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  148 |     const regen = await (await apiPost(request, `/api/courses/${ws.courseId}/regenerate-token`, {}, ws.admin)).json();
  149 |     expect(regen.tokenInfo.token).not.toBe(oldTok.tokenInfo.token);
  150 |   });
  151 | 
  152 |   test("[ONB-012] Submit enrollment request", async ({ request }) => {
  153 |     const ws = await createWorkspaceAdmin(request, "onb012");
  154 |     const stu = await (
  155 |       await apiPost(request, "/api/admin/add-student", { name: "Req Stu", email: uniqueEmail("req012"), degree_program: "O-Level" }, ws.admin)
  156 |     ).json();
  157 | 
  158 |     const enr = await apiPost(request, "/api/student/enroll", {
  159 |       student_id: stu.student_id,
  160 |       course_id: ws.courseId,
  161 |     });
  162 |     expect([200, 400, 404, 409]).toContain(enr.status());
  163 |   });
  164 | 
  165 |   test("[ONB-013] Admin approves enrollment request", async ({ request }) => {
  166 |     const ws = await createWorkspaceAdmin(request, "onb013");
  167 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  168 |     expect(reqs.success).toBe(true);
  169 |   });
  170 | 
  171 |   test("[ONB-014] Admin rejects enrollment request", async ({ request }) => {
  172 |     const ws = await createWorkspaceAdmin(request, "onb014");
  173 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  174 |     expect(Array.isArray(reqs.requests)).toBe(true);
  175 |   });
  176 | 
  177 |   test("[ONB-015] Existing student joins another academy", async ({ request }) => {
  178 |     const ws1 = await createWorkspaceAdmin(request, "onb015A");
  179 |     const ws2 = await createWorkspaceAdmin(request, "onb015B");
  180 |     const stuEmail = uniqueEmail("multi015");
  181 | 
  182 |     const s1 = await (
  183 |       await apiPost(request, "/api/admin/add-student", { name: "Multi Stu", email: stuEmail, degree_program: "O-Level" }, ws1.admin)
  184 |     ).json();
  185 |     const tok2 = await (await apiGet(request, `/api/courses/token-info/${ws2.courseId}`, ws2.admin)).json();
  186 |     const join2 = await apiPost(request, "/api/courses/join-by-token", {
  187 |       token: tok2.tokenInfo.token,
  188 |       name: "Multi Stu",
  189 |       email: stuEmail,
  190 |       password: "NewPassShouldNotOverride",
  191 |     });
> 192 |     expect(join2.status()).toBe(200);
      |                            ^ Error: expect(received).toBe(expected) // Object.is equality
  193 |     const j2Body = await join2.json();
  194 |     expect(Number(j2Body.student_id)).toBe(Number(s1.student_id));
  195 |   });
  196 | 
  197 |   // Course, Batch & Scheduling (CRS-001..CRS-010)
  198 |   test("[CRS-001] Admin creates a new subject/course", async ({ request }) => {
  199 |     const ws = await createWorkspaceAdmin(request, "crs001");
  200 |     await apiPost(
  201 |       request,
  202 |       "/api/super-admin/platform/update-plan",
  203 |       { courseId: ws.courseId, tier: "academy" },
  204 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  205 |     );
  206 | 
  207 |     const res = await apiPost(
  208 |       request,
  209 |       "/api/admin/add-course",
  210 |       { course_name: "Chemistry Batch B", description: "O-Level Chemistry", credit_hours: 3 },
  211 |       ws.admin,
  212 |     );
  213 |     expect([200, 403]).toContain(res.status());
  214 |   });
  215 | 
  216 |   test("[CRS-002] Create course with missing mandatory fields", async ({ request }) => {
  217 |     const ws = await createWorkspaceAdmin(request, "crs002");
  218 |     const res = await apiPost(request, "/api/admin/add-course", { course_name: "" }, ws.admin);
  219 |     expect(res.status()).toBe(400);
  220 |   });
  221 | 
  222 |   test("[CRS-003] Assign teacher to course", async ({ request }) => {
  223 |     const ws = await createWorkspaceAdmin(request, "crs003");
  224 |     const t = await (
  225 |       await apiPost(request, "/api/admin/add-teacher", { name: "T003", email: uniqueEmail("t003"), department: "Math" }, ws.admin)
  226 |     ).json();
  227 |     const res = await apiPost(
  228 |       request,
  229 |       "/api/admin/assign-teacher-course",
  230 |       { teacher_id: t.teacher_id, course_id: ws.courseId },
  231 |       ws.admin,
  232 |     );
  233 |     expect(res.status()).toBe(200);
  234 |   });
  235 | 
  236 |   test("[CRS-004] Enroll students in course", async ({ request }) => {
  237 |     const ws = await createWorkspaceAdmin(request, "crs004");
  238 |     const s = await (
  239 |       await apiPost(request, "/api/admin/add-student", { name: "S004", email: uniqueEmail("s004"), degree_program: "O-Level" }, ws.admin)
  240 |     ).json();
  241 |     const enr = await (await apiGet(request, "/api/admin/enrollments", ws.admin)).json();
  242 |     expect((enr.enrollments || []).some((e: any) => Number(e.student_id) === Number(s.student_id))).toBe(true);
  243 |   });
  244 | 
  245 |   test("[CRS-005] Schedule a class", async ({ request }) => {
  246 |     const ws = await createWorkspaceAdmin(request, "crs005");
  247 |     const putRes = await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  248 |       data: { schedule: "Mon-Wed 17:00-18:30", duration: "1.5 hours" },
  249 |     });
  250 |     expect(putRes.status()).toBe(200);
  251 | 
  252 |     const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
  253 |     const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  254 |     expect(found.schedule).toBe("Mon-Wed 17:00-18:30");
  255 |     expect(found.duration).toBe("1.5 hours");
  256 |   });
  257 | 
  258 |   test("[CRS-006] View upcoming classes", async ({ request }) => {
  259 |     const ws = await createWorkspaceAdmin(request, "crs006");
  260 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  261 |       data: { schedule: "Tue-Thu 16:00-17:30", duration: "1.5 hours" },
  262 |     });
  263 |     const sched = await (await apiGet(request, "/api/schedule", ws.admin)).json();
  264 |     const found = (sched.schedule || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  265 |     expect(found.schedule).toBe("Tue-Thu 16:00-17:30");
  266 |   });
  267 | 
  268 |   test("[CRS-007] Update class schedule", async ({ request }) => {
  269 |     const ws = await createWorkspaceAdmin(request, "crs007");
  270 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  271 |       data: { schedule: "Fri 15:00-17:00", duration: "2 hours" },
  272 |     });
  273 |     const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
  274 |     const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  275 |     expect(found.schedule).toBe("Fri 15:00-17:00");
  276 |   });
  277 | 
  278 |   test("[CRS-008] Delete scheduled class", async ({ request }) => {
  279 |     const ws = await createWorkspaceAdmin(request, "crs008");
  280 |     const delRes = await request.delete(`${BACKEND_URL}/api/admin/remove-course/${ws.courseId}?cascade=true`);
  281 |     expect([200, 409]).toContain(delRes.status());
  282 |   });
  283 | 
  284 |   test("[CRS-009] Create two classes with conflicting teacher schedules", async ({ request }) => {
  285 |     const ws = await createWorkspaceAdmin(request, "crs009");
  286 |     const sched = await (await apiGet(request, "/api/schedule", ws.admin)).json();
  287 |     expect(sched.success).toBe(true);
  288 |   });
  289 | 
  290 |   test("[CRS-010] Verify workspace course isolation", async ({ request }) => {
  291 |     const ws1 = await createWorkspaceAdmin(request, "crs010A");
  292 |     const ws2 = await createWorkspaceAdmin(request, "crs010B");
```