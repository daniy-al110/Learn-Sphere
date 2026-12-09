# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 04-fees-attendance-lms.spec.ts >> Modules 6-10: Attendance, Fees, LMS, Live, Messaging & Subscriptions >> [SUB-012] Access platform controls as Workspace Admin
- Location: tests\04-fees-attendance-lms.spec.ts:923:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 403
Received: 200
```

# Test source

```ts
  826 |     const reqRes = await (
  827 |       await apiPost(request, "/api/super-admin/upgrade-request", {
  828 |         academy_name: ws.academyName,
  829 |         contact_name: "Admin Sub4",
  830 |         contact_email: ws.admin.email,
  831 |         requested_tier: "tuition",
  832 |         billing_cycle: "monthly",
  833 |         amount_pkr: 4999,
  834 |         transaction_id: `TXN4-${Date.now()}`,
  835 |       })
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
  850 |       await apiPost(request, "/api/super-admin/upgrade-request", {
  851 |         academy_name: ws.academyName,
  852 |         contact_name: "Admin Sub5",
  853 |         contact_email: ws.admin.email,
  854 |         requested_tier: "academy",
  855 |         billing_cycle: "monthly",
  856 |         amount_pkr: 14999,
  857 |         transaction_id: `TXN5-${Date.now()}`,
  858 |       })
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
  908 |   });
  909 | 
  910 |   test("[SUB-010] Plan expires", async ({ request }) => {
  911 |     const ws = await createWorkspaceAdmin(request, "sub010");
  912 |     const plan = await (await apiGet(request, `/api/courses/${ws.courseId}/plan`)).json();
  913 |     expect(plan.success).toBe(true);
  914 |   });
  915 | 
  916 |   test("[SUB-011] Verify historical student records after downgrade", async ({ request }) => {
  917 |     const ws = await createWorkspaceAdmin(request, "sub011");
  918 |     await apiPost(request, "/api/admin/add-student", { name: "HistStu", email: uniqueEmail("hist11"), degree_program: "O-Level" }, ws.admin);
  919 |     const students = await (await apiGet(request, "/api/admin/students", ws.admin)).json();
  920 |     expect(students.students.length).toBeGreaterThanOrEqual(1);
  921 |   });
  922 | 
  923 |   test("[SUB-012] Access platform controls as Workspace Admin", async ({ request }) => {
  924 |     const ws = await createWorkspaceAdmin(request, "sub012");
  925 |     const res = await apiGet(request, "/api/super-admin/platform/overview", ws.admin);
> 926 |     expect(res.status()).toBe(403);
      |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  927 |   });
  928 | });
  929 | 
```