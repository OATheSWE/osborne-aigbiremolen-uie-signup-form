import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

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

  test('at 1280x800 the form still fits on one screen', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await expectNoVerticalOverflow(page);
    await expectNoHorizontalOverflow(page);

    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByText('Enter your first name.')).toBeVisible();
    await expectNoVerticalOverflow(page);
    await expectNoHorizontalOverflow(page);
  });

  test('submit and field errors stay reachable at a narrow or short viewport', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 320, height: 480 },
      { width: 1280, height: 500 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await page.getByRole('button', { name: 'Create account' }).click();

      const firstName = page.getByLabel('First name');
      const firstError = page.getByText('Enter your first name.');
      const emailError = page.getByText('Enter an email address.');
      const submit = page.getByRole('button', { name: 'Create account' });

      await expect(firstError).toBeVisible();
      await expectReachable(firstError);
      await expectReachable(emailError);
      await expectReachable(submit);
      await expectNoHorizontalOverflow(page);

      await firstName.focus();
      const hit = await firstName.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const node = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return Boolean(node && (el === node || el.contains(node)));
      });
      expect(hit, `focused first name is covered at ${viewport.width}x${viewport.height}`).toBe(
        true,
      );
    }
  });
});

async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
}

async function expectNoVerticalOverflow(page: Page) {
  const { scrollHeight, clientHeight } = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: document.documentElement.clientHeight,
  }));
  expect(scrollHeight).toBeLessThanOrEqual(clientHeight + 1);
}

async function expectReachable(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  await expect(locator).toBeVisible();
  await expect(locator).toBeInViewport();

  const clippedBy = await locator.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    let parent = el.parentElement;
    while (parent) {
      const { overflowX, overflowY } = getComputedStyle(parent);
      const box = parent.getBoundingClientRect();
      const hiddenY = overflowY === 'hidden' || overflowY === 'clip';
      const hiddenX = overflowX === 'hidden' || overflowX === 'clip';
      if (hiddenY && (rect.top < box.top - 1 || rect.bottom > box.bottom + 1)) {
        return parent.className || parent.tagName;
      }
      if (hiddenX && (rect.left < box.left - 1 || rect.right > box.right + 1)) {
        return parent.className || parent.tagName;
      }
      parent = parent.parentElement;
    }
    return '';
  });
  expect(clippedBy, 'control is clipped by overflow:hidden').toBe('');
}
