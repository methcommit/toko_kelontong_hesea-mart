const CATEGORY_THEMES = {
  gas: {
    bg: "#ecfdf5",
    accent: "#16a34a",
    secondary: "#bbf7d0",
    label: "GAS LPG",
    icon: `
      <rect x="92" y="74" width="56" height="76" rx="22" fill="#16a34a" />
      <rect x="104" y="60" width="32" height="16" rx="5" fill="#15803d" />
      <rect x="114" y="54" width="12" height="8" rx="2" fill="#fbbf24" />
      <rect x="92" y="106" width="56" height="10" fill="#dc2626" />
    `,
  },
  galon: {
    bg: "#eff6ff",
    accent: "#2563eb",
    secondary: "#bfdbfe",
    label: "AIR GALON",
    icon: `
      <rect x="90" y="78" width="60" height="74" rx="14" fill="#3b82f6" />
      <path d="M104 78L110 62H130L136 78H104Z" fill="#60a5fa" />
      <rect x="112" y="54" width="16" height="9" rx="2" fill="#1d4ed8" />
      <line x1="92" y1="102" x2="148" y2="102" stroke="#dbeafe" stroke-width="4" />
      <line x1="92" y1="126" x2="148" y2="126" stroke="#dbeafe" stroke-width="4" />
    `,
  },
  beras: {
    bg: "#fefce8",
    accent: "#ca8a04",
    secondary: "#fef08a",
    label: "BERAS & SEMBAKO",
    icon: `
      <path d="M86 72C86 66 92 62 100 62H140C148 62 154 66 154 72L158 144C158 150 152 154 144 154H96C88 154 82 150 82 144L86 72Z" fill="#eab308" />
      <rect x="94" y="88" width="52" height="36" rx="8" fill="#ffffff" />
      <circle cx="120" cy="106" r="10" fill="#16a34a" />
    `,
  },
  minyak: {
    bg: "#fffbeb",
    accent: "#d97706",
    secondary: "#fde68a",
    label: "MINYAK GORENG",
    icon: `
      <path d="M84 94C84 82 94 74 106 74H134C146 74 156 82 156 94L152 146C152 151 147 154 142 154H98C93 154 88 151 88 146L84 94Z" fill="#f59e0b" />
      <path d="M120 92C120 92 108 109 108 118C108 125 113.5 130 120 130C126.5 130 132 125 132 118C132 109 120 92 120 92Z" fill="#fef3c7" />
    `,
  },
  telur: {
    bg: "#fff7ed",
    accent: "#ea580c",
    secondary: "#fed7aa",
    label: "TELUR",
    icon: `
      <ellipse cx="104" cy="112" rx="22" ry="28" fill="#fdba74" />
      <ellipse cx="136" cy="116" rx="22" ry="28" fill="#fb923c" />
    `,
  },
  mie: {
    bg: "#fef2f2",
    accent: "#dc2626",
    secondary: "#fecaca",
    label: "MI INSTAN",
    icon: `
      <rect x="82" y="76" width="76" height="72" rx="10" fill="#ef4444" />
      <path d="M94 104Q107 94 120 104T146 104" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round" />
      <path d="M94 118Q107 108 120 118T146 118" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round" />
      <path d="M94 132Q107 122 120 132T146 132" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round" />
    `,
  },
  snack: {
    bg: "#faf5ff",
    accent: "#9333ea",
    secondary: "#e9d5ff",
    label: "MAKANAN RINGAN",
    icon: `
      <rect x="88" y="68" width="64" height="84" rx="10" fill="#a855f7" />
      <circle cx="120" cy="110" r="20" fill="#f3e8ff" />
      <path d="M112 110L118 116L130 103" stroke="#7e22ce" stroke-width="4" fill="none" stroke-linecap="round" />
    `,
  },
  rokok: {
    bg: "#f8fafc",
    accent: "#475569",
    secondary: "#cbd5e1",
    label: "ROKOK",
    icon: `
      <rect x="94" y="66" width="52" height="86" rx="8" fill="#334155" />
      <rect x="94" y="66" width="52" height="24" rx="8" fill="#94a3b8" />
      <rect x="104" y="104" width="32" height="16" rx="3" fill="#f8fafc" />
    `,
  },
  atk: {
    bg: "#f0fdfa",
    accent: "#0d9488",
    secondary: "#99f6e4",
    label: "ALAT TULIS",
    icon: `
      <rect x="88" y="66" width="54" height="84" rx="8" fill="#14b8a6" />
      <rect x="98" y="80" width="34" height="6" rx="3" fill="#ffffff" />
      <rect x="98" y="94" width="26" height="6" rx="3" fill="#ffffff" />
      <path d="M148 76L156 84L132 134L122 136L124 126L148 76Z" fill="#f59e0b" />
    `,
  },
  default: {
    bg: "#f0fdf4",
    accent: "#16a34a",
    secondary: "#bbf7d0",
    label: "KEBUTUHAN HARIAN",
    icon: `
      <rect x="84" y="82" width="72" height="64" rx="12" fill="#16a34a" />
      <path d="M98 82L108 62H132L142 82" stroke="#15803d" stroke-width="5" fill="none" stroke-linecap="round" />
      <circle cx="120" cy="114" r="14" fill="#ffffff" />
    `,
  },
};

function detectTheme(productName = "", category = "") {
  const text = `${productName} ${category}`.toLowerCase();
  if (text.includes("lpg") || text.includes("gas") || text.includes("tabung"))
    return CATEGORY_THEMES.gas;
  if (text.includes("galon") || text.includes("aqua") || text.includes("air mineral"))
    return CATEGORY_THEMES.galon;
  if (
    text.includes("beras") ||
    text.includes("gula") ||
    text.includes("tepung") ||
    text.includes("sembako")
  )
    return CATEGORY_THEMES.beras;
  if (text.includes("minyak")) return CATEGORY_THEMES.minyak;
  if (text.includes("telur")) return CATEGORY_THEMES.telur;
  if (
    text.includes("mi ") ||
    text.includes("mie") ||
    text.includes("indomie") ||
    text.includes("sedap")
  )
    return CATEGORY_THEMES.mie;
  if (
    text.includes("rokok") ||
    text.includes("sampoerna") ||
    text.includes("surya") ||
    text.includes("gudang")
  )
    return CATEGORY_THEMES.rokok;
  if (
    text.includes("snack") ||
    text.includes("roti") ||
    text.includes("biskuit") ||
    text.includes("jajan") ||
    text.includes("ringan")
  )
    return CATEGORY_THEMES.snack;
  if (
    text.includes("tulis") ||
    text.includes("buku") ||
    text.includes("pulpen") ||
    text.includes("pena") ||
    text.includes("atk")
  )
    return CATEGORY_THEMES.atk;
  return CATEGORY_THEMES.default;
}

function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateProductSVG(productName = "Produk", category = "") {
  const theme = detectTheme(productName, category);
  const shortTitle = String(productName || "Hesea Mart").slice(0, 22);
  const badgeLabel = category
    ? String(category).toUpperCase().slice(0, 20)
    : theme.label;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 220" width="240" height="220" role="img" aria-label="${escapeXml(productName)}">
      <rect width="240" height="220" rx="18" fill="${theme.bg}" />
      <circle cx="120" cy="106" r="64" fill="${theme.secondary}" opacity="0.55" />
      ${theme.icon}
      <rect x="24" y="168" width="192" height="36" rx="10" fill="#ffffff" opacity="0.92" />
      <text x="120" y="184" text-anchor="middle" font-family="'Segoe UI', sans-serif" font-size="11" font-weight="800" fill="#0f172a">
        ${escapeXml(shortTitle)}
      </text>
      <text x="120" y="197" text-anchor="middle" font-family="'Segoe UI', sans-serif" font-size="9" font-weight="700" fill="${theme.accent}">
        ${escapeXml(badgeLabel)}
      </text>
    </svg>
  `.trim();
}

export function generateProductDataURI(productName = "Produk", category = "") {
  const svg = generateProductSVG(productName, category);
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
