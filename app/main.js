// Wiring for the Beacon finder: hash routes, toolbar controls and rendering.
// Routes: #/            the deal list (filters live in the hash query)
//         #/deal/<id>   one deal, with its verdict and evidence
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./deals.js";
import { applyFilters } from "./filters.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

// "Copy store link" lives on every card: one delegated listener, so it keeps
// working after each re-render. Clipboard first, with a select-and-copy
// fallback for browsers that refuse clipboard access, and a brief "Copied"
// confirmation on the button itself.
app.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  const link = button.getAttribute("data-copy");
  let copied = false;
  try {
    await navigator.clipboard.writeText(link);
    copied = true;
  } catch {
    const box = document.createElement("textarea");
    box.value = link;
    document.body.appendChild(box);
    box.select();
    copied = document.execCommand("copy");
    box.remove();
  }
  if (copied) {
    const label = button.textContent;
    button.textContent = "Copied ✓";
    button.disabled = true;
    setTimeout(() => {
      button.textContent = label;
      button.disabled = false;
    }, 1500);
  }
});

function readState() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query || "");
  return {
    path: path || "",
    q: params.get("q") || "",
    category: params.get("cat") || "",
    store: params.get("store") || "",
    min: params.get("min") || "",
    verdict: params.get("verdict") || "",
    sort: params.get("sort") || "best",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category) params.set("cat", state.category);
  if (state.store) params.set("store", state.store);
  if (state.min) params.set("min", state.min);
  if (state.verdict) params.set("verdict", state.verdict);
  if (state.sort && state.sort !== "best") params.set("sort", state.sort);
  const query = params.toString();
  location.hash = "#/" + (query ? "?" + query : "");
}

function refreshGrid(state) {
  const shown = applyFilters(deals, state);
  const grid = app.querySelector(".grid");
  const count = app.querySelector(".count");
  if (!grid || !count) return;
  // Reuse the list page's rows by rendering the full list and taking its parts.
  const temp = document.createElement("div");
  temp.innerHTML = listPage(deals, shown, state);
  grid.innerHTML = temp.querySelector(".grid").innerHTML;
  count.innerHTML = temp.querySelector(".count").innerHTML;
}

function render() {
  window.__shotReady = false;
  const state = readState();
  const match = state.path.match(/^deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Beacon — Black Friday Deal Finder`;
    if (found) {
      const siblings = deals.filter((d) => d.category === found.category);
      app.innerHTML = dealPage(found, siblings);
    } else {
      app.innerHTML = missingPage();
    }
  } else {
    document.title = "Beacon — Black Friday Deal Finder";
    const shown = applyFilters(deals, state);
    app.innerHTML = listPage(deals, shown, state);
    const q = app.querySelector("#q");
    if (q) {
      q.addEventListener("input", () => {
        state.q = q.value;
        refreshGrid(state);
        const params = new URLSearchParams(location.hash.split("?")[1] || "");
        if (q.value) params.set("q", q.value);
        else params.delete("q");
        const query = params.toString();
        history.replaceState(null, "", "#/" + (query ? "?" + query : ""));
      });
    }
    for (const id of ["store", "min", "verdict", "sort"]) {
      const el = app.querySelector(`#${id}`);
      if (el) {
        el.addEventListener("change", () => {
          state[id] = el.value;
          writeState(state);
        });
      }
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
