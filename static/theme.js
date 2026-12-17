(() => {
  const root = document.documentElement;
  const storageKey = "site-theme";

  try {
    if (localStorage.getItem(storageKey) === "dark") {
      root.dataset.theme = "dark";
    }
  } catch {
    // The toggle still works when storage is unavailable.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const control = document.getElementById("theme-control");
    if (!control) return;

    const toggle = control.querySelector("button");
    const updateLabel = () => {
      toggle.textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode";
    };

    toggle.addEventListener("click", () => {
      const theme = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = theme;
      updateLabel();

      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // The current page has already applied the theme.
      }
    });

    updateLabel();
    control.hidden = false;
  });
})();
