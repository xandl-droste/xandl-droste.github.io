// Gemeinsame Hilfen für die Browser-Prüfungen (Playwright, nicht Teil von `npm test`).
// Aufruf: node tests/e2e/<name>.e2e.mjs   (App muss lokal ausgeliefert werden, siehe README)
// Umgebungsvariablen:
//   BASE_URL           Adresse der App, Standard http://127.0.0.1:8765/training/
//   PLAYWRIGHT_MODULE  Pfad/Name des Playwright-Pakets, Standard "playwright"
//   BROWSER            chromium (Standard) oder webkit
//   CHROME_PATH        optional: eigener Chrome statt des Playwright-Chromiums
//   SHOTS              Ordner für Screenshots, Standard test-results/shots

import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Testplan (liegt nur im Repo, wird nicht ausgeliefert). */
export const PLAN_FIXTURE = fileURLToPath(new URL('../fixtures/beispielplan.plan.json', import.meta.url));

/** Namen der Körpergewicht-Übungen im Testplan (dort gibt es keinen Gewichts-Stepper). */
const BODYWEIGHT = new Set(JSON.parse(readFileSync(PLAN_FIXTURE, 'utf8')).sessions
  .flatMap((ps) => ps.blocks.flatMap((b) => b.exercises)).filter((ex) => ex.unit === 'bodyweight').map((ex) => ex.name));

export const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8765/training/';
export const SHOTS = process.env.SHOTS ?? 'test-results/shots';
mkdirSync(SHOTS, { recursive: true });

export async function launch({ width = 375, height = 630, colorScheme = 'dark', offline = false, args = [] } = {}) {
  const mod = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
  const pw = mod.default ?? mod;
  const type = process.env.BROWSER === 'webkit' ? pw.webkit : pw.chromium;
  const opts = type === pw.chromium ? { args: [...args, ...(process.env.CHROME_PATH ? ['--no-sandbox'] : [])] } : {};
  if (process.env.CHROME_PATH && type === pw.chromium) opts.executablePath = process.env.CHROME_PATH;
  const browser = await type.launch(opts);
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: type === pw.chromium, hasTouch: true, colorScheme, locale: 'de-AT', offline });
  const page = await ctx.newPage();
  const problems = [];
  const external = [];
  const origin = new URL(BASE).origin;
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u); });
  page.on('pageerror', (e) => problems.push(`JS-Fehler: ${e}`));
  // WebKit: Für Screenshots fügt Playwright ein eigenes Stylesheet ein (u. a. Cursor ausblenden). Die CSP der App blockiert es
  // und WebKit meldet das als Konsolenfehler. Diese Meldung zählt nur während eines Screenshots nicht als Problem.
  let shooting = false;
  const screenshotCsp = (text) => shooting && type === pw.webkit && text.startsWith('Refused to apply a stylesheet');
  page.on('console', (m) => { if (m.type() === 'error' && !screenshotCsp(m.text())) problems.push(`Konsole: ${m.text()}`); });
  const shot = async (name) => {
    shooting = true;
    try { return await page.screenshot({ path: `${SHOTS}/${name}.png` }); } finally { shooting = false; }
  };
  return { browser, ctx, page, problems, external, shot };
}

export const btn = (page, name, exact = false) => page.getByRole('button', { name, exact });

/** Öffnet den Testplan im Onboarding über „Plan öffnen“ und übernimmt ihn. */
export async function openTestPlan(page) {
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), btn(page, 'Plan öffnen', true).click()]);
  await fc.setFiles(PLAN_FIXTURE);
  await btn(page, 'Übernehmen', true).click();
  await btn(page, 'Training starten').waitFor();
}

/**
 * Ein komplettes Training in der Liste durchklicken: offene Sätze der Reihe nach abhaken, fehlendes Gewicht vorher im
 * Bearbeiten-Sheet eintragen. Prüft dabei Steigerungsvorschläge im Superset (nebeneinander unter der eigenen Spalte).
 */
export async function runListSession(page, { label, chooseKey, kg = '50', problems, shot, seen = {} }) {
  if (chooseKey) {
    await btn(page, 'Andere Einheit wählen').click();
    await btn(page, chooseKey, true).click();
  } else {
    await btn(page, 'Training starten').click();
  }
  await btn(page, 'Beenden', true).waitFor();
  let n = 0;
  for (let guard = 0; guard < 80; guard++) {
    const chk = page.locator('button.chk:not(.done)').first();
    if (!(await chk.count())) break;
    const fid = await chk.getAttribute('data-fid');
    const val = page.locator(`[data-fid="${fid.replace('chk-', 'val-')}"]`);
    if ((await val.getAttribute('aria-label')).includes('Gewicht offen')) {
      await val.click();
      const title = await page.locator('.sheet h2').textContent();
      const kgIn = page.getByRole('textbox', { name: /gewicht in kg/i });
      if (BODYWEIGHT.has(title.split(' · ')[0]) && await page.locator('.sheet .stp-multi').count()) problems.push(`${label}: Gewichts-Stepper bei Körpergewicht-Übung ${title}`);
      if (await kgIn.count()) { await kgIn.fill(kg); await kgIn.press('Enter'); }
      await btn(page, 'Fertig', true).click();
    }
    const m = await page.evaluate(() => ({
      inc: !!document.querySelector('[data-fid^="inc-"]'), chips: !!document.querySelector('.chips'),
      // Steigerung im Superset: beide Vorschläge in einer Zeile, jeder unter der Spalte seiner Übung.
      ssInc: [...document.querySelectorAll('.ss-inc')].map((row) => {
        const card = row.closest('.card');
        const cells = [...card.querySelectorAll('.ss-row')].at(0)?.children ?? [];
        const btns = [...row.children].map((c) => (c.tagName === 'BUTTON' ? c.getBoundingClientRect() : null));
        const cols = [cells[1], cells[2]].map((c) => c?.getBoundingClientRect() ?? null);
        return btns.slice(1).map((b, k) => (b && cols[k] ? { top: Math.round(b.top), dl: Math.round(Math.abs(b.left - cols[k].left)), dr: Math.round(Math.abs(b.right - cols[k].right)) } : null));
      }),
    }));
    for (const row of m.ssInc) {
      const b = row.filter(Boolean);
      if (b.length) seen.ssInc = (seen.ssInc ?? 0) + 1;
      if (b.length === 2) seen.ssIncBoth = true;
      if (b.length === 2 && b[0].top !== b[1].top) problems.push(`${label}: Steigerungsvorschläge im Superset nicht nebeneinander`);
      if (b.some((x) => x.dl > 1 || x.dr > 1)) problems.push(`${label}: Steigerungsvorschlag nicht unter der Spalte seiner Übung ${JSON.stringify(row)}`);
    }
    if (shot && (m.inc || m.chips)) await shot(`${label}-${n}`);
    if (shot && seen.ssIncBoth && !seen.ssIncShot) {
      seen.ssIncShot = true;
      await page.evaluate(() => [...document.querySelectorAll('.ss-inc')].find((r) => r.querySelectorAll('button').length === 2)?.scrollIntoView({ block: 'center' }));
      await shot('superset-steigerung');
    }
    await page.locator(`[data-fid="${fid}"]`).click();
    // Doppeltipp-Sperre: ein zweiter Tap innerhalb von 600 ms zählt nicht.
    await page.waitForTimeout(620);
    n++;
  }
  if (!(await page.locator('.rest').getByRole('button', { name: 'Training abschließen' }).count())) problems.push(`${label}: kein „Abschließen“ im Timer nach dem letzten Satz`);
  if (await page.locator('[data-fid="all-done"] button').count()) problems.push(`${label}: Karte „Alle Sätze erledigt“ hat einen eigenen Knopf (doppelt zur Leiste)`);
  await page.locator('.rest').getByRole('button', { name: 'Training abschließen' }).click();
  await btn(page, 'Beenden und speichern').click();
  await btn(page, 'Zur Übersicht').click();
  return n;
}

/** Zurück in die App simulieren (visibilitychange hidden → visible). */
export async function leaveAndReturn(page) {
  await page.evaluate(() => {
    const set = (v) => Object.defineProperty(document, 'visibilityState', { value: v, configurable: true });
    set('hidden'); document.dispatchEvent(new Event('visibilitychange'));
    set('visible'); document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(200);
}

/** Aktueller Satz bzw. „Alle Sätze erledigt“ ganz im sichtbaren Bereich (über der Pausenleiste)? */
export async function activeVisible(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.row.act, .ss-cell.act') ?? document.querySelector('[data-fid="all-done"]');
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const bar = document.querySelector('.card.rest')?.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= Math.min(bar ? bar.top : innerHeight, innerHeight) + 1;
  });
}

export function report(name, { problems, external }) {
  console.log(`\n[${name}] externe Requests: ${external.length ? external.join(', ') : 'keine'}`);
  console.log(`[${name}] Probleme: ${problems.length ? '\n  - ' + problems.join('\n  - ') : 'keine'}`);
  if (problems.length || external.length) process.exitCode = 1;
}
