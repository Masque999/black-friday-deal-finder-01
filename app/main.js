// True Friday — the deal finder itself.
//
// One page, no network requests of its own: the deals live in data.js and
// everything below runs in the browser. Hash routes: "#/" is the board,
// "#/deal/<id>" is one deal's page. Filters live in a single state object
// and re-render the board on every change.

import { CHECKED_ON, CATEGORIES, STORES, DEALS } from "./data.js";

const root = document.getElementById("app");

const state = {
  query: "",
  category: "all",
  store: "all",
  minOff: 0,
  verdict: "all",
  sort: "off",
};

// ---- money and verdicts -------------------------------------------------

function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

function discountOf(deal) {
  return (deal.usual - deal.sale) / deal.usual;
}

function verdictOf(deal) {
  if (deal.stale) return { key: "check", label: "Check first", why: "Price is not new" };
  if (deal.verdictOverride) {
    return deal.verdictOverride === "good"
      ? { key: "good", label: "Good deal", why: "Worth it for what you get" }
      : { key: "real", label: "Real deal", why: "Genuine cut" };
  }
  const pct = discountOf(deal);
  const saved = deal.usual - deal.sale;
  if (pct >= 0.35) return { key: "real", label: "Real deal", why: "Big, genuine cut" };
  if (pct >= 0.2 || (pct >= 0.15 && saved >= 200))
    return { key: "good", label: "Good deal", why: "Solid saving" };
  return { key: "weak", label: "Weak deal", why: "Barely a discount" };
}

const VERDICT_ORDER = { real: 0, good: 1, check: 2, weak: 3 };

// ---- filtering and sorting ----------------------------------------------

function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== "all" && d.category !== state.category) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (discountOf(d) * 100 < state.minOff) return false;
    if (state.verdict !== "all" && verdictOf(d).key !== state.verdict) return false;
    if (q && !(d.name + " " + d.store + " " + CATEGORIES[d.category]).toLowerCase().includes(q))
      return false;
    return true;
  });
  const by = {
    off: (a, b) => discountOf(b) - discountOf(a),
    saved: (a, b) => b.usual - b.sale - (a.usual - a.sale),
    low: (a, b) => a.sale - b.sale,
    high: (a, b) => b.sale - a.sale,
    verdict: (a, b) => VERDICT_ORDER[verdictOf(a).key] - VERDICT_ORDER[verdictOf(b).key],
  };
  return list.sort(by[state.sort] || by.off);
}

// ---- small html helpers ---------------------------------------------------

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function verdictBadge(deal) {
  const v = verdictOf(deal);
  return `<span class="verdict verdict-${v.key}" title="${esc(v.why)}">${v.label}</span>`;
}

function dealCard(deal) {
  const pct = Math.round(discountOf(deal) * 100);
  return `<article class="card">
    <div class="card-top">
      <span class="cat">${esc(CATEGORIES[deal.category])}</span>
      <span class="store">${esc(deal.store)}</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h3>
    <div class="prices">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <div class="card-mid">${verdictBadge(deal)}
      <span class="saved">Save ${money(deal.usual - deal.sale)}</span>
    </div>
    <p class="note">${esc(deal.note)}</p>
    <div class="card-foot">
      <a class="btn" href="${esc(STORES[deal.store])}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
      <span class="checked">Checked ${esc(CHECKED_ON)}</span>
    </div>
  </article>`;
}

// ---- the board -------------------------------------------------------------

function boardHtml(list) {
  const totalSaved = list.reduce((s, d) => s + (d.usual - d.sale), 0);
  const realCount = DEALS.filter((d) => verdictOf(d).key === "real").length;
  const avgOff = Math.round((DEALS.reduce((s, d) => s + discountOf(d), 0) / DEALS.length) * 100);
  const storeOptions = Object.keys(STORES)
    .map((s) => `<option value="${esc(s)}"${state.store === s ? " selected" : ""}>${esc(s)}</option>`)
    .join("");
  const catChips = ["all", ...Object.keys(CATEGORIES)]
    .map(
      (c) =>
        `<button class="chip${state.category === c ? " on" : ""}" data-cat="${c}">${
          c === "all" ? "All" : esc(CATEGORIES[c])
        }</button>`,
    )
    .join("");

  return `<header class="hero">
    <p class="kicker">Black Friday 2026 · prices checked ${esc(CHECKED_ON)}</p>
    <h1>True Friday</h1>
    <p class="tagline">Real Black Friday deals, checked by hand. If the discount is
    fake, we say so — right on the card.</p>
    <dl class="stats">
      <div><dt>${DEALS.length}</dt><dd>deals checked</dd></div>
      <div><dt>${realCount}</dt><dd>real deals</dd></div>
      <div><dt>${avgOff}%</dt><dd>average discount</dd></div>
      <div><dt>${Object.keys(STORES).length}</dt><dd>stores</dd></div>
    </dl>
  </header>

  <section class="controls" aria-label="Find a deal">
    <input id="q" type="search" placeholder="Search a product or store…" value="${esc(state.query)}" aria-label="Search deals">
    <div class="chips" role="group" aria-label="Category">${catChips}</div>
    <div class="selects">
      <label>Store
        <select id="store"><option value="all">All stores</option>${storeOptions}</select>
      </label>
      <label>Min. discount
        <select id="minoff">
          <option value="0"${state.minOff === 0 ? " selected" : ""}>Any</option>
          <option value="20"${state.minOff === 20 ? " selected" : ""}>20% off or more</option>
          <option value="30"${state.minOff === 30 ? " selected" : ""}>30% off or more</option>
          <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off or more</option>
          <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off or more</option>
        </select>
      </label>
      <label>Verdict
        <select id="verdict">
          <option value="all">Any verdict</option>
          <option value="real"${state.verdict === "real" ? " selected" : ""}>Real deal</option>
          <option value="good"${state.verdict === "good" ? " selected" : ""}>Good deal</option>
          <option value="check"${state.verdict === "check" ? " selected" : ""}>Check first</option>
          <option value="weak"${state.verdict === "weak" ? " selected" : ""}>Weak deal</option>
        </select>
      </label>
      <label>Sort by
        <select id="sort">
          <option value="off"${state.sort === "off" ? " selected" : ""}>Biggest discount</option>
          <option value="saved"${state.sort === "saved" ? " selected" : ""}>Biggest saving ($)</option>
          <option value="low"${state.sort === "low" ? " selected" : ""}>Lowest price</option>
          <option value="high"${state.sort === "high" ? " selected" : ""}>Highest price</option>
        </select>
      </label>
    </div>
  </section>

  <p class="count">${list.length} deal${list.length === 1 ? "" : "s"} · ${money(totalSaved)} total savings in this view</p>
  ${
    list.length
      ? `<div class="grid">${list.map(dealCard).join("")}</div>`
      : `<p class="empty">Nothing matches those filters. Loosen one and try again.</p>`
  }

  <section class="how">
    <h2>How a deal earns its verdict</h2>
    <ul>
      <li><span class="verdict verdict-real">Real deal</span> — 35% off or more, off the store's own list price.</li>
      <li><span class="verdict verdict-good">Good deal</span> — 20–34% off, or a smaller cut that still saves $200+.</li>
      <li><span class="verdict verdict-weak">Weak deal</span> — under 20% off and under $200 saved. A sticker, not a sale.</li>
      <li><span class="verdict verdict-check">Check first</span> — the price is real, but it is not new: it has been live for weeks.</li>
    </ul>
    <p class="fineprint">Every price was read from the store's own listing or a roundup
    quoting it, on ${esc(CHECKED_ON)}. Prices change hourly during the sale — re-check at
    the store before you buy. Store links go to the store's home page; the source link on
    each deal page names where the price was reported. No affiliate links, no tracking.</p>
  </section>`;
}

// ---- one deal's page --------------------------------------------------------

function dealHtml(deal) {
  const pct = Math.round(discountOf(deal) * 100);
  const v = verdictOf(deal);
  const related = DEALS.filter((d) => d.category === deal.category && d.id !== deal.id).slice(0, 3);
  return `<p class="back"><a href="#/">← All deals</a></p>
  <article class="detail">
    <div class="card-top">
      <span class="cat">${esc(CATEGORIES[deal.category])}</span>
      <span class="store">${esc(deal.store)}</span>
    </div>
    <h1>${esc(deal.name)}</h1>
    <div class="prices big">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="verdict-line">${verdictBadge(deal)} <span class="saved">You save ${money(deal.usual - deal.sale)}</span></p>
    <p class="note big-note">${esc(deal.note)}</p>
    <dl class="facts">
      <div><dt>Store</dt><dd>${esc(deal.store)}</dd></div>
      <div><dt>Sale price</dt><dd>${money(deal.sale)}</dd></div>
      <div><dt>Usual price</dt><dd>${money(deal.usual)}</dd></div>
      <div><dt>Discount</dt><dd>${pct}% (${money(deal.usual - deal.sale)} off)</dd></div>
      <div><dt>Price checked</dt><dd>${esc(CHECKED_ON)}</dd></div>
      <div><dt>Price reported by</dt><dd><a href="${esc(deal.sourceUrl)}" target="_blank" rel="noopener">${esc(deal.source)}</a></dd></div>
    </dl>
    <p><a class="btn big-btn" href="${esc(STORES[deal.store])}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a></p>
    <p class="fineprint">Prices move during the sale — the store's page is the final word.</p>
  </article>
  ${
    related.length
      ? `<h2 class="related-h">More ${esc(CATEGORIES[deal.category])}</h2><div class="grid">${related
          .map(dealCard)
          .join("")}</div>`
      : ""
  }`;
}

// ---- routing -----------------------------------------------------------------

function render() {
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    root.innerHTML = deal ? dealHtml(deal) : `<p class="empty">No such deal. <a href="#/">Back to all deals</a></p>`;
    window.scrollTo(0, 0);
    return;
  }
  root.innerHTML = boardHtml(visibleDeals());
  wireControls();
}

function wireControls() {
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.query = q.value;
    rerenderGridOnly();
  });
  document.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.category = b.dataset.cat;
      render();
    }),
  );
  const bind = (id, key, parse) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", () => {
      state[key] = parse ? parse(el.value) : el.value;
      render();
    });
  };
  bind("store", "store");
  bind("minoff", "minOff", Number);
  bind("verdict", "verdict");
  bind("sort", "sort");
}

function rerenderGridOnly() {
  // Typing in the search box should not steal focus: re-render the grid
  // and the count, but leave the controls (and the caret) alone.
  const list = visibleDeals();
  const grid = document.querySelector(".grid");
  const count = document.querySelector(".count");
  const totalSaved = list.reduce((s, d) => s + (d.usual - d.sale), 0);
  if (count)
    count.textContent = `${list.length} deal${list.length === 1 ? "" : "s"} · ${money(totalSaved)} total savings in this view`;
  if (grid) {
    if (list.length) grid.innerHTML = list.map(dealCard).join("");
    else grid.outerHTML = `<p class="empty">Nothing matches those filters. Loosen one and try again.</p>`;
  } else if (list.length) {
    const empty = document.querySelector(".empty");
    if (empty)
      empty.outerHTML = `<div class="grid">${list.map(dealCard).join("")}</div>`;
  }
}

window.addEventListener("hashchange", render);
render();
