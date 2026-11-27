// Filtering, sorting and deal maths for the Beacon finder. No network, no
// dependencies: it works on the deals array in deals.js alone.

export const VERDICTS = {
  "new-low": { label: "New low", rank: 0 },
  strong: { label: "Strong deal", rank: 1 },
  fair: { label: "Fair deal", rank: 2 },
  watch: { label: "Wait & watch", rank: 3 },
};

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return d.was - d.price;
}

export function categoriesOf(deals) {
  const seen = [];
  for (const d of deals) if (!seen.includes(d.category)) seen.push(d.category);
  return seen;
}

export function storesOf(deals) {
  const seen = [];
  for (const d of deals) if (!seen.includes(d.store)) seen.push(d.store);
  return seen.sort();
}

// state: { q, category, store, min, verdict, sort }
export function applyFilters(deals, state) {
  const q = (state.q || "").trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.verdict && d.verdict !== state.verdict) return false;
    if (state.min && percentOff(d) < Number(state.min)) return false;
    if (q) {
      const hay = `${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const sort = state.sort || "best";
  const by = {
    best: (a, b) =>
      VERDICTS[a.verdict].rank - VERDICTS[b.verdict].rank ||
      percentOff(b) - percentOff(a),
    discount: (a, b) => percentOff(b) - percentOff(a),
    savings: (a, b) => saved(b) - saved(a),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
  };
  out = out.slice().sort(by[sort] || by.best);
  return out;
}

export function totals(deals) {
  let save = 0;
  let lows = 0;
  for (const d of deals) {
    save += saved(d);
    if (d.verdict === "new-low") lows += 1;
  }
  return { count: deals.length, stores: storesOf(deals).length, lows, save };
}
