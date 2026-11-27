// DealHound's behaviour: hash routes, live search, category/store/discount
// filters and sorting. The deals live in data.js, so the site needs no network
// to show them; each deal links out to its store.
//
//   #/                                  the board, filters in the query
//   #/?cat=TVs&store=Amazon&min=40     filtered board
//   #/deal/<id>                         one deal
//
// Filters are kept in the hash query so a filtered board is a shareable link.
// Typing in the search box updates the hash with history.replaceState, so the
// page never re-renders under the user's fingers. window.__shotReady is false
// while a page renders and true once it is on screen, so a screenshot script
// knows when to capture.

import { deals, CATEGORIES, STORES, CHECKED_AT } from "./data.js";
import { percentOff, saved } from "./format.js";
import { listPage, dealPage, missing } from "./views.js";

const app = document.getElementById("app");
const countEl = () => document.getElementById("count");

function readQuery() {
  const hash = location.hash.slice(1);
  const qIndex = hash.indexOf("?");
  const params = new URLSearchParams(qIndex >= 0 ? hash.slice(qIndex + 1) : "");
  const min = Number.parseInt(params.get("min") ?? "0", 10);
  return {
    q: params.get("q") ?? "",
    cat: params.get("cat") ?? "",
    store: params.get("store") ?? "",
    min: Number.isFinite(min) && min >= 0 ? min : 0,
    sort: params.get("sort") ?? "discount",
  };
}

function writeQuery(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  if (state.store) params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.sort && state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? `#/?${query}` : "#/");
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (percentOff(d) < state.min) return false;
    if (q && !`${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saving: (a, b) => saved(b) - saved(a),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  shown = [...shown].sort(by[state.sort] ?? by.discount);
  return shown;
}

function boardStats() {
  const pcts = deals.map(percentOff);
  return {
    deals: deals.length,
    stores: STORES.length,
    avg: Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length),
    max: Math.max(...pcts),
    saved: deals.reduce((a, d) => a + saved(d), 0),
    newLows: deals.filter((d) => d.signal === "new-low").length,
    strong: deals.filter((d) => d.signal === "strong").length,
    routine: deals.filter((d) => d.signal === "routine").length,
  };
}

function renderList() {
  const state = readQuery();
  const shown = applyFilters(state);
  app.innerHTML = listPage(state, shown, deals.length, CATEGORIES, STORES, boardStats());

  const search = document.getElementById("search");
  search.addEventListener("input", () => {
    const next = { ...readQuery(), q: search.value };
    writeQuery(next);
    const fresh = applyFilters(next);
    const grid = app.querySelector(".grid, .empty");
    const count = countEl();
    if (count) count.innerHTML = `Showing <strong>${fresh.length}</strong> of ${deals.length} deals`;
    const holder = document.createElement("div");
    holder.innerHTML = listPage(next, fresh, deals.length, CATEGORIES, STORES, boardStats());
    const newGrid = holder.querySelector(".grid, .empty");
    if (grid && newGrid) grid.replaceWith(newGrid);
  });

  app.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      location.hash = `#/?${new URLSearchParams({ ...readQuery(), cat: chip.dataset.cat, q: readQuery().q }).toString()}`;
    });
  });
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  const sync = () => {
    const next = { ...readQuery(), store: store.value, min: Number(minoff.value), sort: sort.value };
    writeQuery(next);
    renderList();
  };
  store.addEventListener("change", sync);
  minoff.addEventListener("change", sync);
  sort.addEventListener("change", sync);
}

function renderDeal(id) {
  const found = deals.find((d) => d.id === decodeURIComponent(id));
  document.title = `${found ? found.title : "Not found"} | DealHound`;
  if (!found) {
    app.innerHTML = missing();
    return;
  }
  const similar = deals
    .filter((d) => d.category === found.category && d.id !== found.id)
    .sort((a, b) => percentOff(b) - percentOff(a))
    .slice(0, 4);
  app.innerHTML = dealPage(found, similar);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash.slice(1);
  const path = hash.split("?")[0];
  const match = path.match(/^\/deal\/([^/?]+)/);
  if (match) {
    renderDeal(match[1]);
  } else {
    document.title = "DealHound — Black Friday 2026 deals, checked";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();

// Checked time shown in the footer, kept in one place with the data.
document.querySelector("footer .checked-line").textContent =
  `All prices checked ${new Date(CHECKED_AT).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC.`;
