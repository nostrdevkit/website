// Nostr Dev Kit — site behaviour: theme toggle, cursor glow, reveal on scroll

(function () {
  // --- theme: system / light / dark (persisted; resolved theme applied inline in <head>) ---
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const media = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : { matches: false, addEventListener: null, addListener: null };
  const MODES = ["system", "light", "dark"];

  function storedMode() {
    try {
      const value = localStorage.getItem("ndk-theme");
      return MODES.includes(value) ? value : "system";
    } catch {
      return "system";
    }
  }

  function resolvedTheme(mode) {
    return mode === "system" ? (media.matches ? "dark" : "light") : mode;
  }

  function apply(mode) {
    const resolved = resolvedTheme(mode);
    root.setAttribute("data-theme", resolved);
    root.setAttribute("data-theme-mode", mode);
    if (toggle) {
      const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
      const label = "Theme: " + mode + " (" + resolved + ") — switch to " + next;
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
    }
  }

  apply(storedMode());

  if (toggle) {
    toggle.addEventListener("click", () => {
      const mode = MODES[(MODES.indexOf(storedMode()) + 1) % MODES.length];
      apply(mode);
      try {
        localStorage.setItem("ndk-theme", mode);
      } catch {}
    });
  }

  // follow live system changes while in "system" mode
  const onSystemChange = () => {
    if (storedMode() === "system") apply("system");
  };
  if (media.addEventListener) media.addEventListener("change", onSystemChange);
  else if (media.addListener) media.addListener(onSystemChange);

  // --- click-to-copy fields ---
document.querySelectorAll("[data-copy]").forEach((el) => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(el.getAttribute("data-copy"));
      el.classList.add("copied");
      setTimeout(() => el.classList.remove("copied"), 1400);
    } catch {
      // clipboard unavailable (e.g. non-secure context) — ignore
    }
  };

  el.addEventListener("click", copy);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      copy();
    }
  });
});

  // --- cursor-following glow on cards + hero spotlight ---
  document.querySelectorAll(".glow-card, .hero").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - rect.left + "px");
      card.style.setProperty("--my", e.clientY - rect.top + "px");
    });
  });

  // --- sticky header line on scroll ---
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // --- reveal on scroll ---
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  }
})();
