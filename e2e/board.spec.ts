import { expect, test, type Locator, type Page } from '@playwright/test';

const BOARD_URL = '/b/00000000-0000-4000-8000-000000000201';

// dnd-kit only picks a card up after a few pixels of travel and then follows
// pointer moves, so the drag is done by hand instead of locator.dragTo
async function drag(page: Page, source: Locator, target: Locator) {
  const from = await source.boundingBox();
  const to = await target.boundingBox();
  if (!from || !to) throw new Error('Drag endpoints are not on screen');
  const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 12, start.y + 12, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
    steps: 16,
  });
  await page.mouse.up();
}

const list = (page: Page, name: string) =>
  page.getByRole('region', { name, exact: true });

test.beforeEach(async ({ page }) => {
  // Every test starts from the seed: the mock database and the demo session
  // both live in localStorage, and the app signs the demo user back in
  await page.goto(BOARD_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(list(page, 'To do')).toBeVisible();
});

test('a card dragged to another list is still there after a reload', async ({
  page,
}) => {
  // The card's accessible name also carries its labels and checklist count,
  // so the title text is the stable handle
  const card = list(page, 'To do').getByText('Write launch checklist', {
    exact: true,
  });
  await expect(card).toBeVisible();

  await drag(page, card, list(page, 'Doing'));

  await expect(
    list(page, 'Doing').getByText('Write launch checklist'),
  ).toBeVisible();
  await expect(
    list(page, 'To do').getByText('Write launch checklist'),
  ).toHaveCount(0);

  await page.reload();

  await expect(
    list(page, 'Doing').getByText('Write launch checklist'),
  ).toBeVisible();
  await expect(
    list(page, 'To do').getByText('Write launch checklist'),
  ).toHaveCount(0);
});

test('a card added at the foot of a list survives a reload', async ({
  page,
}) => {
  await list(page, 'Done').getByRole('button', { name: 'Add card' }).click();
  await page.getByRole('textbox', { name: 'Card title' }).fill('Ship v1');
  await page.keyboard.press('Enter');

  await expect(list(page, 'Done').getByText('Ship v1')).toBeVisible();

  await page.reload();

  await expect(list(page, 'Done').getByText('Ship v1')).toBeVisible();
});
