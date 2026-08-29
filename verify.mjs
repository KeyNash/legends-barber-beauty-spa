import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/Nash/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const edgePath = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const baseUrl = 'http://127.0.0.1:4173/';
const widths = [320, 375, 768, 1024, 1440];
const results = [];
const browser = await chromium.launch({ executablePath: edgePath, headless: true });

for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 812 : 900 }, reducedMotion: width === 768 ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push(error.message));
  const response = await page.goto(baseUrl, { waitUntil: 'networkidle' });
  const metrics = await page.evaluate(() => ({ innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, title: document.title, h1: document.querySelector('h1')?.textContent.trim(), minimumDate: document.querySelector('[data-date]')?.min }));
  results.push({ width, status: response?.status(), overflow: metrics.scrollWidth > metrics.innerWidth, title: metrics.title, h1: metrics.h1, minimumDate: metrics.minimumDate, consoleErrors, pageErrors });

  if (width === 375) {
    const menuButton = page.locator('[data-menu-button]');
    await menuButton.click();
    if (await menuButton.getAttribute('aria-expanded') !== 'true') throw new Error('Mobile menu did not expose expanded state');
    await menuButton.press('Escape');
    if (await menuButton.getAttribute('aria-expanded') !== 'false') throw new Error('Escape did not close mobile menu');
    const form = page.locator('[data-booking-form]');
    await form.getByLabel('Your name').fill('Verification User');
    await form.getByLabel('Phone number').fill('0700000000');
    await form.locator('select[name="service"]').selectOption({ label: 'Cut & style' });
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await form.getByLabel('Preferred date').fill(tomorrow);
    const valid = await form.evaluate(element => element.checkValidity());
    if (!valid) throw new Error('Completed booking request did not pass native validation');
    await form.evaluate(element => element.reset());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) { window.scrollTo(0, y); await new Promise(resolve => setTimeout(resolve, 80)); } });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.resolve('docs/screenshots/home-mobile.png'), fullPage: true });
  }

  if (width === 1440) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) { window.scrollTo(0, y); await new Promise(resolve => setTimeout(resolve, 80)); } });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.resolve('docs/screenshots/home-desktop.png'), fullPage: true });
  }
  await context.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
if (results.some(result => result.status !== 200 || result.overflow || result.consoleErrors.length || result.pageErrors.length)) process.exitCode = 1;
