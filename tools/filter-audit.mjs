import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseCsv } from '../assets/js/csv.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const origin = 'https://' + read('CNAME').trim();
const live = process.argv.includes('--live');
const businesses = parseCsv(read('data/negocios.csv'));
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Lima' });
const promos = parseCsv(read('data/promociones.csv')).filter(p => !p.vigencia_hasta || p.vigencia_hasta >= today);
const types = { Descuento: 'descuentos', Canje: 'canjes', Sorteo: 'sorteos', Concurso: 'concursos' };
const bands = { hasta50: [0,50], '50-100': [50,100], '100-200': [100,200], '200+': [200,Infinity] };
const distinct = (rows,key) => [...new Set(rows.map(row => row[key]).filter(Boolean))];
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'chrome' } : {}) });

async function audit(width) {
  const page = await browser.newPage({ viewport: {width,height:844}, hasTouch: width < 768, isMobile: width < 768 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(8000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (live) return route.continue();
    const path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    return route.fulfill({ path: fileURLToPath(new URL('../' + path, import.meta.url)) });
  });
  const click = s => page.locator(s).first().click();
  const type = t => click('[data-promo-type="' + t + '"]');
  const clear = key => click('[data-clear-filter="' + key + '"]');
  const search = text => page.fill(width < 768 ? '#mobileBusinessSearch' : '#businessSearch', text);
  const panel = async (id, value) => {
    await click('#filterToggle');
    await page.selectOption('#'+id+'Filter',value);
    await click('#applyFilterDrawer');
  };
  const ready = () => page.waitForFunction(() => ['countPromos','countNegocios'].every(id => /^\d+$/.test(document.getElementById(id).textContent)));
  let view = 'promos', checks = 0;
  async function check(rows, filters = {}) {
    const {type,category,price,floor,search} = filters;
    const expected = Object.keys(filters).sort();
    const count = expected.filter(k => k !== 'search').length;
    const state = await page.evaluate(() => ({
      badge: filterCount.getClientRects().length ? Number(filterCount.textContent) : 0,
      labels: [...document.querySelectorAll(".active-filter-chip__label")].map(el=>el.textContent),
      keys: [...document.querySelectorAll('.active-filter-chip [data-clear-filter]')].map(el=>el.dataset.clearFilter).sort(),
      total: parseInt(resultsCount.textContent), ids: [...document.querySelectorAll('#providerGrid article')].map(card=>{
        const btn = card.querySelector('[data-detail],[data-promo]');
        return btn.dataset.detail || btn.dataset.promo;
      }),
      current: document.querySelector('[data-promo-type][aria-current="page"]')?.dataset.promoType,
      category: categoryFilter.value, floor: floorFilter.value, price: precioFilter.value,
      empty: !!emptyState.getClientRects().length,
      overflow: document.documentElement.scrollWidth > innerWidth
    }));
    const label = width + ' ' + page.url();
    assert.equal(state.badge,count,label);
    if(type) assert.ok(state.labels.includes('Tipo: '+type),label);
    if(category) assert.ok(state.labels.includes('Categoría: '+category),label);
    if(floor) assert.ok(state.labels.includes(/^-?\d+$/.test(floor) ? 'Piso '+floor : floor),label);
    assert.deepEqual(state.keys,expected,label);
    assert.equal(state.total,rows.length,label);
    assert.equal(state.empty,!rows.length,label);
    assert.equal(state.ids.length,Math.min(12,rows.length),label);
    assert.equal(new Set(state.ids).size,state.ids.length,label);
    assert.ok(state.ids.every(id => rows.some(row=>row.id===id)),label);
    assert.equal(state.overflow,false,label);
    assert.equal(state.category,category || 'Todos',label);
    assert.equal(state.floor,floor || 'Todos',label);
    assert.equal(state.price,price || 'Todos',label);
    if (view === 'promos') assert.equal(state.current,type || 'Todos',label);
    const params = new URL(page.url()).searchParams;
    for (const [k,v] of Object.entries({view:view === "negocios" ? view : null,tipo:types[type],cat:category,precio:price,piso:floor,q:search}))
      assert.equal(params.get(k),v || null,label);
    checks++;
  }
  await page.goto(origin,{waitUntil:'domcontentloaded',timeout:20000}); await ready();
  async function order(rows,filters={}) {
    for (const option of await page.locator('#sortSelect option').evaluateAll(list=>list.map(o=>o.value))) {
      await page.selectOption('#sortSelect',option);
      await check(rows,filters);
    }
  }
  const clean = () => assert.equal(page.url(), origin + '/');
  const section = async expected => assert.equal(await page.locator('.section-tab[aria-current]').getAttribute('data-view'),expected);
  const reload = async () => { await page.reload({waitUntil:'domcontentloaded'}); await ready(); };
  await check(promos); clean();

  // Sin la espera automática de Playwright durante la animación de salida.
  const press = (x,y) => width < 768 ? page.touchscreen.tap(x,y) : page.mouse.click(x,y);
  await click('#filterToggle');
  await page.locator('#resetFilters').hover();
  const point = await page.evaluate(() => {
    document.querySelector('#resetFilters').click();
    const tab = document.querySelector('.section-tab[data-view="negocios"]');
    const rect = tab.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    return {x,y,hit:tab.contains(document.elementFromPoint(x,y))};
  });
  assert.ok(point.hit,'La pestaña debe recibir el clic inmediatamente al cerrar');
  await press(point.x,point.y);
  await section('negocios');
  await click('.section-tab[data-view="promos"]');
  await section('promos'); clean();

  await click('#filterToggle');
  await page.evaluate(() => {
    document.querySelector('#closeFilterDrawer').click();
    document.querySelector('#filterToggle').click();
  });
  await page.waitForTimeout(320); // Supera el plazo del cierre anterior.
  const outside = width - 32;
  assert.equal(await page.evaluate(x => document.elementFromPoint(x,400)?.id,outside),'filterDrawerBackdrop');
  assert.equal(await page.getAttribute('#moreFilters','aria-hidden'),'false');
  await press(outside,400);
  assert.equal(await page.getAttribute('#moreFilters','aria-hidden'),'true');
  assert.equal(await page.locator('[data-promo-type="Todos"]').getAttribute('href'),'/');
  assert.equal(await page.locator('[data-promo-type="Descuento"]').getAttribute('href'),'?tipo=descuentos');
  const sampleId = promos[0]?.id || '1';
  await page.goto(origin+'/?oferta='+sampleId,{waitUntil:'domcontentloaded'}); await ready();
  clean(); assert.equal(await page.isVisible('#modalTitle'),false);
  if (!live && !promos.length) {
    const file = '**/data/promociones.csv';
    const header = read('data/promociones.csv').trim();
    const fields = {id:'1', negocio_id:businesses[0].id, titulo:'Prueba local', tipo:'Canje', vigencia_hasta:'2099-01-01'};
    await page.route(file,route=>route.fulfill({contentType:'text/csv',body:header+'\n'+header.split(',').map(key=>fields[key] || '').join(',')}));
    await page.goto(origin+'/?promo=1',{waitUntil:'domcontentloaded'}); await ready();
    await page.waitForSelector('#modalTitle');
    assert.equal(page.url(),origin+'/?promo=1');
    assert.equal(await page.locator('#modalTitle').innerText(),'Prueba local');
    await page.unroute(file);
  }
  await page.goto(origin+'/?view=promos',{waitUntil:'domcontentloaded'}); await ready(); clean();
  await click('.section-tab[data-view="negocios"]');
  assert.equal(page.url(),origin+'/?view=negocios');
  await page.goBack(); await section('promos'); clean();
  await page.goForward(); await section('negocios');
  await click('.section-tab[data-view="promos"]'); clean();
  await search('prueba con espacios'); await reload(); await section('promos');
  assert.equal(new URL(page.url()).searchParams.get('q'),'prueba con espacios');
  await clear('search'); clean();
  await page.goto(origin+'/?view=promos&tipo=sorteos',{waitUntil:'domcontentloaded'}); await ready();
  assert.equal(page.url(),origin+'/?tipo=sorteos');
  await type('Todos'); clean();
  if (await page.locator('#providerGrid [data-business]').count()) {
    const vendorButton = page.locator('#providerGrid [data-business]').first();
    const vendorId = await vendorButton.getAttribute('data-business');
    const offerId = await vendorButton.locator('xpath=ancestor::article').locator('[data-promo]').getAttribute('data-promo');
    await vendorButton.click();
    await page.waitForSelector('#modalTitle');
    const vendor = new URL(page.url());
    assert.equal(vendor.search,'?negocio='+vendorId);
    await reload(); await page.waitForSelector('#modalTitle'); await section('promos');
    assert.equal(page.url(),vendor.href);
    await click('#modalBody [data-back-promo]');
    assert.equal(page.url(),origin+'/?promo='+offerId);
    await page.keyboard.press('Escape'); await page.waitForSelector('#modalTitle',{state:'hidden'}); clean();
    await page.locator('#providerGrid [data-promo="'+offerId+'"]').click();
    await page.waitForSelector('#modalTitle');
    const detail = page.url();
    assert.equal(detail,origin+'/?promo='+offerId);
    await reload(); await page.waitForSelector('#modalTitle'); assert.equal(page.url(),detail);
    await page.keyboard.press('Escape'); await page.waitForSelector('#modalTitle',{state:'hidden'}); clean();
    await page.goForward(); await page.waitForSelector('#modalTitle'); assert.equal(page.url(),detail);
    await page.goBack(); await page.waitForSelector('#modalTitle',{state:'hidden'}); clean();
  }
  await order(promos);
  if (promos.length) {
    await search(promos[0].titulo);
    assert.ok(await page.locator('#providerGrid [data-promo="'+promos[0].id+'"]').count());
    await click('#providerGrid [data-promo="'+promos[0].id+'"]');
    assert.equal(page.url(),origin+'/?promo='+promos[0].id);
    await reload(); await page.waitForSelector('#modalTitle');
    await page.keyboard.press('Escape'); await page.waitForSelector('#modalTitle',{state:'hidden'});
    assert.equal(new URL(page.url()).searchParams.get('q'),promos[0].titulo);
    await clear('search'); await check(promos);
    await page.goto(origin+'/?promo='+promos[0].id,{waitUntil:'domcontentloaded'});
    await ready(); await page.waitForSelector('#modalTitle'); await section('promos');
    assert.equal(page.url(),origin+'/?promo='+promos[0].id);
    await page.keyboard.press('Escape'); await page.waitForSelector('#modalTitle',{state:'hidden'}); clean();
  }
  for (const kind of Object.keys(types)) {
    await type(kind); await check(promos.filter(p=>p.tipo===kind),{type:kind});
    await clear('type'); await check(promos);
  }
  await type('Descuento');
  const discounts = promos.filter(p=>p.tipo==='Descuento');
  await order(discounts,{type:'Descuento'});
  for (const [price,[low,high]] of Object.entries(bands)) {
    await panel('precio',price);
    await check(discounts.filter(p=>+p.precio_rebajado>low && +p.precio_rebajado<=high),{type:'Descuento',price});
  }
  await type('Sorteo'); await check(promos.filter(p=>p.tipo==='Sorteo'),{type:'Sorteo'});
  await page.goBack(); await check(discounts.filter(p=>+p.precio_rebajado>200),{type:'Descuento',price:'200+'});
  await clear('price'); await check(discounts,{type:'Descuento'});
  await clear('all'); await check(promos);
  for (const category of distinct(promos,'categoria')) {
    await panel('category',category);
    if (category === promos[0].categoria) { await reload(); await section('promos'); }
    await check(promos.filter(p=>p.categoria===category),{category});
  }
  if (promos.length) await clear('category');
  if (discounts.length) {
    const category = discounts[0].categoria;
    await type('Descuento'); await panel('category',category); await panel('precio','hasta50');
    const selected = promos.filter(p=>p.categoria===category);
    const matches = selected.filter(p=>p.tipo==='Descuento' && +p.precio_rebajado>0 && +p.precio_rebajado<=50);
    await check(matches,{type:'Descuento',category,price:'hasta50'});
    await page.reload(); await ready(); await check(matches,{type:'Descuento',category,price:'hasta50'});
    await clear('type'); await check(selected,{category}); await clear('all');
  }
  await type('Canje'); await search('zzsinresultadoszz');
  await check([],{type:'Canje',search:'zzsinresultadoszz'});
  if (promos.length) await click('#resetFiltersEmpty'); else await clear('all');
  await check(promos);
  await type('Descuento'); await click('#filterToggle'); await click('#resetFilters'); await check(promos);
  await click('[data-view="negocios"].section-tab'); view='negocios'; await check(businesses);
  await order(businesses);
  await search(businesses[0].nombre);
  assert.ok(await page.locator('#providerGrid [data-detail="'+businesses[0].id+'"]').count());
  await clear('search'); await check(businesses);
  for (const category of distinct(businesses,'categoria')) {
    await panel('category',category); await check(businesses.filter(b=>b.categoria===category),{category});
  }
  if (distinct(businesses,'categoria').length) await clear('category');
  for (const floor of distinct(businesses,'piso')) {
    await panel('floor',floor); await check(businesses.filter(b=>b.piso===floor),{floor});
  }
  const row = businesses.find(b=>b.categoria && b.piso) || businesses.find(b=>b.categoria);
  if (row) {
    await click('[data-category="'+row.categoria+'"]');
    const filters = {category:row.categoria};
    if (row.piso) { await panel('floor',row.piso); filters.floor=row.piso; }
    const selected = businesses.filter(b=>b.categoria===row.categoria && (!row.piso || b.piso===row.piso));
    await page.reload(); await ready(); await check(selected,filters);
    const beforeDetail = page.url();
    const first = page.locator('#providerGrid [data-detail]').first();
    const id = await first.getAttribute('data-detail');
    await first.click(); await page.waitForSelector('#modalTitle');
    assert.equal(page.url(),origin+'/?negocio='+id);
    await reload(); await page.waitForSelector('#modalTitle');
    assert.equal(page.url(),origin+'/?negocio='+id);
    await page.keyboard.press('Escape'); await page.waitForSelector('#modalTitle',{state:'hidden'});
    assert.equal(page.url(),beforeDetail); await check(selected,filters);
    await search('zzsinresultadoszz'); await check([],{...filters,search:'zzsinresultadoszz'});
    await clear('search'); await check(selected,filters);
    if(row.piso) await clear('floor');
    await clear('all'); await check(businesses);
  }
  await page.goto(origin+'/?negocio='+businesses[0].id,{waitUntil:'domcontentloaded'});
  await ready(); await page.waitForSelector('#modalTitle'); await section('negocios');
  assert.equal(page.url(),origin+'/?negocio='+businesses[0].id);
  await page.keyboard.press('Escape'); await page.waitForSelector('#modalTitle',{state:'hidden'});
  assert.equal(page.url(),origin+'/?view=negocios');
  await click('.section-tab[data-view="promos"]'); clean();
  const links = await page.locator('a[href*="suscribirme"]').evaluateAll(nodes => nodes.map(a => a.href));
  assert.equal(links.length,3);
  for (const href of links) {
    const url = new URL(href);
    assert.equal(url.origin + url.pathname,'https://wa.me/51950141414');
    assert.equal(url.searchParams.get('text'),`Hola, quiero suscribirme al directorio de Santa Catalina para recibir promociones y novedades por WhatsApp.`);
  }

  async function allCards(rows, key) {
    const cards = page.locator('#providerGrid article button[data-'+key+']');
    for (let n=12; n<rows.length; n+=12) {
      assert.equal(await cards.count(),n);
      await click('#loadMore');
    }
    assert.equal(await page.isVisible('#loadMore'),false);
    const ids = await cards.evaluateAll((nodes,k) => nodes.map(node=>node.dataset[k]),key);
    assert.equal(new Set(ids).size,rows.length);
    assert.deepEqual(ids.sort(),rows.map(row=>row.id).sort());
    const broken = await page.locator('#providerGrid img').evaluateAll(async imgs => {
      const failed = new Set();
      await Promise.all(imgs.map(async img => {
        img.loading = 'eager';
        try { await img.decode(); } catch { failed.add(img.src); }
        if (!img.naturalWidth) failed.add(img.src);
      }));
      return [...failed];
    });
    assert.deepEqual(broken,[]);
  }
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'}); await ready();
  await allCards(promos,'promo');
  assert.equal((await page.locator('#modalWhatsappBtn').textContent()).trim(),'WhatsApp');
  for (const row of promos.filter(p=>Number(p.precio_rebajado)>0)) {
    const card = page.locator('#providerGrid [data-promo="'+row.id+'"]').locator('xpath=ancestor::article');
    const expected = value => 'S/ '+Number(value).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
    const price = await card.locator('.d1-pcard-price').textContent();
    assert.ok(price.includes(expected(row.precio_rebajado)),price);
    if (+row.precio_regular > +row.precio_rebajado) assert.ok(price.includes(expected(row.precio_regular)),price);
  }
  for (const example of promos.filter(p=>p.ejemplo==='1')) {
    const btn = page.locator('#providerGrid [data-promo="'+example.id+'"]');
    const card = btn.locator('xpath=ancestor::article');
    assert.equal(await card.locator('.d1-pcard-biz').innerText(),'Promoción de ejemplo');
    assert.equal(await card.locator('[data-business]').count(),0);
    await btn.click();
    await page.waitForSelector('#modalTitle');
    assert.equal(await page.innerText('#modalTitle'),example.titulo);
    assert.ok((await page.innerText('#modalBody')).includes('no está disponible para compra'));
    assert.equal(await page.locator('#modalBody [data-business]').count(),0);
    assert.equal(await page.isVisible('#modalWhatsappBtn'),false);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#modalTitle',{state:'hidden'});
  }
  await click('.section-tab[data-view="negocios"]');
  await allCards(businesses,'detail');

  // Datos aislados para cubrir casos ausentes del CSV publicado.
  const categories = ['Computadoras e impresoras','Celulares','Soporte técnico','Partes y accesorios',
    'Sistemas de seguridad','Impresiones','Diseño gráfico','Zona gamer'];
  const floors = ['10','Planta baja','Semisótano','2','Sótano','1','','3'];
  const csv = ['id,nombre,piso,tienda,categoria,banner', ...categories.map((cat,i) =>
    `${i+1},Local ${i+1},${floors[i]},A${i+1},${cat},`)].join('\n');
  await page.route('**/data/negocios.csv*',r=>r.fulfill({contentType:'text/csv; charset=utf-8',body:csv}));
  await page.goto(origin+'/?view=negocios',{waitUntil:'domcontentloaded'}); await ready();
  const labels = await page.locator('#floorFilter option').allTextContents();
  assert.deepEqual(labels.slice(1),['Sótano','Semisótano','Planta baja','Piso 1','Piso 2','Piso 3','Piso 10']);
  await page.selectOption('#sortSelect','piso');
  assert.deepEqual(await page.locator('#providerGrid [data-detail]').evaluateAll(nodes=>nodes.map(n=>n.dataset.detail)),['5','3','2','6','4','8','1','7']);
  const icons = new Set();
  for (const cat of categories) {
    const item = page.locator('#categoryList [data-category="'+cat+'"]');
    const name = item.locator('.category-option__name');
    assert.ok(await name.evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight),cat);
    icons.add(await item.locator('svg').innerHTML());
  }
  assert.equal(icons.size,categories.length);
  await panel('floor','Semisótano');
  await check([{id:'3'}],{floor:'Semisótano'});
  assert.deepEqual(errors,[]);
  console.log(origin,width,checks,'OK');
  await page.close();
}
try { await Promise.all([390,1366].map(audit)); } finally { await browser.close(); }
