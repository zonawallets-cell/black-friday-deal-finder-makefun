// HTML for every page of the Beacon finder, built from the deal data.
// Every value from the data is escaped before it goes into the page.

import { VERDICTS, categoriesOf, percentOff, saved, storesOf, totals } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

// One small drawn mark per category: simple geometry, no borrowed images.
const MARKS = {
  Audio:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 30v-6a14 14 0 0 1 28 0v6" fill="none" stroke="currentColor" stroke-width="3"/><rect x="7" y="28" width="8" height="12" rx="3"/><rect x="33" y="28" width="8" height="12" rx="3"/></svg>',
  TVs:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="10" width="36" height="24" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 40h8M24 34v6" stroke="currentColor" stroke-width="3"/></svg>',
  Laptops:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="12" width="28" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 34h36l-3 5H9l-3-5z" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
  "Phones & wearables":
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="6" width="20" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="34" r="2" fill="currentColor"/></svg>',
  "Smart home":
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24 24 10l16 14v14H8V24z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 38v-8h8v8" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
  Kitchen:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 18h24v14a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8V18z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M18 18v-4h12v4M36 20h4v6h-4" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
  Home:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 40V16l14-8 14 8v24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M18 40V28h12v12" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
  Fashion:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 10 8 16l4 6 4-2v20h16V20l4 2 4-6-8-6a4 4 0 0 1-8 0z" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
  Gaming:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 16h24a8 8 0 0 1 8 8v6a6 6 0 0 1-10 4l-3-3h-14l-3 3a6 6 0 0 1-10-4v-6a8 8 0 0 1 8-8z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 22v6M13 25h6" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="23" r="1.6" fill="currentColor"/><circle cx="36" cy="27" r="1.6" fill="currentColor"/></svg>',
  Streaming:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M19 17l14 7-14 7V17z" fill="currentColor"/></svg>',
  "Tablets & e-readers":
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="8" width="28" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 16h16M16 22h16M16 28h10" stroke="currentColor" stroke-width="3"/></svg>',
  Toys:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="18" width="28" height="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 26h28M24 18v22M24 18c-6 0-9-2-9-5s3-5 6-3 3 5 3 8zm0 0c6 0 9-2 9-5s-3-5-6-3-3 5-3 8z" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
};

function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${escape(d.verdict)}">${escape(v.label)}</span>`;
}

function dealCard(d) {
  return `<article class="card">
  <div class="card-mark">${MARKS[d.category] || ""}</div>
  <div class="card-body">
    <p class="card-cat">${escape(d.category)} · ${escape(d.store)}</p>
    <h2 class="card-title"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
    <p class="card-price"><span class="now">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
    <p class="card-save">You save ${usd(saved(d))}</p>
    <p class="card-verdict">${verdictBadge(d)}</p>
    <p class="card-checked">Checked ${day(d.checked)}</p>
    <p class="card-actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a> <a class="btn btn-ghost" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict</a> <button class="btn btn-ghost copy-link" type="button" data-copy="${escape(d.url)}">Copy store link</button></p>
  </div>
</article>`;
}

function option(value, current, label) {
  return `<option value="${escape(value)}"${String(value) === String(current) ? " selected" : ""}>${escape(label)}</option>`;
}

export function listPage(deals, shown, state) {
  const t = totals(deals);
  const cats = categoriesOf(deals);
  const stores = storesOf(deals);
  const chips = [`<a class="chip${!state.category ? " chip-on" : ""}" href="#/?">All</a>`]
    .concat(
      cats.map(
        (c) =>
          `<a class="chip${state.category === c ? " chip-on" : ""}" href="#/?cat=${encodeURIComponent(c)}">${escape(c)}</a>`,
      ),
    )
    .join("");
  const rows = shown.length === 0
    ? `<li class="empty"><h2>Nothing matches those filters</h2><p>Try widening the search, or start from a proven slice: <a href="#/?verdict=new-low">new lows only</a> or <a href="#/?min=50">50% off or more</a>.</p><p><a href="#/">Clear everything and show all ${deals.length} deals</a>.</p></li>`
    : shown.map((d) => `<li>${dealCard(d)}</li>`).join("");
  return `<section class="stats">
  <div><strong>${t.count}</strong><span>deals checked</span></div>
  <div><strong>${t.stores}</strong><span>stores</span></div>
  <div><strong>${t.lows}</strong><span>new lows</span></div>
  <div><strong>${usd(t.save)}</strong><span>total savings, one of each</span></div>
</section>
<section class="toolbar">
  <label class="search">Search deals <input type="search" id="q" value="${escape(state.q || "")}" placeholder="Try “OLED”, “Dyson”, “headphones”…"></label>
  <div class="chips">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">
      ${option("", state.store || "", "All stores")}
      ${stores.map((s) => option(s, state.store || "", s)).join("")}
    </select></label>
    <label>Discount <select id="min">
      ${option("", state.min || "", "Any discount")}
      ${option("25", state.min || "", "25% off or more")}
      ${option("40", state.min || "", "40% off or more")}
      ${option("50", state.min || "", "50% off or more")}
      ${option("60", state.min || "", "60% off or more")}
    </select></label>
    <label>Verdict <select id="verdict">
      ${option("", state.verdict || "", "Any verdict")}
      ${Object.entries(VERDICTS).map(([k, v]) => option(k, state.verdict || "", v.label)).join("")}
    </select></label>
    <label>Sort by <select id="sort">
      ${option("best", state.sort || "best", "Best verdict first")}
      ${option("discount", state.sort || "best", "Biggest % off")}
      ${option("savings", state.sort || "best", "Biggest $ saving")}
      ${option("price-low", state.sort || "best", "Lowest price")}
      ${option("price-high", state.sort || "best", "Highest price")}
    </select></label>
  </div>
</section>
<p class="count">Showing <strong>${shown.length}</strong> of ${deals.length} deals</p>
<ul class="grid">${rows}</ul>`;
}

export function dealPage(d, siblings) {
  const others = siblings
    .filter((x) => x.id !== d.id)
    .slice(0, 3)
    .map((x) => `<li>${dealCard(x)}</li>`)
    .join("");
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="detail-mark">${MARKS[d.category] || ""}</div>
  <div>
    <p class="card-cat">${escape(d.category)} · ${escape(d.store)}</p>
    <h1>${escape(d.title)}</h1>
    <p class="detail-price"><span class="now big">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off big">${percentOff(d)}% off</span></p>
    <p class="detail-save">You save ${usd(saved(d))} — ${percentOff(d)}% below the usual price.</p>
    <p>${verdictBadge(d)}</p>
    <h2>Is it really a deal?</h2>
    <p>${escape(d.note)}</p>
    <dl class="facts">
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd>${usd(d.price)}</dd>
      <dt>Usual price</dt><dd>${usd(d.was)}</dd>
      <dt>Checked</dt><dd>${day(d.checked)}</dd>
      <dt>Read in</dt><dd>${escape(d.source)}</dd>
    </dl>
    <p><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View it at ${escape(d.store)} ↗</a></p>
    <p class="fine">Prices change during Black Friday week. If the store shows a different price, the store's price is the real one.</p>
  </div>
</article>
${others ? `<h2 class="more">More in ${escape(d.category)}</h2><ul class="grid">${others}</ul>` : ""}`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
