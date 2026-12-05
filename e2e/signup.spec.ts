import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function expectNoA11yViolations(page: Page) {
  const browser = page.context().browser();
  const isFirefox = browser?.browserType().name() === 'firefox';
  let target = page;
  let snapshot;

  // Injecting axe into the live Firefox page kills the content process on the
  // next interaction, so run the check against a copy of the markup instead.
  if (isFirefox && browser) {
    snapshot = await browser.newContext();
    target = await snapshot.newPage();
    const html = await page.content();
    await target.setContent(html.replace('<head>', '<head><base href="http://127.0.0.1:43123/">'));
  }

  try {
    const results = await new AxeBuilder({ page: target })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  } finally {
    await snapshot?.close();
  }
}

test.describe('account sign-up', () => {
  test('happy path creates an account', async ({ page }) => {
    await page.goto('/');
    await expectNoA11yViolations(page);

    await page.getByLabel('First name').fill('Osborne');
    await page.getByLabel('Last name').fill('Aigbiremolen');
    await page.getByLabel('Email address').fill('osborne@example.com');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByRole('heading', { name: 'Account created' })).toBeFocused();
    await expect(page.getByRole('status')).toContainText('You can close this page');
    await expectNoA11yViolations(page);
  });

  test('empty submit shows field errors and moves focus', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByLabel('First name')).toBeFocused();
    await expect(page.getByText('Enter your first name.')).toBeVisible();
    await expect(page.getByText('Enter your last name.')).toBeVisible();
    await expect(page.getByLabel('Email address')).toHaveAttribute('aria-invalid', 'true');
    await expectNoA11yViolations(page);
  });

  test('invalid email is explained next to the field', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('First name').fill('Osborne');
    await page.getByLabel('Last name').fill('Aigbiremolen');
    await page.getByLabel('Email address').fill('not-an-email');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByLabel('Email address')).toBeFocused();
    await expect(page.getByText('Enter an email address in the correct format')).toBeVisible();
  });

  test('API failure is announced without repeating personal data', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('First name').fill('Osborne');
    await page.getByLabel('Last name').fill('Aigbiremolen');
    await page.getByLabel('Email address').fill('osborne@fail.example');
    await page.getByRole('button', { name: 'Create account' }).click();

    const banner = page.getByRole('alert');
    await expect(banner).toContainText('unavailable');
    await expect(banner).not.toContainText('osborne@fail.example');
    await expect(banner).toBeFocused();
  });
});
