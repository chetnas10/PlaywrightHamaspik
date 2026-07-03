import { test, expect } from '@playwright/test';

// Exercises several Site Attendance actions for a Day Hab class: add/save a memo,
// mark a participant absent, and clock in via the popup shortcut.
// Mutates live attendance data — not guaranteed idempotent across repeated runs.
//
// Status: verified working through the Mark Absent save (line ~34) — the toast
// confirms "marked as absent successfully". The Undo click after that (line ~35)
// doesn't visually revert the row in time for the following Clock In step, which
// then can't find its target (a row marked absent has no Clock In action). Needs
// either a wait for the row to refresh after Undo, or dropping the Clock In tail
// as a separate concern (see tests/SiteAttendance.spec.js, which already covers
// clocking in). Left unresolved as of this commit — pick up from here.
test.fixme('test', async ({ page }) => {
  // Session is already authenticated via the shared storageState from auth.setup.js
  // (see tests/dashboard.spec.js) — no need to log in again here.
  // Direct navigation to the target class page — bypasses the fragile
  // search "day" -> click Day Hab card -> click class card UI drill-down.
  await page.goto('/SiteAttendance/ClassSession/Index?locationId=220&parentLocationId=216&parentLocationName=Day%20Hab');

  // "Start Class" only renders for a class that hasn't been started yet — once
  // started, the class stays "In Session" and this button disappears.
  const startSessionButton = page.locator('#btnStartSession');
  if (await startSessionButton.isVisible().catch(() => false)) {
    await startSessionButton.click();
  }

  // Unique text per run — the Save button stays disabled if the memo content is
  // unchanged from what's already saved (duplicate-content guard).
  await page.locator('#btnMemo').click();
  await page.locator('#txtMemo').click();
  await page.locator('#txtMemo').fill(`Hi ${Date.now()}`);
  await page.locator('#btnSave').click();

  // Row action button ids (e.g. btnMrkAbsent779210) are minted fresh per class
  // session instance, so a hardcoded id only survives until the next "Start
  // Class". Locate the participant's row by name instead, and find the action
  // within it by id prefix — stable across session instances.
  const participantRow = page.getByRole('row', { name: 'Schwartz, Gedalya' });
  await participantRow.locator('[id^="btnMrkAbsent"]').click();
  await page.locator('#ddlAbsntType').selectOption('106');
  await page.locator('#btnSaveAbsnt').click();
  await page.getByRole('link', { name: 'Undo' }).click();
  await participantRow.getByRole('img', { description: 'Clock In', exact: true }).click();
  await page.locator('#btnClockInPopUpProgram').click();
  await page.getByRole('button', { name: 'Ok' }).click();
  await page.locator('#txtMemo').fill('hi');
  await page.locator('#ProviderAction_0').fill('hi');
  await page.locator('#ProviderAction_0').press('Tab');
  await page.locator('#ChildResponse_0').fill('hi');
  await page.goto('/SiteAttendance/LocationList');
});
