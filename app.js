// Versión principal: vistas y comportamiento en un solo archivo.
// Los datos viven en assets/js/data.js y son compartidos por todas las demos.

import { escapeHtml, formatDate, getSaving, linkPromos, listValues, loadProfiles, loadPromos, money, normalize } from "./assets/js/data.js";

/* ---------- Vistas ---------- */

function primaryContact(profile) {
  if (profile.whatsapp) {
    return { href: `https://wa.me/${profile.whatsapp}`, label: "WhatsApp", external: true };
  }
  if (profile.fixed) {
    return { href: `tel:${profile.fixed}`, label: "Llamar", external: false };
  }
  if (profile.instagram) return { href: profile.instagram, label: "Instagram", external: true };
  if (profile.facebook) return { href: profile.facebook, label: "Facebook", external: true };
  if (profile.tiktok) return { href: profile.tiktok, label: "TikTok", external: true };
  return null;
}

const ICON_WHATSAPP = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M13.6 2.33A7.85 7.85 0 0 0 7.99 0C3.63 0 .07 3.56.06 7.93c0 1.4.37 2.76 1.06 3.96L0 16l4.23-1.11a7.92 7.92 0 0 0 3.75.96h.01c4.36 0 7.92-3.56 7.93-7.93a7.9 7.9 0 0 0-2.32-5.59Zm-5.6 12.2a6.57 6.57 0 0 1-3.36-.92l-.24-.15-2.5.66.67-2.44-.16-.25a6.56 6.56 0 0 1-1-3.5c0-3.63 2.96-6.59 6.59-6.59a6.56 6.56 0 0 1 4.66 1.93 6.56 6.56 0 0 1 1.93 4.66c0 3.64-2.96 6.6-6.6 6.6Zm3.62-4.93c-.2-.1-1.17-.58-1.36-.65-.18-.06-.31-.1-.44.1-.14.2-.52.65-.63.78-.12.13-.23.15-.43.05-.2-.1-.84-.31-1.6-.99-.59-.52-.98-1.17-1.1-1.37-.11-.2-.01-.3.09-.4.09-.09.2-.24.3-.35.1-.12.13-.2.2-.33.06-.14.03-.25-.02-.35-.05-.1-.44-1.08-.6-1.47-.16-.39-.33-.34-.45-.34h-.38a.73.73 0 0 0-.53.25c-.18.2-.69.67-.69 1.65s.71 1.92.81 2.05c.1.13 1.4 2.13 3.38 2.99.47.2.84.33 1.13.42.48.15.9.13 1.25.08.38-.06 1.17-.48 1.34-.94.16-.47.16-.86.11-.95-.05-.08-.18-.13-.38-.23Z"/></svg>`;
const ICON_PHONE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>`;
const ICON_LINK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>`;

function contactIcon(label) {
  if (label === "WhatsApp") return ICON_WHATSAPP;
  if (label === "Llamar") return ICON_PHONE;
  return ICON_LINK;
}

function formatPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("51") && digits.length > 9) digits = digits.slice(2);
  if (digits.length === 9) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return digits.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}

function businessCard(profile) {
  const location = [
    profile.floor ? floorLabel(profile.floor) : "",
    profile.unit ? `Local ${profile.unit}` : "",
  ].filter(Boolean).join(" · ");
  const contact = primaryContact(profile);
  const cover = profile.banner || profile.logo ? `<span class="d1-cover">
    ${profile.banner ? `<img class="d1-banner" src="${escapeHtml(profile.banner)}" alt="" width="600" height="300" loading="lazy" decoding="async">` : ""}
    ${profile.category ? `<span class="d1-cat">${escapeHtml(profile.category)}</span>` : ""}
    ${profile.logo ? `<img class="d1-logo" src="${escapeHtml(profile.logo)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : ""}
  </span>` : "";

  return `<article class="d1-card">
    <button type="button" class="d1-hit" data-detail="${profile.id}">
      ${cover}
      <span class="d1-body">
        <span class="d1-name">${escapeHtml(profile.name)}</span>
        ${profile.type ? `<span class="d1-desc">${escapeHtml(profile.type)}</span>` : ""}
        ${profile.short ? `<span class="d1-desc">${escapeHtml(profile.short)}</span>` : ""}
        <span class="d1-meta">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.4-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.4"/></svg>
          <span>${escapeHtml(location || "Ubicación no informada")}</span>
        </span>
      </span>
    </button>
    <div class="d1-footer">
      ${contact
        ? `<a class="d1-cta${contact.label === "WhatsApp" ? "" : " d1-cta--alt"}" href="${escapeHtml(contact.href)}" ${contact.external ? 'target="_blank" rel="noopener noreferrer"' : ""} aria-label="${escapeHtml(contact.label)} de ${escapeHtml(profile.name)}">${contactIcon(contact.label)}<span>${escapeHtml(contact.label)}</span></a>`
        : '<span class="d1-cta d1-cta--off">Sin contacto</span>'}
      <span class="d1-open" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </span>
    </div>
  </article>`;
}

function promoCard(promo) {
  const saving = getSaving(promo);
  const discount = saving ? Math.round((saving / promo.regular) * 100) : 0;
  const badge = discount ? `-${discount}%` : promo.kind;
  const badgeClass = discount ? "d1-promo is-discount" : "d1-promo";
  const cover = `<span class="d1-cover">
    ${promo.image ? `<img class="d1-banner" src="${escapeHtml(promo.image)}" alt="" width="600" height="300" loading="lazy" decoding="async">` : ""}
    <span class="d1-cat">${escapeHtml(promo.category)}</span>
    <span class="${badgeClass}">${escapeHtml(badge)}</span>
  </span>`;

  return `<article class="d1-pcard${promo.discounted > 0 ? "" : " d1-pcard--free"}">
    <button type="button" class="d1-hit" data-promo="${escapeHtml(promo.id)}">
      ${cover}
      <span class="d1-body">
        <span class="d1-name">${escapeHtml(promo.title)}</span>
      </span>
    </button>
    ${promo.example ? `<p class="d1-pcard-biz">Promoción de ejemplo</p>` : promo.profile ? `<p class="d1-pcard-biz">Ofrecido por
      <button type="button" data-business="${escapeHtml(promo.profile.id)}" aria-label="Ver ficha de ${escapeHtml(promo.profile.name)}">${escapeHtml(promo.profile.name)}</button>
    </p>` : ""}
    <div class="d1-footer">
      ${promo.discounted > 0
        ? `<span class="d1-pcard-price">${money(promo.discounted)}${promo.regular > promo.discounted ? ` <s>${money(promo.regular)}</s>` : ""}</span>`
        : `<span class="d1-loc">${promo.until ? `Hasta ${escapeHtml(formatDate(promo.until))}` : ""}</span>`}
      ${saving ? `<span class="d1-save">Ahorras ${money(saving)}</span>` : ""}
    </div>
  </article>`;
}

function promoRow(promo) {
  const saving = getSaving(promo);
  return `<li class="d1-promo-card" data-promo="${escapeHtml(promo.id)}" data-promo-type="${escapeHtml(promo.kind)}">
    <div class="d1-promo-main">
      <div class="d1-promo-info">
        <div class="d1-tags">
          <span class="d1-tag" data-promo-type="${escapeHtml(promo.kind)}">${escapeHtml(promo.kind)}</span>
        </div>
        <p class="d1-promo-title">
          <button type="button" class="d1-promo-title-btn" data-promo="${escapeHtml(promo.id)}">
            <span>${escapeHtml(promo.title)}</span>
            <svg class="d1-promo-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </p>
        <p class="d1-promo-text">${escapeHtml(promo.description)}</p>
      </div>
    </div>
    ${promo.discounted > 0 ? `<div class="d1-promo-price">
      <strong>${money(promo.discounted)}</strong>
      ${promo.regular > promo.discounted ? `<s>${money(promo.regular)}</s>` : ""}
      ${saving ? `<span class="d1-save">Ahorras ${money(saving)}</span>` : ""}
    </div>` : ""}
    <div class="d1-promo-foot">
      <span>${promo.until ? `Hasta ${escapeHtml(formatDate(promo.until))}` : ""}</span>
      ${promo.conditions ? `<details class="d1-more"><summary>Ver condiciones</summary><p>${escapeHtml(promo.conditions)}</p></details>` : ""}
    </div>
  </li>`;
}

function businessDetail(profile, backPromoId) {
  const socials = [
    { label: "Instagram", url: profile.instagram },
    { label: "Facebook", url: profile.facebook },
    { label: "TikTok", url: profile.tiktok },
    { label: "Sitio web", url: profile.website },
  ].filter((social) => social.url);
  const catalog = listValues(profile.catalog);
  const location = [
    profile.floor ? floorLabel(profile.floor) : "",
    profile.unit ? `Local ${profile.unit}` : "",
  ].filter(Boolean).join(" · ");

  return `
    ${backPromoId ? `<button type="button" class="d1-back" data-back-promo="${escapeHtml(backPromoId)}">← Volver a la promoción</button>` : ""}
    ${profile.banner || profile.logo ? `<div class="d1-modal-cover">
      ${profile.banner ? `<img src="${escapeHtml(profile.banner)}" alt="" width="600" height="300">` : ""}
      ${profile.logo ? `<img class="d1-modal-logo" src="${escapeHtml(profile.logo)}" alt="" width="64" height="64">` : ""}
    </div>` : ""}
    <div class="d1-modal-body p-5 sm:p-7 space-y-5">
      <div>
        <div class="d1-tags">
          ${profile.category ? `<span class="d1-tag">${escapeHtml(profile.category)}</span>` : ""}
          ${profile.type ? `<span class="d1-tag is-soft">${escapeHtml(profile.type)}</span>` : ""}
        </div>
        <h2 id="modalTitle" class="d1-title">${escapeHtml(profile.name)}</h2>
        <p class="d1-lead">${escapeHtml(profile.long || profile.short)}</p>
      </div>
      <dl class="detail-info">
        ${location ? `<div><dt>Ubicación</dt><dd>${escapeHtml(location)}</dd></div>` : ""}
        ${profile.fixed ? `<div><dt>Teléfono</dt><dd>${escapeHtml(profile.fixed)}</dd></div>` : ""}
        ${profile.whatsapp ? `<div><dt>WhatsApp</dt><dd>${escapeHtml(formatPhone(profile.whatsapp))}</dd></div>` : ""}
      </dl>
      ${profile.promos.length ? `<section>
        <div class="d1-promos-head"><h3 class="d1-section-title">Promociones</h3><span class="d1-count">${profile.promos.length}</span></div>
        <ul class="d1-promos">${profile.promos.map(promoRow).join("")}</ul>
      </section>` : ""}
      ${catalog.length ? `<section><h3 class="d1-section-title">Productos y servicios</h3><ul class="d1-chips">${catalog.map((value) => `<li class="d1-chip is-filled">${escapeHtml(value)}</li>`).join("")}</ul></section>` : ""}
      ${socials.length ? `<section><h3 class="d1-section-title">${profile.website ? "Enlaces" : "Redes sociales"}</h3><div class="d1-chips">${socials.map((social) => `<a class="d1-chip is-social" href="${escapeHtml(social.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(social.label)}</a>`).join("")}</div></section>` : ""}
    </div>`;
}

function promoDetail(promo, backBusinessId) {
  const profile = promo.profile || {};
  const saving = getSaving(promo);

  return `
    ${backBusinessId ? `<button type="button" class="d1-back" data-back-business="${escapeHtml(backBusinessId)}">← Volver al negocio</button>` : ""}
    <div class="d1-modal-cover">
      ${promo.image ? `<img src="${escapeHtml(promo.image)}" alt="" width="600" height="300">` : ""}
      <span class="d1-cat">${escapeHtml(promo.category)}</span>
    </div>
    <div class="d1-modal-body p-5 sm:p-7 space-y-5">
      <div>
        <div class="d1-tags">
          <span class="d1-tag">${escapeHtml(promo.kind)}</span>
        </div>
        ${promo.example ? '<p class="d1-cond-text">Promoción de ejemplo. Esta oferta no está disponible para compra.</p>' : ""}
        <h2 id="modalTitle" class="d1-promo-hero">${escapeHtml(promo.title)}</h2>
        <p class="d1-promo-hero-text">${escapeHtml(promo.description)}</p>
      </div>
      ${promo.discounted > 0 ? `<div class="d1-price-block">
        <div><strong>${money(promo.discounted)}</strong><s>${money(promo.regular)}</s></div>
        ${saving ? `<span class="d1-save">Ahorras ${money(saving)}</span>` : ""}
      </div>` : ""}
      <dl class="detail-info">
        ${promo.until ? `<div><dt>Vigente hasta</dt><dd>${escapeHtml(formatDate(promo.until))}</dd></div>` : ""}
        <div><dt>Categoría</dt><dd>${escapeHtml(promo.category)}</dd></div>
      </dl>
      ${promo.conditions ? `<section><h3 class="d1-section-title">Condiciones</h3><p class="d1-cond-text">${escapeHtml(promo.conditions)}</p></section>` : ""}
      ${promo.profile ? `<section>
        <h3 class="d1-section-title">Ofrecido por</h3>
        <button type="button" class="d1-offered-card" data-business="${profile.id}">
          ${profile.logo ? `<img src="${escapeHtml(profile.logo || "")}" alt="" width="44" height="44">` : ""}
          <span class="d1-offered-info">
            <span class="d1-offered-name">${escapeHtml(profile.name || "")}</span>
            <span class="d1-offered-meta">${escapeHtml(profile.type || "")}${profile.floor ? ` · ${escapeHtml(floorLabel(profile.floor))}` : ""}</span>
          </span>
          <span class="d1-offered-link">Ver ficha</span>
        </button>
      </section>` : ""}
    </div>`;
}

/* ---------- Estado, filtros y eventos ---------- */
// Orquestador: estado, filtros, orden, render y eventos.


const state = {
  view: "promos",
  category: "Todos",
  search: "",
  floor: "Todos",
  bizSort: "destacados",
  promoTipo: "Todos",
  promoPrecio: "Todos",
  promoSort: "price-asc",
  page: 12,
  profiles: [],
  promos: [],
  profilesById: new Map(),
  loadErrors: { negocios: null, promos: null },
  loading: { negocios: true, promos: true },
  loadAttempts: { negocios: 1, promos: 1 },
  backPromo: null,
  backBusiness: null,
  currentPromoId: null,
  currentBusinessId: null,
};

const PAGE_SIZE = 12;

function dateInPeru() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isPromoExpired(until, today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) return false;
  const date = new Date(`${until}T00:00:00Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== until) return false;
  return until < today;
}

const $ = (selector) => document.querySelector(selector);
const ui = {
  header: $("#siteHeader"),
  grid: $("#providerGrid"),
  categoryList: $("#categoryList"),
  count: $("#resultsCount"),
  activeFilters: $("#activeFilters"),
  filterCount: $("#filterCount"),
  loadMore: $("#loadMore"),
  loadMoreWrap: $("#loadMoreWrap"),
  loadMoreNote: $("#loadMoreNote"),
  empty: $("#emptyState"),
  loadError: $("#loadError"),
  search: $("#businessSearch"),
  mobileSearch: $("#mobileBusinessSearch"),
  sort: $("#sortSelect"),
  filterToggle: $("#filterToggle"),
  drawer: $("#moreFilters"),
  drawerBackdrop: $("#filterDrawerBackdrop"),
  reset: $("#resetFilters"),
  resetEmpty: $("#resetFiltersEmpty"),
  modal: $("#modalDetail"),
  modalBody: $("#modalBody"),
  bizFilters: $("#bizFilters"),
  promoFilters: $("#promoFilters"),
  floor: $("#floorFilter"),
  precio: $("#precioFilter"),
  categoryFilter: $("#categoryFilter"),
};

function floorLabel(value) {
  return /^-?\d+$/.test(value) ? `Piso ${value}` : value;
}

function floorRank(value) {
  if (!value) return Infinity;
  const name = normalize(value);
  if (name === "sotano") return -2;
  if (name === "semisotano") return -1;
  if (name === "planta baja") return 0;
  return Number.isFinite(Number(value)) ? Number(value) : Number.MAX_SAFE_INTEGER;
}

function compareFloors(a, b) {
  return floorRank(a) - floorRank(b) || collator.compare(a || "", b || "");
}

const collator = new Intl.Collator("es-PE", { sensitivity: "base" });

const priceBands = [
  { value: "Todos", label: "Cualquier precio", test: () => true },
  { value: "hasta50", label: "Hasta S/ 50", test: (price) => price > 0 && price <= 50 },
  { value: "50-100", label: "S/ 50 a 100", test: (price) => price > 50 && price <= 100 },
  { value: "100-200", label: "S/ 100 a 200", test: (price) => price > 100 && price <= 200 },
  { value: "200+", label: "Más de S/ 200", test: (price) => price > 200 },
];

const promoTypeTabs = [
  { value: "Descuento", label: "Descuentos", slug: "descuentos", icon: '<path d="m19 5-14 14"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>' },
  { value: "Canje", label: "Canjes", slug: "canjes", icon: '<path d="M20 7H4m0 0 3-3M4 7l3 3M4 17h16m0 0-3-3m3 3-3 3"/>' },
  { value: "Sorteo", label: "Sorteos", slug: "sorteos", icon: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4V7Z"/><path d="M12 8v1m0 3v1m0 3v1"/>' },
  { value: "Concurso", label: "Concursos", slug: "concursos", icon: '<path d="M8 4h8v4a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v2a4 4 0 0 0 4 4m7-6h3v2a4 4 0 0 1-4 4m-3 0v4m-4 3h8m-7-3h6"/>' },
];

function promoTypeFromSlug(slug) {
  return promoTypeTabs.find((item) => item.slug === slug)?.value || "Todos";
}

function promoTypeSlug(type) {
  return promoTypeTabs.find((item) => item.value === type)?.slug || "";
}

const sortOptions = {
  negocios: [
    { value: "destacados", label: "Más relevantes" },
    { value: "name", label: "Nombre A–Z" },
    { value: "piso", label: "Piso" },
  ],
  promos: [
    { value: "price-asc", label: "Menor precio" },
    { value: "price-desc", label: "Mayor precio" },
    { value: "vigencia", label: "Próximas a vencer" },
  ],
  promosWithoutPrice: [
    { value: "vigencia", label: "Próximas a vencer" },
    { value: "name", label: "Nombre A–Z" },
  ],
};

function fillSelect(select, options, current) {
  select.innerHTML = options.map((option) =>
    `<option value="${escapeHtml(option.value)}"${option.value === current ? " selected" : ""}>${escapeHtml(option.label)}</option>`
  ).join("");
}

function categoriesForCurrentView() {
  const items = state.view === "negocios" ? state.profiles : state.promos;
  return [...new Set(items.map((item) => item.category).filter(Boolean))].sort(collator.compare);
}

function setupFilters() {
  const floors = [...new Set(state.profiles.map((profile) => profile.floor).filter(Boolean))]
    .sort(compareFloors);
  if (!state.loading.negocios && !state.loadErrors.negocios && !floors.includes(state.floor)) state.floor = "Todos";
  fillSelect(ui.floor, [{ value: "Todos", label: "Todos los pisos" }, ...floors.map((floor) => ({ value: floor, label: floorLabel(floor) }))], state.floor);

  fillSelect(ui.precio, priceBands.map(({ value, label }) => ({ value, label })), state.promoPrecio);

  const categories = categoriesForCurrentView();
  fillSelect(ui.categoryFilter, [{ value: "Todos", label: "Todas las categorías" }, ...categories.map((category) => ({ value: category, label: category }))], state.category);
}

function setupSort() {
  const options = state.view === "promos"
    ? (state.promoTipo === "Descuento" ? sortOptions.promos : sortOptions.promosWithoutPrice)
    : sortOptions.negocios;
  const current = state.view === "negocios" ? state.bizSort : state.promoSort;
  const fallback = state.view === "promos" && state.promoTipo !== "Descuento" ? "vigencia" : options[0].value;
  const selected = options.some((option) => option.value === current) ? current : fallback;
  if (state.view === "promos") state.promoSort = selected;
  else state.bizSort = selected;
  fillSelect(ui.sort, options, selected);
}

/* ---------- filtros ---------- */

function matchesBusiness(profile, ignoreCategory = false) {
  if (!ignoreCategory && state.category !== "Todos" && profile.category !== state.category) return false;
  if (state.floor !== "Todos" && profile.floor !== state.floor) return false;
  if (!state.search) return true;
  return normalize([profile.name, profile.category, profile.type, profile.short, profile.catalog, profile.keywords, profile.floor, profile.unit].join(" ")).includes(state.search);
}

function matchesPromo(promo, ignoreCategory = false, ignoreType = false) {
  if (!ignoreCategory && state.category !== "Todos" && promo.category !== state.category) return false;
  if (!ignoreType && state.promoTipo !== "Todos" && promo.kind !== state.promoTipo) return false;
  if (!ignoreType && state.promoTipo === "Descuento" && !priceBands.find((band) => band.value === state.promoPrecio).test(promo.discounted)) return false;
  if (!state.search) return true;
  return normalize([promo.title, promo.description, promo.kind, promo.profile?.name, promo.category].join(" ")).includes(state.search);
}

/* ---------- orden ---------- */

function sortedBusinesses(list) {
  const result = [...list];
  if (state.bizSort === "name") result.sort((a, b) => collator.compare(a.name, b.name));
  else if (state.bizSort === "piso") result.sort((a, b) => compareFloors(a.floor, b.floor) || collator.compare(a.name, b.name));
  else result.sort((a, b) => b.promos.length - a.promos.length || collator.compare(a.name, b.name));
  return result;
}

function sortedPromos(list) {
  const result = [...list];
  if (state.promoSort === "price-desc") {
    result.sort((a, b) => (b.discounted || 0) - (a.discounted || 0) || collator.compare(a.title, b.title));
  } else if (state.promoSort === "vigencia") {
    result.sort((a, b) => String(a.until).localeCompare(String(b.until)) || collator.compare(a.title, b.title));
  } else if (state.promoSort === "name") {
    result.sort((a, b) => collator.compare(a.title, b.title));
  } else {
    result.sort((a, b) => (a.discounted || Infinity) - (b.discounted || Infinity) || collator.compare(a.title, b.title));
  }
  return result;
}

/* ---------- render ---------- */

const categoryMenuIcons = {
  "Computadoras e impresoras": '<path d="M3 4h18v13H3zM12 17v4M7 21h10"/>',
  "Celulares": '<path d="M6 2h12v20H6zM11 19h2M10 5h4"/>',
  "Soporte técnico": '<path d="M14 6a5 5 0 0 0-6 6L2 18l4 4 6-6a5 5 0 0 0 6-6l-4 4-4-4z"/>',
  "Partes y accesorios": '<path d="M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  "Sistemas de seguridad": '<path d="M12 2 3 6v6q1 6 9 10 8-4 9-10V6zM8 12l3 3 5-6"/>',
  "Impresiones": '<path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM17 11h1"/>',
  "Diseño gráfico": '<path d="M3 21l2-6L17 3l4 4L9 19zM5 15l4 4M14 6l4 4"/>',
  "Zona gamer": '<path d="M8 6h8q4 0 5 6l1 6q-1 4-6-2H8q-5 6-6 2l1-6q1-6 5-6M6 11h4M8 9v4M15 12h.2M18 10h.2"/>',
  Todos: '<rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><rect x="14" y="14" width="6" height="6" rx="1.2"/>',
  Moda: '<path d="m8.5 4-4 2.5 2 3.2 2-1.1V20h7V8.6l2 1.1 2-3.2-4-2.5-1.6 1.5h-3.8L8.5 4Z"/>',
  Motos: '<circle cx="6" cy="17" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M6 17h5l3-6h4M9 17l2.5-6"/>',
  "Tecnología": '<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M10.5 18h3"/>',
  Entretenimiento: '<path d="M7 8h10a5 5 0 0 1 5 5v2a3 3 0 0 1-5 2l-2-2H9l-2 2a3 3 0 0 1-5-2v-2a5 5 0 0 1 5-5Z"/><path d="M8 12v3M6.5 13.5h3M16 12h.01M18 14h.01"/>',
  Comida: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Z"/><path d="M16 9h2a3 3 0 0 1 0 6h-2M4 22h14"/>',
  Servicios: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  Belleza: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z"/>',
  Spa: '<path d="M5 19C5 11 10 6 19 5c0 9-5 14-14 14Z"/><path d="M7 17c2.5-3.5 5.5-6 9-7.5"/>',
  Regalos: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2 0-4-1-4-3 0-1.5 2-2 4 3Zm0 0c2 0 4-1 4-3 0-1.5-2-2-4 3Z"/>',
  Salud: '<path d="M12 5v14M5 12h14"/>',
  Sexshop: '<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z"/>',
  Herramientas: '<path d="M14.5 6.5a4 4 0 0 0-5.4 5.4L4 17l3 3 5.1-5.1a4 4 0 0 0 5.4-5.4l-3 3-3-3 3-3Z"/>',
  Otros: '<path d="M3 12 12 3h7v7l-9 9-7-7Z"/><circle cx="15.5" cy="7.5" r="1.3"/>'
};

function categoryIcon(name) {
  const body = categoryMenuIcons[name] || categoryMenuIcons.Otros;
  return `<span class="category-option__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg></span>`;
}

function renderCategories(counts) {
  if (state.view === "promos") {
    renderPromoTypes(counts);
    return;
  }
  ui.categoryList.classList.remove("category-list--promo-types");
  const left = ui.categoryList.scrollLeft;
  const categories = ["Todos", ...categoriesForCurrentView()].sort((a, b) => a === "Todos" ? -1 : b === "Todos" ? 1 : collator.compare(a, b));
  const fragment = document.createDocumentFragment();
  categories.forEach((category) => {
    const total = category === "Todos" ? counts.total : (counts.byCategory.get(category) || 0);
    const label = category === "Todos" ? "Todas" : category;
    const active = category === state.category;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `category-option${active ? " is-active" : ""}`;
    button.dataset.category = category;
    button.setAttribute("aria-pressed", String(active));

    const icon = document.createElement("span");
    icon.innerHTML = categoryIcon(category);
    const name = document.createElement("span");
    name.className = "category-option__name";
    name.textContent = label;
    const countElement = document.createElement("span");
    countElement.className = "d1-cat-count";
    countElement.textContent = String(total);
    countElement.hidden = state.loading.negocios;

    button.append(icon, name, countElement);
    fragment.append(button);
  });
  ui.categoryList.replaceChildren(fragment);
  ui.categoryList.scrollLeft = left;
  updateCategoryNav();
}

function renderPromoTypes(counts) {
  const left = ui.categoryList.scrollLeft;
  const items = [{ value: "Todos", label: "Todas", slug: "", icon: categoryMenuIcons.Todos }, ...promoTypeTabs];
  const fragment = document.createDocumentFragment();
  ui.categoryList.classList.add("category-list--promo-types");

  items.forEach((item) => {
    const total = item.value === "Todos" ? counts.total : (counts.byCategory.get(item.value) || 0);
    const params = new URLSearchParams();
    if (item.slug) params.set("tipo", item.slug);
    if (state.category !== "Todos") params.set("cat", state.category);
    const query = ui.search.value.trim();
    if (query) params.set("q", query);
    if (item.value === "Descuento" && state.promoPrecio !== "Todos") params.set("precio", state.promoPrecio);

    const link = document.createElement("a");
    link.href = params.toString() ? `?${params}` : location.pathname;
    link.className = "category-option category-option--promo-type";
    link.dataset.promoType = item.value;
    link.setAttribute("aria-label", state.loading.promos ? item.label : `${item.label}, ${total} promociones`);
    if (item.value === state.promoTipo) {
      link.setAttribute("aria-current", "page");
      link.classList.add("is-active");
    }
    link.innerHTML = `<span class="category-option__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${item.icon}</svg></span><span class="category-option__name">${item.label}</span>`;
    fragment.append(link);
  });

  ui.categoryList.replaceChildren(fragment);
  ui.categoryList.scrollLeft = left;
  updateCategoryNav();
}

function updateCategoryNav() {
  const prev = $(".cat-nav--prev");
  const next = $(".cat-nav--next");
  if (!prev || !next || !ui.categoryList) return;
  const max = ui.categoryList.scrollWidth - ui.categoryList.clientWidth;
  prev.disabled = ui.categoryList.scrollLeft <= 2;
  next.disabled = ui.categoryList.scrollLeft >= max - 2;
}

function setupCategoryNav() {
  const prev = $(".cat-nav--prev");
  const next = $(".cat-nav--next");
  if (!prev || !next) return;
  prev.addEventListener("click", () => ui.categoryList.scrollBy({ left: -320, behavior: "smooth" }));
  next.addEventListener("click", () => ui.categoryList.scrollBy({ left: 320, behavior: "smooth" }));
  ui.categoryList.addEventListener("scroll", updateCategoryNav, { passive: true });
  window.addEventListener("resize", updateCategoryNav);
  updateCategoryNav();
}

function countBy(list, key, total) {
  const byCategory = new Map();
  list.forEach((item) => byCategory.set(item[key], (byCategory.get(item[key]) || 0) + 1));
  return { total, byCategory };
}

function renderLoadMore(total, shown) {
  if (!ui.loadMore || !ui.loadMoreWrap) return;
  const rest = total - shown;
  ui.loadMoreWrap.hidden = rest <= 0;
  if (ui.loadMoreNote) ui.loadMoreNote.textContent = `Mostrando ${shown} de ${total}`;
  if (rest <= 0) return;
  const next = Math.min(PAGE_SIZE, rest);
  ui.loadMore.textContent = rest === 1
    ? "Cargar 1 más"
    : next === rest
      ? `Cargar los ${rest} restantes`
      : `Cargar ${next} más`;
}

function renderBusinesses() {
  const base = state.profiles.filter((profile) => matchesBusiness(profile, true));
  renderCategories(countBy(base, "category", base.length));

  const results = sortedBusinesses(state.profiles.filter((profile) => matchesBusiness(profile)));
  const shown = results.slice(0, state.page);
  ui.grid.innerHTML = shown.map(businessCard).join("");
  renderLoadMore(results.length, shown.length);
  const hasCriteria = Boolean(ui.search.value.trim())
    || state.category !== "Todos"
    || state.floor !== "Todos";
  const resultNoun = results.length === 1 ? "negocio" : "negocios";
  const resultFound = results.length === 1 ? "encontrado" : "encontrados";
  ui.count.textContent = `${results.length} ${resultNoun}${hasCriteria ? ` ${resultFound}` : ""}`;
  ui.empty.querySelector("h3").textContent = "No se encontraron resultados";
  ui.empty.querySelector("button").hidden = false;
  ui.empty.querySelector("p").textContent = "Prueba con otra palabra, categoría o piso.";
  ui.empty.classList.toggle("hidden", results.length > 0);
}

function renderPromos() {
  const base = state.promos.filter((promo) => matchesPromo(promo, false, true));
  renderCategories(countBy(base, "kind", base.length));

  const results = sortedPromos(state.promos.filter((promo) => matchesPromo(promo)));
  const shown = results.slice(0, state.page);
  ui.grid.innerHTML = shown.map(promoCard).join("");
  renderLoadMore(results.length, shown.length);
  const hasCriteria = Boolean(ui.search.value.trim())
    || state.category !== "Todos"
    || state.promoTipo !== "Todos";
  const resultNoun = results.length === 1 ? "promoción" : "promociones";
  const resultFound = results.length === 1 ? "encontrada" : "encontradas";
  ui.count.textContent = `${results.length} ${resultNoun}${hasCriteria ? ` ${resultFound}` : ""}`;
  const noPromos = state.promos.length === 0;
  ui.empty.querySelector("h3").textContent = noPromos ? "Próximamente" : "No se encontraron resultados";
  ui.empty.querySelector("button").hidden = noPromos;
  ui.empty.querySelector("p").textContent = noPromos ? "Aquí aparecerán las promociones de los negocios." : "Prueba con otra palabra, categoría o filtro.";
  ui.empty.classList.toggle("hidden", results.length > 0);
}

function renderActiveFilters() {
  const chips = [];
  const add = (label, key) => {
    const safeLabel = escapeHtml(label);
    chips.push(`<span class="active-filter-chip"><span class="active-filter-chip__label" title="${safeLabel}">${safeLabel}</span><button type="button" class="active-filter-chip__remove" data-clear-filter="${key}" aria-label="Quitar filtro ${safeLabel}">×</button></span>`);
  };

  const query = ui.search.value.trim();
  if (query) add(`Buscar: ${query}`, "search");
  if (state.category !== "Todos") add(`Categoría: ${state.category}`, "category");
  if (state.view === "negocios") {
    if (state.floor !== "Todos") add(floorLabel(state.floor), "floor");
  } else {
    if (state.promoTipo !== "Todos") add(`Tipo: ${state.promoTipo}`, "type");
    if (state.promoTipo === "Descuento" && state.promoPrecio !== "Todos") {
      const band = priceBands.find((item) => item.value === state.promoPrecio);
      if (band) add(`Precio: ${band.label}`, "price");
    }
  }

  const filterCount = chips.length - Number(Boolean(query));
  ui.activeFilters.hidden = chips.length === 0;
  ui.activeFilters.innerHTML = chips.length
    ? `${chips.join("")}<button type="button" class="active-filter-clear" data-clear-filter="all">Limpiar todo</button>`
    : "";
  ui.filterCount.textContent = String(filterCount);
  ui.filterCount.hidden = filterCount === 0;
  ui.filterToggle.setAttribute("aria-label", filterCount ? `Filtrar, ${filterCount} activos` : "Filtrar");
}

function setPromoType(type) {
  state.promoTipo = type;
  if (type !== "Descuento") {
    state.promoPrecio = "Todos";
    ui.precio.value = "Todos";
  }
  setupSort();
}

function clearActiveFilters(key) {
  if (key === "all") {
    state.search = "";
    state.category = "Todos";
    ui.search.value = "";
    ui.mobileSearch.value = "";
    if (state.view === "negocios") {
      state.floor = "Todos";
      ui.floor.value = "Todos";
    } else {
      setPromoType("Todos");
    }
  } else if (key === "type") {
    setPromoType("Todos");
  } else if (key === "search") {
    state.search = "";
    ui.search.value = "";
    ui.mobileSearch.value = "";
  } else if (key === "category") {
    state.category = "Todos";
  } else if (key === "floor") {
    state.floor = "Todos";
    ui.floor.value = "Todos";
  } else if (key === "price") {
    state.promoPrecio = "Todos";
    ui.precio.value = "Todos";
  } else {
    return;
  }

  render();
}

function render({ keepPage = false } = {}) {
  if (!keepPage) state.page = PAGE_SIZE;
  const focused = document.activeElement;
  const focusKey = ui.grid.contains(focused) ? ["data-detail", "data-promo", "data-business"].find((key) => focused.hasAttribute(key)) : null;
  const focusedId = focusKey && focused.getAttribute(focusKey);
  const error = state.loadErrors[state.view];
  if (state.loading[state.view]) {
    renderCategories(countBy([], state.view === "promos" ? "kind" : "category", 0));
    ui.count.textContent = state.loadAttempts[state.view] > 1 ? "Reconectando…" : "Cargando…";
    ui.loadError.hidden = true;
    ui.empty.classList.add("hidden");
    ui.loadMoreWrap.hidden = true;
    ui.grid.innerHTML = '<div class="d2-skel" aria-hidden="true"></div>'.repeat(PAGE_SIZE);
    ui.grid.setAttribute("aria-busy", "true");
  } else if (error) {
    const label = state.view === "promos" ? "las promociones" : "los negocios";
    ui.count.textContent = `No se pudieron cargar ${label}`;
    ui.grid.replaceChildren();
    ui.loadMoreWrap.hidden = true;
    ui.empty.classList.add("hidden");
    ui.loadError.hidden = false;
    ui.loadError.querySelector("p").textContent = `No pudimos completar la carga de ${label}. Puedes intentarlo de nuevo.`;
    ui.grid.setAttribute("aria-busy", "false");
  } else {
    ui.loadError.hidden = true;
    if (state.view === "promos") renderPromos();
    else renderBusinesses();
    ui.grid.setAttribute("aria-busy", "false");
  }
  ui.bizFilters.classList.toggle("hidden", state.view !== "negocios");
  ui.promoFilters.classList.toggle("hidden", state.view !== "promos");
  const showPromoPrice = state.view === "promos" && state.promoTipo === "Descuento";
  $("#promoPriceFilter").classList.toggle("hidden", !showPromoPrice);
  if (!showPromoPrice && state.promoPrecio !== "Todos") {
    state.promoPrecio = "Todos";
    ui.precio.value = "Todos";
  }
  ui.categoryFilter.value = state.category;
  renderActiveFilters();
  syncUrl();
  if (focusKey && !state.loading[state.view] && !error) {
    ui.grid.querySelector(`[${focusKey}="${CSS.escape(focusedId)}"]`)?.focus({ preventScroll: true });
  }
}

/* ---------- navegación ---------- */

function readRoute() {
  const url = new URLSearchParams(location.search);
  const business = Number(url.get("negocio"));
  const promo = url.get("promo");
  const saved = history.state;
  const params = new URLSearchParams(saved?.list ?? location.search);
  const detail = business || promo ? { business, promo, saved } : null;
  return { params, detail };
}

function viewForUrl(params) {
  return params.has("negocio") || params.has("piso") || params.get("view") === "negocios"
    ? "negocios" : "promos";
}

function syncUrl({ push = false } = {}) {
  const params = new URLSearchParams();
  if (state.view === "negocios") params.set("view", "negocios");
  if (state.view === "negocios" && state.floor !== "Todos") params.set("piso", state.floor);
  if (state.category !== "Todos") params.set("cat", state.category);
  if (state.view === "promos" && state.promoTipo !== "Todos") params.set("tipo", promoTypeSlug(state.promoTipo));
  if (state.view === "promos" && state.promoTipo === "Descuento" && state.promoPrecio !== "Todos") params.set("precio", state.promoPrecio);
  const searchQuery = ui.search.value.trim();
  if (searchQuery) params.set("q", searchQuery);
  // Los filtros pertenecen al historial de la pestaña, no al enlace de la ficha.
  const list = params.toString();
  const business = state.currentBusinessId;
  const promo = state.currentPromoId;
  const entry = business || promo ? { list, backPromo: state.backPromo, backBusiness: state.backBusiness } : null;
  const query = entry ? new URLSearchParams(business ? { negocio: business } : { promo }).toString() : list;
  const url = query ? `?${query}` : location.pathname;
  if (push) history.pushState(entry, "", url);
  else history.replaceState(entry, "", url);
}

function setView(view) {
  if (view === state.view) return;
  pendingDetail = null;
  state.view = view;
  state.category = "Todos";
  state.search = "";
  state.floor = "Todos";
  state.promoTipo = "Todos";
  state.promoPrecio = "Todos";
  ui.search.value = "";
  ui.mobileSearch.value = "";
  document.body.dataset.view = view;
  document.querySelectorAll(".section-tab[data-view]").forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  setupFilters();
  setupSort();
  render();
  alignListToHeader();
}

/* Al cambiar de vista, deja visibles los controles al inicio del listado. */
function alignListToHeader() {
  const toolbar = document.getElementById("resultsToolbar");
  if (!toolbar) return;
  const align = () => {
    const headerBottom = ui.header.getBoundingClientRect().bottom;
    const visibleHeader = Math.max(0, Math.min(ui.header.offsetHeight, headerBottom));
    const offset = toolbar.getBoundingClientRect().top - visibleHeader - 12;
    if (offset < 0) window.scrollBy({ top: offset, behavior: "instant" });
  };
  align();
  requestAnimationFrame(() => requestAnimationFrame(align));
}

function setupHeaderScroll() {
  const header = ui.header;
  // El marcador permanece en el flujo; offsetTop de un sticky cambia al bajar.
  const origin = document.getElementById("headerOrigin");
  const readStart = () => origin.getBoundingClientRect().top + window.scrollY;
  const readY = () => Math.max(0, Math.min(window.scrollY,
    document.documentElement.scrollHeight - window.innerHeight));
  let stickyStart = readStart();
  let compactHeight = compactOffset();
  let hidden = Math.max(0, Math.min(header.offsetHeight, window.scrollY - stickyStart));
  let lastY = readY();

  function compactOffset() {
    if (!window.matchMedia("(max-width: 767px)").matches) return 0;
    const search = header.querySelector("#mobileSearch");
    if (!search || getComputedStyle(search).display === "none") return 0;
    return Math.max(0, search.getBoundingClientRect().top - header.getBoundingClientRect().top - 12);
  }

  const render = () => {
    header.style.transform = hidden > 0.5 ? `translate3d(0, ${-hidden}px, 0)` : "";
  };

  render();
  window.addEventListener("scroll", () => {
    const y = readY();
    const previousY = lastY;
    const delta = y - previousY;
    const height = header.offsetHeight;
    lastY = y;

    if (y <= stickyStart) {
      hidden = 0;
    } else if (delta > 0.5) {
      // En bajada, la cabecera se va al mismo ritmo que el scroll.
      const distance = y - Math.max(previousY, stickyStart);
      hidden = Math.min(height, hidden + Math.max(0, distance));
    } else if (delta < -0.5) {
      // En subida, aparece gradualmente. Mantiene buscador y pestañas visibles;
      // al acercarse al inicio también reaparece la fila del logo.
      hidden = Math.max(compactHeight, Math.min(height, hidden + delta));
      if (y <= stickyStart + compactHeight) {
        hidden = Math.min(hidden, Math.max(0, y - stickyStart));
      }
    }

    render();
  }, { passive: true });

  function refreshGeometry() {
    stickyStart = readStart();
    compactHeight = compactOffset();
    const distance = Math.max(0, readY() - stickyStart);
    // Conserva el estado al cambiar las barras de Chrome, el teclado o la orientación.
    hidden = Math.min(header.offsetHeight, distance, Math.max(compactHeight, hidden));
    lastY = readY();
    render();
  }
  window.addEventListener("resize", refreshGeometry);
  if (typeof ResizeObserver === "undefined") return;
  const geometryObserver = new ResizeObserver(refreshGeometry);
  geometryObserver.observe(header);
  const installBanner = document.getElementById("installBanner");
  if (installBanner) geometryObserver.observe(installBanner);
}

/* ---------- detalle ---------- */

let modalLastFocus = null;
let filterLastFocus = null;

function openModal() {
  if (ui.modal.classList.contains("hidden")) modalLastFocus = document.activeElement;
  ui.modal.classList.remove("hidden");
  ui.modal.classList.add("flex");
  ui.modal.scrollTop = 0;
  ui.modalBody.scrollTop = 0;
  document.body.classList.add("overflow-hidden");
  setTimeout(() => $("#closeDetail")?.focus(), 0);
}

function closeModal({ fromHistory = false } = {}) {
  if (!fromHistory && (state.currentBusinessId || state.currentPromoId)) {
    history.back();
    return;
  }
  ui.modal.classList.add("hidden");
  ui.modal.classList.remove("flex");
  document.body.classList.remove("overflow-hidden");
  state.currentBusinessId = null;
  state.currentPromoId = null;
  state.backPromo = null;
  state.backBusiness = null;
  syncUrl();
  if (modalLastFocus && modalLastFocus.isConnected) modalLastFocus.focus({ preventScroll: true });
  modalLastFocus = null;
}

function syncPromoContact(promo) {
  const wa = $("#modalWhatsappBtn");
  const message = promo.profile
    ? `Hola, más información sobre la promoción «${promo.title}» de ${promo.profile.name}`
    : "";
  wa.href = promo.profile?.whatsapp
    ? `https://wa.me/${promo.profile.whatsapp}?text=${encodeURIComponent(message)}`
    : "#";
  wa.classList.toggle("hidden", !promo.profile?.whatsapp);
}

function showPromo(promo, backBusinessId = null, { fromHistory = false } = {}) {
  pendingDetail = null;
  const wasOpen = !ui.modal.classList.contains("hidden");
  state.backPromo = null;
  state.backBusiness = backBusinessId;
  state.currentPromoId = promo.id;
  state.currentBusinessId = null;
  ui.modalBody.innerHTML = promoDetail(promo, backBusinessId);
  $("#modalCallBtn").classList.add("hidden");
  syncPromoContact(promo);
  openModal();
  syncUrl({ push: !fromHistory && !wasOpen });
}

function showBusiness(profile, backPromoId = null, { fromHistory = false } = {}) {
  pendingDetail = null;
  const wasOpen = !ui.modal.classList.contains("hidden");
  state.backPromo = backPromoId;
  state.backBusiness = null;
  state.currentBusinessId = profile.id;
  state.currentPromoId = null;
  ui.modalBody.innerHTML = businessDetail(profile, backPromoId);
  const call = $("#modalCallBtn");
  call.href = profile.fixed ? `tel:${profile.fixed}` : "#";
  call.classList.toggle("hidden", !profile.fixed);
  const wa = $("#modalWhatsappBtn");
  wa.href = profile.whatsapp ? `https://wa.me/${profile.whatsapp}` : "#";
  wa.classList.toggle("hidden", !profile.whatsapp);
  openModal();
  syncUrl({ push: !fromHistory && !wasOpen });
}

function handlePopState() {
  pendingDetail = null;
  const { params, detail } = readRoute();
  const viewFromUrl = viewForUrl(params);
  if (viewFromUrl !== state.view) setView(viewFromUrl);

  state.category = "Todos";
  state.search = "";
  ui.search.value = "";
  ui.mobileSearch.value = "";
  const query = params.get("q") || "";
  if (query.trim()) {
    state.search = normalize(query);
    ui.search.value = query;
    ui.mobileSearch.value = query;
  }
  const category = params.get("cat");
  if (category && categoriesForCurrentView().includes(category)) state.category = category;
  state.floor = viewFromUrl === "negocios" && params.get("piso") || "Todos";
  setupFilters();
  const type = params.get("tipo");
  state.promoTipo = viewFromUrl === "promos" ? promoTypeFromSlug(type) : "Todos";
  const price = params.get("precio");
  state.promoPrecio = viewFromUrl === "promos" && state.promoTipo === "Descuento" && priceBands.some((band) => band.value === price) ? price : "Todos";
  ui.precio.value = state.promoPrecio;
  setupSort();
  render();

  if (detail) {
    pendingDetail = detail;
    restorePendingDetail();
    return;
  }

  if (!ui.modal.classList.contains("hidden")) closeModal({ fromHistory: true });
}

/* ---------- drawer y eventos ---------- */

let drawerHideTimer;
function toggleDrawer(open) {
  if (open === (ui.drawer.getAttribute("aria-hidden") === "false")) return;
  clearTimeout(drawerHideTimer);
  ui.drawerBackdrop.style.pointerEvents = open ? "" : "none";
  ui.filterToggle.setAttribute("aria-expanded", String(open));
  if (open) {
    filterLastFocus = document.activeElement;
    ui.drawer.inert = false;
    ui.drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("overflow-hidden");
    ui.drawerBackdrop.classList.remove("hidden");
    void ui.drawerBackdrop.offsetWidth;
    ui.drawerBackdrop.classList.remove("opacity-0");
    ui.drawerBackdrop.classList.add("opacity-100");
    ui.drawer.classList.remove("-translate-x-full");
    requestAnimationFrame(() => !ui.drawer.inert && (ui.drawer.querySelector("#closeFilterDrawer") || ui.drawer.querySelector("select"))?.focus());
  } else {
    ui.drawer.classList.add("-translate-x-full");
    ui.drawerBackdrop.classList.remove("opacity-100");
    ui.drawerBackdrop.classList.add("opacity-0");
    document.body.classList.remove("overflow-hidden");
    drawerHideTimer = setTimeout(() => ui.drawerBackdrop.classList.add("hidden"), 220);
    ui.drawer.setAttribute("aria-hidden", "true");
    ui.drawer.inert = true;
    if (filterLastFocus?.isConnected) filterLastFocus.focus({ preventScroll: true });
    filterLastFocus = null;
  }
}

let pendingDetail = null;
let lastRecovery = 0;
function recoverFailedSections({ force = false } = {}) {
  if (navigator.onLine === false || (!force && Date.now() - lastRecovery < 15000)) return;
  const failed = ["negocios", "promos"].filter((view) => state.loadErrors[view] && !state.loading[view]);
  if (!failed.length) return;
  lastRecovery = Date.now();
  failed.forEach((view) => { void loadSection(view); });
}

function restorePendingDetail() {
  if (!pendingDetail) return;
  const profile = pendingDetail.business && state.profilesById.get(pendingDetail.business);
  const promo = pendingDetail.promo && state.promos.find((item) => item.id === pendingDetail.promo);
  const { saved } = pendingDetail;
  if (profile) showBusiness(profile, saved?.backPromo, { fromHistory: !!saved });
  else if (promo) showPromo(promo, saved?.backBusiness, { fromHistory: !!saved });
}

function refreshOpenDetail() {
  if (ui.modal.classList.contains("hidden")) return;
  const scroll = ui.modalBody.scrollTop;
  const active = document.activeElement;
  const inside = ui.modalBody.contains(active);
  let focusSelector = active.id ? `#${CSS.escape(active.id)}` : null;
  for (const key of ["data-promo", "data-business", "data-back-promo", "data-back-business"]) {
    if (!focusSelector && active.hasAttribute(key)) focusSelector = `${active.tagName}[${key}="${CSS.escape(active.getAttribute(key))}"]`;
  }
  if (state.currentBusinessId) {
    const profile = state.profilesById.get(state.currentBusinessId);
    if (profile) ui.modalBody.innerHTML = businessDetail(profile, state.backPromo);
  } else if (state.currentPromoId) {
    const promo = state.promos.find((item) => item.id === state.currentPromoId);
    const backBusiness = ui.modalBody.querySelector("[data-back-business]")?.dataset.backBusiness;
    if (promo) {
      ui.modalBody.innerHTML = promoDetail(promo, backBusiness);
      syncPromoContact(promo);
    }
  }
  if (inside) (focusSelector && ui.modalBody.querySelector(focusSelector) || $("#closeDetail")).focus({ preventScroll: true });
  ui.modalBody.scrollTop = scroll;
}

function refreshDataView() {
  const linked = linkPromos(state.profiles, state.promos);
  state.profilesById = linked.profilesById;
  const today = dateInPeru();
  state.promos = linked.promos.filter((promo) => !isPromoExpired(promo.until, today));
  state.profiles.forEach((profile) => {
    profile.promos = profile.promos.filter((promo) => !isPromoExpired(promo.until, today));
  });
  document.getElementById("countNegocios").textContent = state.loading.negocios || state.loadErrors.negocios ? "—" : state.profiles.length;
  document.getElementById("countPromos").textContent = state.loading.promos || state.loadErrors.promos ? "—" : state.promos.length;
  if (!state.loading[state.view] && !state.loadErrors[state.view]
      && state.category !== "Todos" && !categoriesForCurrentView().includes(state.category)) {
    state.category = "Todos";
  }
  setupFilters();
  setupSort();
  render({ keepPage: true });
}

async function loadSection(view) {
  const wasLoading = state.loading[view];
  state.loadAttempts[view] = 1;
  state.loading[view] = true;
  state.loadErrors[view] = null;
  if (!wasLoading) render({ keepPage: true });
  try {
    const options = { onRetry(attempt) {
      state.loadAttempts[view] = attempt;
      if (state.view === view) ui.count.textContent = "Reconectando…";
    } };
    if (view === "negocios") state.profiles = await loadProfiles(options);
    else state.promos = await loadPromos(options);
  } catch (error) {
    console.error(error);
    state.loadErrors[view] = error;
  }
  state.loading[view] = false;
  refreshDataView();
  refreshOpenDetail();
  restorePendingDetail();
}

async function retryCurrentData() {
  if (!state.loading[state.view]) await loadSection(state.view);
}

function resetFilters() {
  pendingDetail = null;
  state.category = "Todos";
  state.search = "";
  ui.search.value = "";
  ui.mobileSearch.value = "";
  if (state.view === "negocios") {
    state.floor = "Todos";
    state.bizSort = "destacados";
    ui.floor.value = "Todos";
  } else {
    state.promoPrecio = "Todos";
    state.promoTipo = "Todos";
    state.promoSort = "price-asc";
    ui.precio.value = "Todos";
  }
  setupSort();
  render();
  toggleDrawer(false);
}

function setSearch(value) {
  pendingDetail = null;
  state.search = normalize(value);
  ui.search.value = value;
  ui.mobileSearch.value = value;
  render();
}

function bindEvents() {
  ui.search.addEventListener("input", () => setSearch(ui.search.value));
  ui.mobileSearch.addEventListener("input", () => setSearch(ui.mobileSearch.value));

  if (ui.loadMore) {
    ui.loadMore.addEventListener("click", () => {
      state.page += PAGE_SIZE;
      render({ keepPage: true });
    });
  }

  document.querySelectorAll(".section-tab[data-view]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const nextView = button.dataset.view;
      if (nextView !== state.view) {
        history.pushState(null, "", button.href);
        setView(nextView);
      }
    });
  });

  ui.categoryList.addEventListener("click", (event) => {
    const typeLink = event.target.closest("[data-promo-type]");
    if (typeLink) {
      event.preventDefault();
      const nextType = typeLink.dataset.promoType;
      if (nextType === state.promoTipo) return;
      setPromoType(nextType);
      state.view = "promos";
      document.body.dataset.view = "promos";
      document.querySelectorAll(".section-tab[data-view]").forEach((link) => {
        const active = link.dataset.view === "promos";
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
      history.pushState(null, "", typeLink.href);
      render();
      return;
    }
    const button = event.target.closest("[data-category]");
    if (!button) return;
    state.category = button.dataset.category;
    render();
  });

  ui.categoryFilter.addEventListener("change", () => { state.category = ui.categoryFilter.value; render(); });
  ui.floor.addEventListener("change", () => { state.floor = ui.floor.value; render(); });
  ui.precio.addEventListener("change", () => { state.promoPrecio = ui.precio.value; render(); });

  function applySort(value) {
    if (state.view === "negocios") state.bizSort = value;
    else state.promoSort = value;
    ui.sort.value = value;
    render();
  }

  ui.sort.addEventListener("change", () => applySort(ui.sort.value));

  ui.activeFilters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-clear-filter]");
    if (button) clearActiveFilters(button.dataset.clearFilter);
  });

  ui.reset.addEventListener("click", resetFilters);
  ui.resetEmpty.addEventListener("click", resetFilters);
  ui.filterToggle.addEventListener("click", () => toggleDrawer(true));
  $("#applyFilterDrawer").addEventListener("click", () => toggleDrawer(false));
  $("#closeFilterDrawer").addEventListener("click", () => toggleDrawer(false));
  ui.drawerBackdrop.addEventListener("click", () => toggleDrawer(false));
  ui.loadError.querySelector("button").addEventListener("click", retryCurrentData);

  ui.grid.addEventListener("click", (event) => {
    if (event.target.closest("a.d1-cta")) return;

    const bizTrigger = event.target.closest("[data-business]");
    if (bizTrigger) {
      const profile = state.profilesById.get(Number(bizTrigger.dataset.business));
      const offer = bizTrigger.closest(".d1-pcard")?.querySelector("[data-promo]");
      if (profile) showBusiness(profile, offer?.dataset.promo);
      return;
    }

    const card = event.target.closest(".d1-card, .d1-pcard");
    const promoTrigger = event.target.closest("[data-promo]") || card?.querySelector("[data-promo]");
    if (promoTrigger) {
      const promo = state.promos.find((item) => item.id === promoTrigger.dataset.promo);
      if (promo) showPromo(promo);
      return;
    }

    const trigger = event.target.closest("[data-detail]") || card?.querySelector("[data-detail]");
    if (!trigger) return;
    const profile = state.profilesById.get(Number(trigger.dataset.detail));
    if (profile) showBusiness(profile);
  });

  ui.modalBody.addEventListener("click", (event) => {
    const business = event.target.closest("[data-business]");
    if (business) {
      const profile = state.profilesById.get(Number(business.dataset.business));
      if (profile) showBusiness(profile, state.currentPromoId);
      return;
    }
    const back = event.target.closest("[data-back-promo]");
    if (back) {
      const promo = state.promos.find((item) => item.id === back.dataset.backPromo);
      if (promo) showPromo(promo, state.currentBusinessId);
      return;
    }
    const backBusiness = event.target.closest("[data-back-business]");
    if (backBusiness) {
      const profile = state.profilesById.get(Number(backBusiness.dataset.backBusiness));
      if (profile) showBusiness(profile, state.currentPromoId);
      return;
    }
    if (event.target.closest(".d1-more")) return;

    const promoTrigger = event.target.closest("[data-promo]");
    if (promoTrigger) {
      const promo = state.promos.find((item) => item.id === promoTrigger.dataset.promo);
      if (promo) showPromo(promo, state.currentBusinessId);
    }
  });

  $("#closeDetail").addEventListener("click", closeModal);
  ui.modal.addEventListener("click", (event) => { if (event.target === ui.modal) closeModal(); });
  window.addEventListener("popstate", handlePopState);
  document.addEventListener("keydown", (event) => {
    if (!ui.drawer.inert) {
      if (event.key === "Escape") {
        toggleDrawer(false);
        return;
      }
      if (event.key === "Tab") {
        const drawerFocusables = [...ui.drawer.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
          .filter((element) => element.getClientRects().length > 0);
        const first = drawerFocusables[0];
        const last = drawerFocusables.at(-1);
        if (first && event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (last && !event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    if (ui.modal.classList.contains("hidden")) return;
    if (event.key === "Escape") {
      closeModal();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = [...ui.modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

function init() {
  bindEvents();
  // Las mejoras de scroll no son requisitos para consultar el directorio.
  for (const setup of [setupCategoryNav, setupHeaderScroll]) {
    try { setup(); } catch (error) { console.error(error); }
  }
  window.addEventListener("online", () => recoverFailedSections({ force: true }));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") recoverFailedSections();
  });

  const { params, detail } = readRoute();
  const initialView = viewForUrl(params);
  state.view = initialView;
  document.body.dataset.view = initialView;
  document.querySelectorAll(".section-tab[data-view]").forEach((link) => {
    const active = link.dataset.view === initialView;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  state.floor = initialView === "negocios" && params.get("piso") || "Todos";
  if (initialView !== "promos") {
    state.promoTipo = "Todos";
    state.promoPrecio = "Todos";
  }
  setupFilters();
  setupSort();
  const requestedCategory = params.get("cat");
  if (requestedCategory) state.category = requestedCategory;
  state.promoTipo = initialView === "promos" ? promoTypeFromSlug(params.get("tipo")) : "Todos";
  const requestedPrice = params.get("precio");
  state.promoPrecio = initialView === "promos" && state.promoTipo === "Descuento" && priceBands.some((band) => band.value === requestedPrice) ? requestedPrice : "Todos";
  ui.precio.value = state.promoPrecio;
  setupSort();
  const requestedQuery = params.get("q") || "";
  if (requestedQuery.trim()) {
    state.search = normalize(requestedQuery);
    ui.search.value = requestedQuery;
    ui.mobileSearch.value = requestedQuery;
  }
  ui.drawer.setAttribute("aria-hidden", "true");
  ui.drawer.inert = true;
  render();

  // Cada respuesta publica sus resultados sin esperar a la otra sección.
  void loadSection("negocios");
  void loadSection("promos");

  pendingDetail = detail;
}

let started = false;
export function start() {
  if (started) return;
  started = true;
  init();
}

// Compatibilidad con HTML anterior que aún referencia app.js durante su caché HTTP.
if (typeof __DIRECTORY_BUNDLED__ === "undefined") start();
