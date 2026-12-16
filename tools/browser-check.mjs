import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseCsv } from '../assets/js/csv.js';
const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
const origin='https://'+read('CNAME').trim();
const live=process.argv.includes('--live');
const rows=parseCsv(read('data/negocios.csv'));
const promos=parseCsv(read('data/promociones.csv'));
let browser;
before(async()=>{browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'chrome'}:{})})});
after(async()=>browser.close());
async function pageFor(run,{width=390}={}) {
  const page=await browser.newPage({viewport:{width,height:844},isMobile:width<768,hasTouch:width<768});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.origin!==origin)return route.abort();
    if(live)return route.continue();
    return route.fulfill({path:fileURLToPath(new URL('..'+(u.pathname==='/'?'/index.html':u.pathname),import.meta.url))});
  });
  try {await run(page);assert.deepEqual(errors,[])} finally {await page.close()}
}
const go=(page,q='?view=negocios')=>page.goto(origin+'/'+q,{waitUntil:'domcontentloaded'});
const ready=p=>p.waitForSelector('#providerGrid [data-detail]');
for (const width of [320,390,767,768,820,1366]){
  test('Navegación y suscripción a '+width,async()=>pageFor(async p=>{
    await go(p,'');
    await p.waitForSelector('#providerGrid article, #emptyState:not(.hidden)');
    if(!promos.length)assert.equal(await p.locator('#emptyState h3').innerText(),'Próximamente');
    assert.equal(await p.locator('a[href*="suscribirme"]').count(),3);
    for (const href of await p.locator('a[href*="suscribirme"]').evaluateAll(els=>els.map(a=>a.href))){
      const u=new URL(href);
      assert.equal(u.origin+u.pathname,'https://wa.me/51950141414');
      assert.ok(u.searchParams.get('text').includes('Santa Catalina'));
    }
    assert.equal(await p.locator('.app-brand-inline').innerText(),'Santa Catalina');
    await p.click('[data-view="negocios"].section-tab');await ready(p);
    assert.equal(await p.locator('#resultsCount').innerText(),rows.length+' negocios');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.ok(await p.locator('[data-category] .category-option__name').evaluateAll(labels => {
      const boxes=labels.map(el=>el.getBoundingClientRect());
      return boxes.length>1 && boxes.every((box,i)=> !i || box.left>=boxes[i-1].right);
    }), 'Categorías superpuestas');
    await p.locator('#providerGrid [data-detail]').first().click();
    await p.waitForSelector('#modalTitle');await p.keyboard.press('Escape');
    await p.click('.section-tab[data-view="promos"]');
    assert.equal(await p.locator('.section-tab[aria-current]').getAttribute('data-view'),'promos');
  },{width}));
}
test('Todas las fichas paginadas y apertura por enlace',async()=>pageFor(async p=>{
  await go(p,'?negocio=1');await p.waitForSelector('#modalTitle');
  assert.equal(await p.locator('#modalTitle').innerText(),rows[0].nombre);
  await p.keyboard.press('Escape');await ready(p);
  for(let n=12;n<rows.length;n+=12)await p.click('#loadMore');
  const ids=await p.locator('#providerGrid [data-detail]').evaluateAll(els=>els.map(el=>el.dataset.detail));
  assert.deepEqual(ids.sort(),rows.map(r=>r.id).sort());
  assert.equal(await p.isVisible('#loadMore'),false);
}));

test('instalación: cancelar, guía, instalar, nueva oferta y pausa explícita', async () => pageFor(async page => {
  await go(page); await ready(page);
  const offer = outcome => page.evaluate(result => window.dispatchEvent(Object.assign(
    new Event('beforeinstallprompt'), { prompt: async () => {}, userChoice: Promise.resolve({ outcome: result }) }
  )), outcome);
  await offer('dismissed'); await page.click('#installApp');
  assert.ok(await page.isVisible('#installBanner'));
  await page.click('#installApp'); await page.waitForSelector('#installGuide');
  await page.keyboard.press('Escape');
  await offer('accepted'); await page.click('#installApp');
  await page.waitForSelector('#installBanner', { state: 'hidden' });
  await offer('dismissed'); await page.click('#dismissInstall');
  assert.ok(await page.evaluate(() => Math.abs(Number(localStorage.getItem('santacatalina.install.snoozedUntil')) - Date.now() - 2592000000) < 10000));
  await page.reload(); await ready(page);
  assert.equal(await page.isVisible('#installBanner'), false);
}));

test('inicio en Promociones y acceso explícito a Negocios', async () => pageFor(async page => {
  await go(page, '');
  await page.waitForSelector('#providerGrid article, #emptyState:not(.hidden)');
  assert.equal(await page.locator('.section-tab').first().getAttribute('data-view'), 'promos');
  assert.equal(await page.locator('.section-tab[aria-current="page"]').getAttribute('data-view'), 'promos');
  await page.locator('.section-tab[data-view="negocios"]').click(); await ready(page);
  assert.equal(new URL(page.url()).searchParams.get('view'), 'negocios');
  await page.reload(); await ready(page);
  assert.equal(await page.locator('.section-tab[aria-current="page"]').getAttribute('data-view'), 'negocios');
}));
