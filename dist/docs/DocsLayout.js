"use client";
// src/docs/DocsLayout.tsx
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ContentsRail,
  prefersReducedMotion,
  useActivated
} from "./DocsMarkers.js";
import { flatItems, SectionNavigation } from "./DocsNavigation.js";
import { jsx, jsxs } from "react/jsx-runtime";
function useCurrentSection(ids) {
  const [current, setCurrent] = useState(null);
  const key = ids.join(" ");
  useEffect(() => {
    const wanted = key ? key.split(" ") : [];
    if (wanted.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const headings = wanted.map((id) => document.getElementById(id)).filter((element) => element !== null);
      const line = window.innerHeight * 0.3;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let next = null;
      for (const heading of headings) {
        const top = heading.getBoundingClientRect().top;
        if (top <= line || atEnd && top < window.innerHeight) next = heading.id;
      }
      setCurrent(next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);
  return current;
}
function usePickedHeading() {
  const [picked, setPicked] = useState(null);
  const settle = useRef({ timer: 0, at: null, scrolling: false, id: "" });
  const land = useCallback(() => {
    const s = settle.current;
    clearTimeout(s.timer);
    const heading = document.getElementById(s.id);
    if (heading) {
      const margin = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
      const off = heading.getBoundingClientRect().top - margin;
      const room = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      if (Math.abs(off) > 2 && (off < 0 || room > 2))
        heading.scrollIntoView({ block: "start", behavior: "instant" });
    }
    s.scrolling = false;
    s.at = window.scrollY;
  }, []);
  useEffect(() => {
    if (!picked) return;
    const s = settle.current;
    const done = () => {
      if (s.scrolling) land();
    };
    const onScroll = () => {
      if (s.scrolling || s.at === null) return;
      if (Math.abs(window.scrollY - s.at) >= 6) setPicked(null);
    };
    const onTraverse = () => {
      clearTimeout(s.timer);
      s.scrolling = false;
      s.at = null;
      setPicked(null);
    };
    addEventListener("scrollend", done);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("popstate", onTraverse);
    return () => {
      removeEventListener("scrollend", done);
      removeEventListener("scroll", onScroll);
      removeEventListener("popstate", onTraverse);
    };
  }, [picked, land]);
  const pick = useCallback(
    (id, event) => {
      const heading = document.getElementById(id);
      if (!heading || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      const s = settle.current;
      s.scrolling = true;
      s.at = null;
      s.id = id;
      clearTimeout(s.timer);
      s.timer = window.setTimeout(land, 1400);
      setPicked(id);
      let named = location.hash.slice(1);
      try {
        named = decodeURIComponent(named);
      } catch {
      }
      if (named === id) history.replaceState(history.state, "", `#${id}`);
      else history.pushState(history.state, "", `#${id}`);
      heading.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    },
    [land]
  );
  return [picked, pick];
}
function DocsLayout({
  productTitle,
  productHref,
  docsTitle = "Product docs",
  sections,
  activeHref,
  onThisPage = [],
  previous,
  next,
  theme,
  width = "prose",
  header,
  mobileNavigation = true,
  navigationOpen = false,
  onNavigationOpenChange,
  navigationLabel = "Documentation",
  collapsible = false,
  marker = "bar",
  markerLive,
  markerColor,
  markerMorph,
  onMarkerTrip,
  markerMemory,
  markdownHref,
  editHref,
  eyebrow,
  pageMeta,
  landmark = "section",
  contentId = "docs-content",
  contentLabel = "Documentation content",
  contentClassName,
  children
}) {
  const mobileNavigationId = useId();
  const spied = useCurrentSection(onThisPage.map((item) => item.id));
  const [picked, pick] = usePickedHeading();
  const travelling = marker !== "bar";
  const activated = useActivated();
  const currentSection = picked ?? spied ?? (travelling ? onThisPage[0]?.id ?? null : null);
  const current = flatItems(sections.flatMap((section) => section.items)).find((item) => item.href === activeHref);
  const currentHeading = onThisPage.find((item) => item.id === currentSection);
  const Article = landmark;
  const drawer = useRef(null);
  const contents = useRef(null);
  useEffect(() => {
    const el = drawer.current;
    if (!el) return;
    if (navigationOpen && !el.open) el.showModal();
    else if (!navigationOpen && el.open) el.close();
    if (!navigationOpen) return;
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = was;
    };
  }, [navigationOpen]);
  const navProps = {
    sections,
    activeHref,
    label: navigationLabel,
    collapsible,
    marker,
    live: markerLive,
    dot: markerColor,
    morph: markerMorph,
    memoryKey: markerMemory
  };
  const pickHeading = (id, event) => {
    if (contents.current) contents.current.open = false;
    pick(id, event);
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "uipack-docs",
      "data-theme": theme,
      "data-width": width === "wide" ? "wide" : void 0,
      "data-marker": travelling ? marker : void 0,
      style: markerColor && travelling ? { "--docs-marker-dot": markerColor } : void 0,
      "data-mobile-navigation": mobileNavigation === "drawer" ? "drawer" : void 0,
      children: [
        /* @__PURE__ */ jsx("a", { className: "uipack-docs__skip", href: `#${contentId}`, children: "Skip to documentation content" }),
        header ?? /* @__PURE__ */ jsxs("div", { className: "uipack-docs__identity", "aria-label": "Documentation home", children: [
          /* @__PURE__ */ jsx("a", { href: productHref, children: productTitle }),
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "/" }),
          /* @__PURE__ */ jsx("a", { href: sections[0]?.items[0]?.href || activeHref, children: docsTitle })
        ] }),
        mobileNavigation === true && /* @__PURE__ */ jsxs(
          "details",
          {
            className: "uipack-docs__mobile-navigation",
            onKeyDown: (e) => {
              const details = e.currentTarget;
              if (e.key !== "Escape" || !details.open || e.defaultPrevented) return;
              e.preventDefault();
              details.open = false;
              details.querySelector("summary")?.focus();
            },
            children: [
              /* @__PURE__ */ jsxs("summary", { "aria-controls": mobileNavigationId, children: [
                /* @__PURE__ */ jsx("span", { children: "Documentation" }),
                current && /* @__PURE__ */ jsx("small", { children: current.title }),
                /* @__PURE__ */ jsx("svg", { className: "uipack-docs__chevron", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx("path", { d: "M4 6l4 4 4-4" }) })
              ] }),
              /* @__PURE__ */ jsx("div", { id: mobileNavigationId, children: /* @__PURE__ */ jsx(SectionNavigation, { ...navProps, marker: "bar", travels: false }) })
            ]
          }
        ),
        mobileNavigation === "drawer" && /* @__PURE__ */ jsxs(
          "dialog",
          {
            ref: drawer,
            className: "uipack-docs__drawer",
            "aria-label": `${navigationLabel} menu`,
            onClose: () => onNavigationOpenChange?.(false),
            onCancel: (e) => {
              e.preventDefault();
              onNavigationOpenChange?.(false);
            },
            onClick: (e) => {
              if (e.target === drawer.current) onNavigationOpenChange?.(false);
            },
            onKeyDown: (e) => {
              if (e.key !== "Tab") return;
              const items = [...drawer.current?.querySelectorAll("a[href], button") ?? []].filter(
                (el) => el.getClientRects().length > 0 && !el.closest("[inert]")
              );
              const first = items[0];
              const last = items[items.length - 1];
              if (!first || !last) return;
              const at = document.activeElement;
              if (e.shiftKey ? at === first || at === drawer.current : at === last) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
              }
            },
            children: [
              /* @__PURE__ */ jsxs("div", { className: "uipack-docs__drawer-head", children: [
                /* @__PURE__ */ jsx("span", { children: docsTitle === "Product docs" ? "Docs" : docsTitle }),
                /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Close navigation", onClick: () => onNavigationOpenChange?.(false), children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx("path", { d: "M6 6l12 12M18 6 6 18" }) }) })
              ] }),
              navigationOpen && /* @__PURE__ */ jsx(SectionNavigation, { ...navProps, travels: false })
            ]
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "uipack-docs__grid", "data-toc": onThisPage.length > 0 ? void 0 : "none", children: [
          /* @__PURE__ */ jsx("aside", { className: "uipack-docs__sidebar", children: /* @__PURE__ */ jsx(
            SectionNavigation,
            {
              ...navProps,
              memoryKey: activated ? markerMemory : void 0,
              onTrip: onMarkerTrip,
              travels: true
            },
            activated ? "shown" : "prerendered"
          ) }),
          /* @__PURE__ */ jsxs(
            Article,
            {
              className: contentClassName ? `uipack-docs__article ${contentClassName}` : "uipack-docs__article",
              id: contentId,
              "aria-label": contentLabel,
              tabIndex: -1,
              children: [
                (markdownHref || editHref || eyebrow || pageMeta) && /* @__PURE__ */ jsxs("div", { className: "uipack-docs__page-bar", children: [
                  eyebrow,
                  (markdownHref || editHref || pageMeta) && /* @__PURE__ */ jsxs("span", { className: "uipack-docs__source-links", children: [
                    pageMeta,
                    markdownHref && /* @__PURE__ */ jsx("a", { href: markdownHref, children: "View as Markdown" }),
                    editHref && /* @__PURE__ */ jsx("a", { href: editHref, children: "Edit on GitHub" })
                  ] })
                ] }),
                onThisPage.length > 0 && /* @__PURE__ */ jsxs("details", { className: "uipack-docs__contents", ref: contents, children: [
                  /* @__PURE__ */ jsxs("summary", { children: [
                    /* @__PURE__ */ jsx("svg", { className: "uipack-docs__chevron", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx("path", { d: "M4 6l4 4 4-4" }) }),
                    /* @__PURE__ */ jsx("span", { children: "On this page" }),
                    currentHeading && /* @__PURE__ */ jsx("small", { children: currentHeading.title })
                  ] }),
                  /* @__PURE__ */ jsx("ol", { children: onThisPage.map((item) => /* @__PURE__ */ jsx("li", { "data-level": item.level, children: /* @__PURE__ */ jsx(
                    "a",
                    {
                      href: `#${item.id}`,
                      "aria-current": item.id === currentSection ? "location" : void 0,
                      onClick: (event) => pickHeading(item.id, event),
                      children: item.title
                    }
                  ) }, item.id)) })
                ] }),
                children,
                (previous || next) && /* @__PURE__ */ jsxs("nav", { className: "uipack-docs__pagination", "aria-label": "Previous and next documentation pages", children: [
                  previous && /* @__PURE__ */ jsxs("a", { href: previous.href, rel: "prev", children: [
                    /* @__PURE__ */ jsx("small", { children: "Previous" }),
                    /* @__PURE__ */ jsxs("span", { children: [
                      "\u2190 ",
                      previous.title
                    ] })
                  ] }),
                  next && /* @__PURE__ */ jsxs("a", { href: next.href, rel: "next", children: [
                    /* @__PURE__ */ jsx("small", { children: "Next" }),
                    /* @__PURE__ */ jsxs("span", { children: [
                      next.title,
                      " \u2192"
                    ] })
                  ] })
                ] })
              ]
            }
          ),
          onThisPage.length > 0 && /* @__PURE__ */ jsxs("aside", { className: "uipack-docs__toc", "aria-label": "On this page", children: [
            /* @__PURE__ */ jsx("p", { children: "On this page" }),
            travelling ? /* @__PURE__ */ jsx(ContentsRail, { items: onThisPage, current: currentSection, shape: marker, live: markerLive, onPick: pick }) : /* @__PURE__ */ jsx("ol", { children: onThisPage.map((item) => /* @__PURE__ */ jsx("li", { "data-level": item.level, children: /* @__PURE__ */ jsx("a", { href: `#${item.id}`, "aria-current": item.id === currentSection ? "location" : void 0, children: item.title }) }, item.id)) })
          ] })
        ] })
      ]
    }
  );
}
export {
  DocsLayout
};
