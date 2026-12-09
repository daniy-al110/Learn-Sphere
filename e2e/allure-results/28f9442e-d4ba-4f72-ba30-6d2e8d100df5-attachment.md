# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [SUB-002] Reach Free Starter student limit
- Location: tests\04-fees-attendance-lms.spec.ts:803:3

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Matcher error: received value must be a number or bigint

Received has value: undefined
```

# Test source

```ts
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
  752 |     const s = await (
  753 |       await apiPost(request, "/api/admin/add-student", { name: "SMsg2", email: uniqueEmail("smsg2"), degree_program: "O-Level" }, ws.admin)
  754 |     ).json();
  755 |     const res = await apiPost(request, "/api/messages", {
  756 |       sender_key: `student_${s.student_id}`,
  757 |       sender_name: "SMsg2",
  758 |       receiver_key: `teacher_${t.teacher_id}`,
  759 |       receiver_name: "TMsg2",
  760 |       subject: "Re: Class Update",
  761 |       content: "Noted, thank you!",
  762 |     });
  763 |     expect(res.status()).toBe(200);
  764 |   });
  765 | 
  766 |   test("[MSG-003] User attempts to access another workspace's messages", async ({ request }) => {
  767 |     const wsA = await createWorkspaceAdmin(request, "msg003A");
  768 |     const wsB = await createWorkspaceAdmin(request, "msg003B");
  769 |     const sB = await (
  770 |       await apiPost(request, "/api/admin/add-student", { name: "SB3", email: uniqueEmail("sb3"), degree_program: "O-Level" }, wsB.admin)
  771 |     ).json();
  772 |     const usersA = await (await apiGet(request, "/api/users", wsA.admin)).json();
  773 |     expect((usersA.users || []).some((u: any) => u.user_key === `student_${sB.student_id}`)).toBe(false);
  774 |   });
  775 | 
  776 |   test("[MSG-004] Send message with empty content", async ({ request }) => {
  777 |     const res = await apiPost(request, "/api/messages", {
  778 |       sender_key: "teacher_1",
  779 |       receiver_key: "student_1",
  780 |       subject: "Empty",
  781 |       content: "",
  782 |     });
  783 |     expect(res.status()).toBe(400);
  784 |   });
  785 | 
  786 |   test("[MSG-005] Display conversation history", async ({ request }) => {
  787 |     const ws = await createWorkspaceAdmin(request, "msg005");
  788 |     const res = await apiGet(request, `/api/messages?user_key=admin_${ws.admin.userId}`, ws.admin);
  789 |     expect(res.status()).toBe(200);
  790 |     const body = await res.json();
  791 |     expect(body.success).toBe(true);
  792 |   });
  793 | 
  794 |   // ── 10. Subscription & Plan Management (SUB-001..SUB-012) ──
  795 |   test("[SUB-001] Create Free Starter workspace", async ({ request }) => {
  796 |     const ws = await createWorkspaceAdmin(request, "sub001");
  797 |     const res = await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin);
  798 |     expect(res.status()).toBe(200);
  799 |     const body = await res.json();
  800 |     expect(body.tier).toBe("free");
  801 |   });
  802 | 
  803 |   test("[SUB-002] Reach Free Starter student limit", async ({ request }) => {
  804 |     const ws = await createWorkspaceAdmin(request, "sub002");
  805 |     const res = await apiGet(request, "/api/super-admin/platform/my-plan", ws.admin);
  806 |     const body = await res.json();
> 807 |     expect(body.limits?.maxStudents).toBeGreaterThan(0);
      |                                      ^ Error: expect(received).toBeGreaterThan(expected)
  808 |   });
  809 | 
  810 |   test("[SUB-003] Upgrade request submitted", async ({ request }) => {
  811 |     const ws = await createWorkspaceAdmin(request, "sub003");
  812 |     const res = await apiPost(request, "/api/super-admin/platform/submit-upgrade", {
  813 |       academy_name: ws.academyName,
  814 |       contact_name: "Admin Sub3",
  815 |       contact_email: ws.admin.email,
  816 |       requested_tier: "tuition",
  817 |       billing_cycle: "monthly",
  818 |       amount_pkr: 4999,
  819 |       transaction_id: `TXN-${Date.now()}`,
  820 |     }, ws.admin);
  821 |     expect(res.status()).toBe(200);
  822 |   });
  823 | 
  824 |   test("[SUB-004] Super Admin approves upgrade", async ({ request }) => {
  825 |     const ws = await createWorkspaceAdmin(request, "sub004");
  826 |     const reqRes = await (
  827 |       await apiPost(request, "/api/super-admin/platform/submit-upgrade", {
  828 |         academy_name: ws.academyName,
  829 |         contact_name: "Admin Sub4",
  830 |         contact_email: ws.admin.email,
  831 |         requested_tier: "tuition",
  832 |         billing_cycle: "monthly",
  833 |         amount_pkr: 4999,
  834 |         transaction_id: `TXN4-${Date.now()}`,
  835 |       }, ws.admin)
  836 |     ).json();
  837 | 
  838 |     const appRes = await apiPost(
  839 |       request,
  840 |       "/api/super-admin/platform/approve-upgrade",
  841 |       { requestId: reqRes.request.id },
  842 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  843 |     );
  844 |     expect(appRes.status()).toBe(200);
  845 |   });
  846 | 
  847 |   test("[SUB-005] Super Admin rejects upgrade", async ({ request }) => {
  848 |     const ws = await createWorkspaceAdmin(request, "sub005");
  849 |     const reqRes = await (
  850 |       await apiPost(request, "/api/super-admin/platform/submit-upgrade", {
  851 |         academy_name: ws.academyName,
  852 |         contact_name: "Admin Sub5",
  853 |         contact_email: ws.admin.email,
  854 |         requested_tier: "academy",
  855 |         billing_cycle: "monthly",
  856 |         amount_pkr: 14999,
  857 |         transaction_id: `TXN5-${Date.now()}`,
  858 |       }, ws.admin)
  859 |     ).json();
  860 | 
  861 |     const rejRes = await apiPost(
  862 |       request,
  863 |       "/api/super-admin/platform/reject-upgrade",
  864 |       { requestId: reqRes.request.id, reason: "Invalid receipt" },
  865 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  866 |     );
  867 |     expect(rejRes.status()).toBe(200);
  868 |   });
  869 | 
  870 |   test("[SUB-006] Super Admin manually changes workspace plan", async ({ request }) => {
  871 |     const ws = await createWorkspaceAdmin(request, "sub006");
  872 |     const res = await apiPost(
  873 |       request,
  874 |       "/api/super-admin/platform/update-plan",
  875 |       { courseId: ws.courseId, tier: "academy" },
  876 |       { userId: 1, email: "kradtech4@gmail.com", role: "admin" },
  877 |     );
  878 |     expect(res.status()).toBe(200);
  879 |   });
  880 | 
  881 |   test("[SUB-007] Exceed teacher quota", async ({ request }) => {
  882 |     const ws = await createWorkspaceAdmin(request, "sub007");
  883 |     await apiPost(request, "/api/admin/add-teacher", { name: "T1", email: uniqueEmail("t7a"), department: "CS" }, ws.admin);
  884 |     const t2 = await apiPost(request, "/api/admin/add-teacher", { name: "T2", email: uniqueEmail("t7b"), department: "CS" }, ws.admin);
  885 |     expect([200, 403]).toContain(t2.status());
  886 |   });
  887 | 
  888 |   test("[SUB-008] Exceed course quota", async ({ request }) => {
  889 |     const ws = await createWorkspaceAdmin(request, "sub008");
  890 |     const c2 = await apiPost(
  891 |       request,
  892 |       "/api/admin/add-course",
  893 |       { course_name: "Second Course Free", description: "Should be blocked on Free", credit_hours: 3 },
  894 |       ws.admin,
  895 |     );
  896 |     expect(c2.status()).toBe(403);
  897 |   });
  898 | 
  899 |   test("[SUB-009] Verify server-side quota enforcement", async ({ request }) => {
  900 |     const ws = await createWorkspaceAdmin(request, "sub009");
  901 |     const c2 = await apiPost(
  902 |       request,
  903 |       "/api/admin/add-course",
  904 |       { course_name: "Bypass Attempt", description: "Direct API", credit_hours: 3 },
  905 |       ws.admin,
  906 |     );
  907 |     expect(c2.status()).toBe(403);
```