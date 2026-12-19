import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.GITHUB_USER || "shinmenxd";
const TOKEN = process.env.GITHUB_TOKEN || "";

const PROFILE = {
  displayName: "Alok Choudhary",
  handle: `@${USERNAME}`,
  wordmark: "SHINMEN",
  rows: [
    ["role", "B.Tech @ IISER Bhopal · ML, Speech AI & Quant"],
    ["now", "Research Consultant @ WorldQuant BRAIN"],
    ["stack", "Python · PyTorch · LightGBM · SQL · ace_lib"],
    ["base", "Bhopal, India"],
  ],
};

const THEMES = {
  dark: {
    bg: "#131117",
    card: "#18151e",
    border: "#2c2735",
    text: "#ece8f3",
    muted: "#8e86a0",
    accent: "#9c87d0",
    accent2: "#e8c3a5",
    grid: "#221e2b",
    barBg: "#231f2b",
  },
  light: {
    bg: "#faf9fc",
    card: "#ffffff",
    border: "#e3deec",
    text: "#17151c",
    muted: "#6b637a",
    accent: "#5f4b94",
    accent2: "#b07f5f",
    grid: "#ece8f3",
    barBg: "#efecf5",
  },
};

const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
};

const FONT_STACK = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace";

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderPixelWordmark(word, theme, startX, startY) {
  const cell = 5;
  const gap = 2;
  const step = cell + gap;
  const charGap = 7;
  let cx = startX;
  const rects = [];

  for (const ch of word.toUpperCase()) {
    const glyph = FONT[ch];
    if (!glyph) {
      cx += 3 * step;
      continue;
    }
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < glyph[r].length; c++) {
        if (glyph[r][c] === "1") {
          const delay = ((r + c) * 0.03).toFixed(2);
          const fill = r < 2 ? theme.accent2 : theme.accent;
          rects.push(
            `<rect x="${cx + c * step}" y="${startY + r * step}" width="${cell}" height="${cell}" rx="1.5" fill="${fill}" style="animation: in 0.4s ease ${delay}s both"/>`
          );
        }
      }
    }
    cx += 5 * step - gap + charGap;
  }
  return rects.join("\n    ");
}

function renderHeader(theme) {
  const w = 1000;
  const h = 240;
  const dots = [];
  for (let x = 24; x < 316; x += 16) {
    for (let y = 24; y < h - 20; y += 16) {
      dots.push(`<circle cx="${x}" cy="${y}" r="1" fill="${theme.grid}"/>`);
    }
  }

  const wordmark = renderPixelWordmark(PROFILE.wordmark, theme, 28, 96);

  const infoX = 360;
  const rowsSvg = PROFILE.rows
    .map(([k, v], i) => {
      const y = 104 + i * 32;
      return `
    <text x="${infoX}" y="${y}" font-size="16" fill="${theme.accent}" font-family="${FONT_STACK}">${esc(k.padEnd(6, " "))} ::</text>
    <text x="${infoX + 98}" y="${y}" font-size="16" fill="${theme.text}" font-family="${FONT_STACK}">${esc(v)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(PROFILE.displayName)} (${esc(PROFILE.handle)})">
  <style>
    @keyframes in {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
  <rect width="${w}" height="${h}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>
  <g>${dots.join("")}</g>
  <g>
    ${wordmark}
  </g>
  <line x1="330" y1="28" x2="330" y2="${h - 28}" stroke="${theme.border}" stroke-dasharray="3 4"/>
  <text x="${infoX}" y="62" font-size="26" font-weight="700" fill="${theme.text}" font-family="${FONT_STACK}">${esc(PROFILE.displayName)} <tspan font-size="17" font-weight="400" fill="${theme.accent2}">${esc(PROFILE.handle)}</tspan></text>
  ${rowsSvg}
</svg>`;
}

function renderTelemetry(theme, stats) {
  const w = 470;
  const h = 230;
  const rows = [
    ["commits (1y)", String(stats.commits)],
    ["contributions (1y)", String(stats.contributions)],
    ["public repos", String(stats.publicRepos)],
    ["stars earned", String(stats.stars)],
    ["pull requests", String(stats.prs)],
    ["streak (cur / max)", `${stats.curStreak}d / ${stats.maxStreak}d`],
  ];

  const rowsSvg = rows
    .map(([label, val], i) => {
      const y = 62 + i * 21;
      return `
  <text x="20" y="${y}" font-size="12" fill="${theme.muted}" font-family="${FONT_STACK}">${esc(label)}</text>
  <text x="${w - 20}" y="${y}" font-size="12" font-weight="600" text-anchor="end" fill="${theme.text}" font-family="${FONT_STACK}">${esc(val)}</text>`;
    })
    .join("");

  const pulse = stats.pulse28;
  const maxVal = Math.max(1, ...pulse);
  const barW = 11;
  const gap = 4.3;
  const startX = 20;
  const baseY = 212;
  const bars = pulse
    .map((v, idx) => {
      const bh = Math.max(3, Math.round((v / maxVal) * 26));
      const x = (startX + idx * (barW + gap)).toFixed(1);
      const y = baseY - bh;
      const fill = v === 0 ? theme.barBg : v >= maxVal * 0.7 ? theme.accent2 : theme.accent;
      return `<rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="2" fill="${fill}"/>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="GitHub telemetry for ${esc(USERNAME)}">
  <rect width="${w}" height="${h}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>
  <text x="20" y="32" font-size="12.5" font-weight="600" fill="${theme.accent}" font-family="${FONT_STACK}">$ git log --shortstat <tspan fill="${theme.accent2}">${esc(PROFILE.handle)}</tspan></text>
  <line x1="20" y1="44" x2="${w - 20}" y2="44" stroke="${theme.border}"/>
  ${rowsSvg}
  <text x="20" y="182" font-size="11" fill="${theme.muted}" font-family="${FONT_STACK}">28-day pulse</text>
  <g>${bars}</g>
</svg>`;
}

function renderLanguages(theme, langs, syncedUtc) {
  const w = 470;
  const h = 230;
  const top = langs.slice(0, 6);
  const barMaxW = 240;

  const rowsSvg = top
    .map((lang, i) => {
      const y = 66 + i * 24;
      const fillW = Math.max(4, Math.round((lang.pct / 100) * barMaxW));
      const barFill = i === 0 ? theme.accent2 : theme.accent;
      return `
  <text x="20" y="${y}" font-size="12" fill="${theme.text}" font-family="${FONT_STACK}">${esc(lang.name)}</text>
  <rect x="130" y="${y - 9}" width="${barMaxW}" height="8" rx="4" fill="${theme.barBg}"/>
  <rect x="130" y="${y - 9}" width="${fillW}" height="8" rx="4" fill="${barFill}"/>
  <text x="${w - 20}" y="${y}" font-size="12" text-anchor="end" fill="${theme.muted}" font-family="${FONT_STACK}">${lang.pct.toFixed(1)}%</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Top languages for ${esc(USERNAME)}">
  <rect width="${w}" height="${h}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>
  <text x="20" y="32" font-size="12.5" font-weight="600" fill="${theme.accent}" font-family="${FONT_STACK}">$ tokei --sort bytes <tspan fill="${theme.accent2}">top languages</tspan></text>
  <line x1="20" y1="44" x2="${w - 20}" y2="44" stroke="${theme.border}"/>
  ${rowsSvg}
  <text x="${w - 20}" y="214" font-size="10.5" text-anchor="end" fill="${theme.muted}" font-family="${FONT_STACK}">synced ${esc(syncedUtc)}</text>
</svg>`;
}

function computeStreaks(days) {
  let maxStreak = 0;
  let cur = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      cur++;
      if (cur > maxStreak) maxStreak = cur;
    } else {
      cur = 0;
    }
  }
  let curStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) curStreak++;
    else if (i === days.length - 1) continue;
    else break;
  }
  return { curStreak, maxStreak };
}

async function fetchStats() {
  if (!TOKEN) {
    return {
      stats: {
        commits: 0,
        contributions: 0,
        publicRepos: 2,
        stars: 0,
        prs: 0,
        curStreak: 0,
        maxStreak: 0,
        pulse28: Array(28).fill(0),
      },
      langs: [{ name: "TypeScript", pct: 100.0 }],
    };
  }

  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
              }
            }
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
          totalCount
          nodes {
            stargazerCount
            languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node { name }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": `${USERNAME}-profile-generator`,
    },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL error: ${res.status} ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  const user = json.data.user;
  const cc = user.contributionsCollection;
  const days = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  const { curStreak, maxStreak } = computeStreaks(days);
  const pulse28 = days.slice(-28).map((d) => d.contributionCount);

  const repos = user.repositories.nodes;
  const stars = repos.reduce((sum, r) => sum + r.stargazerCount, 0);

  const langTotals = new Map();
  let totalBytes = 0;
  for (const repo of repos) {
    for (const edge of repo.languages.edges) {
      const prev = langTotals.get(edge.node.name) || 0;
      langTotals.set(edge.node.name, prev + edge.size);
      totalBytes += edge.size;
    }
  }

  const langs = [...langTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      pct: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
    }));

  return {
    stats: {
      commits: cc.totalCommitContributions,
      contributions: cc.contributionCalendar.totalContributions,
      publicRepos: user.repositories.totalCount,
      stars,
      prs: cc.totalPullRequestContributions,
      curStreak,
      maxStreak,
      pulse28,
    },
    langs: langs.length ? langs : [{ name: "TypeScript", pct: 100.0 }],
  };
}

async function main() {
  const { stats, langs } = await fetchStats();
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}`;
  const syncedUtc = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())} UTC`;

  const assetsDir = path.resolve("assets");
  fs.mkdirSync(assetsDir, { recursive: true });

  for (const [mode, theme] of Object.entries(THEMES)) {
    fs.writeFileSync(path.join(assetsDir, `header-${mode}.svg`), renderHeader(theme));
    fs.writeFileSync(path.join(assetsDir, `telemetry-${mode}.svg`), renderTelemetry(theme, stats));
    fs.writeFileSync(path.join(assetsDir, `languages-${mode}.svg`), renderLanguages(theme, langs, syncedUtc));
  }

  const readmePath = path.resolve("README.md");
  if (fs.existsSync(readmePath)) {
    const raw = fs.readFileSync(readmePath, "utf8");
    const updated = raw.replace(/\?v=\d{12}/g, `?v=${stamp}`);
    fs.writeFileSync(readmePath, updated);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
