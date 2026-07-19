import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Plus, Trash2, X, Sparkles, TrendingDown, TrendingUp, Minus,
  Database, RefreshCw, ChevronRight, LayoutGrid, Radar, Globe, Loader2, Search, ExternalLink, Newspaper
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
  ComposedChart, Scatter, Cell, Bar, ReferenceDot, Area
} from "recharts";

/* ------------------------------------------------------------------ */
/* Design tokens + signature holo treatment                            */
/* ------------------------------------------------------------------ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.dd-root{
  --bg:#0C0D10; --surface:#15171C; --surface2:#1D2027;
  --ink:#F2F4F8; --dim:#8A91A0; --line:#262A33;
  --up:#22C55E; --down:#EF4444; --gold:#EAB308;
  background:var(--bg); color:var(--ink);
  font-family:'Inter',system-ui,sans-serif;
  min-height:100vh;
}
.dd-display{font-family:'Inter',system-ui,sans-serif; letter-spacing:-0.01em;}
.dd-mono{font-family:'Inter',system-ui,sans-serif; font-variant-numeric:tabular-nums; font-weight:600;}
.dd-surface{background:var(--surface); border:1px solid var(--line);}
.dd-surface2{background:var(--surface2);}
.dd-row{background:var(--surface);}
.dd-line{border-color:var(--line);}
.dd-dim{color:var(--dim);}
.dd-up{color:var(--up);} .dd-down{color:var(--down);}
.holo-text{color:#8B7BFF;}
.holo-bar{background:linear-gradient(90deg,#6D5DF6,#8B7BFF);}
.holo-chip{color:#fff;background:#6D5DF6;}
.dd-btn{transition:transform .08s ease, opacity .08s ease;}
.dd-btn:hover{transform:translateY(-1px);}
.dd-btn:active{transform:translateY(0);}
.dd-root :focus-visible{outline:2px solid #6D5DF6; outline-offset:2px; border-radius:6px;}
@media (prefers-reduced-motion: reduce){ .dd-btn{transition:none;} }
input.dd-in, select.dd-in{
  background:var(--surface2); border:1px solid var(--line); color:var(--ink);
  border-radius:10px; padding:8px 10px; font-size:14px; width:100%;
}
input.dd-in::placeholder{color:#5A6070;}
`;

const PLATFORMS = {
  tcgplayer:    { name: "TCGplayer",     color: "#3B82F6" },
  ebay:         { name: "eBay (sold)",   color: "#F97316" },
  cardladder:   { name: "Card Ladder",   color: "#EAB308" },
  pricecharting:{ name: "PriceCharting", color: "#8B7BFF" },
};
const PLATFORM_KEYS = Object.keys(PLATFORMS);
const LANGUAGES = ["English","Japanese","Korean","Traditional Chinese","German","French","Italian","Spanish"];
const GRADES = ["Raw","PSA 10","PSA 9","PSA 8","BGS 10","BGS 9.5","BGS 9","CGC 10","CGC 9.5","CGC 9"];

/* Built-in quick catalog: top chase cards for instant matches while typing.
   "Find cards" still searches the full TCGplayer catalog online. Numbers are editable after picking. */
const QUICK_CATALOG = [
  { name:"Umbreon VMAX (Alt Art)", set:"Evolving Skies", number:"215/203", year:2021, rarity:"Alt Art Secret", popularity:10 },
  { name:"Umbreon V (Alt Art)", set:"Evolving Skies", number:"189/203", year:2021, rarity:"Alt Art", popularity:9 },
  { name:"Umbreon ex SIR", set:"Prismatic Evolutions", number:"161/131", year:2025, rarity:"SIR", popularity:10 },
  { name:"Umbreon VMAX (Alt Art)", set:"Eevee Heroes (JP)", number:"095/069", year:2021, rarity:"SA", popularity:10 },
  { name:"Umbreon Gold Star", set:"POP Series 5", number:"17/17", year:2005, rarity:"Gold Star", popularity:10 },
  { name:"Espeon Gold Star", set:"POP Series 5", number:"16/17", year:2005, rarity:"Gold Star", popularity:9 },
  { name:"Sylveon VMAX (Alt Art)", set:"Evolving Skies", number:"212/203", year:2021, rarity:"Alt Art Secret", popularity:9 },
  { name:"Sylveon ex SIR", set:"Prismatic Evolutions", number:"156/131", year:2025, rarity:"SIR", popularity:9 },
  { name:"Glaceon VMAX (Alt Art)", set:"Evolving Skies", number:"209/203", year:2021, rarity:"Alt Art Secret", popularity:8 },
  { name:"Leafeon VMAX (Alt Art)", set:"Evolving Skies", number:"205/203", year:2021, rarity:"Alt Art Secret", popularity:8 },
  { name:"Espeon VMAX (Alt Art)", set:"Fusion Strike", number:"270/264", year:2021, rarity:"Alt Art Secret", popularity:9 },
  { name:"Charizard", set:"Base Set", number:"4/102", year:1999, rarity:"Holo Rare", popularity:10 },
  { name:"Blastoise", set:"Base Set", number:"2/102", year:1999, rarity:"Holo Rare", popularity:9 },
  { name:"Venusaur", set:"Base Set", number:"15/102", year:1999, rarity:"Holo Rare", popularity:9 },
  { name:"Mewtwo", set:"Base Set", number:"10/102", year:1999, rarity:"Holo Rare", popularity:9 },
  { name:"Shining Charizard", set:"Neo Destiny", number:"107/105", year:2002, rarity:"Shining", popularity:10 },
  { name:"Charizard VMAX", set:"Darkness Ablaze", number:"020/189", year:2020, rarity:"VMAX", popularity:9 },
  { name:"Charizard VMAX (Shiny)", set:"Shining Fates", number:"SV107/SV122", year:2021, rarity:"Shiny Vault", popularity:10 },
  { name:"Charizard V (Alt Art)", set:"Brilliant Stars", number:"154/172", year:2022, rarity:"Alt Art", popularity:10 },
  { name:"Charizard UPC Promo", set:"SWSH Black Star Promos", number:"SWSH260", year:2022, rarity:"Promo", popularity:9 },
  { name:"Charizard ex SIR", set:"Obsidian Flames", number:"223/182", year:2023, rarity:"SIR", popularity:10 },
  { name:"Charizard ex SIR", set:"Pokémon 151", number:"199/165", year:2023, rarity:"SIR", popularity:10 },
  { name:"Charizard ex SAR", set:"Pokémon 151 (JP)", number:"201/165", year:2023, rarity:"SAR", popularity:10 },
  { name:"Charmander IR", set:"Pokémon 151", number:"168/165", year:2023, rarity:"IR", popularity:8 },
  { name:"Pikachu ex SIR", set:"Surging Sparks", number:"238/191", year:2024, rarity:"SIR", popularity:10 },
  { name:"Pikachu with Grey Felt Hat", set:"SV Promos (Van Gogh)", number:"SVP-085", year:2023, rarity:"Promo", popularity:10 },
  { name:"Flying Pikachu VMAX", set:"Celebrations", number:"007/025", year:2021, rarity:"VMAX", popularity:8 },
  { name:"Pikachu (Gold)", set:"Celebrations", number:"025/025", year:2021, rarity:"Secret", popularity:8 },
  { name:"Pikachu Illustrator", set:"CoroCoro Promo (JP)", number:"Promo", year:1998, rarity:"Promo", popularity:10 },
  { name:"Rayquaza VMAX (Alt Art)", set:"Evolving Skies", number:"218/203", year:2021, rarity:"Alt Art Secret", popularity:10 },
  { name:"Rayquaza V (Alt Art)", set:"Evolving Skies", number:"194/203", year:2021, rarity:"Alt Art", popularity:9 },
  { name:"Lugia V (Alt Art)", set:"Silver Tempest", number:"186/195", year:2022, rarity:"Alt Art", popularity:9 },
  { name:"Lugia VSTAR", set:"Silver Tempest", number:"139/195", year:2022, rarity:"VSTAR", popularity:8 },
  { name:"Giratina V (Alt Art)", set:"Lost Origin", number:"186/196", year:2022, rarity:"Alt Art", popularity:9 },
  { name:"Giratina VSTAR", set:"Lost Origin", number:"131/196", year:2022, rarity:"VSTAR", popularity:8 },
  { name:"Aerodactyl V (Alt Art)", set:"Lost Origin", number:"180/196", year:2022, rarity:"Alt Art", popularity:7 },
  { name:"Gengar VMAX (Alt Art)", set:"Fusion Strike", number:"271/264", year:2021, rarity:"Alt Art Secret", popularity:9 },
  { name:"Mew VMAX (Alt Art)", set:"Fusion Strike", number:"268/264", year:2021, rarity:"Alt Art Secret", popularity:9 },
  { name:"Mew ex SIR", set:"Pokémon 151", number:"205/165", year:2023, rarity:"SIR", popularity:9 },
  { name:"Origin Forme Palkia VSTAR", set:"Astral Radiance", number:"208/189", year:2022, rarity:"Secret", popularity:8 },
  { name:"Shaymin EX", set:"Roaring Skies", number:"77/108", year:2015, rarity:"EX", popularity:7 },
  { name:"Tapu Lele GX", set:"Guardians Rising", number:"60/145", year:2017, rarity:"GX", popularity:7 },
  { name:"Gardevoir ex SIR", set:"Scarlet & Violet Base", number:"245/198", year:2023, rarity:"SIR", popularity:8 },
  { name:"Greninja ex SIR", set:"Twilight Masquerade", number:"214/167", year:2024, rarity:"SIR", popularity:8 },
  { name:"Roaring Moon ex SIR", set:"Paradox Rift", number:"251/182", year:2023, rarity:"SIR", popularity:8 },
  { name:"Iono SAR", set:"Paldea Evolved", number:"254/193", year:2023, rarity:"SAR", popularity:9 },
  { name:"Iono SAR", set:"Clay Burst (JP)", number:"091/071", year:2023, rarity:"SAR", popularity:9 },
  { name:"Miriam SIR", set:"Scarlet & Violet Base", number:"251/198", year:2023, rarity:"SIR", popularity:8 },
  { name:"Marnie (Full Art)", set:"Sword & Shield Base", number:"200/202", year:2020, rarity:"Full Art", popularity:9 },
  { name:"Lillie (Full Art)", set:"Ultra Prism", number:"151/156", year:2018, rarity:"Full Art", popularity:9 },
  { name:"Cynthia (Full Art)", set:"Ultra Prism", number:"148/156", year:2018, rarity:"Full Art", popularity:8 },
  { name:"Elesa's Sparkle (Full Art)", set:"Fusion Strike", number:"260/264", year:2021, rarity:"Full Art", popularity:8 },
  { name:"Serena (Full Art)", set:"Silver Tempest", number:"193/195", year:2022, rarity:"Full Art", popularity:8 },
  { name:"Ancient Mew Promo", set:"Movie Promo", number:"Promo", year:2000, rarity:"Promo", popularity:7 },
];
const DAY = 86400000;
const STORAGE_KEY = "dipdex:data-v1";

/* ------------------------------------------------------------------ */
/* Utilities                                                           */
/* ------------------------------------------------------------------ */
const usd = (n) =>
  n == null ? "—" : n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n >= 1000 ? 0 : 2 });
const shortDate = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmtPop = (n) => (n == null ? "\u2014" : (+n).toLocaleString("en-US"));
const ago = (t) => { const m = Math.max(1, Math.round((Date.now()-t)/60000)); return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m/60)}h ago` : `${Math.round(m/1440)}d ago`; };

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ------------------------------------------------------------------ */
/* Stats engine                                                        */
/* ------------------------------------------------------------------ */
function avg(arr){ return arr.length ? arr.reduce((a,s)=>a+s.price,0)/arr.length : null; }

function computeStats(sales, card){
  const history = card?.history;
  if(!sales.length) return null;
  const now = Date.now();
  const within = (s,d) => now - s.date <= d*DAY;
  const w7  = sales.filter(s=>within(s,7));
  const w14 = sales.filter(s=>within(s,14));
  const prev7 = sales.filter(s=>within(s,14) && !within(s,7));

  // Market value: average of the last 14 days of sales; fall back to the 5 most recent sales.
  let market = avg(w14);
  let marketBasis = "14-day average";
  if(market == null){
    const recent = [...sales].sort((a,b)=>b.date-a.date).slice(0,5);
    market = avg(recent);
    marketBasis = "last " + recent.length + " sales (no sales in past 14d)";
  }

  const perPlatform = {};
  for(const p of PLATFORM_KEYS){
    const p7 = w7.filter(s=>s.platform===p), p14 = w14.filter(s=>s.platform===p);
    perPlatform[p] = { avg7: avg(p7), avg14: avg(p14), n7: p7.length, n14: p14.length };
  }

  const prices = sales.map(s=>s.price);
  const ath = Math.max(...prices), atl = Math.min(...prices);
  const athSale = sales.find(s=>s.price===ath), atlSale = sales.find(s=>s.price===atl);
  const offAth = ath > 0 && market != null ? ((ath - market)/ath)*100 : null;

  // 3/6/12-month low-high ranges: logged sales merged with fetched price history
  const winRange = (days) => {
    const arr = sales.filter(s => now - s.date <= days*DAY).map(s=>s.price);
    return { low: arr.length ? Math.min(...arr) : null, high: arr.length ? Math.max(...arr) : null };
  };
  const num = v => (+v > 0 ? +v : null);
  const mergeR = (w, hLow, hHigh) => {
    const lows  = [w.low,  num(hLow)].filter(v=>v!=null);
    const highs = [w.high, num(hHigh)].filter(v=>v!=null);
    return { low: lows.length ? Math.min(...lows) : null, high: highs.length ? Math.max(...highs) : null };
  };
  const ranges = {
    m3:  mergeR(winRange(90),  history?.low3,  history?.high3),
    m6:  mergeR(winRange(180), history?.low6,  history?.high6),
    m12: mergeR(winRange(365), history?.low12, history?.high12),
  };

  // the lowest price seen BEFORE the last couple of days — for detecting new-low breakouts
  const older = sales.filter(s => now - s.date > 2*DAY).map(s=>s.price);
  const prevCandidates = [num(history?.low12), num(history?.low6), num(history?.low3),
                          older.length ? Math.min(...older) : null].filter(v=>v!=null);
  const prevLow12 = prevCandidates.length ? Math.min(...prevCandidates) : null;

  const a7 = avg(w7), aPrev = avg(prev7);
  let trendPct = a7 != null && aPrev != null && aPrev > 0 ? ((a7 - aPrev)/aPrev)*100 : null;
  let trendTag = trendPct != null ? "last 7d vs prior 7d" : null;
  if(trendPct == null){
    const snaps = card?.snaps || [];
    if(snaps.length >= 2){
      const latest = snaps[snaps.length-1];
      const base = snaps.find(sn => latest.at - sn.at >= 6*3600000) || snaps[0];
      if(base !== latest && base.price > 0){
        trendPct = (latest.price - base.price)/base.price*100;
        trendTag = "since first check";
      }
    }
  }
  if(trendPct == null && Array.isArray(card?.series) && card.series.length){
    const lastM = card.series[card.series.length-1];
    if(+lastM?.p > 0 && market != null){
      trendPct = (market - lastM.p)/lastM.p*100;
      trendTag = "vs last month's average";
    }
  }

  return { market, marketBasis, perPlatform, ath, atl, athDate: athSale?.date, atlDate: atlSale?.date,
           offAth, trendPct, trendTag, ranges, prevLow12, count7: w7.length, count14: w14.length, total: sales.length };
}

function pickupSignal(card, stats){
  if(!stats || stats.market == null)
    return { score: null, verdict: "No data yet", reasons: ["Run a live check or log a sale to generate a signal."] };

  let score = 0;
  const reasons = [];

  // 1) Position within the 12/6/3-month range (up to 40 pts) — near the low scores high
  const pickRange =
    (stats.ranges?.m12?.low != null && stats.ranges?.m12?.high != null) ? { ...stats.ranges.m12, label: "12-month" } :
    (stats.ranges?.m6?.low  != null && stats.ranges?.m6?.high  != null) ? { ...stats.ranges.m6,  label: "6-month"  } :
    (stats.ranges?.m3?.low  != null && stats.ranges?.m3?.high  != null) ? { ...stats.ranges.m3,  label: "3-month"  } :
    { low: stats.atl, high: stats.ath, label: "logged" };
  const span = pickRange.high - pickRange.low;
  const pos = span > 0 ? clamp((stats.market - pickRange.low) / span, 0, 1) : 0.5;
  score += (1 - pos) * 40;
  const belowHigh = pickRange.high > 0 ? ((pickRange.high - stats.market) / pickRange.high) * 100 : 0;
  if (pos <= 0.15) reasons.push(`Sitting near its ${pickRange.label} low of ${usd(pickRange.low)} — ${belowHigh.toFixed(0)}% below the ${pickRange.label} high of ${usd(pickRange.high)}`);
  else if (pos <= 0.45) reasons.push(`In the lower part of its ${pickRange.label} range (${usd(pickRange.low)}–${usd(pickRange.high)}), ${belowHigh.toFixed(0)}% below the high`);
  else if (pos >= 0.8) reasons.push(`Near the top of its ${pickRange.label} range (high ${usd(pickRange.high)}) — little discount here`);
  else reasons.push(`Mid-range for the ${pickRange.label} window (${usd(pickRange.low)}–${usd(pickRange.high)})`);

  // New-low breakout: trading under everything seen in the past year
  const newLow = stats.prevLow12 != null && stats.market < stats.prevLow12 * 0.995;
  if(newLow){
    if(card.popularity >= 8){ score += 6; reasons.unshift(`BREAKING its 12-month low (${usd(stats.prevLow12)}) — high-demand Pokémon, classic comeback setup once the selling slows`); }
    else { score -= 4; reasons.unshift(`BREAKING its 12-month low (${usd(stats.prevLow12)}) — softer demand makes a quick comeback less likely`); }
  }

  // 2) Popularity of the Pokémon / card (up to 25 pts)
  score += (card.popularity/10) * 25;
  if (card.popularity >= 8) reasons.push(`High-demand Pokémon (popularity ${card.popularity}/10) — dips tend to recover`);
  else if (card.popularity <= 4) reasons.push(`Niche Pokémon (popularity ${card.popularity}/10) — recovery is slower`);

  // Set age: out-of-print supply is fixed; recent sets carry reprint risk
  if(+card.year > 2000){
    const age = new Date().getFullYear() - +card.year;
    if(age >= 3){ score += 5; reasons.push(`${card.year} set — out of print, supply is fixed`); }
    else if(age <= 1){ score -= 5; reasons.push(`${card.year} set — recent, reprints can cap the recovery`); }
  }

  // Population scarcity (slabs only)
  if(card.grade && card.grade !== "Raw" && card.pop && card.pop.atGrade != null && card.pop.atGrade > 0){
    if(card.pop.atGrade < 500){ score += 5; reasons.push(`Scarce slab: only ${card.pop.atGrade.toLocaleString()} graded ${card.grade}`); }
    else if(card.pop.atGrade > 10000){ score -= 5; reasons.push(`Heavily graded: ${card.pop.atGrade.toLocaleString()} in ${card.grade} and supply keeps coming`); }
  }

  // 3) Trend shape (up to 20 pts): reward stabilization, punish a falling knife
  if (stats.trendPct != null){
    if (stats.trendPct <= -12){ score -= 8; reasons.push(`Still falling fast (${stats.trendPct.toFixed(1)}%, ${stats.trendTag}) — catching-a-knife risk`); }
    else if (stats.trendPct < -3){ score += 12; reasons.push(`Decline is slowing (${stats.trendPct.toFixed(1)}%, ${stats.trendTag})`); }
    else if (stats.trendPct <= 3){ score += 20; reasons.push(`Price has stabilized (${stats.trendTag})`); }
    else { score += 8; reasons.push(`Already rebounding (+${stats.trendPct.toFixed(1)}%, ${stats.trendTag}) — some upside gone`); }
  }

  // 4) Liquidity (up to 15 pts): more comps = more trustworthy number
  score += clamp(stats.count14,0,10)/10 * 15;
  if (stats.count14 >= 8) reasons.push(`Liquid market: ${stats.count14} sales in 14 days`);
  else if (stats.count14 <= 3) reasons.push(`Thin data: only ${stats.count14} sales in 14 days`);

  if (stats.total < 4){ score -= 5; reasons.push(`Early signal — only ${stats.total} data point${stats.total === 1 ? "" : "s"} so far`); }

  score = clamp(Math.round(score), 0, 100);
  const verdict = score >= 70 ? "Strong pickup" : score >= 50 ? "Worth watching" : "Hold off";
  return { score, verdict, reasons, newLow };
}

/* change between the two most recent live-check snapshots — the "ticker" move */
function computeMove(card){
  const s = card.snaps || [];
  if(s.length < 2) return null;
  const last = s[s.length-1], prev = s[s.length-2];
  if(!(prev.price > 0)) return null;
  return { pct: (last.price - prev.price)/prev.price*100, at: last.at };
}

/* Parse JSON out of a model response, salvaging truncated output by
   walking back to a clean cut and closing any open brackets. */
function parseLooseJson(text){
  const start = text.indexOf("{");
  if(start === -1) throw new Error("no JSON in response");
  const body = text.slice(start).replace(/```json|```/g, "").trim();
  const lastBrace = body.lastIndexOf("}");
  if(lastBrace !== -1){
    try { return JSON.parse(body.slice(0, lastBrace + 1)); } catch(e){ /* salvage below */ }
  }
  let attempts = 0;
  for(let end = body.length; end > 1 && attempts < 500; end--){
    const tail = body[end - 1];
    if(!(tail === '"' || tail === "}" || tail === "]" || (tail >= "0" && tail <= "9"))) continue;
    attempts++;
    const cut = body.slice(0, end);
    const opens = [];
    let inStr = false, esc = false, bad = false;
    for(const c of cut){
      if(esc){ esc = false; continue; }
      if(c === "\\"){ esc = true; continue; }
      if(c === '"'){ inStr = !inStr; continue; }
      if(inStr) continue;
      if(c === "{" || c === "[") opens.push(c);
      else if(c === "}"){ if(opens.pop() !== "{"){ bad = true; break; } }
      else if(c === "]"){ if(opens.pop() !== "["){ bad = true; break; } }
    }
    if(bad || inStr) continue;
    const closers = opens.reverse().map(c => (c === "{" ? "}" : "]")).join("");
    try { return JSON.parse(cut + closers); } catch(e){ /* keep walking back */ }
  }
  throw new Error("response was cut off");
}

/* ------------------------------------------------------------------ */
/* Live price lookup — Claude + web search, runs in-app, no API key    */
/* ------------------------------------------------------------------ */
async function fetchLivePrices(card){
  const prompt = `You are a trading-card pricing analyst. Use web search to find the CURRENT market price of this exact Pokémon card:

Card: ${card.name}
Set: ${card.set || "unknown"}
Card number: ${card.number || "unknown"}
Language: ${card.language} — ONLY use prices for the ${card.language}-language printing of this card. Ignore sales of other language versions.
${card.grade && card.grade !== "Raw"
  ? `Condition: GRADED SLAB — ${card.grade}. Only use sold prices for this EXACT grade (a PSA 9 is not a PSA 10, and a CGC 10 is not a PSA 10). Price this slab from TWO sources: (1) Card Ladder — their current value and recent sale history for this exact card in ${card.grade}, reported under platform "cardladder"; (2) recent eBay SOLD listings for this card in ${card.grade} from the last 1-2 weeks — extend to ~30 days only if sales are scarce — reported under platform "ebay". Do NOT use TCGplayer pricing for graded slabs. Include a "pricecharting" graded value ONLY as a fallback if Card Ladder shows nothing for this card. Also look up the grading company's population report for this exact card (PSA pop report, BGS census, or CGC census — aggregators like GemRate work too) and report "population": {"atGrade":N,"higher":N,"total":N} — copies graded at exactly ${card.grade}, copies at higher grades, and total graded by that company. Omit "population" if you cannot find it.`
  : `Condition: raw/ungraded, NEAR MINT ONLY. Exclude any sold listing that is lightly played, moderately played, heavily played, damaged, or shows visible wear — near mint copies only.

Check TCGplayer's Near Mint market price, the PriceCharting ungraded price, and recent NEAR MINT eBay SOLD listings from roughly the last 1-2 weeks. Prefer actual sold prices over asking prices.`}

Also report price history: the approximate LOW and HIGH market price this exact card traded at over the last 3 months, 6 months, and 12 months${card.grade && card.grade !== "Raw"
  ? ` — for the ${card.grade} slab specifically. Use Card Ladder's price history for that exact grade as the PRIMARY source, with eBay sold archives and PriceCharting's graded history as backup. NEVER mix in raw-card history or history from any other grade (PSA 9 history is not PSA 10 history).`
  : `, based on price-history charts (PriceCharting, TCGplayer) and sold-listing ranges for the raw/ungraded card in NEAR MINT condition. Do not mix in graded-slab prices or played/damaged-condition sales.`} Approximate values are fine.

ALWAYS include "series": monthly average prices for this exact card covering up to the last 24 months (minimum 12), in the COMPACT format {"start":"YYYY-MM","p":[n,n,...]} — "start" is the earliest month and "p" lists one price per month in order, ending with the CURRENT month at today's price. If the card released more recently, start at its release month. Read it primarily from ${card.grade && card.grade !== "Raw" ? `Card Ladder's price history for this exact card in ${card.grade}, supplemented by eBay sold archives and PriceCharting` : "TCGplayer's price-history chart, supplemented by PriceCharting"}. Prices must match the condition above (near mint for raw; the exact grade for slabs). Best estimates are far better than omitted months.

Respond with ONLY a raw JSON object — no markdown, no code fences, no line breaks or extra spaces, no commentary. Keep it COMPACT:
{"found":true,"prices":[{"platform":"tcgplayer","priceUSD":0},{"platform":"ebay","priceUSD":0},{"platform":"cardladder","priceUSD":0},{"platform":"pricecharting","priceUSD":0}],"history":{"low3":0,"high3":0,"low6":0,"high6":0,"low12":0,"high12":0},"series":{"start":"2024-08","p":[0,0]},"population":{"atGrade":0,"higher":0,"total":0},"confidence":"high|medium|low","note":"one short sentence about data quality"}

Only include a platform entry if you found a credible current USD price for it. In "history", omit any field you can't estimate credibly. If you cannot find this card at all, respond with {"found":false,"prices":[],"confidence":"low","note":"brief reason"}.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
      tools: [{ type: "web_search_20250305", name: "web_search" }],
    }),
  });
  const data = await response.json();
  if(data && data.error) throw new Error(data.error.message || "pricing service error");
  const text = (data.content || [])
    .map(b => (b.type === "text" ? b.text : ""))
    .filter(Boolean)
    .join("\n");
  return parseLooseJson(text);
}

/* ------------------------------------------------------------------ */
/* Card finder — type a Pokémon, get its printings back                */
/* ------------------------------------------------------------------ */
async function searchPrintings(query){
  const prompt = `You are a Pokémon TCG catalog expert. Use web search if needed. List the distinct cards/printings that exist for: "${query}". This may be a Pokémon species, a trainer, or a partial/misspelled card name — if misspelled, assume the closest real Pokémon or trainer name.

Cover the notable printings across eras: base/holo rares, EX/GX/V/VMAX/VSTAR/ex versions, full arts, alt arts / illustration rares (IR/SIR/SAR), secret rares, and famous promos. Include notable Japanese-exclusive printings too.

Respond with ONLY a raw JSON object — no markdown, no code fences, no commentary. At most 10 results, ordered by collector demand (highest first):
{"results":[{"name":"Umbreon VMAX (Alt Art)","set":"Evolving Skies","number":"215/203","rarity":"Alt Art Secret Rare","year":2021,"popularity":10,"imageUrl":"https://images.pokemontcg.io/swsh7/215_hires.png"}]}

"popularity" is 1-10 collector demand for that specific card. For "imageUrl", provide a direct image link (.png/.jpg) of that exact card, preferring the images.pokemontcg.io CDN (format: https://images.pokemontcg.io/SETCODE/NUMBER_hires.png — e.g. swsh7/215_hires.png is Evolving Skies #215). Only include imageUrl when you're confident it's the right card; omit the field otherwise. If nothing matches at all, respond {"results":[]}.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
      tools: [{ type: "web_search_20250305", name: "web_search" }],
    }),
  });
  const data = await response.json();
  if(data && data.error) throw new Error(data.error.message || "pricing service error");
  const text = (data.content || [])
    .map(b => (b.type === "text" ? b.text : ""))
    .filter(Boolean)
    .join("\n");
  return parseLooseJson(text);
}

/* ------------------------------------------------------------------ */
/* Sample data                                                         */
/* ------------------------------------------------------------------ */
function priceAt(anchors, t){
  for(let i=0;i<anchors.length-1;i++){
    const a=anchors[i], b=anchors[i+1];
    if(t>=a.t && t<=b.t){ const k=(t-a.t)/(b.t-a.t || 1); return a.p + (b.p-a.p)*k; }
  }
  return anchors[anchors.length-1].p;
}

function genSales(cardId, seed, anchors, vol, count, days, plats = PLATFORM_KEYS){
  const rnd = mulberry32(seed);
  const out = [];
  for(let i=0;i<count;i++){
    const t = rnd();
    let p = priceAt(anchors, t) * (1 + (rnd()-0.5)*2*vol);
    const plat = plats[Math.floor(rnd()*plats.length)];
    if(plat==="ebay") p *= 0.965 + rnd()*0.05;          // auctions skew a touch low
    if(plat==="pricecharting") p *= 0.985 + rnd()*0.03;
    out.push({ id: uid(), cardId, platform: plat, price: Math.round(p*100)/100,
               date: Date.now() - Math.round(days*(1-t)*DAY) - Math.round(rnd()*12*3600000) });
  }
  return out;
}

function buildSampleData(){
  const cards = [
    { id:"c1", name:"Umbreon VMAX (Alt Art)", set:"Evolving Skies", number:"215/203", language:"English",  popularity:10, year:2021, qty:1, paid:1350,
      history:{ low3:1120, high3:1330, low6:1105, high6:1495, low12:1050, high12:1620 } },
    { id:"c2", name:"Charizard ex SAR",       set:"Pokémon 151 (JP)", number:"201/165", language:"Japanese", popularity:10, year:2023,
      history:{ low3:184, high3:246, low6:180, high6:278, low12:172, high12:312 } },
    { id:"c3", name:"Iono SAR",               set:"Clay Burst (JP)",  number:"091/071", language:"Japanese", popularity:9, year:2023, qty:2, paid:95,
      history:{ low3:80, high3:104, low6:78, high6:122, low12:74, high12:141 } },
    { id:"c4", name:"Giratina V (Alt Art)",   set:"Lost Origin",      number:"186/196", language:"English",  popularity:8, year:2022,
      history:{ low3:268, high3:298, low6:252, high6:305, low12:238, high12:329 } },
    { id:"c5", name:"Pikachu ex SIR",         set:"Surging Sparks",   number:"238/191", language:"English",  popularity:10, year:2024, qty:1, paid:150,
      history:{ low3:164, high3:214, low6:160, high6:236, low12:152, high12:262 } },
    { id:"c6", name:"Gengar VMAX (Alt Art)",  set:"Fusion Strike",    number:"271/264", language:"English",  popularity:8, year:2021,
      history:{ low3:210, high3:255, low6:208, high6:292, low12:198, high12:336 } },
    { id:"c7", name:"Umbreon VMAX (Alt Art)", set:"Evolving Skies",   number:"215/203", language:"English",  popularity:10, grade:"PSA 10", year:2021, qty:1, paid:2400,
      history:{ low3:2580, high3:2940, low6:2510, high6:3180, low12:2450, high12:3590 } },
  ];
  const sales = [
    // crashed hard, now flat → classic dip-buy shape
    ...genSales("c1", 11, [{t:0,p:1460},{t:0.55,p:1190},{t:1,p:1175}], 0.035, 30, 42),
    // steady decline, still falling → knife
    ...genSales("c2", 22, [{t:0,p:265},{t:0.5,p:228},{t:1,p:186}], 0.05, 32, 42),
    // -30% then stabilized
    ...genSales("c3", 33, [{t:0,p:118},{t:0.55,p:86},{t:1,p:68}], 0.05, 28, 42),
    // flat, healthy
    ...genSales("c4", 44, [{t:0,p:279},{t:1,p:288}], 0.04, 26, 42),
    // dipped then rebounding
    ...genSales("c5", 55, [{t:0,p:210},{t:0.45,p:168},{t:1,p:196}], 0.05, 30, 42),
    // slow bleed
    ...genSales("c6", 66, [{t:0,p:250},{t:1,p:214}], 0.045, 24, 42),
    // PSA 10 slab of the same Moonbreon — eBay-driven comps, cooled off from its high and flattening
    ...genSales("c7", 77, [{t:0,p:3050},{t:0.55,p:2680},{t:1,p:2640}], 0.04, 22, 42, ["ebay","ebay","ebay","cardladder"]),
  ];
  const mstr = (ago) => { const d = new Date(); d.setMonth(d.getMonth()-ago); return d.toISOString().slice(0,7); };
  const ser = (...ps) => ps.map((pt,i)=>({ m: mstr(ps.length-i), p: pt }));
  cards[0].series = ser(1500,1535,1580,1640,1690,1720,1705,1668,1625,1602,1588,1584,1580,1540,1470,1410,1360,1300,1260,1240,1210,1190,1230,1180);
  cards[1].series = ser(210,225,238,252,268,280,292,301,308,304,301,302,300,305,290,275,262,250,242,235,228,215,205,195);
  cards[2].series = ser(96,102,110,118,127,133,138,141,139,140,137,138,138,130,124,118,112,105,99,95,90,86,80,76);
  cards[3].series = ser(228,232,236,241,246,250,247,252,249,251,248,249,250,258,262,270,268,275,280,282,286,290,284,288);
  cards[4].series = ser(255,240,225,210,195,180,170,165,172,180,188,194);
  cards[5].series = ser(352,345,338,332,340,336,330,334,329,331,328,331,330,322,310,300,290,278,268,256,246,238,228,220);
  cards[6].series = ser(3260,3320,3390,3460,3540,3600,3580,3555,3540,3560,3548,3552,3550,3480,3390,3300,3180,3060,2960,2900,2840,2760,2700,2660);

  const snapNow = Date.now();
  const snap = (id, prev, cur) => { const c = cards.find(x=>x.id===id); c.snaps = [{ at: snapNow - 3*3600000, price: prev }, { at: snapNow - 5*60000, price: cur }]; };
  snap("c2", 196, 186);   // -5.1% — dumping
  snap("c5", 189, 197);   // +4.2% — rebounding
  snap("c3", 76, 71);     // -6.6% — breaking down
  snap("c1", 1192, 1176); // -1.3%
  snap("c7", 2612, 2652); // +1.5%
  cards[6].pop = { at: snapNow, atGrade: 6488, higher: 0, total: 21430 };
  return { cards, sales };
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */
function TrendBadge({ pct }){
  if(pct == null) return <span className="dd-dim text-xs">no trend yet</span>;
  const flat = Math.abs(pct) <= 2;
  const Icon = flat ? Minus : pct < 0 ? TrendingDown : TrendingUp;
  const cls = flat ? "dd-dim" : pct < 0 ? "dd-down" : "dd-up";
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${cls}`}>
      <Icon size={14} /> {pct > 0 ? "+" : ""}{pct.toFixed(1)}%
    </span>
  );
}

function LangChip({ lang }){
  return (
    <span className="holo-chip text-xs font-semibold px-2 py-0.5 rounded-full leading-none">
      {lang === "Traditional Chinese" ? "ZH-T" : lang.slice(0,2).toUpperCase()}
    </span>
  );
}

const THUMB_GRADS = [
  ["#7A5CFF","#2FB9F2"], ["#F5539E","#F2A93B"], ["#22C55E","#2FB9F2"],
  ["#F2A93B","#EF4444"], ["#2FB9F2","#0B69C7"], ["#6B4FBB","#F5539E"],
];
function hashStr(str){ let h = 0; for(const ch of str) h = (h*31 + ch.charCodeAt(0)) | 0; return Math.abs(h); }

function CardThumb({ src, name = "", size = "w-10 h-14" }){
  const [ok, setOk] = useState(!!src);
  useEffect(()=>{ setOk(!!src); }, [src]);
  const [c1, c2] = THUMB_GRADS[hashStr(name || "?") % THUMB_GRADS.length];
  const initials = (name.replace(/[^A-Za-z0-9]/g, "").slice(0,2) || "?").toUpperCase();
  return (
    <span className={`${size} rounded-md border shrink-0 relative overflow-hidden flex items-center justify-center`}
          style={{borderColor:"var(--line)", background:`linear-gradient(135deg, ${c1}, ${c2})`}}>
      <span className="dd-display text-white font-bold text-xs" style={{textShadow:"0 1px 2px rgba(0,0,0,0.35)"}}>{initials}</span>
      {src && ok && (
        <img src={src} alt="" loading="lazy" onError={()=>setOk(false)}
             className="absolute w-full h-full object-cover" style={{inset:0}}/>
      )}
    </span>
  );
}

function GradeChip({ grade }){
  if(!grade || grade === "Raw") return null;
  return (
    <span className="text-xs font-bold px-2 py-0.5 rounded-md leading-none text-white shrink-0" style={{background:"#3A3F4B"}}>
      {grade}
    </span>
  );
}

function ScoreRing({ score }){
  const r = 26, c = 2*Math.PI*r, pct = (score ?? 0)/100;
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" role="img" aria-label={`Pickup score ${score ?? "n/a"} of 100`}>
      <defs>
        <linearGradient id="holoRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2FB9F2"/><stop offset="40%" stopColor="#7A5CFF"/>
          <stop offset="75%" stopColor="#F5539E"/><stop offset="100%" stopColor="#F2A93B"/>
        </linearGradient>
      </defs>
      <circle cx="34" cy="34" r={r} fill="none" stroke="#262A33" strokeWidth="7"/>
      <circle cx="34" cy="34" r={r} fill="none" stroke="url(#holoRing)" strokeWidth="7"
        strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c*(1-pct)}
        transform="rotate(-90 34 34)"/>
      <text x="34" y="39" textAnchor="middle" className="dd-mono" fontSize="16" fontWeight="700" fill="#F2F4F8">
        {score ?? "–"}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Chart                                                               */
/* ------------------------------------------------------------------ */
const CHART_RANGES = [
  { key: "7D", days: 7,   label: "past week" },
  { key: "1M", days: 31,  label: "past month" },
  { key: "3M", days: 92,  label: "past 3 months" },
  { key: "6M", days: 183, label: "past 6 months" },
  { key: "1Y", days: 366, label: "past year" },
  { key: "2Y", days: 731, label: "past 2 years" },
];

function PriceChart({ sales, series, loading }){
  const [range, setRange] = useState("2Y");
  const rangeObj = CHART_RANGES.find(r => r.key === range) || CHART_RANGES[CHART_RANGES.length - 1];

  const { data, hiPt, loPt } = useMemo(()=>{
    const cutoff = Date.now() - rangeObj.days*DAY;
    const monthMid = (m) => new Date(m + "-15T12:00:00").getTime();
    const pts = [];
    for(const pt of (series || [])){
      if(+pt.p > 0 && /^\d{4}-\d{2}$/.test(String(pt.m))){
        const date = monthMid(pt.m);
        if(date >= cutoff) pts.push({ date, p: +pt.p });
      }
    }
    const byDay = new Map();
    for(const s of sales){
      if(s.date < cutoff) continue;
      const day = Math.floor(s.date / DAY) * DAY + DAY/2;
      const row = byDay.get(day) || { sum: 0, n: 0 };
      row.sum += s.price; row.n += 1;
      byDay.set(day, row);
    }
    for(const [day, r] of byDay) pts.push({ date: day, p: Math.round(r.sum/r.n*100)/100 });
    pts.sort((a,b)=>a.date-b.date);
    // carry the line to today so it never stops short of the right edge
    if(pts.length && Date.now() - pts[pts.length-1].date > DAY){
      pts.push({ date: Date.now(), p: pts[pts.length-1].p });
    }
    let hiPt = null, loPt = null;
    for(const c of pts){
      if(!hiPt || c.p > hiPt.p) hiPt = c;
      if(!loPt || c.p < loPt.p) loPt = c;
    }
    return { data: pts, hiPt, loPt };
  }, [sales, series, rangeObj.days]);

  const first = data[0], last = data[data.length - 1];
  const delta = first && last ? last.p - first.p : 0;
  const pct = first && first.p > 0 ? (delta / first.p) * 100 : 0;
  const up = delta >= 0;
  const accent = up ? "#22C55E" : "#EF4444";
  const yPad = hiPt && loPt ? ((hiPt.p - loPt.p) * 0.14 || hiPt.p * 0.06) : 0;

  return (
    <div>
      {data.length >= 2 && (
        <div className="mb-1">
          <p className="dd-mono font-bold text-2xl leading-none">{usd(last.p)}</p>
          <p className="text-sm font-semibold mt-1.5 flex items-center gap-1" style={{color: accent}}>
            {up ? <TrendingUp size={15}/> : <TrendingDown size={15}/>}
            {up ? "+" : "-"}{usd(Math.abs(delta))} ({up ? "+" : ""}{pct.toFixed(1)}%) {rangeObj.label}
          </p>
        </div>
      )}

      {data.length < 2 ? (
        <div className="dd-dim text-sm py-8 text-center flex items-center justify-center gap-2">
          {loading && <Loader2 size={15} className="animate-spin"/>}
          {loading
            ? "Pulling a year of price history from TCGplayer…"
            : range === "1Y"
              ? "No price history yet — run a live check to pull it from TCGplayer."
              : `Not much data in the ${range} window — try a longer range.`}
        </div>
      ) : (
        <div style={{width:"100%", height:225}}>
          <ResponsiveContainer>
            <ComposedChart data={data} margin={{ top: 18, right: 10, bottom: 0, left: 10 }}>
              <defs>
                <linearGradient id="collectrFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={accent} stopOpacity={0.24}/>
                  <stop offset="100%" stopColor={accent} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" type="number" scale="time" domain={["dataMin","dataMax"]}
                     tickFormatter={shortDate} tick={{fontSize:10, fill:"#9AA3B5"}}
                     tickLine={false} axisLine={false} minTickGap={48}/>
              <YAxis hide domain={[Math.floor((loPt?.p ?? 0) - yPad), Math.ceil((hiPt?.p ?? 0) + yPad)]}/>
              <Tooltip
                labelFormatter={(v)=>new Date(v).toLocaleDateString()}
                formatter={(v)=>[usd(v), "Price"]}
                contentStyle={{borderRadius:10, border:"1px solid #262A33", background:"#15171C", color:"#F2F4F8", fontSize:12}}/>
              <Area type="monotone" dataKey="p" stroke={accent} strokeWidth={2.5}
                    fill="url(#collectrFill)" dot={false}
                    activeDot={{ r: 4.5, strokeWidth: 2, stroke: "#fff", fill: accent }}/>
              {hiPt && <ReferenceDot x={hiPt.date} y={hiPt.p} r={4} fill="#EF4444" stroke="#fff" strokeWidth={2}
                         label={{ value: `High ${usd(hiPt.p)}`, fontSize: 10, fontWeight: 700, fill: "#EF4444", position: "top" }}/>}
              {loPt && loPt !== hiPt && <ReferenceDot x={loPt.date} y={loPt.p} r={4} fill="#22C55E" stroke="#fff" strokeWidth={2}
                         label={{ value: `Low ${usd(loPt.p)}`, fontSize: 10, fontWeight: 700, fill: "#22C55E", position: "bottom" }}/>}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex gap-1.5 mt-2 justify-center flex-wrap">
        {CHART_RANGES.map(o=>(
          <button key={o.key} onClick={()=>setRange(o.key)}
            className="dd-btn text-xs font-bold px-3 py-1.5 rounded-full"
            style={range === o.key ? { background: accent, color: "#fff" } : { color: "var(--dim)" }}>
            {o.key}
          </button>
        ))}
      </div>
    </div>
  );
}

function PortfolioCard({ rows }){
  const [range, setRange] = useState("1Y");
  const rangeObj = CHART_RANGES.find(r => r.key === range) || CHART_RANGES[CHART_RANGES.length - 1];
  const holdings = rows.filter(r => r.stats?.market != null);

  const { data, total, cost, hasCost } = useMemo(()=>{
    const monthMid = (m) => new Date(m + "-15T12:00:00").getTime();
    const cutoff = Date.now() - rangeObj.days*DAY;
    const monthSet = new Set();
    for(const r of holdings) for(const pt of (r.card.series || [])){
      const d = monthMid(pt.m); if(d >= cutoff && +pt.p > 0) monthSet.add(d);
    }
    const months = [...monthSet].sort((a,b)=>a-b);
    const valAt = (r, t) => {
      const ser = r.card.series || [];
      let best = null, firstP = null, firstD = Infinity;
      for(const pt of ser){
        if(!(+pt.p > 0)) continue;
        const d = monthMid(pt.m);
        if(d < firstD){ firstD = d; firstP = +pt.p; }
        if(d <= t && (!best || d > best.d)) best = { d, p: +pt.p };
      }
      if(best) return best.p;
      if(firstP != null) return firstP;
      return r.stats.market;
    };
    const data = months.map(t => ({ date: t, p: Math.round(holdings.reduce((a,r)=>a + valAt(r,t)*(r.card.qty||1), 0)*100)/100 }));
    let total = 0, cost = 0, hasCost = false;
    for(const r of holdings){
      const q = r.card.qty || 1;
      total += r.stats.market * q;
      if(+r.card.paid > 0){ cost += r.card.paid * q; hasCost = true; }
    }
    total = Math.round(total*100)/100;
    cost = Math.round(cost*100)/100;
    if(data.length === 0 || Date.now() - data[data.length-1].date > DAY) data.push({ date: Date.now(), p: total });
    return { data, total, cost, hasCost };
  }, [rows, rangeObj.days]);

  if(holdings.length === 0) return null;

  const first = data[0], last = data[data.length - 1];
  const delta = first && last ? last.p - first.p : 0;
  const pct = first && first.p > 0 ? (delta / first.p) * 100 : 0;
  const up = delta >= 0;
  const accent = up ? "#22C55E" : "#EF4444";
  const pl = total - cost;

  return (
    <div className="dd-surface rounded-2xl overflow-hidden">
      <div className="h-1.5 holo-bar" aria-hidden="true"/>
      <div className="p-4">
        <p className="text-xs dd-dim font-medium uppercase tracking-wide">Portfolio value · {holdings.length} holding{holdings.length === 1 ? "" : "s"}</p>
        <p className="dd-mono font-bold text-3xl leading-none mt-1.5">{usd(total)}</p>
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          <p className="text-sm font-semibold flex items-center gap-1" style={{color: accent}}>
            {up ? <TrendingUp size={15}/> : <TrendingDown size={15}/>}
            {up ? "+" : "-"}{usd(Math.abs(delta))} ({up ? "+" : ""}{pct.toFixed(1)}%) {rangeObj.label}
          </p>
          {hasCost && (
            <p className="text-sm font-semibold" style={{color: pl >= 0 ? "#22C55E" : "#EF4444"}}>
              {pl >= 0 ? "+" : "-"}{usd(Math.abs(pl))} vs {usd(cost)} paid
            </p>
          )}
        </div>
        {data.length >= 2 && (
          <div style={{width:"100%", height:170}} className="mt-2">
            <ResponsiveContainer>
              <ComposedChart data={data} margin={{ top: 8, right: 10, bottom: 0, left: 10 }}>
                <defs>
                  <linearGradient id="portFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accent} stopOpacity={0.22}/>
                    <stop offset="100%" stopColor={accent} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" type="number" scale="time" domain={["dataMin","dataMax"]}
                       tickFormatter={shortDate} tick={{fontSize:10, fill:"#9AA3B5"}}
                       tickLine={false} axisLine={false} minTickGap={48}/>
                <YAxis hide domain={["auto","auto"]}/>
                <Tooltip
                  labelFormatter={(v)=>new Date(v).toLocaleDateString()}
                  formatter={(v)=>[usd(v), "Portfolio"]}
                  contentStyle={{borderRadius:10, border:"1px solid #262A33", background:"#15171C", color:"#F2F4F8", fontSize:12}}/>
                <Area type="monotone" dataKey="p" stroke={accent} strokeWidth={2.5}
                      fill="url(#portFill)" dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff", fill: accent }}/>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="flex gap-1.5 mt-2 justify-center flex-wrap">
          {CHART_RANGES.map(o=>(
            <button key={o.key} onClick={()=>setRange(o.key)}
              className="dd-btn text-xs font-bold px-3 py-1.5 rounded-full"
              style={range === o.key ? { background: accent, color: "#fff" } : { color: "var(--dim)" }}>
              {o.key}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Forms                                                               */
/* ------------------------------------------------------------------ */
function AddSaleForm({ card, onAdd }){
  const [platform, setPlatform] = useState("tcgplayer");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));

  const submit = () => {
    const p = parseFloat(price);
    if(!p || p <= 0) return;
    onAdd({ id: uid(), cardId: card.id, platform, price: Math.round(p*100)/100,
            date: new Date(date + "T12:00:00").getTime() });
    setPrice("");
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
      <label className="text-xs dd-dim font-medium col-span-1">Platform
        <select className="dd-in mt-1" value={platform} onChange={e=>setPlatform(e.target.value)}>
          {PLATFORM_KEYS.map(p=><option key={p} value={p}>{PLATFORMS[p].name}</option>)}
        </select>
      </label>
      <label className="text-xs dd-dim font-medium">Sold price (USD)
        <input className="dd-in mt-1 dd-mono" type="number" min="0" step="0.01" placeholder="0.00"
               value={price} onChange={e=>setPrice(e.target.value)}
               onKeyDown={e=>e.key==="Enter" && submit()}/>
      </label>
      <label className="text-xs dd-dim font-medium">Sale date
        <input className="dd-in mt-1" type="date" value={date} onChange={e=>setDate(e.target.value)}/>
      </label>
      <button onClick={submit}
        className="dd-btn holo-chip rounded-xl px-3 py-2 text-sm font-semibold flex items-center justify-center gap-1.5">
        <Plus size={15}/> Log sale
      </button>
    </div>
  );
}

function AddCardModal({ onClose, onSave, initialQuery }){
  const [f, setF] = useState({ name:"", set:"", number:"", language:"English", popularity:7, imageUrl:"", grade:"Raw", year:"", qty:1, paid:"" });
  const [query, setQuery] = useState(initialQuery || "");
  const [results, setResults] = useState(null);   // null = no search run yet
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const ok = f.name.trim().length > 0;

  const local = useMemo(()=>{
    const q = query.trim().toLowerCase();
    if(q.length < 2) return [];
    return QUICK_CATALOG.filter(c => c.name.toLowerCase().includes(q) || (c.set || "").toLowerCase().includes(q)).slice(0, 8);
  }, [query]);
  const shown = (results && results.length > 0) ? results : local;
  const fromCatalog = !(results && results.length > 0) && local.length > 0;

  async function runSearch(){
    const q = query.trim();
    if(!q || busy) return;
    setBusy(true); setErr(null); setResults(null); setPicked(null);
    try{
      const res = await searchPrintings(q);
      const list = (res.results || []).filter(r => r && r.name);
      if(list.length === 0) setErr(`No cards found for "${q}". Check the spelling, or fill in the details manually below.`);
      setResults(list);
    }catch(e){
      setErr("Search didn't return usable results — try again in a moment, or enter the card manually below.");
    }finally{
      setBusy(false);
    }
  }

  useEffect(()=>{ if(initialQuery) runSearch(); /* auto-search when opened from the market watch */ }, []);

  function pick(r, i){
    setPicked(i);
    setF(prev => ({ ...prev,
      name: r.name || "", set: r.set || "", number: r.number ? String(r.number) : "",
      imageUrl: r.imageUrl || "", year: r.year ? String(r.year) : "",
      popularity: clamp(Math.round(+r.popularity || prev.popularity), 1, 10) }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(0,0,0,0.65)"}}
         onClick={onClose}>
      <div className="dd-surface rounded-2xl p-5 w-full max-w-lg shadow-xl overflow-y-auto" style={{maxHeight:"92vh"}}
           onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="dd-display font-bold text-lg">Track a card</h3>
          <button onClick={onClose} aria-label="Close" className="dd-dim hover:opacity-70"><X size={18}/></button>
        </div>

        <p className="text-xs dd-dim mb-2">Not sure of the exact card? Type the Pokémon (or trainer) and pick from its printings.</p>
        <div className="flex gap-2">
          <input className="dd-in" placeholder="e.g. Umbreon, Iono, Giratina…" value={query}
                 onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter" && runSearch()}/>
          <button onClick={runSearch}
            className={`dd-btn holo-chip rounded-xl px-3.5 text-sm font-semibold flex items-center gap-1.5 shrink-0 ${busy || !query.trim() ? "opacity-60 pointer-events-none" : ""}`}>
            {busy ? <Loader2 size={15} className="animate-spin"/> : <Search size={15}/>}
            {busy ? "Searching…" : "Find cards"}
          </button>
        </div>
        {busy && <p className="text-xs dd-dim mt-2">Looking up sets and printings — this takes a few seconds…</p>}
        {err && <p className="text-xs mt-2" style={{color:"#F5A3A3"}}>{err}</p>}

        {shown.length > 0 && (
          <>
          <p className="text-xs dd-dim mt-3 mb-1">
            {fromCatalog
              ? 'Instant matches — built-in catalog of top chase cards. "Find cards" searches the full TCGplayer catalog online.'
              : `${shown.length} printing${shown.length === 1 ? "" : "s"} found online`}
          </p>
          <div className="rounded-xl border divide-y overflow-y-auto" style={{borderColor:"var(--line)", maxHeight:"17rem"}}>
            {shown.map((r,i)=>(
              <div key={i} role="button" tabIndex={0} onClick={()=>pick(r,i)}
                onKeyDown={e=>{ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); pick(r,i); } }}
                className={`w-full text-left px-3 py-2 dd-row hover:opacity-80 flex items-center gap-3 cursor-pointer ${picked===i ? "ring-2 ring-indigo-400 relative rounded-lg" : ""}`}>
                <CardThumb src={r.imageUrl} name={r.name}/>
                <span className="min-w-0 block flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate">{r.name}</span>
                    {r.rarity && <span className="dd-surface2 dd-dim text-xs rounded-full px-2 py-0.5 shrink-0">{r.rarity}</span>}
                  </span>
                  <span className="dd-dim text-xs mt-0.5 truncate block">
                    {[r.set, r.number, r.year].filter(Boolean).join(" · ")}
                    {r.popularity ? ` · demand ${r.popularity}/10` : ""}
                  </span>
                </span>
                {r.imageUrl && (
                  <a href={r.imageUrl} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()}
                     title="Open card image in a new tab"
                     className="dd-dim hover:opacity-70 shrink-0 p-1">
                    <ExternalLink size={14}/>
                  </a>
                )}
              </div>
            ))}
          </div>
          </>
        )}

        <div className="flex items-center gap-3 my-4" aria-hidden="true">
          <span className="h-px flex-1" style={{background:"var(--line)"}}/>
          <span className="dd-dim text-xs">{picked != null ? "picked — adjust anything below" : "or enter details manually"}</span>
          <span className="h-px flex-1" style={{background:"var(--line)"}}/>
        </div>

        <div className="grid gap-3">
          <label className="text-xs dd-dim font-medium">Card name *
            <input className="dd-in mt-1" placeholder="e.g. Umbreon VMAX (Alt Art)" value={f.name}
                   onChange={e=>setF({...f, name:e.target.value})}/>
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs dd-dim font-medium">Set
              <input className="dd-in mt-1" placeholder="Evolving Skies" value={f.set}
                     onChange={e=>setF({...f, set:e.target.value})}/>
            </label>
            <label className="text-xs dd-dim font-medium">Card #
              <input className="dd-in mt-1" placeholder="215/203" value={f.number}
                     onChange={e=>setF({...f, number:e.target.value})}/>
            </label>
            <label className="text-xs dd-dim font-medium">Set year
              <input className="dd-in mt-1" type="number" placeholder="2021" value={f.year}
                     onChange={e=>setF({...f, year:e.target.value})}/>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs dd-dim font-medium">Language
              <select className="dd-in mt-1" value={f.language} onChange={e=>setF({...f, language:e.target.value})}>
                {LANGUAGES.map(l=><option key={l}>{l}</option>)}
              </select>
            </label>
            <label className="text-xs dd-dim font-medium">Grade
              <select className="dd-in mt-1" value={f.grade} onChange={e=>setF({...f, grade:e.target.value})}>
                {GRADES.map(g=><option key={g}>{g}</option>)}
              </select>
            </label>
          </div>
          {f.grade !== "Raw" && (
            <p className="text-xs dd-dim">
              Slab prices come mostly from eBay sold listings for this exact grade. Tip: track the raw copy too and the slab view will show you the grading premium.
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs dd-dim font-medium">Quantity owned
              <input className="dd-in mt-1 dd-mono" type="number" min="1" step="1" value={f.qty}
                     onChange={e=>setF({...f, qty:e.target.value})}/>
            </label>
            <label className="text-xs dd-dim font-medium">Paid per copy (optional)
              <input className="dd-in mt-1 dd-mono" type="number" min="0" step="0.01" placeholder="0.00" value={f.paid}
                     onChange={e=>setF({...f, paid:e.target.value})}/>
            </label>
          </div>
          <label className="text-xs dd-dim font-medium">Pokémon popularity — {f.popularity}/10
            <input className="w-full mt-2" type="range" min="1" max="10" value={f.popularity}
                   onChange={e=>setF({...f, popularity:+e.target.value})}/>
            <span className="dd-dim block mt-1 font-normal">1 = niche filler · 10 = Charizard / Umbreon / Pikachu tier. Feeds the pickup score.</span>
          </label>
        </div>
        <button disabled={!ok} onClick={()=>ok && onSave({ ...f, id: uid(), name: f.name.trim(), year: +f.year || null, qty: Math.max(1, Math.round(+f.qty) || 1), paid: +f.paid > 0 ? Math.round(+f.paid*100)/100 : null })}
          className={`dd-btn mt-5 w-full rounded-xl px-3 py-2.5 text-sm font-semibold ${ok ? "holo-chip" : "dd-surface2 dd-dim cursor-not-allowed"}`}>
          Start tracking
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Detail panel                                                        */
/* ------------------------------------------------------------------ */
function DetailPanel({ card, sales, onAddSale, onDeleteSale, onDeleteCard, onRefresh, refreshing, liveInfo, rawMarket, onUpdate }){
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(()=>{ if(!confirmDelete) return; const t = setTimeout(()=>setConfirmDelete(false), 5000); return ()=>clearTimeout(t); }, [confirmDelete]);
  useEffect(()=>{ setConfirmDelete(false); }, [card.id]);
  const stats = useMemo(()=>computeStats(sales, card), [sales, card]);
  const signal = useMemo(()=>pickupSignal(card, stats), [card, stats]);
  const log = useMemo(()=>[...sales].sort((a,b)=>b.date-a.date), [sales]);
  const hi12 = stats?.ranges?.m12?.high ?? stats?.ath ?? null;
  const lo12 = stats?.ranges?.m12?.low ?? stats?.atl ?? null;

  // if this card has no year of price history, pull it automatically (once per card)
  const autoPulled = useRef({});
  useEffect(()=>{
    if(refreshing) return;
    if(card.series && card.series.length >= 14) return;
    if(autoPulled.current[card.id]) return;
    autoPulled.current[card.id] = true;
    onRefresh(card);
  }, [card, refreshing, onRefresh]);

  return (
    <div className="dd-surface rounded-2xl overflow-hidden">
      <div className="h-1.5 holo-bar" aria-hidden="true"/>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <CardThumb src={card.imageUrl} name={card.name} size="w-12 h-16"/>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="dd-display font-black text-xl leading-tight">{card.name}</h2>
                <LangChip lang={card.language}/>
                <GradeChip grade={card.grade}/>
              </div>
              <p className="dd-dim text-sm mt-0.5">{card.set}{card.number ? ` · ${card.number}` : ""} · popularity {card.popularity}/10</p>
              {card.imageUrl && (
                <a href={card.imageUrl} target="_blank" rel="noopener noreferrer"
                   className="inline-flex items-center gap-1 text-xs mt-1 underline dd-dim hover:opacity-70">
                  <ExternalLink size={11}/> view card image
                </a>
              )}
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span className="text-xs dd-dim font-medium">Owned</span>
                <button onClick={()=>onUpdate(card.id, { qty: Math.max(1, (card.qty||1) - 1) })}
                        className="dd-btn dd-surface2 rounded-md w-6 h-6 text-sm font-bold leading-none">−</button>
                <span className="dd-mono text-sm font-semibold w-6 text-center">{card.qty || 1}</span>
                <button onClick={()=>onUpdate(card.id, { qty: (card.qty||1) + 1 })}
                        className="dd-btn dd-surface2 rounded-md w-6 h-6 text-sm font-bold leading-none">+</button>
                <span className="text-xs dd-dim font-medium ml-2">Paid/copy $</span>
                <input className="dd-in dd-mono" style={{width:"5.5rem", padding:"3px 8px"}} type="number" min="0" step="0.01"
                       value={card.paid ?? ""} placeholder="—"
                       onChange={e=>onUpdate(card.id, { paid: +e.target.value > 0 ? +e.target.value : null })}/>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button onClick={()=>onRefresh(card)}
              className={`dd-btn holo-chip rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 ${refreshing ? "opacity-60 pointer-events-none" : ""}`}>
              {refreshing ? <Loader2 size={13} className="animate-spin"/> : <Globe size={13}/>}
              {refreshing ? "Checking…" : "Live check"}
            </button>
            {confirmDelete ? (
              <span className="flex items-center gap-1.5">
                <button onClick={()=>onDeleteCard(card.id)}
                  className="dd-btn text-xs font-semibold text-white rounded-lg px-2.5 py-1.5" style={{background:"#EF4444"}}>
                  Delete card + log
                </button>
                <button onClick={()=>setConfirmDelete(false)}
                  className="dd-btn dd-surface2 dd-dim text-xs font-semibold rounded-lg px-2.5 py-1.5">
                  Cancel
                </button>
              </span>
            ) : (
              <button onClick={()=>setConfirmDelete(true)} title="Stop tracking this card"
                      className="dd-dim hover:text-red-700"><Trash2 size={17}/></button>
            )}
          </div>
        </div>

        {/* headline numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          <div>
            <p className="text-xs dd-dim font-medium uppercase tracking-wide">{card.grade && card.grade !== "Raw" ? "Market value" : "Market value · NM"}</p>
            <p className="dd-mono holo-text font-bold text-2xl mt-0.5">{usd(stats?.market)}</p>
            <p className="text-xs dd-dim mt-0.5">{stats?.marketBasis}</p>
            {(card.qty||1) > 1 && stats?.market != null && (
              <p className="text-xs dd-dim">holding {usd(stats.market * (card.qty||1))} (×{card.qty})</p>
            )}
            {+card.paid > 0 && stats?.market != null && (
              <p className="text-xs font-semibold" style={{color: stats.market >= card.paid ? "var(--up)" : "var(--down)"}}>
                {stats.market >= card.paid ? "+" : "-"}{usd(Math.abs((stats.market - card.paid) * (card.qty||1)))} vs paid
              </p>
            )}
          </div>
          <div>
            <p className="text-xs dd-dim font-medium uppercase tracking-wide">Trend</p>
            <div className="mt-1.5"><TrendBadge pct={stats?.trendPct}/></div>
            <p className="text-xs dd-dim mt-0.5">{stats?.trendTag || "run another check later"}</p>
          </div>
          <div>
            <p className="text-xs dd-dim font-medium uppercase tracking-wide">12-mo high</p>
            <p className="dd-mono font-semibold text-lg mt-0.5">{usd(hi12)}</p>
            <p className="text-xs dd-dim">{hi12 && stats?.market != null
              ? (stats.market > hi12 ? "at a new high now" : `now ${(((hi12 - stats.market)/hi12)*100).toFixed(0)}% below`)
              : "past year"}</p>
          </div>
          <div>
            <p className="text-xs dd-dim font-medium uppercase tracking-wide">12-mo low</p>
            <p className="dd-mono font-semibold text-lg mt-0.5">{usd(lo12)}</p>
            <p className="text-xs dd-dim">{lo12 && stats?.market != null
              ? (stats.market < lo12 ? "breaking below it now" : `now ${(((stats.market - lo12)/lo12)*100).toFixed(0)}% above`)
              : "past year"}</p>
          </div>
        </div>

        {log.length > 0 && (
          <div className="mt-4">
            <p className="text-xs dd-dim font-medium uppercase tracking-wide mb-1.5">Last 5 sales</p>
            <div className="flex gap-2 flex-wrap">
              {log.slice(0,5).map(s=>(
                <span key={s.id} className="dd-surface rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{background:PLATFORMS[s.platform].color}} title={PLATFORMS[s.platform].name}/>
                  <span className="dd-mono text-sm font-semibold">{usd(s.price)}</span>
                  <span className="dd-dim text-xs">{shortDate(s.date)}</span>
                  {s.live && <span className="holo-chip text-xs rounded-full px-1.5 py-0.5 leading-none font-semibold">live</span>}
                </span>
              ))}
            </div>
          </div>
        )}

        {card.grade && card.grade !== "Raw" && rawMarket != null && stats?.market != null && (
          <p className="text-xs dd-dim mt-3">
            Grading premium: <span className="dd-mono font-semibold" style={{color:"var(--ink)"}}>{(stats.market / rawMarket).toFixed(1)}×</span> the raw copy you track (raw ≈ {usd(rawMarket)}). Rough grading cost + fees eat into that gap if you're deciding between buying the slab or grading a raw copy.
          </p>
        )}

        {card.grade && card.grade !== "Raw" && card.pop && (
          <p className="text-xs dd-dim mt-3">
            Population: <span className="dd-mono" style={{color:"var(--ink)"}}>{fmtPop(card.pop.atGrade)}</span> graded {card.grade}
            {card.pop.higher != null && <span> · {fmtPop(card.pop.higher)} higher</span>}
            {card.pop.total != null && <span> · {fmtPop(card.pop.total)} total graded</span>}
            <span> · as of {shortDate(card.pop.at)}</span>
          </p>
        )}

        {liveInfo && (
          <p className="text-xs dd-dim mt-3 flex items-center gap-1.5 flex-wrap">
            <Globe size={12}/>
            <span>
              Live check at {new Date(liveInfo.at).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}:
              {" "}{liveInfo.n} price{liveInfo.n === 1 ? "" : "s"} pulled · confidence {liveInfo.confidence}
              {liveInfo.note ? ` — ${liveInfo.note}` : ""}
            </span>
          </p>
        )}

        {/* per-platform table */}
        <div className="mt-5 dd-surface2 rounded-xl p-3">
          <div className="grid grid-cols-4 text-xs dd-dim font-medium pb-2 border-b dd-line">
            <span>Platform</span><span className="text-right">7-day avg</span>
            <span className="text-right">14-day avg</span><span className="text-right">Sales (14d)</span>
          </div>
          {PLATFORM_KEYS.map(p=>{
            const s = stats?.perPlatform?.[p];
            return (
              <div key={p} className="grid grid-cols-4 items-center text-sm py-1.5">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full inline-block" style={{background:PLATFORMS[p].color}}/>
                  <span className="truncate">{PLATFORMS[p].name}</span>
                </span>
                <span className="dd-mono text-right">{usd(s?.avg7)}</span>
                <span className="dd-mono text-right">{usd(s?.avg14)}</span>
                <span className="dd-mono text-right dd-dim">{s?.n14 ?? 0}</span>
              </div>
            );
          })}
        </div>

        {/* buy targets */}
        {stats?.market != null && (
          <div className="mt-4 dd-surface2 rounded-xl p-3">
            <p className="text-xs dd-dim font-medium uppercase tracking-wide mb-1.5">Buy targets</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="dd-surface rounded-lg p-2.5">
                <p className="text-xs dd-dim">80% of market — solid deal</p>
                <p className="dd-mono font-bold text-lg">{usd(stats.market * 0.8)}</p>
              </div>
              <div className="dd-surface rounded-lg p-2.5">
                <p className="text-xs dd-dim">70% of market — snag it</p>
                <p className="dd-mono font-bold text-lg">{usd(stats.market * 0.7)}</p>
              </div>
            </div>
            <p className="text-xs dd-dim mt-1.5">Use these as offer ceilings or auction limits — anything at or below beats the current {usd(stats.market)} market.</p>
          </div>
        )}

        {/* chart */}
        <div className="mt-5">
          <PriceChart sales={sales} series={card.series} loading={refreshing}/>
        </div>

        {/* pickup signal */}
        <div className="mt-4 dd-surface2 rounded-xl p-4 flex gap-4 items-center">
          <ScoreRing score={signal.score}/>
          <div className="min-w-0">
            <p className="dd-display font-bold">{signal.verdict}</p>
            <ul className="text-xs dd-dim mt-1 space-y-0.5">
              {signal.reasons.slice(0,4).map((r,i)=><li key={i}>· {r}</li>)}
            </ul>
          </div>
        </div>

        {/* add + log */}
        <div className="mt-5">
          <h3 className="dd-display font-bold text-sm mb-2">Log a sold listing</h3>
          <AddSaleForm card={card} onAdd={onAddSale}/>
        </div>

        <div className="mt-5">
          <h3 className="dd-display font-bold text-sm mb-2">Sales log <span className="dd-dim font-normal">({log.length})</span></h3>
          <div className="max-h-56 overflow-y-auto rounded-xl border dd-line divide-y" style={{borderColor:"var(--line)"}}>
            {log.length === 0 && <p className="dd-dim text-sm p-3">No sales logged yet.</p>}
            {log.map(s=>(
              <div key={s.id} className="flex items-center gap-2 px-3 py-2 text-sm dd-row">
                <span className="w-2 h-2 rounded-full shrink-0" style={{background:PLATFORMS[s.platform].color}}/>
                <span className="dd-dim w-28 shrink-0">{PLATFORMS[s.platform].name}</span>
                <span className="dd-mono font-semibold">{usd(s.price)}</span>
                {s.live && <span className="holo-chip text-xs rounded-full px-1.5 py-0.5 leading-none font-semibold">live</span>}
                <span className="dd-dim ml-auto text-xs">{new Date(s.date).toLocaleDateString()}</span>
                <button onClick={()=>onDeleteSale(s.id)} aria-label="Delete sale"
                        className="dd-dim hover:text-red-700"><X size={14}/></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main app                                                            */
/* ------------------------------------------------------------------ */
class ErrorBoundary extends React.Component {
  constructor(props){ super(props); this.state = { err: null }; }
  static getDerivedStateFromError(err){ return { err }; }
  render(){
    if(this.state.err) return (
      <div style={{minHeight:"100vh", background:"#0C0D10", color:"#F2F4F8", fontFamily:"Inter,system-ui,sans-serif", display:"flex", alignItems:"center", justifyContent:"center", padding:24}}>
        <div style={{maxWidth:480, background:"#15171C", border:"1px solid #262A33", borderRadius:16, padding:20}}>
          <p style={{fontWeight:800, fontSize:18, margin:0}}>Something broke while rendering</p>
          <p style={{color:"#F5A3A3", fontSize:13, marginTop:8, wordBreak:"break-word"}}>{String((this.state.err && this.state.err.message) || this.state.err)}</p>
          <button onClick={()=>this.setState({ err: null })}
            style={{marginTop:14, background:"#6D5DF6", color:"#fff", border:"none", borderRadius:10, padding:"8px 14px", fontWeight:700, cursor:"pointer"}}>
            Try again
          </button>
          <p style={{color:"#8A91A0", fontSize:12, marginTop:10}}>
            Your saved cards and sales are untouched — this only resets the view. Send the message above back to me and I'll fix the cause.
          </p>
        </div>
      </div>
    );
    return this.props.children;
  }
}

function DipDex(){
  const [data, setData] = useState(null);          // {cards, sales}
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("collection");    // collection | radar
  const [langFilter, setLangFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addPrefill, setAddPrefill] = useState("");
  const loaded = useRef(false);

  /* load persisted data */
  useEffect(()=>{
    (async ()=>{
      let d = null;
      try{
        if(typeof window !== "undefined" && window.storage){
          const r = await window.storage.get(STORAGE_KEY);
          if(r?.value) d = JSON.parse(r.value);
        }
      }catch(e){ /* key doesn't exist yet — first run */ }
      setData(d || { cards: [], sales: [] });
      loaded.current = true;
      setLoading(false);
    })();
  }, []);

  /* persist on change */
  useEffect(()=>{
    if(!loaded.current || !data) return;
    const t = setTimeout(async ()=>{
      try{
        if(typeof window !== "undefined" && window.storage)
          await window.storage.set(STORAGE_KEY, JSON.stringify(data));
      }catch(e){ console.error("save failed", e); }
    }, 400);
    return ()=>clearTimeout(t);
  }, [data]);

  const cards = data?.cards ?? [];
  const sales = data?.sales ?? [];
  const visibleCards = useMemo(
    ()=> cards.filter(c => langFilter === "All" || c.language === langFilter),
    [cards, langFilter]);

  const salesFor = (cardId) => sales.filter(s=>s.cardId===cardId);
  const selected = visibleCards.find(c=>c.id===selectedId) || visibleCards[0] || null;

  const rows = useMemo(()=> visibleCards.map(c=>{
    const s = computeStats(salesFor(c.id), c);
    return { card: c, stats: s, signal: pickupSignal(c, s) };
  }), [visibleCards, sales]);

  const radar = useMemo(()=> [...rows]
    .filter(r=>r.signal.score != null)
    .sort((a,b)=>b.signal.score - a.signal.score), [rows]);

  // if the selected card is a slab and its raw twin is tracked, get the raw market value
  const rawMarket = useMemo(()=>{
    if(!selected || !selected.grade || selected.grade === "Raw") return null;
    const twin = cards.find(c => c.id !== selected.id && c.name === selected.name
                                 && c.language === selected.language && (!c.grade || c.grade === "Raw"));
    if(!twin) return null;
    return computeStats(sales.filter(s=>s.cardId===twin.id), twin)?.market ?? null;
  }, [selected, cards, sales]);

  const addSale   = (sale) => setData(d=>({ ...d, sales: [...d.sales, sale] }));
  const delSale   = (id)   => setData(d=>({ ...d, sales: d.sales.filter(s=>s.id!==id) }));
  const addCard   = (card) => { setData(d=>({ ...d, cards: [...d.cards, card] })); setSelectedId(card.id);
                                setShowAdd(false); setTab("collection");
                                refreshCard(card); /* pull current prices right away so the card isn't empty */ };
  const delCard   = (id)   => { setData(d=>({ cards: d.cards.filter(c=>c.id!==id), sales: d.sales.filter(s=>s.cardId!==id) }));
                                setSelectedId(null); };
  const updateCard = (id, patch) => setData(d=>({ ...d, cards: d.cards.map(c => c.id === id ? { ...c, ...patch } : c) }));
  const loadSample = () => { const s = buildSampleData(); setData(s); setSelectedId(s.cards[0].id); setTab("collection"); };

  const [confirmClear, setConfirmClear] = useState(false);
  const clearAll = () => {
    if(!confirmClear){ setConfirmClear(true); setTimeout(()=>setConfirmClear(false), 5000); return; }
    setData({ cards: [], sales: [] }); setSelectedId(null); setConfirmClear(false);
  };

  /* ---- live updates ---- */
  const [refreshing, setRefreshing] = useState({});   // cardId -> true while checking
  const [liveInfo, setLiveInfo] = useState({});       // cardId -> {at, n, confidence, note}
  const [liveMsg, setLiveMsg] = useState(null);
  const anyBusy = Object.keys(refreshing).length > 0;

  async function refreshCard(card, opts = {}){
    if(refreshing[card.id]) return null;
    setRefreshing(r=>({ ...r, [card.id]: true }));
    if(!opts.silent) setLiveMsg(null);
    let ok = false;
    try{
      const res = await fetchLivePrices(card);
      const prices = (res.prices || []).filter(p => PLATFORM_KEYS.includes(p.platform) && +p.priceUSD > 0);
      if(!res.found || prices.length === 0){
        if(!opts.silent) setLiveMsg(`No reliable current ${card.language} prices found for ${card.name}${res.note ? ` — ${res.note}` : ""}. Adding the exact set name and card number usually helps.`);
      } else {
        ok = true;
        const now = Date.now();
        const entries = prices.map(p=>({
          id: uid(), cardId: card.id, platform: p.platform,
          price: Math.round(+p.priceUSD*100)/100, date: now, live: true,
        }));
        const hn = v => (+v > 0 ? Math.round(+v*100)/100 : null);
        const h = res.history || {};
        const hist = { at: now, low3:hn(h.low3), high3:hn(h.high3), low6:hn(h.low6), high6:hn(h.high6), low12:hn(h.low12), high12:hn(h.high12) };
        const hasHist = [hist.low3,hist.high3,hist.low6,hist.high6,hist.low12,hist.high12].some(v=>v!=null);
        const blended = Math.round(entries.reduce((a,e)=>a+e.price,0)/entries.length*100)/100;
        let rawSeries = null;
        if(res.series && Array.isArray(res.series.p) && /^\d{4}-\d{2}$/.test(String(res.series.start || ""))){
          const parts = String(res.series.start).split("-");
          const sy = +parts[0], sm = +parts[1];
          rawSeries = res.series.p.map((v, k) => {
            const d = new Date(sy, (sm - 1) + k, 15);
            return { m: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, p: v };
          });
        } else if(Array.isArray(res.series)) rawSeries = res.series;
        else if(Array.isArray(res.series12)) rawSeries = res.series12;
        const series = rawSeries
          ? rawSeries.map(pt => ({ m: String((pt && pt.m) || ""), p: Math.round(((+((pt && pt.p)) || 0))*100)/100 }))
              .filter(pt => pt.p > 0 && /^\d{4}-\d{2}$/.test(pt.m)).slice(-24)
          : null;
        const popN = v => (Number.isFinite(+v) && +v >= 0 ? Math.round(+v) : null);
        const pop = res.population && typeof res.population === "object"
          ? { at: now, atGrade: popN(res.population.atGrade), higher: popN(res.population.higher), total: popN(res.population.total) }
          : null;
        const hasPop = !!(pop && (pop.atGrade != null || pop.total != null));
        setData(d=>({ ...d,
          cards: d.cards.map(c => c.id === card.id
            ? { ...c, ...(hasHist ? { history: hist } : {}), ...(series && series.length >= 3 ? { series } : {}),
                ...(hasPop ? { pop } : {}),
                snaps: [...(c.snaps||[]), { at: now, price: blended }].slice(-60) }
            : c),
          // replace live points pulled in the last 20h so repeat checks don't stack up and skew averages
          sales: [...d.sales.filter(s => !(s.cardId === card.id && s.live && now - s.date < 20*3600000)), ...entries],
        }));
        setLiveInfo(i=>({ ...i, [card.id]: { at: now, n: entries.length, confidence: res.confidence || "medium", note: res.note || "" }}));
      }
    }catch(e){
      if(!opts.silent) setLiveMsg(`Live check for ${card.name} failed${e?.message ? ` (${e.message})` : ""} — this is usually momentary. Retry in a few seconds.`);
    }finally{
      setRefreshing(r=>{ const c = { ...r }; delete c[card.id]; return c; });
    }
    return ok;
  }

  const [bulk, setBulk] = useState(null);   // {done, total} while Live check all runs
  const busyAll = anyBusy || !!bulk;

  async function refreshAll(){
    if(busyAll || visibleCards.length === 0) return;
    const list = visibleCards;
    const failed = [];
    setLiveMsg(null);
    setBulk({ done: 0, total: list.length });
    for(let i = 0; i < list.length; i++){
      const ok = await refreshCard(list[i], { silent: true });
      if(ok === false) failed.push(list[i].name);
      setBulk({ done: i + 1, total: list.length });
    }
    setBulk(null);
    if(failed.length){
      setLiveMsg(`Updated ${list.length - failed.length} of ${list.length} cards. No usable prices came back for: ${failed.join(", ")} — retry those individually, or add their exact set name and card number.`);
    }
  }

  /* ---- live market mode: auto-sweep every 10 minutes while the app is open ---- */
  const refreshAllRef = useRef(null);
  refreshAllRef.current = refreshAll;
  const [auto, setAuto] = useState(false);
  useEffect(()=>{
    if(!auto) return;
    refreshAllRef.current?.();
    const t = setInterval(()=>refreshAllRef.current?.(), 10*60*1000);
    return ()=>clearInterval(t);
  }, [auto]);

  /* biggest moves between the last two checks — the ticker */
  const movers = useMemo(()=> rows
    .map(r => ({ row: r, move: computeMove(r.card) }))
    .filter(m => m.move && Math.abs(m.move.pct) >= 0.5 && m.row.stats)
    .sort((a,b)=>Math.abs(b.move.pct)-Math.abs(a.move.pct))
    .slice(0,5), [rows]);

  /* raw vs slab: when both versions of a card are tracked, call which is the better buy */
  const twinRec = (row) => {
    const { card, signal } = row;
    if(signal.score == null) return null;
    const isSlab = !!(card.grade && card.grade !== "Raw");
    const twin = rows.find(r => r.card.id !== card.id && r.card.name === card.name && r.card.language === card.language
      && (isSlab ? (!r.card.grade || r.card.grade === "Raw") : !!(r.card.grade && r.card.grade !== "Raw")));
    if(!twin || twin.signal.score == null) return null;
    const slabRow = isSlab ? row : twin;
    const rawRow  = isSlab ? twin : row;
    const prem = slabRow.stats?.market && rawRow.stats?.market ? slabRow.stats.market / rawRow.stats.market : null;
    const diff = rawRow.signal.score - slabRow.signal.score;
    const call = diff >= 8 ? "the raw copy is the better value right now"
               : diff <= -8 ? `the ${slabRow.card.grade} slab is the better pickup right now`
               : "toss-up — raw if you trust your grading eye, slab for certainty";
    return `Raw ${rawRow.signal.score} vs ${slabRow.card.grade} ${slabRow.signal.score}${prem ? ` · slab premium ${prem.toFixed(1)}×` : ""} — ${call}`;
  };

  /* ---- the wire: auto-generated market headlines from your own data ---- */
  const wire = useMemo(()=>{
    const items = [];
    for(const r of rows){
      const { card, stats, signal } = r;
      if(!stats) continue;
      const at = card.snaps?.length ? card.snaps[card.snaps.length-1].at : Date.now();
      const nm = card.name + (card.grade && card.grade !== "Raw" ? ` (${card.grade})` : "");
      const mv = computeMove(card);
      if(signal.newLow) items.push({ pr: 100, tag: "BREAKING", tone: "down", at, id: card.id,
        h: `${nm} breaks its 12-month low`,
        b: card.popularity >= 8
          ? `Now ${usd(stats.market)} — a heavy-demand Pokémon under its yearly floor is the classic comeback setup. Watch for the selling to slow.`
          : `Now ${usd(stats.market)}. With softer demand, lows can keep sliding — no rush to catch this one.` });
      if(mv && Math.abs(mv.pct) >= 2) items.push({ pr: 60 + Math.min(Math.abs(mv.pct), 30), tag: mv.pct > 0 ? "MOVER ▲" : "MOVER ▼", tone: mv.pct > 0 ? "up" : "down", at: mv.at, id: card.id,
        h: `${nm} ${mv.pct > 0 ? "jumps" : "slides"} ${Math.abs(mv.pct).toFixed(1)}% between checks`,
        b: mv.pct > 0
          ? `Bid up to ${usd(stats.market)}. ${stats.trendPct != null && stats.trendPct > 0 ? "Momentum building on the week." : "One print doesn't make a trend — confirm on the next sweep."}`
          : `Marked down to ${usd(stats.market)}. ${signal.score >= 70 ? "The signal says this discount is worth a look." : "Knife-catchers beware."}` });
      else if(stats.trendPct != null && Math.abs(stats.trendPct) >= 8) items.push({ pr: 50 + Math.min(Math.abs(stats.trendPct), 25), tag: stats.trendPct > 0 ? "TRENDING ▲" : "TRENDING ▼", tone: stats.trendPct > 0 ? "up" : "down", at, id: card.id,
        h: `${nm} ${stats.trendPct > 0 ? `rallies ${stats.trendPct.toFixed(0)}%` : `bleeds ${Math.abs(stats.trendPct).toFixed(0)}%`} (${stats.trendTag})`,
        b: `Trading at ${usd(stats.market)}${stats.ranges?.m12?.low != null && stats.ranges?.m12?.high != null ? ` against a 12-month range of ${usd(stats.ranges.m12.low)}–${usd(stats.ranges.m12.high)}` : ""}.` });
      if(signal.score >= 70) items.push({ pr: 55 + (signal.score - 70), tag: "ANALYST CALL", tone: "call", at, id: card.id,
        h: `Strong pickup: ${nm} at ${usd(stats.market)} (score ${signal.score})`,
        b: signal.reasons[0] || "" });
    }
    return items.sort((a,b)=>b.pr - a.pr).slice(0, 14);
  }, [rows]);

  /* ---- AI Morning Brief: analyst writeup of the whole binder ---- */
  const [briefBusy, setBriefBusy] = useState(false);
  const brief = data?.brief || null;
  async function generateBrief(){
    if(briefBusy) return;
    setBriefBusy(true);
    setLiveMsg(null);
    try{
      const summary = rows.filter(r=>r.stats).map(r=>({
        name: r.card.name + (r.card.grade && r.card.grade !== "Raw" ? ` (${r.card.grade})` : ""),
        language: r.card.language, set: r.card.set, year: r.card.year || null,
        priceUSD: r.stats.market, hi12: r.stats.ranges?.m12?.high ?? null, lo12: r.stats.ranges?.m12?.low ?? null,
        trendPct: r.stats.trendPct != null ? +r.stats.trendPct.toFixed(1) : null,
        pickupScore: r.signal.score, verdict: r.signal.verdict, breakingYearlyLow: !!r.signal.newLow,
        popularity: r.card.popularity,
      }));
      const prompt = `You are a sharp financial-news writer covering the Pokémon TCG singles market. Here is my tracked portfolio as JSON:
${JSON.stringify(summary)}

Use web search for two things: (1) 1-2 real, current Pokémon TCG market headlines (set releases, reprint announcements, grading-industry news) that could affect these cards, and (2) a market-wide movers scan — which Pokémon cards and graded slabs are trending up or down across the market RIGHT NOW, using sources like Card Ladder movers and indexes, TCGplayer trending and best-selling pages, and PriceCharting movers. Only include what you actually find.

Write a punchy market brief in the style of finance news. Respond with ONLY a raw JSON object, no markdown fences, no commentary:
{"stories":[{"tag":"BREAKING|MOVERS|MARKET|CALL","headline":"short punchy headline","body":"1-2 sentences with specific prices/percentages"}],"picks":[{"name":"exact card name from my data","action":"Buy the dip|Watch|Wait","why":"one sentence"}],"watchlist":[{"name":"card or slab from the wider market, NOT in my data","direction":"rising|falling","note":"one sentence with a figure when found","suggestion":"Pick up|Watch|Avoid"}]}
3-5 stories, 2-3 picks, 2-4 watchlist entries. Use only numbers from my data or from search results — never invent figures.`;
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
          tools: [{ type: "web_search_20250305", name: "web_search" }],
        }),
      });
      const resp = await response.json();
      const text = (resp.content || []).map(b => (b.type === "text" ? b.text : "")).filter(Boolean).join("\n");
      if(resp && resp.error) throw new Error(resp.error.message || "service error");
      const parsed = parseLooseJson(text);
      setData(d=>({ ...d, brief: { at: Date.now(), stories: parsed.stories || [], picks: parsed.picks || [], watchlist: parsed.watchlist || [] } }));
    }catch(e){
      setLiveMsg("Brief generation failed — try again in a moment.");
    }finally{
      setBriefBusy(false);
    }
  }

  /* ---- market scan: batch-price the whole built-in catalog for rises/drops ---- */
  const [scanBusy, setScanBusy] = useState(null);   // {done, total} while scanning
  const scan = data?.scan || null;
  async function scanMarket(){
    if(scanBusy) return;
    setLiveMsg(null);
    const universe = QUICK_CATALOG;
    const chunks = [];
    for(let i = 0; i < universe.length; i += 14) chunks.push(universe.slice(i, i + 14));
    setScanBusy({ done: 0, total: chunks.length });
    const items = [];
    try{
      for(let ci = 0; ci < chunks.length; ci++){
        const chunk = chunks[ci];
        const listing = chunk.map((c, i) => `${i+1}. ${c.name} — ${c.set} ${c.number}`).join("\n");
        const prompt = `You are pricing Pokémon cards. For each numbered card below, give the CURRENT raw NEAR MINT market price in USD (TCGplayer market price preferred, PriceCharting as backup) and its approximate price change over the last 30 days in percent (negative = falling), based on TCGplayer/PriceCharting price trends. Use web search as needed.

Cards:
${listing}

Respond with ONLY a raw JSON object, no markdown fences:
{"items":[{"n":1,"priceUSD":0,"pct30d":0}]}
Include an entry for every numbered card, in order. Reasonable estimates are fine. Use null for priceUSD only if a card truly cannot be found.`;
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-6",
            max_tokens: 1000,
            messages: [{ role: "user", content: prompt }],
            tools: [{ type: "web_search_20250305", name: "web_search" }],
          }),
        });
        const resp = await response.json();
        const text = (resp.content || []).map(b => (b.type === "text" ? b.text : "")).filter(Boolean).join("\n");
        {
          try{
            const parsed = parseLooseJson(text);
            for(const it of (parsed.items || [])){
              const src = chunk[(+it.n) - 1];
              if(!src || !(+it.priceUSD > 0)) continue;
              items.push({ name: src.name, set: src.set, number: src.number, popularity: src.popularity, year: src.year,
                           price: Math.round(+it.priceUSD * 100)/100,
                           pct: it.pct30d == null ? null : +(+it.pct30d).toFixed(1) });
            }
          }catch(e){ /* skip a bad batch, keep going */ }
        }
        setScanBusy({ done: ci + 1, total: chunks.length });
      }
      if(items.length) setData(d=>({ ...d, scan: { at: Date.now(), items } }));
      else setLiveMsg("The market scan came back empty — try again in a moment.");
    }catch(e){
      if(items.length) setData(d=>({ ...d, scan: { at: Date.now(), items } }));
      setLiveMsg("The market scan hit an error partway — saved what it gathered so far.");
    }finally{
      setScanBusy(null);
    }
  }

  if(loading) return (
    <div className="dd-root flex items-center justify-center">
      <style>{CSS}</style>
      <p className="dd-dim text-sm">Opening your binder…</p>
    </div>
  );

  return (
    <div className="dd-root">
      <style>{CSS}</style>
      <div className="max-w-6xl mx-auto px-4 pb-16">

        {/* header */}
        <header className="flex flex-wrap items-center gap-3 py-5">
          <div className="mr-auto">
            <h1 className="dd-display font-black text-2xl tracking-tight leading-none">
              Dip<span className="holo-text">Dex</span>
            </h1>
            <p className="dd-dim text-xs mt-1">Singles market desk — comps, dips & pickup signals</p>
          </div>

          <nav className="flex dd-surface rounded-xl p-1 gap-1" aria-label="Views">
            {[["collection","Collection",LayoutGrid],["radar","Pickup radar",Radar],["news","Market news",Newspaper]].map(([k,label,Icon])=>(
              <button key={k} onClick={()=>setTab(k)}
                className={`dd-btn flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg ${tab===k ? "holo-chip" : "dd-dim"}`}>
                <Icon size={15}/>{label}
              </button>
            ))}
          </nav>

          <select className="dd-in" style={{width:"auto"}} value={langFilter}
                  onChange={e=>setLangFilter(e.target.value)} aria-label="Filter by language">
            <option value="All">All languages</option>
            {LANGUAGES.map(l=><option key={l}>{l}</option>)}
          </select>

          {cards.length > 0 && (
            <button onClick={refreshAll}
              className={`dd-btn dd-surface rounded-xl px-3.5 py-2 text-sm font-semibold flex items-center gap-1.5 ${busyAll ? "opacity-60 pointer-events-none" : ""}`}>
              {busyAll ? <Loader2 size={15} className="animate-spin"/> : <Globe size={15}/>}
              {bulk ? `Checking ${bulk.done}/${bulk.total}…` : busyAll ? "Checking…" : "Live check all"}
            </button>
          )}

          <button onClick={()=>{setAddPrefill(""); setShowAdd(true);}}
            className="dd-btn holo-chip rounded-xl px-3.5 py-2 text-sm font-semibold flex items-center gap-1.5">
            <Plus size={15}/> Track card
          </button>
        </header>

        {liveMsg && (
          <div className="rounded-xl px-4 py-2.5 text-sm mb-4 flex items-start gap-2 border"
               style={{borderColor:"#5C2B2B", background:"#241315", color:"#F5A3A3"}}>
            <span>{liveMsg}</span>
            <button onClick={()=>setLiveMsg(null)} className="ml-auto shrink-0 mt-0.5" aria-label="Dismiss"><X size={14}/></button>
          </div>
        )}

        {/* empty state */}
        {cards.length === 0 && (
          <div className="dd-surface rounded-2xl p-10 text-center mt-6">
            <Sparkles className="mx-auto mb-3" size={26} style={{color:"#7A5CFF"}}/>
            <h2 className="dd-display font-bold text-lg">Your binder is empty</h2>
            <p className="dd-dim text-sm mt-1 max-w-md mx-auto">
              Track a card, then log sold listings you see on TCGplayer, eBay, or PriceCharting.
              DipDex turns them into per-platform averages, trend lines, and pickup signals — kept per language.
            </p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={loadSample} className="dd-btn holo-chip rounded-xl px-4 py-2 text-sm font-semibold flex items-center gap-1.5">
                <Database size={15}/> Load sample data
              </button>
              <button onClick={()=>{setAddPrefill(""); setShowAdd(true);}} className="dd-btn dd-surface rounded-xl px-4 py-2 text-sm font-semibold">
                Track my first card
              </button>
            </div>
          </div>
        )}

        {/* collection */}
        {cards.length > 0 && tab === "collection" && (
          <div className="grid gap-4">
            <PortfolioCard rows={rows}/>
            <div className="grid lg:grid-cols-5 gap-4 items-start">
            <div className="lg:col-span-2 grid gap-2">
              {visibleCards.length === 0 && (
                <p className="dd-dim text-sm p-4">No {langFilter} cards tracked yet.</p>
              )}
              {rows.map(({card, stats})=>(
                <button key={card.id} onClick={()=>setSelectedId(card.id)}
                  className={`dd-btn dd-surface rounded-xl p-3.5 text-left flex items-center gap-3 w-full ${selected?.id===card.id ? "ring-2 ring-indigo-400" : ""}`}>
                  <CardThumb src={card.imageUrl} name={card.name}/>
                  <div className="min-w-0 mr-auto">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm truncate">{card.name}</span>
                      <LangChip lang={card.language}/>
                      <GradeChip grade={card.grade}/>
                    </div>
                    <p className="dd-dim text-xs mt-0.5 truncate">{card.set}{card.number ? ` · ${card.number}` : ""}</p>
                    <div className="mt-1"><TrendBadge pct={stats?.trendPct}/></div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="dd-mono font-bold">{usd(stats?.market != null ? stats.market * (card.qty||1) : null)}</p>
                    <p className="dd-dim text-xs">{(card.qty||1) > 1 ? `×${card.qty} · ${usd(stats?.market)} ea` : (stats ? `${stats.count14} sales/14d` : "no data")}</p>
                  </div>
                  <ChevronRight size={16} className="dd-dim shrink-0"/>
                </button>
              ))}
            </div>
            <div className="lg:col-span-3">
              {selected
                ? <DetailPanel card={selected} sales={salesFor(selected.id)}
                    onAddSale={addSale} onDeleteSale={delSale} onDeleteCard={delCard}
                    onRefresh={refreshCard} refreshing={!!refreshing[selected.id]}
                    liveInfo={liveInfo[selected.id]} rawMarket={rawMarket} onUpdate={updateCard}/>
                : <p className="dd-dim text-sm p-4">Select a card to see its market breakdown.</p>}
            </div>
            </div>
          </div>
        )}

        {/* radar */}
        {cards.length > 0 && tab === "radar" && (
          <div className="grid gap-3 max-w-3xl">
            <div className="dd-surface rounded-2xl p-3.5 flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className="relative flex h-2.5 w-2.5">
                  {auto && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{background:"#22C55E"}}/>}
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{background: auto ? "#22C55E" : "#9AA3B5"}}/>
                </span>
                {auto ? "LIVE — auto-sweeping every 10 min" : "Auto updates off"}
              </span>
              {bulk && <span className="dd-dim text-xs">checking {bulk.done}/{bulk.total}…</span>}
              <button onClick={()=>setAuto(a=>!a)}
                className={`dd-btn rounded-xl px-3.5 py-2 text-sm font-semibold ml-auto ${auto ? "dd-surface2 dd-dim" : "holo-chip"}`}>
                {auto ? "Stop" : "Go live"}
              </button>
            </div>

            {movers.length > 0 && (
              <div className="dd-surface rounded-2xl p-3.5">
                <p className="text-xs dd-dim font-medium uppercase tracking-wide mb-1.5">Biggest moves since previous check</p>
                <div className="grid gap-1">
                  {movers.map(({row, move})=>(
                    <button key={row.card.id} onClick={()=>{setSelectedId(row.card.id); setTab("collection");}}
                      className="flex items-center gap-2 text-sm py-1 text-left w-full hover:opacity-75">
                      <CardThumb src={row.card.imageUrl} name={row.card.name} size="w-7 h-9"/>
                      <span className="font-semibold truncate">{row.card.name}</span>
                      <GradeChip grade={row.card.grade}/>
                      <span className="dd-mono ml-auto shrink-0">{usd(row.stats?.market)}</span>
                      <span className="dd-mono text-xs font-bold px-2 py-0.5 rounded-md text-white shrink-0"
                            style={{background: move.pct >= 0 ? "#22C55E" : "#EF4444", minWidth:"3.6rem", textAlign:"center"}}>
                        {move.pct >= 0 ? "+" : ""}{move.pct.toFixed(1)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="dd-dim text-sm">
              Ranked by pickup score: where today's price sits vs the card's 12-, 6-, and 3-month lows and highs
              (near the yearly low scores best), trend shape (stabilizing beats free-falling), Pokémon popularity,
              and how liquid the market is. Run a live check on a card to pull its year of price history.
            </p>
            {radar.length === 0 && (
              <div className="dd-surface rounded-2xl p-6 text-center">
                <p className="dd-dim text-sm">No signals yet — pull current prices and a year of history for your cards first.</p>
                <button onClick={refreshAll}
                  className={`dd-btn holo-chip rounded-xl px-4 py-2 text-sm font-semibold mt-3 inline-flex items-center gap-1.5 ${busyAll ? "opacity-60 pointer-events-none" : ""}`}>
                  {busyAll ? <Loader2 size={15} className="animate-spin"/> : <Globe size={15}/>}
                  {bulk ? `Checking ${bulk.done}/${bulk.total}…` : busyAll ? "Checking…" : "Live check all"}
                </button>
              </div>
            )}
            {radar.map((row)=>{ const { card, stats, signal } = row; const rec = twinRec(row); return (
              <div key={card.id} className="dd-surface rounded-2xl p-4 flex gap-4 items-center">
                <ScoreRing score={signal.score}/>
                <div className="min-w-0 mr-auto">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="dd-display font-bold">{card.name}</span>
                    <LangChip lang={card.language}/>
                    <GradeChip grade={card.grade}/>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${signal.score>=70 ? "holo-chip" : "dd-surface2 dd-dim"}`}>
                      {signal.verdict}
                    </span>
                    {signal.newLow && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{background:"#EF4444"}}>
                        NEW LOW
                      </span>
                    )}
                  </div>
                  <p className="dd-dim text-xs mt-0.5">
                    {card.set} · {usd(stats?.market)} now
                    {stats?.ranges?.m12?.low != null && stats?.ranges?.m12?.high != null
                      ? ` · 12-mo range ${usd(stats.ranges.m12.low)}–${usd(stats.ranges.m12.high)}`
                      : ` · logged high ${usd(stats?.ath)} / low ${usd(stats?.atl)}`}
                    {card.grade && card.grade !== "Raw" && card.pop?.atGrade != null
                      ? ` · pop ${fmtPop(card.pop.atGrade)}`
                      : ""}
                  </p>
                  <ul className="text-xs dd-dim mt-1.5 space-y-0.5">
                    {signal.reasons.slice(0,4).map((r,i)=><li key={i}>· {r}</li>)}
                  </ul>
                  {rec && <p className="text-xs mt-1.5 font-semibold" style={{color:"#8B7BFF"}}>{rec}</p>}
                </div>
                <button onClick={()=>{setSelectedId(card.id); setTab("collection");}}
                        className="dd-btn dd-surface2 rounded-lg px-3 py-1.5 text-xs font-semibold shrink-0">
                  Open
                </button>
              </div>
            ); })}
            {rows.filter(r=>r.signal.score == null).map(({card})=>(
              <div key={card.id} className="dd-surface rounded-2xl p-3.5 flex items-center gap-3">
                <CardThumb src={card.imageUrl} name={card.name}/>
                <span className="dd-dim text-sm mr-auto truncate">{card.name} — no price data yet</span>
                <button onClick={()=>refreshCard(card)}
                  className={`dd-btn holo-chip rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 shrink-0 ${refreshing[card.id] ? "opacity-60 pointer-events-none" : ""}`}>
                  {refreshing[card.id] ? <Loader2 size={13} className="animate-spin"/> : <Globe size={13}/>}
                  {refreshing[card.id] ? "Checking…" : "Live check"}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* market news */}
        {cards.length > 0 && tab === "news" && (
          <div className="grid gap-3 max-w-3xl">

            {/* morning brief */}
            <div className="dd-surface rounded-2xl overflow-hidden">
              <div className="h-1.5 holo-bar" aria-hidden="true"/>
              <div className="p-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <Newspaper size={16}/>
                  <p className="dd-display font-black">Morning Brief</p>
                  {brief && <span className="dd-dim text-xs ml-auto">{ago(brief.at)}</span>}
                </div>
                {!brief && (
                  <p className="dd-dim text-sm mt-1.5">
                    An analyst-style rundown of your whole binder — what's moving, why, and what's worth grabbing —
                    with a couple of real market headlines pulled in when they matter.
                  </p>
                )}
                {brief?.stories?.map((st, i)=>(
                  <div key={i} className="mt-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${st.tag === "CALL" ? "holo-chip" : "text-white"}`}
                            style={st.tag === "CALL" ? {} : {background: st.tag === "BREAKING" ? "#EF4444" : st.tag === "MOVERS" ? "#22C55E" : "#8A91A0"}}>
                        {st.tag}
                      </span>
                      <p className="dd-display font-bold leading-snug">{st.headline}</p>
                    </div>
                    <p className="dd-dim text-sm mt-1">{st.body}</p>
                  </div>
                ))}
                {brief?.watchlist?.length > 0 && (
                  <div className="mt-4 dd-surface2 rounded-xl p-3">
                    <p className="text-xs dd-dim font-medium uppercase tracking-wide mb-1.5">Market watch — beyond your binder</p>
                    {brief.watchlist.map((w, i)=>(
                      <div key={i} className="flex items-start gap-2 py-1.5">
                        {w.direction === "rising"
                          ? <TrendingUp size={14} className="dd-up mt-0.5 shrink-0"/>
                          : <TrendingDown size={14} className="dd-down mt-0.5 shrink-0"/>}
                        <p className="text-sm min-w-0">
                          <span className="font-bold">{w.name}</span>
                          {w.suggestion && <span className={`text-xs font-bold ml-1.5 px-1.5 py-0.5 rounded-full ${w.suggestion === "Pick up" ? "holo-chip" : "dd-surface dd-dim"}`}>{w.suggestion}</span>}
                          <span className="dd-dim"> — {w.note}</span>
                        </p>
                        <button onClick={()=>{ setAddPrefill(w.name); setShowAdd(true); }}
                          className="dd-btn dd-surface rounded-lg px-2.5 py-1 text-xs font-semibold ml-auto shrink-0">
                          Track
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {brief?.picks?.length > 0 && (
                  <div className="mt-4 dd-surface2 rounded-xl p-3">
                    <p className="text-xs dd-dim font-medium uppercase tracking-wide mb-1.5">Picks</p>
                    {brief.picks.map((pk, i)=>(
                      <p key={i} className="text-sm py-0.5">
                        <span className="font-bold">{pk.action}</span> — {pk.name}<span className="dd-dim">: {pk.why}</span>
                      </p>
                    ))}
                  </div>
                )}
                <button onClick={generateBrief}
                  className={`dd-btn holo-chip rounded-xl px-3.5 py-2 text-sm font-semibold mt-4 inline-flex items-center gap-1.5 ${briefBusy ? "opacity-60 pointer-events-none" : ""}`}>
                  {briefBusy ? <Loader2 size={15} className="animate-spin"/> : <Sparkles size={15}/>}
                  {briefBusy ? "Writing the brief…" : brief ? "Refresh the brief" : "Generate the brief"}
                </button>
              </div>
            </div>

            {/* market radar: the whole catalog scanned for moves */}
            <div className="dd-surface rounded-2xl p-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Radar size={16}/>
                <p className="dd-display font-black">Market radar — top chase cards</p>
                {scan && <span className="dd-dim text-xs ml-auto">{ago(scan.at)}</span>}
              </div>
              {!scan && (
                <p className="dd-dim text-sm mt-1.5">
                  Sweep the built-in catalog of {QUICK_CATALOG.length} chase cards for current NM prices and 30-day moves —
                  the biggest droppers surface first. Takes a couple of minutes.
                </p>
              )}
              {scan && (
                <div className="mt-2 divide-y overflow-y-auto" style={{maxHeight:"22rem"}}>
                  {[...scan.items].sort((a,b)=>(a.pct ?? 0)-(b.pct ?? 0)).map((it, i)=>(
                    <div key={i} className="flex items-center gap-2 py-1.5 text-sm">
                      <span className="min-w-0 truncate">
                        <span className="font-semibold">{it.name}</span>
                        <span className="dd-dim text-xs"> · {it.set}</span>
                      </span>
                      <span className="dd-mono ml-auto shrink-0">{usd(it.price)}</span>
                      {it.pct != null && (
                        <span className="dd-mono text-xs font-bold px-2 py-0.5 rounded-md text-white shrink-0"
                              style={{background: it.pct >= 0 ? "#22C55E" : "#EF4444", minWidth:"3.4rem", textAlign:"center"}}>
                          {it.pct >= 0 ? "+" : ""}{it.pct}%
                        </span>
                      )}
                      <button onClick={()=>{ setAddPrefill(it.name); setShowAdd(true); }}
                        className="dd-btn dd-surface2 rounded-lg px-2 py-1 text-xs font-semibold shrink-0">
                        Track
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={scanMarket}
                className={`dd-btn holo-chip rounded-xl px-3.5 py-2 text-sm font-semibold mt-3 inline-flex items-center gap-1.5 ${scanBusy ? "opacity-60 pointer-events-none" : ""}`}>
                {scanBusy ? <Loader2 size={15} className="animate-spin"/> : <Radar size={15}/>}
                {scanBusy ? `Scanning ${scanBusy.done}/${scanBusy.total} batches…` : scan ? "Re-scan the market" : "Scan the market"}
              </button>
            </div>

            {/* the wire */}
            <p className="text-xs dd-dim font-medium uppercase tracking-wide mt-1">The wire — from your tracked cards</p>
            {wire.length === 0 && (
              <div className="dd-surface rounded-2xl p-6 text-center">
                <p className="dd-dim text-sm">The wire is quiet — run a live check sweep to print fresh headlines.</p>
                <button onClick={refreshAll}
                  className={`dd-btn holo-chip rounded-xl px-4 py-2 text-sm font-semibold mt-3 inline-flex items-center gap-1.5 ${busyAll ? "opacity-60 pointer-events-none" : ""}`}>
                  {busyAll ? <Loader2 size={15} className="animate-spin"/> : <Globe size={15}/>}
                  {bulk ? `Checking ${bulk.done}/${bulk.total}…` : busyAll ? "Checking…" : "Live check all"}
                </button>
              </div>
            )}
            {wire.map((item, i)=>(
              <div key={item.id + item.tag + i} className="dd-surface rounded-2xl p-4">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.tone === "call" ? "holo-chip" : "text-white"}`}
                        style={item.tone === "call" ? {} : {background: item.tone === "up" ? "#22C55E" : "#EF4444"}}>
                    {item.tag}
                  </span>
                  <span className="dd-dim text-xs ml-auto">{ago(item.at)}</span>
                </div>
                <p className="dd-display font-bold mt-1.5 leading-snug">{item.h}</p>
                <p className="dd-dim text-sm mt-1">{item.b}</p>
                <button onClick={()=>{setSelectedId(item.id); setTab("collection");}}
                  className="dd-btn dd-surface2 rounded-lg px-3 py-1.5 text-xs font-semibold mt-2.5">
                  Open card
                </button>
              </div>
            ))}
          </div>
        )}

        {/* footer */}
        {cards.length > 0 && (
          <footer className="flex flex-wrap items-center gap-3 mt-10 text-xs dd-dim">
            <span>Live check pulls current prices via Claude's web search — treat those as estimates; logged sold listings are the ground truth. Highs/lows come from your full history. Everything saves automatically.</span>
            <span className="ml-auto flex gap-3">
              <button onClick={loadSample} className="underline hover:opacity-70 flex items-center gap-1"><RefreshCw size={12}/> Reload sample data</button>
              <button onClick={clearAll} className={`underline hover:opacity-70 text-red-700 ${confirmClear ? "font-bold" : ""}`}>
                {confirmClear ? "Click again to delete everything" : "Clear everything"}
              </button>
            </span>
          </footer>
        )}
      </div>

      {showAdd && <AddCardModal onClose={()=>setShowAdd(false)} onSave={addCard} initialQuery={addPrefill}/>}
    </div>
  );
}

export default function App(){
  return <ErrorBoundary><DipDex/></ErrorBoundary>;
}
