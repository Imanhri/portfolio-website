// Local file previews cannot make the anonymous CORS request a font preload requires.
if (location.protocol !== "file:") {
  const font = document.createElement("link");
  font.rel = "preload";
  font.as = "font";
  font.type = "font/woff2";
  font.crossOrigin = "anonymous";
  font.href = new URL("fonts/geist.woff2", document.currentScript.src);
  document.head.append(font);
}

// Set the page colors before the stylesheet loads, including on blog posts.
const root = document.documentElement;
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let savedTheme;
try {
  const stored = localStorage.getItem("theme");
  if (stored === "dark" || stored === "light") savedTheme = stored;
} catch {
  // Private browsing may disable storage.
}
const systemPreference = () => systemTheme.matches ? "dark" : "light";
root.dataset.theme = savedTheme || systemPreference();

document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector(".theme-switch");

  function updateTheme(theme) {
    root.dataset.theme = theme;
    const next = theme === "dark" ? "light" : "dark";
    button.setAttribute("aria-label", `Switch to ${next} mode`);
  }

  updateTheme(savedTheme || systemPreference());
  systemTheme.addEventListener("change", () => {
    if (!savedTheme) updateTheme(systemPreference());
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function switchTheme(theme) {
    if (!document.startViewTransition || reducedMotion.matches) {
      updateTheme(theme);
      return;
    }

    // Measure the button, so keyboard and pointer input share the same origin.
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    );
    root.style.setProperty("--theme-center", `${x}px ${y}px`);
    root.style.setProperty("--theme-radius", `${Math.ceil(radius)}px`);
    const transition = document.startViewTransition(() => updateTheme(theme));
    // A second click can cancel the first capture. Its theme update still runs.
    transition.ready.catch((error) => {
      if (error.name !== "AbortError") console.warn(error);
    });
  }

  button.addEventListener("click", () => {
    savedTheme = (savedTheme || root.dataset.theme) === "light" ? "dark" : "light";
    switchTheme(savedTheme);
    try {
      localStorage.setItem("theme", savedTheme);
    } catch {
      // The selected theme remains active on this page.
    }
  });
});
