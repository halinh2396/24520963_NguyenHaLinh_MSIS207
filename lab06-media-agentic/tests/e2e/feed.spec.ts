import { expect, test } from '@playwright/test';

test.describe('#JusticeForHimassTanVuu Feed E2E (Nguyen Ha Linh - 24520963)', () => {
  test('renders personalized feed, semantic buttons, aria-pressed toggles, and zero console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await page.route('**/api/v2/posts', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '[]',
      });
    });

    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /#JusticeForHimassTanVuu/i }),
    ).toBeVisible();
    await expect(page.getByText(/Nguyễn Hà Linh \(24520963\)/i)).toBeVisible();

    // Ensure interactive controls use semantic <button> elements
    const likeButton = page.locator('button[aria-label^="Like evidence post by"]').first();
    await expect(likeButton).toBeVisible();
    await expect(likeButton).toHaveAttribute('aria-pressed', 'false');
    await likeButton.click();
    await expect(likeButton).toHaveAttribute('aria-pressed', 'true');

    const verifyButton = page.locator('button[aria-label^="Verify evidence post by"]').first();
    await expect(verifyButton).toHaveAttribute('aria-pressed', 'false');
    await verifyButton.click();
    await expect(verifyButton).toHaveAttribute('aria-pressed', 'true');

    // Check story pill aria-pressed toggle
    const storyButtons = page.locator('button[aria-label^="Inspect incident story for"]');
    const secondStory = storyButtons.nth(1);
    await expect(secondStory).toHaveAttribute('aria-pressed', 'false');
    await secondStory.click();
    await expect(secondStory).toHaveAttribute('aria-pressed', 'true');

    expect(consoleErrors).toEqual([]);
  });
});
