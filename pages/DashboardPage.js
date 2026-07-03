// @ts-check
import { BasePage } from './BasePage.js';

export class DashboardPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.welcomeHeading = page.getByRole('heading', { name: /Welcome/i });
    this.logoutLink = page.getByRole('link', { name: 'Logout' });

    this.nav = {
      services: page.getByRole('button', { name: 'Services' }),
      siteAttendance: page.getByRole('button', { name: 'Site Attendance' }),
      tripManager: page.getByRole('button', { name: 'Trip Manager' }),
      hr: page.getByRole('button', { name: 'HR' }),
      giftsAndEvents: page.getByRole('button', { name: 'Gifts & Events' }),
      deficiencies: page.getByRole('button', { name: 'Deficiencies' }),
      speedActions: page.getByRole('button', { name: 'Speed Actions' }),
      resources: page.getByRole('button', { name: 'Resources' }),
      lists: page.getByRole('button', { name: 'Lists' }),
      sessions: page.getByRole('button', { name: 'Sessions' }),
      admin: page.getByRole('button', { name: 'Admin' }),
    };
  }

  async goto() {
    await this.page.goto('/Dashboard');
  }

  async logout() {
    await this.logoutLink.click();
  }
}
