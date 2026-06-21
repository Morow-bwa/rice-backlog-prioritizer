import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
});

test('prioritizes, edits, persists, and deletes backlog items', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await expect(page.getByRole('heading', { name: 'RICE Backlog Prioritizer' })).toBeVisible();
  await expect(page.getByText('CRM lead scoring').first()).toBeVisible();

  await page.getByLabel('Название фичи').fill('Чеклист онбординга');
  await page.getByLabel('Краткое описание').fill('Проводит новые аккаунты через шаги активации.');
  await page.getByLabel('Reach').fill('400');
  await page.getByLabel('Impact').fill('2');
  await page.getByLabel('Confidence, %').fill('80');
  await page.getByLabel('Effort').fill('4');
  await page.getByLabel('Decision note').fill('Улучшает активацию при умеренной трудоемкости.');
  await page.getByRole('button', { name: 'Добавить' }).click();

  await expect(page.getByText('Чеклист онбординга').first()).toBeVisible();

  await page.getByRole('button', { name: 'Редактировать Чеклист онбординга' }).click();
  await page.getByLabel('Название фичи').fill('Чеклист онбординга v2');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByText('Чеклист онбординга v2').first()).toBeVisible();

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByText('Чеклист онбординга v2').first()).toBeVisible();

  await page.getByRole('button', { name: 'Удалить Чеклист онбординга v2' }).click();
  await expect(page.getByText('Чеклист онбординга v2')).not.toBeVisible();
  expect(consoleErrors).toEqual([]);
});
