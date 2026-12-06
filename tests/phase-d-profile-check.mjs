import fs from 'node:fs';
import { chromium } from '/home/ubuntu/node_modules/playwright/index.mjs';

const html = fs.readFileSync(new URL('../v2/index.html', import.meta.url), 'utf8');
for (const token of ['id="profileSex"', 'id="profileWeight"', 'id="profileHeight"', 'id="profileAge"', 'id="profileActivity"', 'id="profileAllowReuse"', 'profileActivityFactor', 'legacy.profile?.metrics?.weightKg', 'allowReuse']) {
  if (!html.includes(token)) throw new Error(`perfil Fase D ausente: ${token}`);
}
if (html.includes("localStorage.removeItem('marsbGym_v2')") || html.includes('localStorage.clear(')) throw new Error('a Fase D não pode apagar armazenamento');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
const v1 = { profile: { name: 'Mauricio', activity: 'alto', metrics: { sex: 'f', weightKg: 82.5, heightCm: 178, age: 37, allowReuse: true } }, dietPrefs: { restrictions: 'sem lactose', allergies: 'amendoim' }, dietDiary: { '2026-12-06': { meals: [{ id: 'food-1', name: 'Arroz', grams: 100, mealType: 'Almoço' }], waterMl: 500 } }, completedWorkouts: [{ id: 'legacy-session', date: '2026-12-05', treino: 'A', status: 'completed' }] };
const seed = { schemaVersion: 2, profile: { name: 'Existente', sex: 'M', weightKg: 70, heightCm: 170, age: 28, activity: 'leve', preferences: { restrictions: '', allergies: '', allowReuse: true } }, nutrition: { selectedDate: '2026-12-06', days: {}, favorites: [], recipes: [] }, workouts: { customProgram: { A: ['preservar'] } }, progress: { marker: 'preservar' }, settings: { appearance: 'dark', units: 'metric', notifications: true }, guided: { active: false, index: 0, skipped: [], completed: [], startedAt: null, workout: 'Treino A' }, timer: { deadlineAt: 0, pausedRemaining: 0, running: false }, sets: [], sessions: [{ id: 'v2-session', date: '2026-12-05', workout: 'V2', status: 'completed', sets: [] }] };
await page.addInitScript(({ seed, v1 }) => { localStorage.setItem('marsbGym_v2_preview', JSON.stringify(seed)); localStorage.setItem('marsbGym_v2', JSON.stringify(v1)); }, { seed, v1 });
await page.goto('http://127.0.0.1:4173/v2/?phase-d-profile=1');
await page.locator('[data-screen="settings"]').evaluate(el => el.classList.add('active'));
await page.locator('#profileName').fill('Mauricio Barbalho');
await page.locator('#profileSex').selectOption('F');
await page.locator('#profileWeight').fill('82,5');
await page.locator('#profileHeight').fill('178');
await page.locator('#profileAge').fill('37');
await page.locator('#profileActivity').selectOption('alto');
await page.locator('#profileAllowReuse').selectOption('on');
await page.locator('#saveV2Preferences').click();
const saved = await page.evaluate(() => ({ v2: JSON.parse(localStorage.getItem('marsbGym_v2_preview')), v1: localStorage.getItem('marsbGym_v2') }));
if (saved.v2.profile.name !== 'Mauricio Barbalho' || saved.v2.profile.sex !== 'F' || saved.v2.profile.weightKg !== 82.5 || saved.v2.profile.heightCm !== 178 || saved.v2.profile.age !== 37 || saved.v2.profile.activity !== 'alto') throw new Error('perfil completo não persistiu');
if (saved.v2.workouts.customProgram.A[0] !== 'preservar' || saved.v2.progress.marker !== 'preservar' || saved.v2.sessions.length !== 1) throw new Error('dados de treino/histórico foram alterados');
if (saved.v1 !== JSON.stringify(v1)) throw new Error('chave V1 foi alterada');
const calcValues = await page.evaluate(() => ({ weight: document.querySelector('#macroWeight').value, height: document.querySelector('#macroHeight').value, age: document.querySelector('#macroAge').value, sex: document.querySelector('#macroSex').value, activity: document.querySelector('#macroActivity').value, menuWeight: document.querySelector('#menuWeight').value }));
if (calcValues.weight !== '82,5' || calcValues.height !== '178' || calcValues.age !== '37' || calcValues.sex !== 'f' || calcValues.activity !== '1.725' || calcValues.menuWeight !== '82,5') throw new Error(`calculadoras não reutilizaram perfil: ${JSON.stringify(calcValues)}`);
await page.locator('#v2ImportSettings').click();
page.once('dialog', dialog => dialog.dismiss());
const afterCancel = await page.evaluate(() => ({ preview: JSON.parse(localStorage.getItem('marsbGym_v2_preview')), legacyRaw: localStorage.getItem('marsbGym_v2') }));
const afterCancelState = afterCancel.preview;
if (afterCancelState.profile.name !== 'Mauricio Barbalho' || afterCancel.legacyRaw !== JSON.stringify(v1)) throw new Error('prévia/cancelamento de migração não preservou as chaves');
console.log('phase-d-profile-check: ok');
await browser.close();
