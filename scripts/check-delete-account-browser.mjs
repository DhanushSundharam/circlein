import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { chromium } from 'playwright-core';

const SCREENSHOT_DIR = '/Users/sdhanush/.gemini/antigravity/brain/cc4392a6-475d-4b6f-b275-ecc0392b75e8/scratch';

const server = spawn(process.execPath, ['scripts/serve.mjs', '--port', '0'], {
  stdio: ['ignore', 'pipe', 'inherit'],
});

let browser;
try {
  const origin = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Preview server did not start')), 5000);
    server.once('error', reject);
    server.stdout.on('data', (chunk) => {
      const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/);
      if (match) {
        clearTimeout(timer);
        resolve(match[0]);
      }
    });
  });

  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  });

  const context = await browser.newContext({
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  });
  await context.route('**/www.googletagmanager.com/**', (route) => route.abort());

  let scenario = 'happy';
  let deleteCalls = 0;
  let verifyCalls = 0;
  let proofConsumed = false;

  await context.route('**/sendOtpMsg91', async (route) => {
    const body = route.request().postDataJSON();
    assert.equal(body.data.purpose, 'account_deletion');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        result: {
          challengeId: 'otpc_test_delete_1',
          resendCooldownSec: 60,
          otpLength: 6,
        },
      }),
    });
  });

  await context.route('**/verifyOtpMsg91', async (route) => {
    verifyCalls += 1;
    const body = route.request().postDataJSON();
    if (body.data.otp === '000000') {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            status: 'INVALID_ARGUMENT',
            message: 'Incorrect OTP entered. Please check the SMS code and try again.',
            details: { reasonCode: 'WRONG_OTP' },
          },
        }),
      });
      return;
    }
    if (scenario === 'expired') {
      await route.fulfill({
        status: 408,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            status: 'DEADLINE_EXCEEDED',
            message: 'Your OTP session has expired. Please request a new OTP.',
            details: { reasonCode: 'SESSION_EXPIRED' },
          },
        }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        result: {
          customToken: null,
          phoneNumber: '+919876543210',
          otpProof: 'proof_test_single_use_12345',
          proofExpiresAtMs: Date.now() + 300000,
          createdNewAuthUser: false,
          accountFound: true,
        },
      }),
    });
  });

  await context.route('**/deleteAccountVerified', async (route) => {
    deleteCalls += 1;
    const body = route.request().postDataJSON();
    assert.equal(body.data.confirmDeletion, true);
    if (scenario === 'slow_duplicate') {
      await new Promise((r) => setTimeout(r, 150));
    }
    if (proofConsumed) {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            status: 'FAILED_PRECONDITION',
            message: 'This OTP verification proof has already been used. Please verify OTP again.',
            details: { reasonCode: 'OTP_PROOF_REPLAYED' },
          },
        }),
      });
      return;
    }
    proofConsumed = true;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ result: { success: true } }),
    });
  });

  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // 1. Navigate from Footer & Privacy links cleanly
  await page.goto(origin + '/privacy', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Request account and data deletion online' }).click();
  await page.waitForURL('**/delete-account');
  await page.waitForSelector('h1');

  await page.screenshot({ path: `${SCREENSHOT_DIR}/delete-account-desktop.png`, fullPage: true });
  assert.ok(await page.locator('footer').getByRole('link', { name: 'Delete Account' }).isVisible());

  // Check mobile responsive layout without horizontal overflow
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  assert.equal(overflow, false, 'Mobile /delete-account must have no horizontal overflow');
  await page.screenshot({ path: `${SCREENSHOT_DIR}/delete-account-mobile.png`, fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });

  // 2. Test Invalid OTP -> rejected, deletion NOT called
  await page.locator('#delete-phone-input').fill('9876543210');
  await page.getByRole('button', { name: 'Send verification code' }).click();
  await page.locator('#delete-otp-input').fill('000000');
  await page.getByRole('button', { name: 'Verify OTP' }).click();
  await page.getByRole('alert').waitFor();
  assert.match(await page.getByRole('alert').textContent(), /Incorrect OTP/i);
  assert.equal(deleteCalls, 0);

  // 3. Test Expired OTP -> error shown & resets to phone step cleanly
  scenario = 'expired';
  await page.locator('#delete-otp-input').fill('246810');
  await page.getByRole('button', { name: 'Verify OTP' }).click();
  assert.match(await page.getByRole('alert').textContent(), /expired/i);
  await page.locator('#delete-phone-input').waitFor();

  // 4. Test Happy Path + Explicit Confirmation + Double-Click Duplicate Guard
  scenario = 'slow_duplicate';
  await page.locator('#delete-phone-input').fill('9876543210');
  await page.getByRole('button', { name: 'Send verification code' }).click();
  await page.locator('#delete-otp-input').fill('246810');
  await page.getByRole('button', { name: 'Verify OTP' }).click();

  const deleteBtn = page.getByRole('button', { name: 'Permanently delete account' });
  await deleteBtn.waitFor();
  assert.equal(await deleteBtn.isDisabled(), true);
  assert.equal(deleteCalls, 0);

  // Confirm otpProof is never saved to localStorage or URL
  const leakedStorage = await page.evaluate(() => ({
    local: JSON.stringify(window.localStorage),
    url: window.location.href,
  }));
  assert.equal(leakedStorage.local.includes('proof_test_single_use'), false);
  assert.equal(leakedStorage.url.includes('proof_test_single_use'), false);

  await page.locator('#confirm-deletion-checkbox').check();
  assert.equal(await deleteBtn.isDisabled(), false);

  // Synchronous duplicate clicks must only submit once
  await deleteBtn.evaluate((el) => {
    el.click();
    el.click();
  });
  await page.getByText('Account deletion request confirmed').waitFor();
  assert.equal(deleteCalls, 1);
  assert.ok(verifyCalls >= 3);
  assert.equal(pageErrors.length, 0, pageErrors.join('\n'));

  console.log('PASS: /delete-account Playwright E2E verified links, responsive layout, invalid OTP, expired OTP, explicit confirmation, and duplicate prevention.');
  await context.close();
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
