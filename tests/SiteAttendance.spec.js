import { test, expect } from '@playwright/test';

// Clocks in a Day Hab participant (Schwartz Moshe, row #btnUnifiedEditing779198) and
// saves a goal note. Verified working end-to-end against a participant who has not yet
// been clocked in today — the save succeeded and the modal closed cleanly.
//
// Not idempotent: re-running against a participant already clocked in today hits a
// different app flow (a "Signature pad" step, seen mid-development) instead of the
// plain clock-in form, since the record already exists. To re-verify this test, use a
// participant row that hasn't been clocked in yet today (swap the row id below), or
// wait for the next day's reset.
test('test', async ({ page }) => {
  // Session is already authenticated via the shared storageState from auth.setup.js
  // (see tests/dashboard.spec.js) — no need to log in again here.
  await page.goto('/Dashboard');
  await page.getByRole('button', { name: 'Site Attendance' }).click();
  await page.getByRole('link', { name: 'Home' }).click();
  // The search/click-through to reach this class (search "day" -> Day Hab card ->
  // specific class card) just resolves to this URL, so navigate directly instead
  // of repeating a fragile multi-step UI drill-down against live, changing data.
  await page.goto('/SiteAttendance/ClassSession/Index?locationId=220&parentLocationId=216&parentLocationName=Day%20Hab');

  // "Start Class" only renders for a class that hasn't been started yet — once
  // started, the class stays "In Session" and this button disappears. Adapt to
  // whichever state the class is currently in rather than assuming a fresh start.
  const startSessionButton = page.locator('#btnStartSession');
  if (await startSessionButton.isVisible().catch(() => false)) {
    await startSessionButton.click();
  }
  await page.locator('#btnUnifiedEditing779198').click();
  await page.getByRole('textbox', { name: 'Clock In*' }).click();
  await page.getByRole('link').filter({ hasText: /^$/ }).nth(4).click();
  await page.getByText('Clock In* Some error Clock').click();

  // Program/Employee/Rate Bracket auto-default (and lock as disabled) based on
  // which participant row's "Unified Editing" modal was opened — only set them
  // if the field is actually editable for this row.
  const programField = page.getByLabel('Program*');
  if (await programField.isEnabled().catch(() => false)) {
    await programField.selectOption('437');
  }

  const employeePicker = page.getByRole('textbox', { name: 'Select one' });
  if (await employeePicker.isVisible().catch(() => false)) {
    await employeePicker.click();
    await page.locator('#select2-ueEmployee-result-ws97-4000').click();
  }

  const rateBracketField = page.getByLabel('Rate Bracket*');
  if (await rateBracketField.isEnabled().catch(() => false)) {
    await rateBracketField.selectOption('2115');
  }

  await page.getByRole('textbox', { name: 'Memo' }).click();
  await page.getByRole('textbox', { name: 'Memo' }).fill('hi');
  await page.locator('#ueGoal_258814').check();
  await page.getByRole('textbox', { name: 'Provider\'s Action' }).click();
  await page.getByRole('textbox', { name: 'Provider\'s Action' }).fill('hi');
  await page.getByRole('textbox', { name: 'Provider\'s Action' }).press('Tab');
  await page.getByRole('textbox', { name: 'Child\'s Response' }).fill('hi');

  // These target a "Gression Offset" range slider that renders a hidden fallback
  // text ("Your browser doesn't support...") behind its visual drag handle —
  // confirmed via screenshot, coordinates verified working.
  await page.getByText('Your browser doesn\'t support').click({
    position: {
      x: 305,
      y: 86
    }
  });
  await page.getByText('Your browser doesn\'t support').click({
    position: {
      x: 409,
      y: 144
    }
  });
  await page.getByText('Your browser doesn\'t support').click({
    position: {
      x: 300,
      y: 142
    }
  });
  await page.locator('#ueSave').click();
  // The save request shows a loading overlay that intercepts clicks until it clears.
  // Two elements share this id (pre-existing markup issue) — the modal's own
  // loader is the one intercepting the close click, and it's the last in DOM order.
  await page.locator('#loadingDiv').last().waitFor({ state: 'hidden' });
  // Scoped to the modal specifically — the save success toast also has its own
  // "×" close button, which otherwise makes this locator ambiguous.
  await page.locator('#unifiedEditingModal').getByRole('button', { name: '×' }).click();
});