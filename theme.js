(function () {
  var MODE_KEY = "portfolio-theme-mode";
  var PALETTE_KEY = "portfolio-custom-palette";
  var LEGACY_COLOR_KEY = "portfolio-custom-color";

  var DEFAULT_MODE = "dark";

  var DEFAULT_PALETTE = {
    bg: "#0c0d10",
    surface: "#14161c",
    border: "#2a2d36",
    text: "#e8eaef",
    muted: "#8b919d",
    accent: "#34d399",
    btnBg: "#1a1c24",
    btnBgHover: "#22252f",
    btnPrimaryHoverBg: "#0f1a15",
  };

  var PALETTE_FIELDS = [
    { key: "bg", label: "Background" },
    { key: "surface", label: "Surface / cards" },
    { key: "border", label: "Border" },
    { key: "text", label: "Text" },
    { key: "muted", label: "Muted text" },
    { key: "accent", label: "Accent" },
    { key: "btnBg", label: "Button fill" },
    { key: "btnBgHover", label: "Button hover" },
    { key: "btnPrimaryHoverBg", label: "Primary hover bg" },
  ];

  var CSS_MAP = {
    bg: "--bg",
    surface: "--surface",
    border: "--border",
    text: "--text",
    muted: "--muted",
    accent: "--accent",
    btnBg: "--btn-bg",
    btnBgHover: "--btn-bg-hover",
    btnPrimaryHoverBg: "--btn-primary-hover-bg",
  };

  var CUSTOM_PROPS = [
    "--bg",
    "--surface",
    "--border",
    "--text",
    "--muted",
    "--accent",
    "--accent-muted",
    "--btn-bg",
    "--btn-bg-hover",
    "--btn-primary-hover-bg",
    "--shadow-card",
  ];

  var shell = document.getElementById("theme-shell");
  var trigger = document.getElementById("theme-menu-trigger");
  var panel = document.getElementById("theme-menu-panel");
  var triggerText = document.getElementById("theme-trigger-text");
  var customPanel = document.getElementById("theme-custom-panel");
  var paletteRoot = document.getElementById("theme-palette-root");
  var resetBtn = document.getElementById("theme-palette-reset");
  var optionButtons = shell
    ? shell.querySelectorAll(".theme-shell__item[data-theme-mode]")
    : [];

  if (!shell || !trigger || !panel || !paletteRoot) return;

  function normalizeHex(hex, fallback) {
    fallback = fallback || DEFAULT_PALETTE.accent;
    if (!hex || typeof hex !== "string") return fallback;
    var s = hex.trim();
    if (!/^#?[0-9a-fA-F]{6}$/.test(s)) return fallback;
    if (s[0] !== "#") s = "#" + s;
    return s.toLowerCase();
  }

  function hexToRgb(hex) {
    var h = normalizeHex(hex, "#000000").slice(1);
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }

  function relLuminance(rgb) {
    function lin(c) {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }
    var R = lin(rgb.r);
    var G = lin(rgb.g);
    var B = lin(rgb.b);
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  }

  function clonePalette(p) {
    var o = {};
    Object.keys(DEFAULT_PALETTE).forEach(function (k) {
      o[k] = p[k] != null ? p[k] : DEFAULT_PALETTE[k];
    });
    return o;
  }

  function loadPalette() {
    var base = {};
    Object.keys(DEFAULT_PALETTE).forEach(function (k) {
      base[k] = DEFAULT_PALETTE[k];
    });
    try {
      var raw = localStorage.getItem(PALETTE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          Object.keys(DEFAULT_PALETTE).forEach(function (k) {
            if (parsed[k]) base[k] = normalizeHex(parsed[k], DEFAULT_PALETTE[k]);
          });
          return base;
        }
      }
      var legacy = localStorage.getItem(LEGACY_COLOR_KEY);
      if (legacy) {
        base.accent = normalizeHex(legacy, DEFAULT_PALETTE.accent);
      }
    } catch (e) {}
    Object.keys(base).forEach(function (k) {
      base[k] = normalizeHex(base[k], DEFAULT_PALETTE[k]);
    });
    return base;
  }

  function savePalette(p) {
    try {
      localStorage.setItem(PALETTE_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  function clearCustomInline() {
    var st = document.documentElement.style;
    CUSTOM_PROPS.forEach(function (p) {
      st.removeProperty(p);
    });
    st.removeProperty("color-scheme");
  }

  function applyPaletteToDom(p) {
    var root = document.documentElement.style;
    var pal = clonePalette(p);
    Object.keys(CSS_MAP).forEach(function (k) {
      root.setProperty(CSS_MAP[k], pal[k]);
    });
    var ar = hexToRgb(pal.accent);
    root.setProperty(
      "--accent-muted",
      "rgba(" + ar.r + "," + ar.g + "," + ar.b + ",0.28)"
    );
    var L = relLuminance(hexToRgb(pal.bg));
    if (L > 0.45) {
      root.setProperty("--shadow-card", "0 1px 3px #0000000d");
      root.setProperty("color-scheme", "light");
    } else {
      root.setProperty("--shadow-card", "none");
      root.setProperty("color-scheme", "dark");
    }
  }

  var currentPalette = loadPalette();

  function syncPaletteInputs() {
    PALETTE_FIELDS.forEach(function (f) {
      var c = paletteRoot.querySelector('[data-palette-key="' + f.key + '"]');
      var h = paletteRoot.querySelector('[data-palette-hex="' + f.key + '"]');
      var v = currentPalette[f.key];
      if (c) c.value = v;
      if (h) h.value = v;
    });
  }

  function setPaletteKey(key, hex) {
    var fb = DEFAULT_PALETTE[key] || DEFAULT_PALETTE.accent;
    currentPalette[key] = normalizeHex(hex, fb);
    savePalette(currentPalette);
    applyPaletteToDom(currentPalette);
  }

  function buildPaletteRows() {
    paletteRoot.textContent = "";
    PALETTE_FIELDS.forEach(function (f) {
      var row = document.createElement("div");
      row.className = "theme-shell__palette-row";

      var lab = document.createElement("label");
      lab.setAttribute("for", "pal-" + f.key);
      lab.textContent = f.label;

      var inputs = document.createElement("div");
      inputs.className = "theme-shell__palette-inputs";

      var colorIn = document.createElement("input");
      colorIn.type = "color";
      colorIn.id = "pal-" + f.key;
      colorIn.setAttribute("data-palette-key", f.key);
      colorIn.setAttribute("aria-label", f.label + " color");

      var hexIn = document.createElement("input");
      hexIn.type = "text";
      hexIn.className = "theme-shell__hex";
      hexIn.spellcheck = false;
      hexIn.maxLength = 7;
      hexIn.setAttribute("data-palette-hex", f.key);
      hexIn.setAttribute("aria-label", f.label + " hex");

      colorIn.addEventListener("input", function () {
        setPaletteKey(f.key, colorIn.value);
        hexIn.value = currentPalette[f.key];
      });

      hexIn.addEventListener("change", function () {
        setPaletteKey(f.key, hexIn.value);
        colorIn.value = currentPalette[f.key];
      });
      hexIn.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          hexIn.blur();
          setPaletteKey(f.key, hexIn.value);
          colorIn.value = currentPalette[f.key];
        }
      });

      inputs.appendChild(colorIn);
      inputs.appendChild(hexIn);
      row.appendChild(lab);
      row.appendChild(inputs);
      paletteRoot.appendChild(row);
    });
    syncPaletteInputs();
  }

  function getMode() {
    var m = document.documentElement.getAttribute("data-theme");
    if (m === "light" || m === "custom") return m;
    return "dark";
  }

  function setMode(mode) {
    var m =
      mode === "light" || mode === "custom" || mode === "dark"
        ? mode
        : DEFAULT_MODE;
    document.documentElement.setAttribute("data-theme", m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch (e) {}

    if (m === "custom") {
      currentPalette = loadPalette();
      applyPaletteToDom(currentPalette);
      syncPaletteInputs();
    } else {
      clearCustomInline();
    }

    syncTriggerLabel();
    syncRadios();
    syncCustomPanel();
  }

  function syncTriggerLabel() {
    if (!triggerText) return;
    var labels = { dark: "Dark", light: "Light", custom: "Custom" };
    var mode = getMode();
    triggerText.textContent = labels[mode] || "Theme";
    trigger.setAttribute(
      "aria-label",
      "Theme: " + (labels[mode] || mode) + ". Open menu"
    );
  }

  function syncRadios() {
    var mode = getMode();
    optionButtons.forEach(function (btn) {
      var v = btn.getAttribute("data-theme-mode");
      var on = v === mode;
      btn.setAttribute("aria-checked", on ? "true" : "false");
      btn.classList.toggle("theme-shell__item--active", on);
    });
  }

  function syncCustomPanel() {
    if (!customPanel) return;
    var on = getMode() === "custom";
    customPanel.classList.toggle("theme-shell__custom--disabled", !on);
    paletteRoot.querySelectorAll("input").forEach(function (inp) {
      inp.disabled = !on;
    });
    if (resetBtn) resetBtn.disabled = !on;
  }

  function openPanel() {
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
  }

  function closePanel() {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  }

  function togglePanel() {
    if (panel.hidden) openPanel();
    else closePanel();
  }

  buildPaletteRows();

  if (getMode() === "custom") {
    applyPaletteToDom(currentPalette);
  } else {
    clearCustomInline();
  }
  syncTriggerLabel();
  syncRadios();
  syncCustomPanel();

  trigger.addEventListener("click", function (e) {
    e.stopPropagation();
    togglePanel();
  });

  optionButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var mode = btn.getAttribute("data-theme-mode");
      setMode(mode);
      if (mode !== "custom") closePanel();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      currentPalette = clonePalette(DEFAULT_PALETTE);
      savePalette(currentPalette);
      applyPaletteToDom(currentPalette);
      syncPaletteInputs();
    });
  }

  document.addEventListener("click", function (e) {
    if (!shell.contains(e.target)) closePanel();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanel();
  });

  panel.addEventListener("click", function (e) {
    e.stopPropagation();
  });
})();
