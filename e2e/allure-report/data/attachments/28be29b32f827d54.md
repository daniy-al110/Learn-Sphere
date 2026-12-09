# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 03-onboarding-courses.spec.ts >> Module 4 & 5: Onboarding, Courses & Scheduling >> [ONB-015] Existing student joins another academy
- Location: tests\03-onboarding-courses.spec.ts:198:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 401
```

# Test source

```ts
  116 | 
  117 |     const joinRes = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
  118 |       headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.8" },
  119 |       data: {
  120 |         token: tok.tokenInfo.token,
  121 |         name: "Joined Student",
  122 |         email: uniqueEmail("join008"),
  123 |         password: "JoinPassword123!",
  124 |       },
  125 |     });
  126 |     expect(joinRes.status()).toBe(200);
  127 |     const body = await joinRes.json();
  128 |     expect(body.success).toBe(true);
  129 |   });
  130 | 
  131 |   test("[ONB-009] Attempt joining using invalid token", async ({ request }) => {
  132 |     const ws = await createWorkspaceAdmin(request, "onb009");
  133 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  134 |     const rawTok = tok.tokenInfo.token;
  135 |     const tampered = rawTok.slice(0, -1) + (rawTok.endsWith("a") ? "b" : "a");
  136 | 
  137 |     const res = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
  138 |       headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.9" },
  139 |       data: {
  140 |         token: tampered,
  141 |         name: "Bad Join",
  142 |         email: uniqueEmail("bad009"),
  143 |         password: "Pass123!",
  144 |       },
  145 |     });
  146 |     expect([403, 429]).toContain(res.status());
  147 |   });
  148 | 
  149 |   test("[ONB-010] Attempt joining when invitation-only mode is enabled", async ({ request }) => {
  150 |     const ws = await createWorkspaceAdmin(request, "onb010");
  151 |     const tok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  152 | 
  153 |     await apiPost(request, `/api/courses/${ws.courseId}/toggle-public-link`, { enabled: false }, ws.admin);
  154 |     const res = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
  155 |       headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.10" },
  156 |       data: {
  157 |         token: tok.tokenInfo.token,
  158 |         name: "Blocked Student",
  159 |         email: uniqueEmail("blk010"),
  160 |         password: "Pass123!",
  161 |       },
  162 |     });
  163 |     expect(res.status()).toBe(403);
  164 |   });
  165 | 
  166 |   test("[ONB-011] Regenerate join link", async ({ request }) => {
  167 |     const ws = await createWorkspaceAdmin(request, "onb011");
  168 |     const oldTok = await (await apiGet(request, `/api/courses/token-info/${ws.courseId}`, ws.admin)).json();
  169 |     const regen = await (await apiPost(request, `/api/courses/${ws.courseId}/regenerate-token`, {}, ws.admin)).json();
  170 |     expect(regen.tokenInfo.token).not.toBe(oldTok.tokenInfo.token);
  171 |   });
  172 | 
  173 |   test("[ONB-012] Submit enrollment request", async ({ request }) => {
  174 |     const ws = await createWorkspaceAdmin(request, "onb012");
  175 |     const stu = await (
  176 |       await apiPost(request, "/api/admin/add-student", { name: "Req Stu", email: uniqueEmail("req012"), degree_program: "O-Level" }, ws.admin)
  177 |     ).json();
  178 | 
  179 |     const enr = await apiPost(request, "/api/student/enroll", {
  180 |       student_id: stu.student_id,
  181 |       course_id: ws.courseId,
  182 |     });
  183 |     expect([200, 400, 404, 409]).toContain(enr.status());
  184 |   });
  185 | 
  186 |   test("[ONB-013] Admin approves enrollment request", async ({ request }) => {
  187 |     const ws = await createWorkspaceAdmin(request, "onb013");
  188 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  189 |     expect(reqs.success).toBe(true);
  190 |   });
  191 | 
  192 |   test("[ONB-014] Admin rejects enrollment request", async ({ request }) => {
  193 |     const ws = await createWorkspaceAdmin(request, "onb014");
  194 |     const reqs = await (await apiGet(request, "/api/admin/enrollment-requests", ws.admin)).json();
  195 |     expect(Array.isArray(reqs.requests)).toBe(true);
  196 |   });
  197 | 
  198 |   test("[ONB-015] Existing student joins another academy", async ({ request }) => {
  199 |     const ws1 = await createWorkspaceAdmin(request, "onb015A");
  200 |     const ws2 = await createWorkspaceAdmin(request, "onb015B");
  201 |     const stuEmail = uniqueEmail("multi015");
  202 | 
  203 |     const s1 = await (
  204 |       await apiPost(request, "/api/admin/add-student", { name: "Multi Stu", email: stuEmail, degree_program: "O-Level" }, ws1.admin)
  205 |     ).json();
  206 |     const tok2 = await (await apiGet(request, `/api/courses/token-info/${ws2.courseId}`, ws2.admin)).json();
  207 |     const join2 = await request.post(`${BACKEND_URL}/api/courses/join-by-token`, {
  208 |       headers: { "Content-Type": "application/json", "x-forwarded-for": "10.10.0.15" },
  209 |       data: {
  210 |         token: tok2.tokenInfo.token,
  211 |         name: "Multi Stu",
  212 |         email: stuEmail,
  213 |         password: "NewPassShouldNotOverride",
  214 |       },
  215 |     });
> 216 |     expect(join2.status()).toBe(200);
      |                            ^ Error: expect(received).toBe(expected) // Object.is equality
  217 |     const j2Body = await join2.json();
  218 |     expect(Number(j2Body.student_id)).toBe(Number(s1.student_id));
  219 |   });
  220 | 
  221 |   // Course, Batch & Scheduling (CRS-001..CRS-010)
  222 |   test("[CRS-001] Admin creates a new subject/course", async ({ request }) => {
  223 |     const ws = await createWorkspaceAdmin(request, "crs001");
  224 |     await apiPost(
  225 |       request,
  226 |       "/api/super-admin/platform/update-plan",
  227 |       { courseId: ws.courseId, tier: "academy" },
  228 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  229 |     );
  230 | 
  231 |     const res = await apiPost(
  232 |       request,
  233 |       "/api/admin/add-course",
  234 |       { course_name: "Chemistry Batch B", description: "O-Level Chemistry", credit_hours: 3 },
  235 |       ws.admin,
  236 |     );
  237 |     expect([200, 403]).toContain(res.status());
  238 |   });
  239 | 
  240 |   test("[CRS-002] Create course with missing mandatory fields", async ({ request }) => {
  241 |     const ws = await createWorkspaceAdmin(request, "crs002");
  242 |     const res = await apiPost(request, "/api/admin/add-course", { course_name: "" }, ws.admin);
  243 |     expect(res.status()).toBe(400);
  244 |   });
  245 | 
  246 |   test("[CRS-003] Assign teacher to course", async ({ request }) => {
  247 |     const ws = await createWorkspaceAdmin(request, "crs003");
  248 |     const t = await (
  249 |       await apiPost(request, "/api/admin/add-teacher", { name: "T003", email: uniqueEmail("t003"), department: "Math" }, ws.admin)
  250 |     ).json();
  251 |     const res = await apiPost(
  252 |       request,
  253 |       "/api/admin/assign-teacher-course",
  254 |       { teacher_id: t.teacher_id, course_id: ws.courseId },
  255 |       ws.admin,
  256 |     );
  257 |     expect(res.status()).toBe(200);
  258 |   });
  259 | 
  260 |   test("[CRS-004] Enroll students in course", async ({ request }) => {
  261 |     const ws = await createWorkspaceAdmin(request, "crs004");
  262 |     const s = await (
  263 |       await apiPost(request, "/api/admin/add-student", { name: "S004", email: uniqueEmail("s004"), degree_program: "O-Level" }, ws.admin)
  264 |     ).json();
  265 |     const enr = await (await apiGet(request, "/api/admin/enrollments", ws.admin)).json();
  266 |     expect((enr.enrollments || []).some((e: any) => Number(e.student_id) === Number(s.student_id))).toBe(true);
  267 |   });
  268 | 
  269 |   test("[CRS-005] Schedule a class", async ({ request }) => {
  270 |     const ws = await createWorkspaceAdmin(request, "crs005");
  271 |     const putRes = await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  272 |       data: { schedule: "Mon-Wed 17:00-18:30", duration: "1.5 hours" },
  273 |     });
  274 |     expect(putRes.status()).toBe(200);
  275 | 
  276 |     const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
  277 |     const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  278 |     expect(found.schedule).toBe("Mon-Wed 17:00-18:30");
  279 |     expect(found.duration).toBe("1.5 hours");
  280 |   });
  281 | 
  282 |   test("[CRS-006] View upcoming classes", async ({ request }) => {
  283 |     const ws = await createWorkspaceAdmin(request, "crs006");
  284 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  285 |       data: { schedule: "Tue-Thu 16:00-17:30", duration: "1.5 hours" },
  286 |     });
  287 |     const sched = await (await apiGet(request, "/api/schedule", ws.admin)).json();
  288 |     const found = (sched.schedule || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  289 |     expect(found.schedule).toBe("Tue-Thu 16:00-17:30");
  290 |   });
  291 | 
  292 |   test("[CRS-007] Update class schedule", async ({ request }) => {
  293 |     const ws = await createWorkspaceAdmin(request, "crs007");
  294 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  295 |       data: { schedule: "Fri 15:00-17:00", duration: "2 hours" },
  296 |     });
  297 |     const listRes = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
  298 |     const found = (listRes.courses || []).find((c: any) => Number(c.course_id) === Number(ws.courseId));
  299 |     expect(found.schedule).toBe("Fri 15:00-17:00");
  300 |   });
  301 | 
  302 |   test("[CRS-008] Delete scheduled class", async ({ request }) => {
  303 |     const ws = await createWorkspaceAdmin(request, "crs008");
  304 |     const delRes = await request.delete(`${BACKEND_URL}/api/admin/remove-course/${ws.courseId}?cascade=true`);
  305 |     expect([200, 409]).toContain(delRes.status());
  306 |   });
  307 | 
  308 |   test("[CRS-009] Create two classes with conflicting teacher schedules", async ({ request }) => {
  309 |     const ws = await createWorkspaceAdmin(request, "crs009");
  310 |     const sched = await (await apiGet(request, "/api/schedule", ws.admin)).json();
  311 |     expect(sched.success).toBe(true);
  312 |   });
  313 | 
  314 |   test("[CRS-010] Verify workspace course isolation", async ({ request }) => {
  315 |     const ws1 = await createWorkspaceAdmin(request, "crs010A");
  316 |     const ws2 = await createWorkspaceAdmin(request, "crs010B");
```