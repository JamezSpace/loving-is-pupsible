import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, id = 'u0') {
  await page.goto('/auth/sign-in');
  await page.getByLabel('Try a demo account').selectOption(id);
  await page.getByText('Continue as demo user').click();
  await expect(page).toHaveURL(id === 'u9' ? /admin\/reports$/ : /discover$/);
}
async function logout(page: Page) {
  await page.getByLabel('Account menu').click();
  await page.getByText('Sign out').click();
  await expect(page).toHaveURL(/sign-in$/);
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    page.url(),
  ).toBeLessThanOrEqual(1);
}
test('landing, filtered search and anonymous route guards', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Browse dogs').click();
  await expect(page.locator('dog-card')).toHaveCount(8);
  await page.getByLabel('Search', { exact: true }).fill('samoyed');
  await expect(page.locator('dog-card')).toHaveCount(1);
  await page.getByLabel('Sex').selectOption({ label: 'Male' });
  await page.getByText('Show all dogs').click();
  await page.getByText('Show more dogs').click();
  await expect(page.locator('dog-card')).toHaveCount(9);
  await page.goto('/my-dogs');
  await expect(page).toHaveURL(/sign-in$/);
});
test('mobile registration, photo, publication and archive', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByText('Get started').click();
  await page.getByLabel('Email', { exact: true }).fill('test@example.test');
  await page.getByLabel('Demo password').fill('example123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByLabel('Display name').fill('Demo');
  await page.getByText('Simulate email verification').click();
  await page.getByRole('checkbox').first().check();
  await page.getByRole('checkbox').last().check();
  await page.getByText('Continue', { exact: true }).click();
  await page.getByText('Add a dog', { exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Fido');
  await page.getByLabel('Breed', { exact: true }).fill('Mixed');
  await page.getByRole('combobox', { name: 'Sex' }).selectOption({ label: 'Male' });
  await page.getByLabel('Birth date', { exact: true }).fill('2021-03-02');
  await page.getByLabel('Breeding availability').selectOption({ label: 'Open to enquiries' });
  await page.getByLabel(/reached adult/).check();
  await page.getByLabel(/information is accurate/).check();
  await page.getByText('Publish profile').click();
  await expect(page.getByRole('alert')).toContainText('photo');
  await page.getByLabel('Choose photos').setInputFiles('public/dog-2.webp');
  await expect(page.getByAltText('Dog preview')).toBeVisible();
  await noOverflow(page);
  await page.getByText('Publish profile').click();
  await expect(page.getByText(/Published · Open/)).toBeVisible();
  await page.reload();
  await page.getByText('Archive', { exact: true }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.getByText('Restore draft').click();
  await expect(page.getByText(/Draft · Open/)).toBeVisible();
  await noOverflow(page);
});
test('request, acceptance, messaging, closure and notifications across two owners', async ({ page }) => {
  await login(page);
  await page.getByText('Sky', { exact: true }).click();
  await page.getByLabel('Introduction (optional)').fill('Hello Sky');
  await page.getByText('Request connection').click();
  await expect(page.getByText('Withdraw request')).toBeVisible();
  await logout(page);
  await login(page, 'u5');
  await page.getByLabel('Notifications').click();
  await page.getByText(/sent a connection/).click();
  await expect(page.getByText('Hello Sky')).toBeVisible();
  await page.getByText('Accept request').click();
  await page.getByText('Open conversation').click();
  await page.getByLabel('Message', { exact: true }).fill('Thanks for your note.');
  await page.getByText('Send', { exact: true }).click();
  await expect(page.getByText('Thanks for your note.')).toBeVisible();
  const url = page.url();
  await logout(page);
  await login(page);
  await page.goto(url);
  await expect(page.getByText('Thanks for your note.')).toBeVisible();
  await page.getByText('Close connection', { exact: true }).click();
  await page.getByText('Confirm closure').click();
  await expect(page.getByText(/read-only/)).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(0);
});
test('block, report and moderate a listing', async ({ page }) => {
  await login(page);
  await page.goto('/admin/reports');
  await expect(page).toHaveURL(/forbidden$/);
  await page.goto('/dogs/d1');
  await page.getByRole('button', { name: 'Report dog' }).click();
  await page.getByText('Submit report').click();
  await page.getByRole('button', { name: 'Block owner' }).click();
  await page.getByRole('dialog').getByText('Block owner').click();
  await page.getByText('Unblock', { exact: true }).click();
  await logout(page);
  await login(page, 'u9');
  await page.getByLabel('Decision and reason').fill('Reviewed');
  await page.getByText('Resolve report').click();
  await expect(page.getByText(/Resolved · Reviewed/)).toBeVisible();
  await page.goto('/admin/dogs');
  await page.locator('.item').filter({ hasText: 'Luna' }).getByText('Hide').click();
  await logout(page);
  await page.goto('/discover');
  await expect(page.locator('dog-card')).toHaveCount(7);
});

test('decline, withdraw and show history on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await login(page);
  await page.getByRole('link', { name: 'Connections', exact: true }).click();
  await page.locator('a.item').first().click();
  await page.getByText('Decline', { exact: true }).click();
  await expect(page.getByText('Declined', { exact: true })).toBeVisible();
  await page.goto('/dogs/d1');
  await page.getByText('Request connection').click();
  await page.getByText('Withdraw request').click();
  await page.goto('/connections');
  await page.getByRole('button', { name: /History/ }).click();
  await expect(page.locator('a.item')).toHaveCount(2);
  await noOverflow(page);
});

test('owner-only drafts and conversation access', async ({ page }) => {
  await login(page);
  await page.goto('/dogs/d0');
  await page.getByText('Unpublish', { exact: true }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.getByText('Edit profile').click();
  await page.getByLabel('Name', { exact: true }).fill('Rex Junior');
  await page.getByText('Save draft').click();
  await expect(page.getByRole('heading', { name: 'Rex Junior' })).toBeVisible();
  await logout(page);
  await login(page, 'u1');
  await page.goto('/dogs/d0');
  await expect(page.getByText('Profile unavailable')).toBeVisible();
  await page.goto('/my-dogs/d0/edit');
  await expect(page.getByText('Dog unavailable')).toBeVisible();
  await page.goto('/messages/hello');
  await expect(page.getByText('Conversation unavailable')).toBeVisible();
});

test('navigation and main screens fit narrow devices', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await page.getByText('Browse dogs').waitFor();
  await noOverflow(page);
  await login(page);
  for (const route of [
    'discover',
    'settings',
    'messages/hello',
    'notifications',
    'my-dogs',
    'dogs/d1',
    'connections',
    'my-dogs/new',
  ]) {
    await page.goto('/' + route);
    await page.locator('main section').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await noOverflow(page);
  }
});
