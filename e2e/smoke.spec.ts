import { test, expect } from '@playwright/test';

test('homepage loads successfully', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Wazivo/i);
});

test('homepage has visible content', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();
});

for (const [locale, direction] of [
  ['en', 'ltr'],
  ['ar', 'rtl'],
]) {
  test(`localized homepage renders with the correct direction for ${locale}`, async ({ page }) => {
    const response = await page.goto(`/${locale}`);

    expect(response?.status()).toBe(200);
    await expect(page.locator(`[lang="${locale}"][dir="${direction}"] h1`)).toBeVisible();
  });
}

test('unsupported language returns 404', async ({ request }) => {
  const response = await request.get('/unsupported-language');
  expect(response.status()).toBe(404);
});

test('proxy adds security headers to page responses', async ({ request }) => {
  const response = await request.get('/');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-security-policy']).toContain("default-src 'self'");
  expect(response.headers()['x-frame-options']).toBe('DENY');
});

test('proxy enforces the analysis request limit', async ({ request }) => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await request.get('/api/analyze');
    expect(response.status()).toBe(405);
  }

  const response = await request.get('/api/analyze');
  expect(response.status()).toBe(429);
  expect(Number(response.headers()['retry-after'])).toBeGreaterThan(0);
});

test('affiliate dashboard reads browser data after hydration', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'wazivo_affiliate_clicks',
      JSON.stringify([
        {
          platform: 'Bayt.com',
          region: 'Egypt',
          query: 'QA Engineer',
          timestamp: '2026-01-01T00:00:00Z',
        },
      ])
    );
  });

  await page.goto('/admin');
  await expect(page.getByText('Egypt • QA Engineer')).toBeVisible();
});
