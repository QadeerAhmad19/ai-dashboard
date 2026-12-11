import { useEffect, useMemo, useState } from "react";
import {
  LineChart, Line, BarChart, Bar, Cell, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ZAxis, Legend,
} from "recharts";
import AboutView from "./AboutView.jsx";
import { MapContainer, GeoJSON } from "react-leaflet";
import { LayoutDashboard, FlaskConical, Globe2, Coins, Cpu, Info } from "lucide-react";
import { OWID, WB_INDICATORS, wbCountries, wbIndicator, owid, latestByCountry, fmt } from "./data.js";

const GEO = "https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json";
const C = { ink: "#1b2b44", teal: "#0e7c86", amber: "#d98e04", grid: "#e5e9f0", text: "#64748b" };
const AX = { tick: { fontSize: 12, fill: C.text }, axisLine: false, tickLine: false };
const TIP = { contentStyle: { border: "1px solid #e2e8f0", borderRadius: 6, fontSize: 12, boxShadow: "none" } };
const isCountry = (d) => d.code && !d.code.startsWith("OWID_");

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "research", label: "AI research", icon: FlaskConical },
  { id: "map", label: "World map", icon: Globe2 },
  { id: "economy", label: "Economy and AI", icon: Coins },
  { id: "tech", label: "Adoption and compute", icon: Cpu },
  { id: "about", label: "About the project", icon: Info },
];

const Panel = ({ title, note, children, className = "" }) => (
  <section className={`rounded-lg border border-slate-200 bg-white ${className}`}>
    <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-semibold">{title}</h2>
    <div className="p-5">{children}</div>
    {note && <p className="border-t border-slate-100 px-5 py-2.5 text-xs leading-relaxed text-slate-500">{note}</p>}
  </section>
);
const Empty = ({ err, h = 260 }) => (
  <div style={{ height: h }} className="flex items-center justify-center text-sm text-slate-400">
    {err ? "This dataset could not be loaded. Check the source slug in src/data.js." : "Loading data…"}
  </div>
);
const Stat = ({ label, value, hint }) => (
  <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
    <div className="text-xs text-slate-500">{label}</div>
    <div className="mt-1 text-3xl font-semibold tracking-tight">{value}</div>
    <div className="mt-1 truncate text-xs text-slate-400">{hint}</div>
  </div>
);

export default function App() {
  const [view, setView] = useState("dashboard");
  const [d, setD] = useState({});
  const [errs, setErrs] = useState({});
  const [geo, setGeo] = useState(null);
  const [year, setYear] = useState(2022);
  const [country, setCountry] = useState("USA");
  const [mapInd, setMapInd] = useState("internet");

  useEffect(() => {
    const set = (k) => (v) => setD((p) => ({ ...p, [k]: v }));
    const fail = (k) => () => setErrs((p) => ({ ...p, [k]: true }));
    fetch(GEO).then((r) => r.json()).then(setGeo).catch(fail("geo"));
    owid(OWID.publications).then(set("pubs")).catch(fail("pubs"));
    wbCountries().then((c) => {
      set("countries")(c);
      Object.entries(WB_INDICATORS).forEach(([k, v]) => wbIndicator(v.code, c).then(set(k)).catch(fail(k)));
    }).catch(() => ["gdp", "internet", "rd", "pop"].forEach((k) => fail(k)()));
  }, []);

  useEffect(() => {
    if (view !== "tech") return;
    const set = (k) => (v) => setD((p) => ({ ...p, [k]: v }));
    const fail = (k) => () => setErrs((p) => ({ ...p, [k]: true }));
    if (!d.adoption && !errs.adoption) owid(OWID.adoption).then(set("adoption")).catch(fail("adoption"));
    if (!d.compute && !errs.compute) owid(OWID.compute).then(set("compute")).catch(fail("compute"));
  }, [view]);

  const names = d.countries || {};
  const options = Object.entries(names).sort((a, b) => a[1].localeCompare(b[1]));
  const cName = names[country] || country;
  const pubsC = useMemo(() => (d.pubs || []).filter(isCountry), [d.pubs]);

  const trend = useMemo(() => {
    if (!d.pubs) return [];
    const world = d.pubs.filter((x) => x.entity === "World");
    const sel = d.pubs.filter((x) => x.code === country);
    return [...new Set(d.pubs.map((x) => x.year))].sort().map((y) => ({
      year: y, World: world.find((x) => x.year === y)?.value, [cName]: sel.find((x) => x.year === y)?.value,
    }));
  }, [d.pubs, country, cName]);

  const top10 = useMemo(() => Object.values(latestByCountry(pubsC, year, "code"))
    .sort((a, b) => b.value - a.value).slice(0, 10).map((x) => ({ name: x.entity, code: x.code, value: x.value })), [pubsC, year]);

  const scatterFor = (key) => {
    if (!d[key] || !pubsC.length) return [];
    const g = latestByCountry(d[key], year), p = latestByCountry(pubsC, year, "code");
    return Object.values(p).filter((x) => g[x.code] && x.value > 0)
      .map((x) => ({ name: x.entity, code: x.code, x: g[x.code].value, y: x.value }));
  };
  const sGdp = useMemo(() => scatterFor("gdp"), [d.gdp, pubsC, year]);
  const sNet = useMemo(() => scatterFor("internet"), [d.internet, pubsC, year]);

  const mapVals = useMemo(() => (d[mapInd] ? latestByCountry(d[mapInd], year) : {}), [d, mapInd, year]);
  const mapMax = Math.max(1, ...Object.values(mapVals).map((x) => x.value));
  const colour = (v) => (v == null ? "#cbd5e1" : `hsl(186 75% ${90 - 58 * Math.sqrt(v / mapMax)}%)`);

  const last = (k) => trend.filter((t) => t.year <= year && t[k] != null).at(-1)?.[k];
  const aEnt = d.adoption?.some((x) => x.entity === "World") ? "World" : d.adoption?.[0]?.entity;
  const adoption = (d.adoption || []).filter((x) => x.entity === aEnt);
  
  const compute = useMemo(() => {
    const best = {};
    (d.compute || []).forEach((x) => {
      if (x.value > 0 && (!best[x.year] || x.value > best[x.year])) best[x.year] = x.value;
    });
    return Object.entries(best).map(([year, value]) => ({ year: +year, value })).sort((a, b) => a.year - b.year);
  }, [d.compute]);

  const rd = (d.rd || []).filter((x) => x.iso3 === country).sort((a, b) => a.year - b.year);

  const lineChart = !d.pubs ? <Empty err={errs.pubs} h={300} /> : (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={trend}>
        <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="year" {...AX} /><YAxis tickFormatter={fmt} width={50} {...AX} />
        <Tooltip formatter={fmt} {...TIP} /><Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
        <Line dataKey="World" stroke={C.ink} strokeWidth={2} dot={false} connectNulls />
        <Line dataKey={cName} stroke={C.amber} strokeWidth={2} dot={false} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );

  const barChart = !top10.length ? <Empty err={errs.pubs} h={320} /> : (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={top10} layout="vertical" margin={{ left: 30 }}>
        <CartesianGrid horizontal={false} stroke={C.grid} /><XAxis type="number" tickFormatter={fmt} {...AX} />
        <YAxis type="category" dataKey="name" width={110} {...AX} /><Tooltip formatter={fmt} cursor={{ fill: "#f1f5f9" }} {...TIP} />
        <Bar dataKey="value" name="Publications" radius={[0, 3, 3, 0]}>
          {top10.map((r) => <Cell key={r.code} fill={r.code === country ? C.amber : C.teal} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  const mapChart = (h) => !geo ? <Empty err={errs.geo} h={h} /> : (
    <>
      <MapContainer center={[22, 10]} zoom={1} minZoom={1} scrollWheelZoom={false} style={{ height: h }}>
        <GeoJSON key={mapInd + year + Object.keys(mapVals).length} data={geo}
          style={(f) => ({ fillColor: colour(mapVals[f.id]?.value), fillOpacity: 1, weight: 0.6, color: "#fff" })}
          onEachFeature={(f, l) => l.bindTooltip(`${f.properties.name}: ${fmt(mapVals[f.id]?.value)}`)} />
      </MapContainer>
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <span>0</span><div className="h-2 w-40 rounded" style={{ background: `linear-gradient(90deg, ${colour(0)}, ${colour(mapMax)})` }} />
        <span>{fmt(mapMax)}</span><span className="ml-3 inline-block h-2 w-2 rounded-sm bg-slate-300" /> No data
      </div>
    </>
  );

  const ScatterTip = ({ active, payload }) => active && payload?.length ? (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs">
      <div className="font-semibold">{payload[0].payload.name}</div>
      <div>{payload[0].name}: {fmt(payload[0].payload.x)}</div><div>Publications: {fmt(payload[0].payload.y)}</div>
    </div>) : null;
  const scatter = (data, xLabel, log, err) => !data.length ? <Empty err={err} h={340} /> : (
    <ResponsiveContainer width="100%" height={340}>
      <ScatterChart margin={{ left: 10 }}>
        <CartesianGrid stroke={C.grid} />
        <XAxis dataKey="x" name={xLabel} type="number" scale={log ? "log" : "auto"} domain={["auto", "auto"]} tickFormatter={fmt} {...AX} />
        <YAxis dataKey="y" name="Publications" type="number" scale="log" domain={["auto", "auto"]} tickFormatter={fmt} width={50} {...AX} />
        <ZAxis range={[48, 48]} /><Tooltip content={<ScatterTip />} />
        <Scatter data={data.filter((r) => r.code !== country)} fill={C.teal} fillOpacity={0.55} />
        <Scatter data={data.filter((r) => r.code === country)} fill={C.amber} />
      </ScatterChart>
    </ResponsiveContainer>
  );

  const adoptionChart = !adoption.length ? <Empty err={errs.adoption} /> : (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={adoption}>
        <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="year" {...AX} /><YAxis unit="%" {...AX} />
        <Tooltip {...TIP} /><Line dataKey="value" name="Share of companies" stroke={C.teal} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
  const computeChart = !compute.length ? <Empty err={errs.compute} /> : (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={compute}>
        <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="year" {...AX} />
        <YAxis scale="log" domain={["auto", "auto"]} tickFormatter={(v) => v.toExponential(0)} width={50} {...AX} />
        <Tooltip formatter={(v) => v.toExponential(2)} {...TIP} />
        <Line dataKey="value" name="Largest training run" stroke={C.ink} strokeWidth={2} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
  const rdChart = !rd.length ? <Empty err={errs.rd} h={300} /> : (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={rd}>
        <CartesianGrid vertical={false} stroke={C.grid} /><XAxis dataKey="year" {...AX} /><YAxis unit="%" {...AX} />
        <Tooltip {...TIP} /><Line dataKey="value" name="R&D (% of GDP)" stroke={C.amber} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );

  const views = {
    dashboard: (
      <>
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <Stat label="Global AI publications" value={fmt(last("World"))} hint={`Up to ${year}`} />
          <Stat label={`${cName} AI publications`} value={fmt(last(cName))} hint={`Up to ${year}`} />
          <Stat label="Countries with data" value={new Set(pubsC.map((x) => x.code)).size || "–"} hint="AI publications dataset" />
          <Stat label="Latest data year" value={d.pubs ? Math.max(...d.pubs.map((x) => x.year)) : "–"} hint="Our World in Data" />
        </div>
        <Panel title="AI research publications over time" note="Global total compared with the selected country.">{lineChart}</Panel>
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={`Top 10 countries by AI publications, ${year}`}>{barChart}</Panel>
          <Panel title={`${WB_INDICATORS[mapInd].label}, ${year}`}>{mapChart(320)}</Panel>
        </div>
      </>
    ),
    research: (
      <>
        <Panel title="AI research publications over time">{lineChart}</Panel>
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={`Top 10 countries, ${year}`} note="The selected country is highlighted in amber when it is in the top 10.">{barChart}</Panel>
          <Panel title={`R&D spending in ${cName}`} note="Percent of GDP, World Bank. Some countries have gaps.">{rdChart}</Panel>
        </div>
      </>
    ),
    map: (
      <Panel title={`${WB_INDICATORS[mapInd].label}, ${year}`} note="Shows the latest value available up to the selected year. Change the indicator in the top bar.">{mapChart(520)}</Panel>
    ),
    economy: (
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`GDP per capita and AI publications, ${year}`} note="Each dot is a country, on log scales. A visible pattern does not show cause: large countries publish more regardless of income.">{scatter(sGdp, "GDP per capita", true, errs.gdp || errs.pubs)}</Panel>
        <Panel title={`Internet use and AI publications, ${year}`} note="Internet users as a share of population. Reporting years differ between the two sources.">{scatter(sNet, "Internet users (%)", false, errs.internet || errs.pubs)}</Panel>
      </div>
    ),
    tech: (
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Share of businesses using AI" note={aEnt ? `Series shown: ${aEnt}` : ""}>{adoptionChart}</Panel>
        <Panel title="Training computation of notable AI systems" note="Log scale. Each dot is one notable system.">{computeChart}</Panel>
      </div>
    ),
    about: <AboutView />,
  };

  const current = NAV.find((n) => n.id === view);
  return (
    <div className="min-h-screen lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-[2000] hidden w-60 flex-col bg-[#0f1b2d] text-slate-300 lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <div className="text-base font-semibold text-white">AI Atlas</div>
          <div className="mt-0.5 text-xs text-slate-400">Global AI development and adoption</div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setView(id)} aria-current={view === id}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${view === id ? "bg-white/10 text-white" : "hover:bg-white/5"}`}>
              <Icon size={17} className={view === id ? "text-teal-300" : ""} />{label}
            </button>
          ))}
        </nav>
        <div className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-slate-400">
          Data: Our World in Data and World Bank Open Data
        </div>
      </aside>

      <header className="sticky top-0 z-[1500] border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
          <h1 className="mr-auto text-lg font-semibold">{current.label}</h1>
          <label className="flex items-center gap-2 text-sm text-slate-600">Country
            <select className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm" value={country} onChange={(e) => setCountry(e.target.value)}>
              {options.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600">Year <span className="w-10 font-medium text-slate-900">{year}</span>
            <input type="range" min="2005" max="2024" value={year} onChange={(e) => setYear(+e.target.value)} />
          </label>
          {["dashboard", "map"].includes(view) && (
            <label className="flex items-center gap-2 text-sm text-slate-600">Map
              <select className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm" value={mapInd} onChange={(e) => setMapInd(e.target.value)}>
                {Object.entries(WB_INDICATORS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </label>
          )}
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden">
          {NAV.map(({ id, label }) => (
            <button key={id} onClick={() => setView(id)}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${view === id ? "bg-[#0f1b2d] text-white" : "text-slate-600"}`}>{label}</button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">{views[view]}</main>
    </div>
  );
}
