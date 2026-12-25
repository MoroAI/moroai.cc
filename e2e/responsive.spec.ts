// e2e/responsive.spec.ts
import { test, expect } from '@playwright/test';

const ROUTES = ['/', '/benchmarks/', '/features/', '/about/', '/docs/getting-started/quickstart/', '/blog/'];

for (const route of ROUTES) {
  test(`${route} — no horizontal overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(route, { waitUntil: 'domcontentloaded' });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow of ${overflow}px on ${route}`).toBeLessThanOrEqual(0);
    expect(errors.filter((e) => !e.includes('favicon') && !e.includes('pagefind'))).toEqual([]);
  });

  test(`${route} — visual snapshot`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600); // let animations settle
    await expect(page).toHaveScreenshot({ maxDiffPixelRatio: 0.05, fullPage: false });
  });
}

test('Theme toggle flips between dark and light mode', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  // Initial default state is dark
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(true);

  // Click toggle to switch to light (retry briefly only if hydration finishes after load)
  await page.locator('.moro-theme-toggle:visible').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem('moro-theme'))).toBe('light');

  // Click toggle again to switch back to dark
  await page.locator('.moro-theme-toggle:visible').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('moro-theme'))).toBe('dark');
});

test('Wedge playgrounds and 17-module scope vault are interactive', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });

  // Wedge 01: toggle Naive Cosine vs + MI Guard
  const miSection = page.locator('#features');
  await miSection.scrollIntoViewIfNeeded();
  await expect(miSection.getByText('01 / 19 · Active Core Wedge')).toBeVisible();
  await expect(miSection.getByText('02 / 19 · Active Core Wedge')).toBeVisible();
  await expect(miSection.getByText('⚠ FALSE POS')).toBeVisible();
  await expect(miSection.getByText('⚠ FALSE NEG')).toBeVisible();

  // Wait for client:visible hydration on mobile by retrying the click until state flips
  const naiveBtn = miSection.getByRole('button', { name: 'Naive Cosine' });
  await expect(async () => {
    await naiveBtn.click();
    await expect(naiveBtn).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
  }).toPass({ timeout: 10000 });
  await expect(miSection.getByText('⚠ FALSE POS')).toHaveCount(0);
  await miSection.getByRole('button', { name: '+ MI Guard' }).click();
  await expect(miSection.getByText('⚠ FALSE POS')).toBeVisible();

  // Wedge 02: tamper SHA-256 chain and reset
  await expect(miSection.getByText('Chain Verified · SHA-256 Match')).toBeVisible();
  await miSection.getByRole('button', { name: 'Tamper 1 byte in Data' }).click();
  await expect(miSection.getByText('Tamper Detected · Mismatch at DATASET')).toBeVisible();
  await miSection.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(miSection.getByText('Chain Verified · SHA-256 Match')).toBeVisible();

  // 17-Module Scope Vault: open Full 19 Map and X-Ray a locked module
  await miSection.getByRole('button', { name: 'Full 19 Map' }).click();
  await expect(miSection.getByText('CORE WEDGE').first()).toBeVisible();
  await miSection.getByRole('button', { name: /GGUF \/ Ollama Exporter/ }).click();
  await expect(miSection.getByText('MODULE 06 / 19')).toBeVisible();
});

