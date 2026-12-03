import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

test('osmosis: real plant photos and the red cell follow the salt', async ({ page }) => {
  const log = await open(page, 'water');
  const salt = page.getByRole('slider', { name: 'Salt outside' });
  for (const [value, plant, animal, name] of [['50', '0.00', 'normal', 'same'], ['0', '0.00', 'bursting', 'pure'], ['20', '0.00', 'swollen', 'less'], ['95', '1.00', 'shrunken', 'more']] as const) {
    await salt.fill(value);
    await expect(page.getByTestId('plant')).toHaveAttribute('data-salted', plant);
    await expect(page.getByTestId('animal').locator('figcaption')).toContainText(animal);
    await settle(page);
    await page.screenshot({ path: `docs/screenshots/cell/osmosis-${name}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  }
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(2);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});
