// HTML for DealHound's pages, built from the deal data. Every value is
// escaped before it goes into the page. views.js only renders — filtering,
// sorting and routing live in main.js.

import { usd, usdWhole, percentOff, saved, day, signalLabel } from "./format.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const storeClass = (store) => store.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function signalBadge(d) {
  return `<span class="signal signal-${escape(d.signal)}">${escape(signalLabel(d))}</span>`;
}

export function card(d) {
  return `<article class="card">
  <div class="card-top">${signalBadge(d)}<span class="off">${percentOff(d)}% off</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta"><span class="store store-${storeClass(d.store)}">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="price">${usdWhole(d.price)} <s>${usdWhole(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="note">${escape(d.note)}</p>
  <p class="checked">Checked ${day(d.checked)}</p>
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function cards(deals) {
  if (deals.length === 0) {
    return `<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> and see all 29 deals.</p>`;
  }
  return `<div class="grid">${deals.map(card).join("")}</div>`;
}

export function filters(state, categories, stores) {
  const chip = (cat) =>
    `<button type="button" class="chip${state.cat === cat ? " active" : ""}" data-cat="${escape(cat)}">${escape(cat)}</button>`;
  const storeOption = (s) =>
    `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`;
  const minOption = (v, label) =>
    `<option value="${v}"${String(state.min) === String(v) ? " selected" : ""}>${label}</option>`;
  const sortOption = (v, label) =>
    `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`;
  return `<section class="filters" aria-label="Search and filters">
  <label class="search-label">Search deals
    <input type="search" id="search" placeholder="Try “TV”, “AirPods”, “vacuum”…" value="${escape(state.q)}">
  </label>
  <div class="chips" role="group" aria-label="Category">
    <button type="button" class="chip${state.cat === "" ? " active" : ""}" data-cat="">All categories</button>
    ${categories.map(chip).join("")}
  </div>
  <div class="selects">
    <label>Store
      <select id="store">
        <option value=""${state.store === "" ? " selected" : ""}>All stores</option>
        ${stores.map(storeOption).join("")}
      </select>
    </label>
    <label>Min. discount
      <select id="minoff">
        ${minOption(0, "Any discount")}${minOption(25, "25% off or more")}${minOption(40, "40% off or more")}${minOption(50, "50% off or more")}
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        ${sortOption("discount", "Biggest % off")}${sortOption("saving", "Biggest $ saving")}${sortOption("price-low", "Lowest price")}${sortOption("price-high", "Highest price")}${sortOption("name", "Name A–Z")}
      </select>
    </label>
  </div>
</section>`;
}

export function listPage(state, shown, total, categories, stores, stats) {
  return `<section class="hero">
  <h1>Black Friday 2026, checked deal by deal</h1>
  <p class="lede">${stats.deals} real deals from ${stats.stores} stores, checked on 27 Nov 2026. Average discount ${stats.avg}% off — ${usd(stats.saved)} saved in total if you bought one of each. Every deal names its store, its source and when its price was read.</p>
  <p class="stats"><strong>${stats.newLows} new lows</strong> · <strong>${stats.strong} strong deals</strong> · <strong>${stats.routine} routine cuts</strong> · biggest cut ${stats.max}% off</p>
</section>
${filters(state, categories, stores)}
<p class="count" id="count">Showing <strong>${shown.length}</strong> of ${total} deals</p>
${cards(shown)}`;
}

export function dealPage(d, similar) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">${signalBadge(d)}<span class="off">${percentOff(d)}% off</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store store-${storeClass(d.store)}">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="price big">${usdWhole(d.price)} <s>${usdWhole(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))} — ${percentOff(d)}% off the usual price.</p>
  <dl>
    <dt>Is it really a deal?</dt><dd><strong>${escape(signalLabel(d))}.</strong> ${escape(d.note)}</dd>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="store-link big-link" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} ↗</a></p>
  <p class="fine">Prices move fast on Black Friday — confirm the price at checkout before you buy.</p>
</article>
${similar.length > 0 ? `<section class="similar"><h2>More ${escape(d.category)}</h2><div class="grid">${similar.map(card).join("")}</div></section>` : ""}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
