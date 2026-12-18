import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { build, preview } from "vite";

const chrome = process.env.KITUNGA_TEST_CHROME || "/usr/bin/google-chrome";

test(
  "Activation et récupération MFA dans Chrome avec une API simulée",
  {
    skip:
      !process.env.CI && !existsSync(chrome) && "Définir KITUNGA_TEST_CHROME",
    timeout: 120000,
  },
  async (t) => {
    const outDir = mkdtempSync(join(tmpdir(), "kitunga-auth-"));
    t.after(() => rmSync(outDir, { recursive: true, force: true }));
    const options = { build: { outDir }, logLevel: "error" };
    await build(options);
    const site = await preview({
      ...options,
      preview: { host: "127.0.0.1", port: 0 },
    });
    t.after(() => site.close());
    const browser = await chromium.launch({ executablePath: chrome });
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    const email = "admin@example.test",
      password = "test-only-password";
    const codes = Array.from({ length: 10 }, (_, i) => "ABCD-100" + i);
    const ticket = "t".repeat(43);
    const setup = {
      secret: "TESTONLY",
      uri: "otpauth://totp/Test?secret=TESTONLY",
    };
    const calls = [];
    let failSetup = false;
    await page.route("**/api/**", (route) => {
      const req = route.request(),
        path = new URL(req.url()).pathname.slice("/api/auth/admin/".length);
      const body = req.postDataJSON();
      calls.push({ path, body });
      switch (path) {
        case "me":
          return route.fulfill({ status: 401, json: null });
        case "activation/request":
          return route.fulfill({ status: 202, json: {} });
        case "mfa/recovery":
          if (body.code !== codes[0])
            return route.fulfill({ status: 401, json: null });
          return route.fulfill({ json: { ticket, expiresIn: 300 } });
        case "login":
        case "activation/verify":
          return route.fulfill({ json: { ticket, expiresIn: 300 } });
        case "activation/mfa/setup":
          if (failSetup) {
            failSetup = false;
            return route.fulfill({ status: 503, json: null });
          }
          return route.fulfill({ json: setup });
        case "activation/complete":
          return route.fulfill({ json: { recoveryCodes: codes } });
        default:
          return route.fulfill({ status: 404 });
      }
    });
    const fill = (id, value) => page.locator("#" + id).fill(value);
    const submit = () => page.locator("button[type=submit]").click();
    const otp = () => page.locator("#code").pressSequentially("123456");
    const showCodes = async () => {
      await fill("password", password);
      await otp();
      await submit();
      await page
        .getByRole("heading", { name: "Vos codes de secours" })
        .waitFor();
      assert.deepEqual(calls.at(-1), {
        path: "activation/complete",
        body: { email, password, code: "123456", ticket },
      });
      assert.deepEqual(
        await page.getByRole("listitem").allTextContents(),
        codes,
      );
      assert.equal(
        await page.getByText(setup.secret, { exact: true }).count(),
        0,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await submit();
      await page.getByRole("checkbox").check();
      await submit();
      await page.getByRole("button", { name: "Se connecter" }).waitFor();
      assert.equal(await page.getByText(codes[0]).count(), 0);
      assert.equal(
        await page.evaluate(() => localStorage.length + sessionStorage.length),
        0,
      );
    };
    await page.goto("http://127.0.0.1:" + site.httpServer.address().port);
    await page.getByRole("button", { name: "Activer mon compte" }).click();
    await fill("email", email);
    await submit();
    await otp();
    await submit();
    await fill("confirm", password);
    await showCodes();

    await page.setViewportSize({ width: 375, height: 812 });
    await fill("password", password);
    await submit();
    await page
      .getByRole("heading", { name: "Confirmez votre identité" })
      .waitFor();
    await page
      .getByRole("button", { name: "Utiliser un code de secours" })
      .click();
    await fill("password", password);
    await fill("recovery-code", "FFFF-FFFF");
    await submit();
    await page.getByRole("alert").waitFor();
    failSetup = true;
    await fill("recovery-code", "abcd1000");
    await submit();
    await page.getByRole("button", { name: "Recharger le QR code" }).click();
    await page
      .getByRole("heading", { name: "Configurez votre nouvel appareil" })
      .waitFor();
    assert.equal(await page.locator("#confirm").count(), 0);
    assert.equal(calls.filter((c) => c.path === "mfa/recovery").length, 2);
    assert.deepEqual(
      calls.slice(-2).map((c) => c.body),
      [
        { email, ticket },
        { email, ticket },
      ],
    );
    await showCodes();
    assert.ok(!calls.some((c) => c.path === "mfa/verify"));
  },
);
