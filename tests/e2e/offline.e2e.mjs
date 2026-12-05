// Offline: nach dem ersten Laden funktioniert die App im Flugmodus (Service Worker).
// WebKit: `ctx.setOffline` von Playwright blockiert Anfragen, bevor der Service Worker sie beantworten kann (auch aus dem
// Cache). Dort startet die Prüfung deshalb einen eigenen Server (Port der App + 10, Standard 8775) und beendet ihn,
// um offline zu gehen.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const webkit = process.env.BROWSER === 'webkit';
let server;
if (webkit) {
  const own = new URL(process.env.BASE_URL ?? 'http://127.0.0.1:8765/training/');
  own.port = String(Number(own.port || 80) + 10);
  server = spawn('python3', ['-m', 'http.server', own.port, '--bind', own.hostname], { cwd: fileURLToPath(new URL('../../', import.meta.url)), stdio: 'ignore' });
  process.on('exit', () => server.kill()); // auch nach einem Fehler nicht weiterlaufen lassen
  process.env.BASE_URL = own.href;
  await new Promise((r) => setTimeout(r, 1000));
}
const { launch, btn, report, BASE, openTestPlan } = await import('./helpers.mjs');

const run = await launch();
const { page, ctx, problems, shot } = run;
await page.goto(BASE);
await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
const cached = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('training-pwa-')).length);
if (cached !== 1) problems.push(`Cache-Anzahl ${cached}`);

if (webkit) server.kill(); else await ctx.setOffline(true);
await page.reload();
await openTestPlan(page);
await btn(page, 'Training starten').click();
await btn(page, /Trap Bar Jump, Satz 1 abschließen/).click();
await btn(page, 'Beenden', true).click();
await btn(page, 'Beenden und speichern').click();
await page.getByRole('heading', { name: 'Training abgeschlossen' }).waitFor();
await shot('o01-offline-fertig');
const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
if (!controlled) problems.push('Seite nicht vom Service Worker gesteuert');
if (!webkit) await ctx.setOffline(false);
// Fehler durch das Offline-Schalten selbst (z. B. sw.js-Update) sind erwartbar und werden ignoriert.
run.problems.splice(0, run.problems.length, ...problems.filter((p) => !/sw\.js|ERR_INTERNET_DISCONNECTED/.test(p)));
report('offline', run);
await run.browser.close();
