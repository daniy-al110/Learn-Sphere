# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [LIVE-002] Student receives meeting invitation
- Location: tests\04-fees-attendance-lms.spec.ts:631:3

# Error details

```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 1
Received:    0
```

# Test source

```ts
  551 |     const ws = await createWorkspaceAdmin(request, "lms013");
  552 |     const s = await (
  553 |       await apiPost(request, "/api/admin/add-student", { name: "GrStu", email: uniqueEmail("gr13"), degree_program: "O-Level" }, ws.admin)
  554 |     ).json();
  555 |     const gr = await apiGet(request, `/api/student/${s.student_id}/grades`);
  556 |     expect(gr.status()).toBe(200);
  557 |   });
  558 | 
  559 |   test("[LMS-014] Student attempts to access another student's grades", async ({ request }) => {
  560 |     const ws = await createWorkspaceAdmin(request, "lms014");
  561 |     const s1 = await (
  562 |       await apiPost(request, "/api/admin/add-student", { name: "G1", email: uniqueEmail("g14a"), degree_program: "O-Level" }, ws.admin)
  563 |     ).json();
  564 |     const s2 = await (
  565 |       await apiPost(request, "/api/admin/add-student", { name: "G2", email: uniqueEmail("g14b"), degree_program: "O-Level" }, ws.admin)
  566 |     ).json();
  567 |     const res = await apiGet(request, `/api/student/${s2.student_id}/grades`, {
  568 |       userId: s1.student_id,
  569 |       email: "g14a@qa.test",
  570 |       role: "student",
  571 |     });
  572 |     expect([401, 403]).toContain(res.status());
  573 |   });
  574 | 
  575 |   test("[LMS-015] Submit feedback during active feedback window", async ({ request }) => {
  576 |     const ws = await createWorkspaceAdmin(request, "lms015");
  577 |     const t = await (
  578 |       await apiPost(request, "/api/admin/add-teacher", { name: "TFb", email: uniqueEmail("tfb15"), department: "Math" }, ws.admin)
  579 |     ).json();
  580 |     const s = await (
  581 |       await apiPost(request, "/api/admin/add-student", { name: "SFb", email: uniqueEmail("sfb15"), degree_program: "O-Level" }, ws.admin)
  582 |     ).json();
  583 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  584 |       data: { teacher_id: t.teacher_id, student_feedback_enabled: true },
  585 |     });
  586 |     const fb = await apiPost(request, "/api/student/feedback", {
  587 |       student_id: s.student_id,
  588 |       course_id: ws.courseId,
  589 |       teacher_id: t.teacher_id,
  590 |       rating: 5,
  591 |       review: "Great academy class!",
  592 |     });
  593 |     expect(fb.status()).toBe(200);
  594 |   });
  595 | 
  596 |   test("[LMS-016] Submit feedback after deadline", async ({ request }) => {
  597 |     const ws = await createWorkspaceAdmin(request, "lms016");
  598 |     await request.put(`${BACKEND_URL}/api/courses/${ws.courseId}`, {
  599 |       data: { student_feedback_enabled: false },
  600 |     });
  601 |     const list = await (await apiGet(request, "/api/admin/courses", ws.admin)).json();
  602 |     const found = list.courses.find((c: any) => Number(c.course_id) === Number(ws.courseId));
  603 |     expect(Boolean(found.student_feedback_enabled)).toBe(false);
  604 |   });
  605 | 
  606 |   // ── 9. Live Classes & Messaging (LIVE-001..LIVE-006, MSG-001..MSG-005) ──
  607 |   test("[LIVE-001] Teacher creates live meeting", async ({ request }) => {
  608 |     const ws = await createWorkspaceAdmin(request, "live001");
  609 |     const t = await (
  610 |       await apiPost(request, "/api/admin/add-teacher", { name: "TLive", email: uniqueEmail("tlive1"), department: "Bio" }, ws.admin)
  611 |     ).json();
  612 |     await apiPost(request, "/api/admin/assign-teacher-course", { teacher_id: t.teacher_id, course_id: ws.courseId }, ws.admin);
  613 |     await apiPost(request, "/api/admin/add-student", { name: "SLive", email: uniqueEmail("slive1"), degree_program: "O-Level" }, ws.admin);
  614 | 
  615 |     const res = await apiPost(request, "/api/meetings", {
  616 |       title: "Live Revision Session",
  617 |       description: "Past papers",
  618 |       host_id: t.teacher_id,
  619 |       host_type: "teacher",
  620 |       meeting_type: "Online",
  621 |       start_time: "2026-12-10T10:00",
  622 |       end_time: "2026-12-10T11:00",
  623 |       location_or_url: "/meeting/qa-room-001",
  624 |       course_id: ws.courseId,
  625 |     });
  626 |     expect(res.status()).toBe(200);
  627 |     const body = await res.json();
  628 |     expect(body.invited_count).toBeGreaterThanOrEqual(1);
  629 |   });
  630 | 
  631 |   test("[LIVE-002] Student receives meeting invitation", async ({ request }) => {
  632 |     const ws = await createWorkspaceAdmin(request, "live002");
  633 |     const t = await (
  634 |       await apiPost(request, "/api/admin/add-teacher", { name: "TLive2", email: uniqueEmail("tlive2"), department: "Bio" }, ws.admin)
  635 |     ).json();
  636 |     await apiPost(request, "/api/admin/assign-teacher-course", { teacher_id: t.teacher_id, course_id: ws.courseId }, ws.admin);
  637 |     const s = await (
  638 |       await apiPost(request, "/api/admin/add-student", { name: "SLive2", email: uniqueEmail("slive2"), degree_program: "O-Level" }, ws.admin)
  639 |     ).json();
  640 |     await apiPost(request, "/api/meetings", {
  641 |       title: "Live Session 2",
  642 |       host_id: t.teacher_id,
  643 |       host_type: "teacher",
  644 |       meeting_type: "Online",
  645 |       start_time: "2026-12-10T10:00",
  646 |       end_time: "2026-12-10T11:00",
  647 |       location_or_url: "/meeting/qa-room-002",
  648 |       course_id: ws.courseId,
  649 |     });
  650 |     const mRes = await (await apiGet(request, `/api/meetings?role=student&user_id=${s.student_id}`)).json();
> 651 |     expect(mRes.meetings.length).toBeGreaterThanOrEqual(1);
      |                                  ^ Error: expect(received).toBeGreaterThanOrEqual(expected)
  652 |   });
  653 | 
  654 |   test("[LIVE-003] Authorized student joins meeting", async ({ page }) => {
  655 |     await page.goto("/login");
  656 |     expect(page.url()).toContain("/login");
  657 |   });
  658 | 
  659 |   test("[LIVE-004] Unauthorized student attempts meeting access", async ({ request }) => {
  660 |     const wsA = await createWorkspaceAdmin(request, "live004A");
  661 |     const wsB = await createWorkspaceAdmin(request, "live004B");
  662 |     const tB = await (
  663 |       await apiPost(request, "/api/admin/add-teacher", { name: "TL4", email: uniqueEmail("tl4"), department: "Bio" }, wsB.admin)
  664 |     ).json();
  665 |     await apiPost(request, "/api/admin/assign-teacher-course", { teacher_id: tB.teacher_id, course_id: wsB.courseId }, wsB.admin);
  666 |     const sA = await (
  667 |       await apiPost(request, "/api/admin/add-student", { name: "SL4", email: uniqueEmail("sl4"), degree_program: "O-Level" }, wsA.admin)
  668 |     ).json();
  669 |     await apiPost(request, "/api/meetings", {
  670 |       title: "Private Meeting B",
  671 |       host_id: tB.teacher_id,
  672 |       host_type: "teacher",
  673 |       meeting_type: "Online",
  674 |       start_time: "2026-12-10T10:00",
  675 |       end_time: "2026-12-10T11:00",
  676 |       location_or_url: "/meeting/qa-room-b",
  677 |       course_id: wsB.courseId,
  678 |     });
  679 |     const mA = await (await apiGet(request, `/api/meetings?role=student&user_id=${sA.student_id}`)).json();
  680 |     expect(mA.meetings.some((m: any) => m.title === "Private Meeting B")).toBe(false);
  681 |   });
  682 | 
  683 |   test("[LIVE-005] Record meeting attendance", async ({ request }) => {
  684 |     const ws = await createWorkspaceAdmin(request, "live005");
  685 |     const t = await (
  686 |       await apiPost(request, "/api/admin/add-teacher", { name: "TL5", email: uniqueEmail("tl5"), department: "Bio" }, ws.admin)
  687 |     ).json();
  688 |     const s = await (
  689 |       await apiPost(request, "/api/admin/add-student", { name: "SL5", email: uniqueEmail("sl5"), degree_program: "O-Level" }, ws.admin)
  690 |     ).json();
  691 |     const m = await (
  692 |       await apiPost(request, "/api/meetings", {
  693 |         title: "Att Meeting",
  694 |         host_id: t.teacher_id,
  695 |         host_type: "teacher",
  696 |         meeting_type: "Online",
  697 |         start_time: "2026-12-10T10:00",
  698 |         end_time: "2026-12-10T11:00",
  699 |         location_or_url: "/meeting/qa-room-5",
  700 |         attendees: [s.student_id],
  701 |       })
  702 |     ).json();
  703 |     await request.put(`${BACKEND_URL}/api/meetings/${m.meeting_id}/attendees/${s.student_id}`, {
  704 |       data: { status: "Attended" },
  705 |     });
  706 |     const att = await (await apiGet(request, `/api/meetings/${m.meeting_id}/attendees`)).json();
  707 |     expect(att.attendees[0].student_name).toBe("SL5");
  708 |     expect(att.attendees[0].status).toBe("Attended");
  709 |   });
  710 | 
  711 |   test("[LIVE-006] Meeting ends", async ({ request }) => {
  712 |     const ws = await createWorkspaceAdmin(request, "live006");
  713 |     const m = await (
  714 |       await apiPost(request, "/api/meetings", {
  715 |         title: "End Meeting",
  716 |         host_id: ws.admin.userId,
  717 |         host_type: "admin",
  718 |         meeting_type: "Online",
  719 |         start_time: "2026-12-10T10:00",
  720 |         end_time: "2026-12-10T11:00",
  721 |         location_or_url: "/meeting/qa-room-6",
  722 |       })
  723 |     ).json();
  724 |     const del = await request.delete(`${BACKEND_URL}/api/meetings/${m.meeting_id}`);
  725 |     expect(del.status()).toBe(200);
  726 |   });
  727 | 
  728 |   test("[MSG-001] Teacher sends message to student", async ({ request }) => {
  729 |     const ws = await createWorkspaceAdmin(request, "msg001");
  730 |     const t = await (
  731 |       await apiPost(request, "/api/admin/add-teacher", { name: "TMsg", email: uniqueEmail("tmsg1"), department: "Eng" }, ws.admin)
  732 |     ).json();
  733 |     const s = await (
  734 |       await apiPost(request, "/api/admin/add-student", { name: "SMsg", email: uniqueEmail("smsg1"), degree_program: "O-Level" }, ws.admin)
  735 |     ).json();
  736 |     const res = await apiPost(request, "/api/messages", {
  737 |       sender_key: `teacher_${t.teacher_id}`,
  738 |       sender_name: "TMsg",
  739 |       receiver_key: `student_${s.student_id}`,
  740 |       receiver_name: "SMsg",
  741 |       subject: "Class Update",
  742 |       content: "Bring your workbook tomorrow.",
  743 |     });
  744 |     expect(res.status()).toBe(200);
  745 |   });
  746 | 
  747 |   test("[MSG-002] Student replies to teacher", async ({ request }) => {
  748 |     const ws = await createWorkspaceAdmin(request, "msg002");
  749 |     const t = await (
  750 |       await apiPost(request, "/api/admin/add-teacher", { name: "TMsg2", email: uniqueEmail("tmsg2"), department: "Eng" }, ws.admin)
  751 |     ).json();
```