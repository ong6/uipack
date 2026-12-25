// src/charts/enhance.ts
import { prefersReducedMotion } from "../env.js";
function safeDecode(raw) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
function enhanceSpanChart(root) {
  const form = root.querySelector("form.uipack-span__form");
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const find = (sel) => root.querySelector(sel);
  const all = (sel) => [...root.querySelectorAll(sel)];
  const groups = [
    { all: find(".uipack-span__all-input"), cls: "uipack-span__layer-input" },
    { all: find(".uipack-span__tier-all"), cls: "uipack-span__tier-input" }
  ].flatMap(({ all: allInput, cls }) => allInput ? [{ all: allInput, cls, current: null }] : []);
  if (!form || !groups.length) return () => {
  };
  const deals = find(".uipack-span__deals-input");
  const expand = find(".uipack-span__expand");
  const live = find("[data-span-live]");
  const status = find("[data-span-status]");
  const items = all(".uipack-span__item");
  const total = items.length;
  const findable = typeof root.onbeforematch !== "undefined";
  const search = find("[data-span-search]");
  const noMatch = find("[data-span-nomatch]");
  const fold = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const haystacks = items.map(
    (el) => fold(
      [el.querySelector(".uipack-span__nv > b"), ...el.querySelectorAll(".uipack-span__sub > *")].map((n) => n?.textContent ?? "").join(" ")
    )
  );
  let query = "";
  const sync = () => {
    for (const g of groups) g.current = root.querySelector(`.${g.cls}:checked`)?.value ?? null;
  };
  const filtered = () => groups.some((g) => g.current !== null) || Boolean(deals?.checked) || query !== "";
  const visible = (el) => !el.hidden && el.getClientRects().length > 0;
  const markFindable = () => {
    if (!findable) return;
    const collapsed = Boolean(expand && !expand.checked) && !filtered();
    const mark = (el, hide) => {
      if (hide) {
        el.setAttribute("hidden", "until-found");
        el.setAttribute("aria-hidden", "true");
      } else {
        el.removeAttribute("hidden");
        el.removeAttribute("aria-hidden");
      }
    };
    for (const el of items) mark(el, collapsed && !el.hasAttribute("data-featured"));
    for (const el of all(".uipack-span__group")) mark(el, collapsed && !el.hasAttribute("data-featured"));
  };
  const shownText = (n) => (form.getAttribute("data-shown") ?? "{n} of {total} shown").replace("{n}", String(n)).replace("{total}", String(total));
  const applySearch = () => {
    query = search ? fold(search.value.trim()) : "";
    root.toggleAttribute("data-span-searching", query !== "");
    items.forEach((el, i) => el.toggleAttribute("data-span-miss", query !== "" && !haystacks[i].includes(query)));
    for (const g of all(".uipack-span__group")) {
      g.toggleAttribute("data-span-miss", query !== "" && !g.querySelector(".uipack-span__item:not([data-span-miss])"));
    }
  };
  const update = (announce) => {
    markFindable();
    if (noMatch) noMatch.hidden = true;
    if (!filtered()) {
      if (status) status.textContent = "";
      if (announce && live) live.textContent = groups.map((g) => g.all.getAttribute("aria-label") ?? "").join(", ");
      return;
    }
    for (const group of all(".uipack-span__group")) {
      const count = group.querySelector("[data-span-count]");
      if (count)
        count.textContent = String([...group.querySelectorAll(".uipack-span__item")].filter(visible).length);
    }
    const shown = items.filter(visible).length;
    const text = shownText(shown);
    if (status) status.textContent = text;
    if (announce && live) live.textContent = text;
    if (noMatch) {
      const emptyShown = Boolean(find(".uipack-span__empty")?.getClientRects().length);
      noMatch.hidden = !(query && shown === 0 && !emptyShown);
      const p = noMatch.querySelector("p");
      if (p && search) p.textContent = (noMatch.getAttribute("data-span-nomatch") ?? "").replace("{q}", search.value.trim());
    }
  };
  const restore = () => {
    if (!win) return;
    const top = root.getBoundingClientRect().top;
    const offset = parseFloat(win.getComputedStyle(root).getPropertyValue("--uipack-span-sticky-top")) || 0;
    if (top < offset) win.scrollBy(0, top - offset);
  };
  const select = (input, checked = true) => {
    input.checked = checked;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const owner = (el) => el instanceof HTMLInputElement ? groups.find((g) => el === g.all || el.classList.contains(g.cls)) : void 0;
  const onClick = (event) => {
    const g = owner(event.target);
    const input = event.target;
    if (g && input !== g.all && input.value === g.current) select(g.all);
  };
  const onChange = (event) => {
    const input = event.target;
    if (input === search) return;
    if (input === expand) {
      update(false);
      if (live)
        live.textContent = shownText(expand.checked ? total : items.filter((el) => el.hasAttribute("data-featured")).length);
      if (!expand.checked) restore();
      return;
    }
    const g = owner(input);
    if (g && !input.checked) return;
    if (!g && input !== deals) return;
    sync();
    update(true);
    restore();
  };
  let resetTimer;
  const onReset = () => {
    if (win && resetTimer !== void 0) win.clearTimeout(resetTimer);
    resetTimer = win?.setTimeout(() => {
      resetTimer = void 0;
      sync();
      applySearch();
      update(true);
      restore();
      groups[0].all.focus({ preventScroll: true });
    }, 0);
  };
  const onKeyDown = (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const g = owner(input);
    if (event.key === " " && g && input !== g.all && input.value === g.current) {
      event.preventDefault();
      select(g.all);
      return;
    }
    if (event.key !== "Enter") return;
    if (g && input !== g.all) {
      event.preventDefault();
      select(input.value === g.current ? g.all : input);
    } else if (input === deals || input === expand) {
      event.preventDefault();
      select(input, !input.checked);
    }
  };
  let engaged = false;
  const onPointerDown = (event) => {
    engaged = root.contains(event.target);
  };
  const onDocKeyDown = (event) => {
    if (event.key === "Escape" && search && event.target === search && search.value) {
      event.preventDefault();
      clearSearch(false);
      return;
    }
    if (event.key !== "Escape" || !(engaged || root.contains(event.target)) || !filtered()) return;
    if (search?.value) clearSearch(false);
    for (const g of groups) if (g.current !== null) select(g.all);
    if (deals?.checked) select(deals, false);
  };
  const clearSearch = (focus) => {
    if (!search) return;
    search.value = "";
    applySearch();
    update(true);
    if (focus) search.focus({ preventScroll: true });
  };
  const onSearch = () => {
    applySearch();
    update(true);
  };
  const onSubmit = (event) => event.preventDefault();
  const onClearClick = (event) => {
    if (event.target.closest?.("[data-span-clear-search]")) clearSearch(true);
  };
  const onBeforeMatch = () => {
    if (expand && !expand.checked) select(expand);
  };
  const onHash = () => {
    const hash = win ? safeDecode(win.location.hash.slice(1)) : "";
    const target = hash ? doc.getElementById(hash) : null;
    if (!(target instanceof HTMLInputElement) || !root.contains(target) || target === expand) return;
    if (target.type === "radio") select(target);
    else if (!target.checked) select(target);
    root.scrollIntoView({ block: "start" });
  };
  const cols = all(".uipack-span__col");
  const body = find(".uipack-span__body");
  const fine = win?.matchMedia?.("(hover: hover) and (pointer: fine)");
  let edges = [];
  let hovered = -1;
  const setHover = (k) => {
    if (k === hovered) return;
    cols[hovered]?.removeAttribute("data-span-hover");
    hovered = k;
    if (k < 0) {
      root.style.removeProperty("--sp-hover");
      root.style.removeProperty("--sp-hover-on");
      return;
    }
    cols[k].setAttribute("data-span-hover", "");
    root.style.setProperty("--sp-hover", String(k));
    root.style.setProperty("--sp-hover-on", "block");
  };
  const onBodyMove = (event) => {
    if (event.pointerType !== "mouse" || !fine?.matches) return;
    if (!edges.length) edges = cols.map((c) => c.getBoundingClientRect());
    setHover(edges.findIndex((r) => event.clientX >= r.left && event.clientX < r.right));
  };
  const onBodyLeave = () => {
    edges = [];
    setHover(-1);
  };
  const header = find(".uipack-span__header");
  const measure = () => header && root.style.setProperty("--sp-head-h", `${header.offsetHeight}px`);
  const Observer = win && win.ResizeObserver;
  const observer = Observer && header ? new Observer(measure) : null;
  observer?.observe(header);
  measure();
  root.addEventListener("click", onClick);
  root.addEventListener("click", onClearClick);
  body?.addEventListener("pointermove", onBodyMove);
  body?.addEventListener("pointerleave", onBodyLeave);
  search?.addEventListener("input", onSearch);
  form.addEventListener("submit", onSubmit);
  const searchLabel = search?.closest("label");
  if (searchLabel) searchLabel.hidden = false;
  root.addEventListener("change", onChange);
  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("beforematch", onBeforeMatch);
  form.addEventListener("reset", onReset);
  doc.addEventListener("pointerdown", onPointerDown, true);
  doc.addEventListener("keydown", onDocKeyDown);
  win?.addEventListener("hashchange", onHash);
  root.setAttribute("data-span-enhanced", "");
  root.setAttribute("data-span-counting", "");
  if (findable) root.setAttribute("data-span-find", "");
  sync();
  update(false);
  onHash();
  return () => {
    if (win && resetTimer !== void 0) win.clearTimeout(resetTimer);
    root.removeEventListener("click", onClick);
    root.removeEventListener("click", onClearClick);
    body?.removeEventListener("pointermove", onBodyMove);
    body?.removeEventListener("pointerleave", onBodyLeave);
    setHover(-1);
    search?.removeEventListener("input", onSearch);
    if (searchLabel) searchLabel.hidden = true;
    if (search) search.value = "";
    applySearch();
    if (noMatch) noMatch.hidden = true;
    form.removeEventListener("submit", onSubmit);
    root.removeEventListener("change", onChange);
    root.removeEventListener("keydown", onKeyDown);
    root.removeEventListener("beforematch", onBeforeMatch);
    form.removeEventListener("reset", onReset);
    doc.removeEventListener("pointerdown", onPointerDown, true);
    doc.removeEventListener("keydown", onDocKeyDown);
    win?.removeEventListener("hashchange", onHash);
    observer?.disconnect();
    root.style.removeProperty("--sp-head-h");
    for (const el of [...items, ...all(".uipack-span__group")]) {
      el.removeAttribute("hidden");
      el.removeAttribute("aria-hidden");
    }
    root.removeAttribute("data-span-enhanced");
    root.removeAttribute("data-span-counting");
    root.removeAttribute("data-span-find");
  };
}
function enhanceLayerStack(root) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const onClick = (event) => {
    if (!win || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || !root.contains(link) || prefersReducedMotion(win)) return;
    const hash = link.getAttribute("href");
    const target = doc.getElementById(safeDecode(hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    win.history.pushState(null, "", hash);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!target.matches("a[href], button, input, select, textarea, summary, [tabindex]")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  root.addEventListener("click", onClick);
  root.setAttribute("data-stack-enhanced", "");
  return () => {
    root.removeEventListener("click", onClick);
    root.removeAttribute("data-stack-enhanced");
  };
}
export {
  enhanceLayerStack,
  enhanceSpanChart
};
