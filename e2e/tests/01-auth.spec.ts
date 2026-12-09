import { test, expect } from "@playwright/test";
import { BACKEND_URL, LoginPage, apiPost, createWorkspaceAdmin, uniqueEmail } from "./helpers/api";

test.describe("Module 2: Authentication & Account Management", () => {
  test("[AUTH-001] Register a new user with valid details", async ({ page }) => {
    const email = uniqueEmail("auth001");
    await test.step("Open landing page and launch Quick Start Class modal", async () => {
      await page.goto("/");
      await page.getByRole("button", { name: /Register Academy & Start Class/i }).first().click();
    });

    await test.step("Fill academy signup details and submit", async () => {
      await page.getByPlaceholder("e.g. Apex Tuition Center").fill("QA Horizon Academy");
      await page.getByPlaceholder("e.g. Muhammad Daniyal").fill("QA Founder");
      await page.getByPlaceholder("admin@academy.edu.pk").fill(email);
      await page.getByPlaceholder("••••••••").last().fill("StrongPass123!");
      await page.getByPlaceholder(/Matric Mathematics/i).fill("Physics O-Level");
      await page.getByRole("button", { name: /Create Account & Launch Workspace/i }).click();
    });

    await test.step("Verify account and workspace created", async () => {
      await page.waitForTimeout(1500);
      const loginRes = await page.request.post(`${BACKEND_URL}/api/admin/login`, {
        data: { email, password: "StrongPass123!" },
      });
      expect(loginRes.status()).toBe(200);
      const body = await loginRes.json();
      expect(body.success).toBe(true);
    });
  });

  test("[AUTH-002] Register using an existing email", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "auth002");
    await test.step("Attempt duplicate signup with existing admin email", async () => {
      const dup = await apiPost(request, "/api/admin/signup", {
        name: "Duplicate Admin",
        email: ws.admin.email,
        password: "Password123!",
        academy_name: "Dup Academy",
      });
      expect(dup.status()).toBe(409);
      const body = await dup.json();
      expect(body.success).toBe(false);
    });
  });

  test("[AUTH-003] Login with valid credentials", async ({ page, request }) => {
    const ws = await createWorkspaceAdmin(request, "auth003");
    const loginPage = new LoginPage(page);

    await test.step("Navigate to /login and sign in with valid credentials", async () => {
      await loginPage.goto();
      await loginPage.login(ws.admin.email, ws.password);
    });

    await test.step("Verify redirect to /admin dashboard", async () => {
      await page.waitForURL(/\/admin/, { timeout: 15_000 });
      expect(page.url()).toContain("/admin");
    });
  });

  test("[AUTH-004] Login with incorrect password", async ({ page, request }) => {
    const ws = await createWorkspaceAdmin(request, "auth004");
    const loginPage = new LoginPage(page);

    await test.step("Submit login with wrong password", async () => {
      await loginPage.goto();
      await loginPage.login(ws.admin.email, "WrongPassword999!");
    });

    await test.step("Verify authentication rejected and user stays on /login", async () => {
      await page.waitForTimeout(1000);
      expect(page.url()).toContain("/login");
      const res = await apiPost(request, "/api/user/login", {
        email: ws.admin.email,
        password: "WrongPassword999!",
      });
      expect(res.status()).toBe(401);
    });
  });

  test("[AUTH-005] Login using unregistered email", async ({ request }) => {
    await test.step("Attempt login with unregistered email", async () => {
      const res = await apiPost(request, "/api/user/login", {
        email: uniqueEmail("nonexistent"),
        password: "AnyPassword123!",
      });
      expect(res.status()).toBe(401);
      const body = await res.json();
      expect(body.success).toBe(false);
    });
  });

  test("[AUTH-006] Verify automatic role detection", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "auth006");
    const teacherEmail = uniqueEmail("teacher006");
    const studentEmail = uniqueEmail("student006");

    await test.step("Add teacher and student to workspace", async () => {
      const tRes = await apiPost(
        request,
        "/api/admin/add-teacher",
        { name: "Teacher 006", email: teacherEmail, department: "Science" },
        ws.admin,
      );
      expect(tRes.status()).toBe(200);
      const sRes = await apiPost(
        request,
        "/api/admin/add-student",
        { name: "Student 006", email: studentEmail, degree_program: "O-Level" },
        ws.admin,
      );
      expect(sRes.status()).toBe(200);
    });

    await test.step("Verify /api/user/login detects admin role automatically", async () => {
      const r = await apiPost(request, "/api/user/login", {
        email: ws.admin.email,
        password: ws.password,
      });
      expect(r.status()).toBe(200);
      const b = await r.json();
      expect(b.role).toBe("admin");
    });
  });

  test("[AUTH-007] Access protected dashboard without login", async ({ page }) => {
    await test.step("Clear storage and visit /admin/students", async () => {
      await page.goto("/login");
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await page.goto("/admin/students");
    });

    await test.step("Verify redirect to /login", async () => {
      await page.waitForURL(/\/login/, { timeout: 10_000 });
      expect(page.url()).toContain("/login");
    });
  });

  test("[AUTH-008] Logout from account", async ({ page, request }) => {
    const ws = await createWorkspaceAdmin(request, "auth008");
    const loginPage = new LoginPage(page);

    await test.step("Log in and click Sign Out", async () => {
      await loginPage.goto();
      await loginPage.login(ws.admin.email, ws.password);
      await page.waitForURL(/\/admin/);
      await page.getByRole("button", { name: /sign out/i }).first().click();
      const confirmBtn = page.getByRole("button", { name: /^(sign out|confirm|yes)$/i }).last();
      if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmBtn.click();
      }
    });

    await test.step("Verify session cleared and redirected to /login", async () => {
      await page.waitForURL(/\/login/, { timeout: 10_000 });
      const loggedIn = await page.evaluate(() => localStorage.getItem("isLoggedIn"));
      expect(loggedIn).toBeNull();
    });
  });

  test("[AUTH-009] Access system using expired session", async ({ page }) => {
    await test.step("Simulate expired/missing session and reload /student/courses", async () => {
      await page.goto("/login");
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await page.goto("/student/courses");
      await page.waitForURL(/\/login/, { timeout: 10_000 });
      expect(page.url()).toContain("/login");
    });
  });

  test("[AUTH-010] Change password", async ({ request }) => {
    const ws = await createWorkspaceAdmin(request, "auth010");
    const newPassword = "NewQaPassword456!";

    await test.step("Change password via /api/user/change-password", async () => {
      const res = await apiPost(request, "/api/user/change-password", {
        role: "admin",
        userId: ws.admin.userId,
        oldPassword: ws.password,
        newPassword,
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
    });

    await test.step("Verify new password works and old password fails", async () => {
      const ok = await apiPost(request, "/api/admin/login", {
        email: ws.admin.email,
        password: newPassword,
      });
      expect(ok.status()).toBe(200);

      const bad = await apiPost(request, "/api/admin/login", {
        email: ws.admin.email,
        password: ws.password,
      });
      expect(bad.status()).toBe(401);
    });
  });
});

