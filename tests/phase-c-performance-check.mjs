import fs from 'node:fs';
import { chromium } from '/home/ubuntu/node_modules/playwright/index.mjs';

const html = fs.readFileSync(new URL('../v2/index.html', import.meta.url), 'utf8');
for (const token of [
  'timer=setInterval(syncTimer,1000)',
  'const handleTimerVisibility',
  'if (document.hidden) { clearInterval(timer); timer=null; } else restoreTimer();',
  'Math.ceil((t.deadlineAt - Date.now()) / 1000)',
  "document.addEventListener('visibilitychange', handleTimerVisibility)",
  "marsbGym_v2_preview"
]) {
  if (!html.includes(token)) throw new Error(`Otimização da Fase C ausente: ${token}`);
}
if (html.includes('setInterval(syncTimer,250)')) throw new Error('O timer ainda usa ticker de 250 ms.');
if (html.includes('localStorage.clear(') || html.includes("localStorage.removeItem('marsbGym_v2'")) throw new Error('A Fase C não pode limpar ou remover a chave V1.');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
await page.goto('http://127.0.0.1:4173/v2/?phase-c-performance=1');
await page.locator('[data-open-workout]').first().click();
const state = await page.evaluate(() => JSON.parse(localStorage.getItem('marsbGym_v2_preview')));
if (!state.guided.active || !state.timer.running || state.timer.deadlineAt <= Date.now()) throw new Error('Timer não iniciou com prazo absoluto.');
await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
const after = await page.evaluate(() => JSON.parse(localStorage.getItem('marsbGym_v2_preview')).timer);
if (!after.running || after.deadlineAt <= Date.now()) throw new Error('Prazo absoluto não foi preservado na recuperação.');
console.log('phase-c-performance-check: ok');
await browser.close();
