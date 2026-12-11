// ---- Our World in Data slugs (check these on ourworldindata.org if a panel shows "no data") ----
export const OWID = {
  publications: "annual-scholarly-publications-on-artificial-intelligence",
  adoption: "share-companies-using-ai",
  compute: "artificial-intelligence-training-computation",
};

// ---- World Bank ----
const WB = "https://api.worldbank.org/v2";
export const WB_INDICATORS = {
  gdp: { code: "NY.GDP.PCAP.CD", label: "GDP per capita (US$)" },
  internet: { code: "IT.NET.USER.ZS", label: "Internet users (% of population)" },
  rd: { code: "GB.XPD.RSDV.GD.ZS", label: "R&D expenditure (% of GDP)" },
  pop: { code: "SP.POP.TOTL", label: "Population" },
};

export async function wbCountries() {
  const r = await (await fetch(`${WB}/country?format=json&per_page=400`)).json();
  const map = {};
  r[1].forEach((c) => { if (c.region.id !== "NA") map[c.id] = c.name; }); // drops aggregates
  return map;
}

export async function wbIndicator(code, countries) {
  const url = `${WB}/country/all/indicator/${code}?date=2000:2025&format=json&per_page=20000`;
  const r = await (await fetch(url)).json();
  return (r[1] || [])
    .filter((d) => d.value != null && countries[d.countryiso3code])
    .map((d) => ({ iso3: d.countryiso3code, name: d.country.value, year: +d.date, value: d.value }));
}

// ---- OWID CSV ----
function splitLine(l) {
  if (!l.includes('"')) return l.split(","); // fast path
  const out = []; let cur = "", q = false;
  for (const ch of l) {
    if (ch === '"') q = !q;
    else if (ch === "," && !q) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out;
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const out = [];
  for (let i = 1; i < lines.length; i++) {
    const r = splitLine(lines[i]);
    const year = parseInt(String(r[2]).slice(0, 4), 10); // handles "2017" and "2017-06-12"
    const value = r[3] === "" || r[3] == null ? null : +r[3];
    if (!isNaN(year) && value != null && !isNaN(value)) out.push({ entity: r[0], code: r[1], year, value });
  }
  return out;
}

async function fetchText(url, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error(String(r.status));
    return await r.text();
  } finally { clearTimeout(t); }
}

const cache = new Map(); // one request per dataset, reused afterwards
async function load(slug) {
  let text;
  try {
    text = await fetchText(`https://ourworldindata.org/grapher/${slug}.csv?useColumnShortNames=true`, 6000);
  } catch {
    text = await fetchText(`/api/owid?slug=${slug}`, 15000); // Vercel proxy fallback
  }
  return parseCsv(text);
}
export function owid(slug) {
  if (!cache.has(slug)) cache.set(slug, load(slug).catch((e) => { cache.delete(slug); throw e; }));
  return cache.get(slug);
}

// latest value at or before `year` for each country
export function latestByCountry(rows, year, key = "iso3") {
  const out = {};
  rows.forEach((d) => {
    if (d.year <= year && (!out[d[key]] || d.year > out[d[key]].year)) out[d[key]] = d;
  });
  return out;
}

export const fmt = (n) =>
  n == null ? "–" : Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(1) + "B" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + "M"
  : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(1) + "K" : Number(n.toFixed(2)).toLocaleString();