// Version 3.2: Sheets bei offener Tastatur (iOS), Sprung zum aktuellen Satz ohne scrollIntoView, Menü „Seitenwechsel
// beim Halten“. Die Tastatur gibt es nur auf dem Gerät; hier ersetzt eine Attrappe von visualViewport sie
// (window.__kb(sichtbareHöhe, offsetTop) setzt den Ausschnitt und feuert resize, window.__kb(null) schließt sie).
// Aufruf: node tests/e2e/tastatur.e2e.mjs   (App muss lokal ausgeliefert werden, siehe README)

import { launch, btn, BASE, openTestPlan, leaveAndReturn } from './helpers.mjs';

const KB = 335; // Tastatur mit Vorschlagsleiste auf dem iPhone 13 mini, ca. in pt

const { browser, ctx, page, problems, external, shot } = await launch();
const check = (ok, msg) => { if (!ok) problems.push(msg); };

await ctx.addInitScript(() => {
  const et = new EventTarget();
  let hgt = null;
  let top = 0;
  const fake = {
    get height() { return hgt ?? window.innerHeight; },
    get width() { return window.innerWidth; },
    get offsetTop() { return top; },
    offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: 1,
    addEventListener: (...a) => et.addEventListener(...a),
    removeEventListener: (...a) => et.removeEventListener(...a),
  };
  Object.defineProperty(window, 'visualViewport', { value: fake, configurable: true });
  window.__kb = (h, t = 0) => { hgt = h; top = t; et.dispatchEvent(new Event('resize')); };
});
await page.clock.install();
await page.goto(BASE);
await openTestPlan(page);

// ---------- Menü: Seitenwechsel beim Halten ----------
const pressedSwitch = () => page.locator('[aria-label="Seitenwechsel beim Halten"] [aria-pressed="true"]').textContent();
await btn(page, 'Menü').click();
check(await pressedSwitch() === '5 s', 'Seitenwechsel: Vorgabe sollte 5 s sein');
check(await page.getByRole('button', { name: '15 Sekunden', exact: true }).count() === 1, 'Seitenwechsel: Knopf ohne Namen „15 Sekunden“');
await page.getByRole('button', { name: '15 Sekunden', exact: true }).click();
check(await page.evaluate(() => localStorage.getItem('training.holdSwitchSec')) === '15', 'Seitenwechsel: 15 s nicht gespeichert');
await page.reload();
await btn(page, 'Menü').click();
check(await pressedSwitch() === '15 s', 'Seitenwechsel: 15 s nach dem Neuladen nicht mehr gewählt');
await page.evaluate(() => localStorage.setItem('training.holdSwitchSec', 'abc'));
await page.reload();
await btn(page, 'Menü').click();
check(await pressedSwitch() === '5 s', 'Seitenwechsel: ungültiger Wert sollte als 5 s gelten');
await page.getByRole('button', { name: '10 Sekunden', exact: true }).click();
await btn(page, 'Schließen', true).click();

// ---------- Sheet „Anderes Training“ mit Tastatur ----------
const geo = () => page.evaluate(() => {
  const sheet = document.querySelector('.sheet')?.getBoundingClientRect();
  const card = document.querySelector('.sheet > .card');
  const a = document.activeElement.getBoundingClientRect();
  return {
    kb: document.documentElement.classList.contains('kb-open'),
    sheetTop: sheet?.top, sheetBottom: sheet?.bottom, inner: window.innerHeight, vv: window.visualViewport.height,
    field: [a.top, a.bottom], scrollTop: card?.scrollTop,
  };
});
await page.locator('[data-fid="activity-add"]').click();
await page.getByRole('dialog', { name: 'Anderes Training eintragen' }).waitFor();

// Fehlermeldung in den festen Aktionen: Die Karte springt nicht (Review r8 N-1/N2).
await page.locator('[data-fid="act-save"]').click();
await page.getByRole('alert').filter({ hasText: 'Trainingsart' }).waitFor();
await page.clock.runFor(100);
check((await geo()).scrollTop === 0, 'Fehlermeldung: Sheet sollte nicht scrollen');

const note = page.locator('.sheet textarea').first();
await note.focus();
await page.evaluate((kb) => window.__kb(window.innerHeight - kb), KB);
await page.clock.runFor(500);
let g = await geo();
check(g.kb, 'Tastatur: Klasse kb-open fehlt');
check(Math.abs(g.sheetBottom - g.vv) <= 1, `Tastatur: Sheet endet nicht über der Tastatur (${g.sheetBottom} statt ${g.vv})`);
check(g.field[0] >= 0 && g.field[1] <= g.vv + 1, `Tastatur: Notizfeld nicht ganz sichtbar (${g.field.map(Math.round)} bei ${g.vv})`);
await shot('tastatur-anderes-training');

// Tastatur zu: Sheet wieder über den ganzen Bildschirm.
await note.blur();
await page.evaluate(() => window.__kb(null));
await page.clock.runFor(1000);
g = await geo();
check(!g.kb, 'Tastatur zu: Klasse kb-open bleibt');
check(g.sheetTop === 0 && Math.abs(g.sheetBottom - g.inner) <= 1, `Tastatur zu: Sheet bedeckt nicht den ganzen Bildschirm (${g.sheetTop}–${g.sheetBottom})`);

// iOS-26-Fehler: Ausschnitt bleibt nach der Tastatur zu klein. Ohne Eingabe bleibt das Sheet ganz unten.
await page.evaluate(() => window.__kb(window.innerHeight - 24, 24));
await page.clock.runFor(1000);
g = await geo();
check(!g.kb && g.sheetTop === 0 && Math.abs(g.sheetBottom - g.inner) <= 1, `Ausschnitt zu klein: Sheet sollte den ganzen Bildschirm bedecken (${g.sheetTop}–${g.sheetBottom})`);
await page.evaluate(() => window.__kb(null));
await btn(page, 'Abbrechen', true).click();

// ---------- Sprung zum aktuellen Satz bleibt im scrollbaren Bereich ----------
await btn(page, 'Training starten').click();
await btn(page, 'Beenden', true).waitFor();
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await leaveAndReturn(page);
const s = await page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight }));
check(s.y >= 0 && s.y <= s.max + 1, `Sprung zum Satz: außerhalb des scrollbaren Bereichs (${s.y} von ${s.max})`);

// ---------- Halten pro Seite mit 10 s Seitenwechsel ----------
for (let n = 0; n < 80; n++) {
  const hold = page.getByRole('button', { name: /^Halten starten/ });
  if (await hold.count() && /Copenhagen|Hüftbeuger/.test(await hold.first().getAttribute('aria-label'))) break;
  const chk = page.locator('button.chk:not(.done)').first();
  if (!(await chk.count())) break;
  const fid = await chk.getAttribute('data-fid');
  const val = page.locator(`[data-fid="${fid.replace('chk-', 'val-')}"]`);
  if ((await val.getAttribute('aria-label')).includes('Gewicht offen')) {
    await val.click();
    const kg = page.getByRole('textbox', { name: /gewicht in kg/i });
    if (await kg.count()) { await kg.fill('40'); await kg.press('Enter'); }
    await btn(page, 'Fertig', true).click();
  }
  await page.locator(`[data-fid="${fid}"]`).click();
  await page.clock.fastForward(700);
}
const holdBtn = page.getByRole('button', { name: /^Halten starten/ }).first();
if (!(await holdBtn.count())) problems.push('Halten: keine Halte-Übung pro Seite gefunden');
else {
  await holdBtn.click();
  // Nach dem Vorlauf (5 s) steht die volle Haltezeit von Seite 1 in der Anzeige.
  await page.clock.fastForward(5200);
  await page.clock.runFor(300);
  const [m, ss] = (await page.locator('#hold-time').textContent()).split(':').map(Number);
  const sec = m * 60 + ss;
  const phase = () => page.locator('#hold-phase').textContent();
  await page.clock.fastForward((sec + 8) * 1000);
  await page.clock.runFor(300);
  check(/Seite wechseln/i.test(await phase()), `Halten: nach 8 s Wechsel sollte noch „Seite wechseln“ stehen (${await phase()})`);
  await page.clock.fastForward(2500);
  await page.clock.runFor(300);
  check(/Seite 2/.test(await phase()), `Halten: nach 10 s Wechsel sollte Seite 2 laufen (${await phase()})`);
}

await browser.close();
console.log(`\n[tastatur] externe Requests: ${external.length ? external.join(', ') : 'keine'}`);
console.log(`[tastatur] Probleme: ${problems.length ? '\n  - ' + problems.join('\n  - ') : 'keine'}`);
if (problems.length || external.length) process.exitCode = 1;
