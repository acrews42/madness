import { useState, useEffect, useCallback, useRef } from "react";

// ─── INITIAL TEAM DATA (baseline - gets overridden by live data) ───
const INITIAL_TEAMS = {
  DUKE: { name: "Duke", abbr: "DUKE", seed: 1, region: "East", conf: "ACC", record: "34-2", color: "#003087", accent: "#fff", kenpom: 1, offRtg: 122.3, defRtg: 88.1, tempo: 69.2, sos: 8, keyPlayer: "Cooper Flagg", ppg: 82.1, oppg: 62.4, rpg: 38.2, apg: 18.1, fgPct: 0.492, threePct: 0.374, ftPct: 0.782, tourneyWins: 2, tourneyPath: ["vs (16) Siena W 71-65", "vs (9) TCU W 81-58"], injuries: [] },
  SJU: { name: "St. John's", abbr: "SJU", seed: 5, region: "East", conf: "Big East", record: "30-6", color: "#C8102E", accent: "#fff", kenpom: 12, offRtg: 116.8, defRtg: 93.2, tempo: 66.8, sos: 22, keyPlayer: "Dylan Darling", ppg: 78.4, oppg: 68.2, rpg: 35.1, apg: 15.8, fgPct: 0.461, threePct: 0.352, ftPct: 0.754, tourneyWins: 2, tourneyPath: ["vs (12) N. Iowa W 79-53", "vs (4) Kansas W (buzzer)"], injuries: [] },
  MSU: { name: "Michigan St.", abbr: "MSU", seed: 3, region: "East", conf: "Big Ten", record: "27-7", color: "#18453B", accent: "#fff", kenpom: 9, offRtg: 115.2, defRtg: 90.8, tempo: 67.5, sos: 5, keyPlayer: "Coen Carr", ppg: 76.8, oppg: 65.9, rpg: 37.8, apg: 16.2, fgPct: 0.473, threePct: 0.341, ftPct: 0.721, tourneyWins: 2, tourneyPath: ["vs (14) NDSU W 92-67", "vs (6) Louisville W 8pt"], injuries: [] },
  CONN: { name: "UConn", abbr: "CONN", seed: 2, region: "East", conf: "Big East", record: "31-5", color: "#000E2F", accent: "#fff", kenpom: 4, offRtg: 119.5, defRtg: 89.4, tempo: 68.1, sos: 15, keyPlayer: "Alex Karaban", ppg: 80.2, oppg: 64.1, rpg: 36.9, apg: 17.5, fgPct: 0.485, threePct: 0.368, ftPct: 0.768, tourneyWins: 2, tourneyPath: ["vs (15) Furman W 82-71", "vs (7) UCLA W 73-57"], injuries: [] },
  IOWA: { name: "Iowa", abbr: "IOWA", seed: 9, region: "South", conf: "Big Ten", record: "23-12", color: "#FFCD00", accent: "#000", kenpom: 28, offRtg: 112.1, defRtg: 95.8, tempo: 70.4, sos: 12, keyPlayer: "Alvaro Folgueiras", ppg: 77.6, oppg: 72.1, rpg: 34.2, apg: 15.1, fgPct: 0.448, threePct: 0.338, ftPct: 0.745, tourneyWins: 2, tourneyPath: ["vs (8) Clemson W 67-61", "vs (1) Florida W 73-72"], injuries: [] },
  NEB: { name: "Nebraska", abbr: "NEB", seed: 4, region: "South", conf: "Big Ten", record: "28-6", color: "#E41C38", accent: "#fff", kenpom: 14, offRtg: 114.9, defRtg: 91.5, tempo: 67.8, sos: 7, keyPlayer: "Tyler Tanner", ppg: 76.2, oppg: 64.8, rpg: 36.5, apg: 16.8, fgPct: 0.465, threePct: 0.349, ftPct: 0.761, tourneyWins: 2, tourneyPath: ["vs (13) Troy W 76-47", "vs (5) Vanderbilt W 74-72"], injuries: [] },
  ILL: { name: "Illinois", abbr: "ILL", seed: 3, region: "South", conf: "Big Ten", record: "26-8", color: "#E04E39", accent: "#fff", kenpom: 8, offRtg: 117.6, defRtg: 90.2, tempo: 68.9, sos: 4, keyPlayer: "Zvonimir Ivisic", ppg: 79.5, oppg: 66.3, rpg: 37.1, apg: 16.9, fgPct: 0.478, threePct: 0.358, ftPct: 0.773, tourneyWins: 2, tourneyPath: ["vs (14) UMES W 105-?", "vs (11) VCU W 76-55"], injuries: [] },
  HOU: { name: "Houston", abbr: "HOU", seed: 2, region: "South", conf: "Big 12", record: "30-6", color: "#C8102E", accent: "#fff", kenpom: 3, offRtg: 118.1, defRtg: 87.9, tempo: 65.4, sos: 3, keyPlayer: "J'Wan Roberts", ppg: 75.8, oppg: 59.2, rpg: 38.5, apg: 14.8, fgPct: 0.471, threePct: 0.345, ftPct: 0.738, tourneyWins: 2, tourneyPath: ["vs (15) Queens W 88-?", "vs (10) Texas A&M W 88-57"], injuries: [] },
  TEX: { name: "Texas", abbr: "TEX", seed: 11, region: "West", conf: "SEC", record: "21-14", color: "#BF5700", accent: "#fff", kenpom: 32, offRtg: 110.5, defRtg: 96.2, tempo: 68.5, sos: 10, keyPlayer: "Nate Harris", ppg: 73.2, oppg: 69.8, rpg: 33.8, apg: 14.2, fgPct: 0.441, threePct: 0.332, ftPct: 0.718, tourneyWins: 3, tourneyPath: ["First Four W", "vs (6) BYU W", "vs (3) Gonzaga W 74-68"], injuries: [] },
  PUR: { name: "Purdue", abbr: "PUR", seed: 2, region: "West", conf: "Big Ten", record: "29-8", color: "#CEB888", accent: "#000", kenpom: 6, offRtg: 120.1, defRtg: 91.8, tempo: 66.2, sos: 6, keyPlayer: "Trey Kaufman-Renn", ppg: 81.4, oppg: 67.5, rpg: 37.4, apg: 17.2, fgPct: 0.488, threePct: 0.371, ftPct: 0.791, tourneyWins: 2, tourneyPath: ["vs (15) Queens W 104-71", "vs (7) Miami W 79-69"], injuries: [] },
  ARK: { name: "Arkansas", abbr: "ARK", seed: 4, region: "West", conf: "SEC", record: "28-8", color: "#9D2235", accent: "#fff", kenpom: 11, offRtg: 116.2, defRtg: 92.1, tempo: 71.8, sos: 9, keyPlayer: "Darius Acuff", ppg: 80.8, oppg: 70.1, rpg: 35.8, apg: 16.5, fgPct: 0.469, threePct: 0.355, ftPct: 0.749, tourneyWins: 2, tourneyPath: ["vs (13) Hawaii W 97-78", "vs (12) High Point W 94-88"], injuries: [] },
  ARIZ: { name: "Arizona", abbr: "ARIZ", seed: 1, region: "West", conf: "Big 12", record: "34-2", color: "#CC0033", accent: "#003366", kenpom: 2, offRtg: 121.8, defRtg: 88.5, tempo: 68.8, sos: 2, keyPlayer: "Koa Peat", ppg: 83.5, oppg: 63.8, rpg: 39.1, apg: 18.4, fgPct: 0.498, threePct: 0.361, ftPct: 0.775, tourneyWins: 2, tourneyPath: ["vs (16) Akron W", "vs (9) Utah St W 78-66"], injuries: [] },
  MICH: { name: "Michigan", abbr: "MICH", seed: 1, region: "Midwest", conf: "Big Ten", record: "33-3", color: "#00274C", accent: "#FFCB05", kenpom: 5, offRtg: 119.8, defRtg: 89.2, tempo: 68.4, sos: 1, keyPlayer: "Dusty May", ppg: 81.8, oppg: 63.5, rpg: 37.6, apg: 18.8, fgPct: 0.491, threePct: 0.378, ftPct: 0.785, tourneyWins: 2, tourneyPath: ["vs (16) Akron W", "vs (9) St. Louis W 95-72"], injuries: [] },
  ALA: { name: "Alabama", abbr: "ALA", seed: 4, region: "Midwest", conf: "SEC", record: "25-9", color: "#9E1B32", accent: "#fff", kenpom: 10, offRtg: 118.4, defRtg: 93.8, tempo: 72.1, sos: 11, keyPlayer: "Aden Holloway", ppg: 84.2, oppg: 71.5, rpg: 35.4, apg: 16.1, fgPct: 0.462, threePct: 0.365, ftPct: 0.742, tourneyWins: 2, tourneyPath: ["vs (13) ? W", "vs (5) Texas Tech W 90-65"], injuries: ["Aden Holloway - questionable"] },
  TENN: { name: "Tennessee", abbr: "TENN", seed: 6, region: "Midwest", conf: "SEC", record: "24-11", color: "#FF8200", accent: "#fff", kenpom: 16, offRtg: 113.5, defRtg: 91.1, tempo: 65.8, sos: 13, keyPlayer: "Ja'Kobi Gillespie", ppg: 72.8, oppg: 64.5, rpg: 36.2, apg: 14.5, fgPct: 0.455, threePct: 0.328, ftPct: 0.735, tourneyWins: 2, tourneyPath: ["vs (11) Miami OH W 78-56", "vs (3) Virginia W 79-72"], injuries: [] },
  ISU: { name: "Iowa State", abbr: "ISU", seed: 2, region: "Midwest", conf: "Big 12", record: "29-7", color: "#C8102E", accent: "#F1BE48", kenpom: 7, offRtg: 117.2, defRtg: 89.8, tempo: 66.5, sos: 14, keyPlayer: "Joshua Jefferson", ppg: 76.5, oppg: 62.8, rpg: 37.2, apg: 16.8, fgPct: 0.474, threePct: 0.356, ftPct: 0.758, tourneyWins: 2, tourneyPath: ["vs (15) ? W", "vs (7) Kentucky W 82-63"], injuries: ["Joshua Jefferson - injury concern"] },
};

const INITIAL_REGIONS = {
  East: { name: "East", location: "Washington, D.C.", venue: "Capital One Arena", matchups: [
    { top: "DUKE", bottom: "SJU", gameTime: "Fri 7:09 PM ET", tv: "CBS", id: "E1", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
    { top: "MSU", bottom: "CONN", gameTime: "Fri 9:39 PM ET", tv: "TBS", id: "E2", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
  ]},
  South: { name: "South", location: "Houston, TX", venue: "Toyota Center", matchups: [
    { top: "IOWA", bottom: "NEB", gameTime: "Thu 7:30 PM ET", tv: "TBS", id: "S1", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
    { top: "ILL", bottom: "HOU", gameTime: "Thu 10:05 PM ET", tv: "TBS", id: "S2", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
  ]},
  West: { name: "West", location: "San Jose, CA", venue: "SAP Center", matchups: [
    { top: "TEX", bottom: "PUR", gameTime: "Thu 7:10 PM ET", tv: "CBS", id: "W1", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
    { top: "ARK", bottom: "ARIZ", gameTime: "Thu 9:45 PM ET", tv: "CBS", id: "W2", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
  ]},
  Midwest: { name: "Midwest", location: "Chicago, IL", venue: "United Center", matchups: [
    { top: "MICH", bottom: "ALA", gameTime: "Fri 7:39 PM ET", tv: "TNT", id: "MW1", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
    { top: "TENN", bottom: "ISU", gameTime: "Fri 10:10 PM ET", tv: "TBS", id: "MW2", status: "scheduled", score1: null, score2: null, clock: "", half: "", winner: null },
  ]},
};

// ─── LIVE DATA FETCHER via Anthropic API + Web Search ───
async function fetchLiveData() {
  try {
    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
        messages: [{ role: "user", content: `Search for the latest NCAA men's tournament Sweet 16 scores, results, and injury news from TODAY March 26 2026. Then respond ONLY with valid JSON (no markdown, no backticks, no extra text) using this schema:
{"games":[{"id":"W1","team1":"TEX","team2":"PUR","score1":null,"score2":null,"status":"scheduled","clock":"","half":"","winner":null}],"injuries":[{"team":"ALA","player":"Name","status":"questionable","detail":""}],"headlines":["headline"]}
Game IDs: W1=Texas/Purdue, S1=Iowa/Nebraska, W2=Arkansas/Arizona, S2=Illinois/Houston, E1=Duke/StJohns, E2=MichiganSt/UConn, MW1=Michigan/Alabama, MW2=Tennessee/IowaState. Team codes: TEX PUR IOWA NEB ARK ARIZ ILL HOU DUKE SJU MSU CONN MICH ALA TENN ISU. Status: scheduled|live|halftime|final. Only include games with real updated info you found. Set scores null if not started.` }],
      }),
    });
    const data = await resp.json();
    const texts = (data.content || []).filter(c => c.type === "text").map(c => c.text).join("\n");
    const m = texts.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0].replace(/```json|```/g, "").trim());
    return null;
  } catch (e) {
    console.error("Live fetch error:", e);
    return null;
  }
}

// ─── MONTE CARLO ───
function simGame(a, b, teams) {
  const ta = teams[a], tb = teams[b];
  if (!ta || !tb) return a;
  const rd = (ta.offRtg - tb.defRtg) - (tb.offRtg - ta.defRtg);
  const sa = (tb.seed - ta.seed) * 0.6;
  const ka = (tb.kenpom - ta.kenpom) * 0.4;
  const ma = (ta.tourneyWins || 0) * 1.2 - (tb.tourneyWins || 0) * 1.2;
  const ia = -(ta.injuries?.length || 0) * 1.5 + (tb.injuries?.length || 0) * 1.5;
  return Math.random() < 1 / (1 + Math.pow(10, -(rd + sa + ka + ma + ia) / 12)) ? a : b;
}

function winProb(a, b, teams) {
  const ta = teams[a], tb = teams[b];
  if (!ta || !tb) return 0.5;
  const rd = (ta.offRtg - tb.defRtg) - (tb.offRtg - ta.defRtg);
  const sa = (tb.seed - ta.seed) * 0.6;
  const ka = (tb.kenpom - ta.kenpom) * 0.4;
  const ma = (ta.tourneyWins || 0) * 1.2 - (tb.tourneyWins || 0) * 1.2;
  const ia = -(ta.injuries?.length || 0) * 1.5 + (tb.injuries?.length || 0) * 1.5;
  return 1 / (1 + Math.pow(10, -(rd + sa + ka + ma + ia) / 12));
}

function runSim(n, teams, regions) {
  const res = {}; Object.keys(teams).forEach(t => { res[t] = { e8: 0, f4: 0, fin: 0, ch: 0 }; });
  const locked = {};
  Object.values(regions).forEach(r => r.matchups.forEach(m => { if (m.status === "final" && m.winner) locked[m.id] = m.winner; }));
  for (let i = 0; i < n; i++) {
    const e8 = {};
    Object.entries(regions).forEach(([rk, r]) => { e8[rk] = r.matchups.map(m => locked[m.id] || simGame(m.top, m.bottom, teams)); });
    Object.values(e8).flat().forEach(t => res[t].e8++);
    const f4 = {};
    Object.entries(e8).forEach(([rk, w]) => { f4[rk] = simGame(w[0], w[1], teams); });
    Object.values(f4).forEach(t => res[t].f4++);
    const s1 = simGame(f4.East, f4.South, teams), s2 = simGame(f4.West, f4.Midwest, teams);
    res[s1].fin++; res[s2].fin++;
    const ch = simGame(s1, s2, teams); res[ch].ch++;
  }
  const p = {};
  Object.entries(res).forEach(([t, r]) => {
    p[t] = { elite8: ((r.e8/n)*100).toFixed(1), finalFour: ((r.f4/n)*100).toFixed(1), finals: ((r.fin/n)*100).toFixed(1), champ: ((r.ch/n)*100).toFixed(1) };
  });
  return p;
}

// ─── STYLES ───
const fonts = `@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500;600;700&family=Barlow+Condensed:wght@300;400;500;600;700&family=Barlow:wght@300;400;500;600&display=swap');`;
const css = `* { box-sizing: border-box; margin: 0; padding: 0; }
::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0a0d13; } ::-webkit-scrollbar-thumb { background: #1e2433; border-radius: 3px; }
@keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.3 } }
@keyframes glow { 0%,100% { box-shadow: 0 0 8px rgba(239,68,68,0.3) } 50% { box-shadow: 0 0 20px rgba(239,68,68,0.6) } }`;

// ─── SMALL COMPONENTS ───
const LiveDot = ({ color = "#ef4444" }) => <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, animation: "pulse 1.5s infinite", display: "inline-block" }} />;

function Badge({ status }) {
  if (status === "live" || status === "halftime") return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "'Barlow Condensed'", fontSize: 10, fontWeight: 700, color: status === "halftime" ? "#f39c12" : "#ef4444", background: status === "halftime" ? "#f39c1218" : "#ef444418", padding: "2px 8px", borderRadius: 3, textTransform: "uppercase", letterSpacing: "0.08em" }}>
      <LiveDot color={status === "halftime" ? "#f39c12" : "#ef4444"} /> {status === "halftime" ? "HALF" : "LIVE"}
    </span>
  );
  if (status === "final") return <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 10, fontWeight: 700, color: "#6b7385", background: "#6b738518", padding: "2px 8px", borderRadius: 3, textTransform: "uppercase" }}>FINAL</span>;
  return null;
}

function TPill({ tk, teams, compact, wp, score, won, lost }) {
  const t = teams[tk]; if (!t) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: compact ? 6 : 8, padding: compact ? "4px 8px" : "6px 12px", background: won ? `${t.color}15` : "transparent", opacity: lost ? 0.4 : 1, borderLeft: `3px solid ${t.color}`, borderRadius: 4, transition: "all 0.3s" }}>
      <span style={{ fontFamily: "'Oswald'", fontWeight: 700, fontSize: compact ? 11 : 13, color: "#6b7385", minWidth: 18, textAlign: "center" }}>{t.seed}</span>
      <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 600, fontSize: compact ? 13 : 15, color: "#e8eaf0", letterSpacing: "0.02em" }}>{t.name}</span>
      {t.injuries?.length > 0 && <span style={{ fontSize: 9, color: "#e74c3c", fontWeight: 700 }}>⚕</span>}
      {score != null && <span style={{ marginLeft: "auto", fontFamily: "'Oswald'", fontWeight: 700, fontSize: compact ? 16 : 20, color: won ? "#27ae60" : "#e8eaf0" }}>{score}</span>}
      {wp != null && score == null && <span style={{ marginLeft: "auto", fontFamily: "'Barlow Condensed'", fontWeight: 500, fontSize: 11, color: parseFloat(wp) > 50 ? "#27ae60" : "#e67e22", background: parseFloat(wp) > 50 ? "#27ae6012" : "#e67e2212", padding: "1px 6px", borderRadius: 3 }}>{wp}%</span>}
    </div>
  );
}

function GameCard({ m, teams, sim }) {
  const ta = teams[m.top], tb = teams[m.bottom]; if (!ta || !tb) return null;
  const isLive = m.status === "live" || m.status === "halftime";
  const isFinal = m.status === "final";
  const hasScore = m.score1 != null;
  const wpT = (winProb(m.top, m.bottom, teams) * 100).toFixed(1);
  const wpB = (100 - wpT).toFixed(1);
  return (
    <div style={{ background: "#12161f", border: `1px solid ${isLive ? "#ef444466" : "#1e2433"}`, borderRadius: 8, overflow: "hidden", boxShadow: isLive ? "0 0 20px rgba(239,68,68,0.1)" : "0 2px 8px rgba(0,0,0,0.08)", animation: isLive ? "glow 3s infinite" : "none" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 12px", background: "#0e1119", borderBottom: "1px solid #1e2433" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 11, fontWeight: 500, color: "#6b7385", textTransform: "uppercase", letterSpacing: "0.08em" }}>{m.gameTime}</span>
          <Badge status={m.status} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {isLive && m.clock && <span style={{ fontFamily: "'Oswald'", fontSize: 12, fontWeight: 600, color: "#ef4444" }}>{m.clock} {m.half}</span>}
          <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 10, fontWeight: 600, color: "#f59e0b", background: "#f59e0b18", padding: "1px 6px", borderRadius: 3 }}>{m.tv}</span>
        </div>
      </div>
      {!isFinal && <div style={{ height: 3, display: "flex" }}><div style={{ width: `${wpT}%`, background: ta.color, transition: "width 0.8s" }} /><div style={{ flex: 1, background: tb.color, transition: "width 0.8s" }} /></div>}
      <div style={{ padding: "8px 0" }}>
        <TPill tk={m.top} teams={teams} score={hasScore ? m.score1 : null} wp={!hasScore ? wpT : null} won={isFinal && m.winner === m.top} lost={isFinal && m.winner && m.winner !== m.top} />
        <div style={{ height: 1, background: "#1e2433", margin: "4px 12px" }} />
        <TPill tk={m.bottom} teams={teams} score={hasScore ? m.score2 : null} wp={!hasScore ? wpB : null} won={isFinal && m.winner === m.bottom} lost={isFinal && m.winner && m.winner !== m.bottom} />
      </div>
      {sim && !isFinal && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, padding: "6px 12px 8px", borderTop: "1px solid #1e2433", background: "#0e1119" }}>
          {[["E8", "elite8"], ["F4", "finalFour"]].map(([l, k]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 9, color: "#6b7385", textTransform: "uppercase" }}>{l}</div>
              <div style={{ fontFamily: "'Oswald'", fontSize: 12, fontWeight: 600, color: "#e8eaf0" }}>{sim[m.top]?.[k]}% / {sim[m.bottom]?.[k]}%</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ───
export default function App() {
  const [teams, setTeams] = useState(JSON.parse(JSON.stringify(INITIAL_TEAMS)));
  const [regions, setRegions] = useState(JSON.parse(JSON.stringify(INITIAL_REGIONS)));
  const [sim, setSim] = useState(null);
  const [tab, setTab] = useState("bracket");
  const [selTeam, setSelTeam] = useState(null);
  const [simN, setSimN] = useState(10000);
  const [isSim, setIsSim] = useState(false);
  const [auto, setAuto] = useState(false);
  const [intv, setIntv] = useState(90);
  const [loading, setLoading] = useState(false);
  const [lastUpd, setLastUpd] = useState(null);
  const [fetchN, setFetchN] = useState(0);
  const [feed, setFeed] = useState([
    { time: "Pre", type: "update", text: "Sweet 16 tips off tonight! Texas vs Purdue at 7:10 PM ET on CBS." },
    { time: "Pre", type: "injury", text: "Alabama's Aden Holloway listed questionable for Friday vs Michigan." },
    { time: "Pre", type: "injury", text: "Iowa State's Joshua Jefferson dealing with injury ahead of Tennessee." },
    { time: "Pre", type: "update", text: "Big Ten has record 6 teams in Sweet 16. Iowa the giant-killer after downing Florida." },
  ]);
  const ref = useRef(null);

  useEffect(() => { setSim(runSim(10000, teams, regions)); }, []);

  const processLive = useCallback((ld) => {
    if (!ld) return;
    const nr = JSON.parse(JSON.stringify(regions));
    const nt = JSON.parse(JSON.stringify(teams));
    const nf = [];
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    if (ld.games) ld.games.forEach(g => {
      Object.values(nr).forEach(r => r.matchups.forEach(m => {
        if (m.id === g.id) {
          const old = m.status;
          if (g.status) m.status = g.status;
          if (g.score1 != null) m.score1 = g.score1;
          if (g.score2 != null) m.score2 = g.score2;
          if (g.clock) m.clock = g.clock;
          if (g.half) m.half = g.half;
          if (g.winner) m.winner = g.winner;
          if (g.status === "final" && old !== "final" && g.winner) {
            const w = nt[g.winner]; if (w) w.tourneyWins = (w.tourneyWins || 0) + 1;
            nf.push({ time: now, type: "score", text: `FINAL: ${nt[g.team1]?.name} ${g.score1} - ${nt[g.team2]?.name} ${g.score2}. ${nt[g.winner]?.name} advances to Elite 8!` });
          } else if ((g.status === "live" || g.status === "halftime") && g.score1 != null) {
            nf.push({ time: now, type: "score", text: `${nt[g.team1]?.name} ${g.score1} - ${nt[g.team2]?.name} ${g.score2} (${g.clock || ""} ${g.half || ""})` });
          }
        }
      }));
    });

    if (ld.injuries) ld.injuries.forEach(inj => {
      if (nt[inj.team]) {
        const d = `${inj.player} - ${inj.status}${inj.detail ? `: ${inj.detail}` : ""}`;
        const ex = nt[inj.team].injuries || [];
        if (!ex.some(e => e.startsWith(inj.player))) {
          nt[inj.team].injuries = [...ex, d];
          nf.push({ time: now, type: "injury", text: `${nt[inj.team].name}: ${d}` });
        }
      }
    });

    if (ld.headlines) ld.headlines.forEach(h => nf.push({ time: now, type: "update", text: h }));

    setRegions(nr); setTeams(nt);
    if (nf.length) setFeed(p => [...nf, ...p].slice(0, 50));
    setSim(runSim(10000, nt, nr));
    setFetchN(p => p + 1); setLastUpd(now);
  }, [teams, regions]);

  const doRefresh = useCallback(async () => {
    setLoading(true);
    const d = await fetchLiveData();
    processLive(d);
    setLoading(false);
  }, [processLive]);

  useEffect(() => {
    if (ref.current) clearInterval(ref.current);
    if (auto) ref.current = setInterval(doRefresh, intv * 1000);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [auto, intv, doRefresh]);

  const doSim = useCallback(() => {
    setIsSim(true);
    setTimeout(() => { setSim(runSim(simN, teams, regions)); setIsSim(false); }, 50);
  }, [simN, teams, regions]);

  const regColors = { East: "#1a73e8", South: "#e74c3c", West: "#27ae60", Midwest: "#f39c12" };
  const anyLive = Object.values(regions).some(r => r.matchups.some(m => m.status === "live" || m.status === "halftime"));

  return (
    <div style={{ background: "#0a0d13", minHeight: "100vh", fontFamily: "'Barlow', sans-serif", color: "#e8eaf0" }}>
      <style>{fonts}</style><style>{css}</style>

      {/* ── HEADER ── */}
      <div style={{ background: "linear-gradient(135deg, #0e1119, #1a1f2e)", borderBottom: "1px solid #1e2433", padding: "16px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <span style={{ fontFamily: "'Oswald'", fontSize: 28, fontWeight: 700, color: "#f59e0b", lineHeight: 1 }}>MARCH</span>
                <span style={{ fontFamily: "'Oswald'", fontSize: 28, fontWeight: 300, color: "#e8eaf0", lineHeight: 1 }}>MADNESS</span>
                <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 14, fontWeight: 600, color: "#6b7385", letterSpacing: "0.1em" }}>2026</span>
              </div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 12, color: "#6b7385", marginTop: 4, letterSpacing: "0.05em" }}>LIVE TRACKER · SWEET 16 → CHAMPIONSHIP</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: anyLive ? "#ef444418" : "#27ae6015", border: `1px solid ${anyLive ? "#ef444444" : "#27ae6033"}`, borderRadius: 6, padding: "4px 12px" }}>
              <LiveDot color={anyLive ? "#ef4444" : "#27ae60"} />
              <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 12, fontWeight: 600, color: anyLive ? "#ef4444" : "#27ae60" }}>{anyLive ? "GAMES LIVE" : "SWEET 16 TONIGHT"}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: 16 }}>
            {[["bracket", "LIVE BRACKET"], ["matchups", "MATCHUPS"], ["simulator", "SIMULATOR"], ["teams", "TEAMS"]].map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} style={{ fontFamily: "'Oswald'", fontSize: 13, fontWeight: tab === id ? 600 : 400, color: tab === id ? "#f59e0b" : "#6b7385", background: tab === id ? "#f59e0b18" : "transparent", border: tab === id ? "1px solid #f59e0b33" : "1px solid transparent", borderRadius: 6, padding: "6px 16px", cursor: "pointer", letterSpacing: "0.08em" }}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 24px" }}>
        {/* Refresh controls */}
        <div style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <button onClick={doRefresh} disabled={loading} style={{ fontFamily: "'Oswald'", fontSize: 12, fontWeight: 600, color: "#000", background: loading ? "#666" : "#f59e0b", border: "none", borderRadius: 6, padding: "6px 16px", cursor: loading ? "wait" : "pointer", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {loading ? "⟳ FETCHING..." : "⟳ REFRESH LIVE"}
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div onClick={() => setAuto(!auto)} style={{ width: 36, height: 20, borderRadius: 10, cursor: "pointer", background: auto ? "#27ae60" : "#333", position: "relative", transition: "all 0.3s" }}>
              <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: auto ? 18 : 2, transition: "left 0.3s" }} />
            </div>
            <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 11, color: "#6b7385", textTransform: "uppercase" }}>Auto</span>
          </div>
          {auto && <div style={{ display: "flex", gap: 3 }}>
            {[30, 60, 90, 120].map(s => (
              <button key={s} onClick={() => setIntv(s)} style={{ fontFamily: "'Barlow Condensed'", fontSize: 11, fontWeight: intv === s ? 700 : 400, color: intv === s ? "#f59e0b" : "#6b7385", background: intv === s ? "#f59e0b18" : "#0e1119", border: `1px solid ${intv === s ? "#f59e0b" : "#1e2433"}`, borderRadius: 4, padding: "3px 8px", cursor: "pointer" }}>{s}s</button>
            ))}
          </div>}
          <div style={{ marginLeft: "auto", fontFamily: "'Barlow'", fontSize: 10, color: "#6b7385" }}>
            {fetchN > 0 && `${fetchN} updates · `}{lastUpd && `Last: ${lastUpd}`}
          </div>
        </div>

        {/* ── TAB: BRACKET ── */}
        {tab === "bracket" && <>
          {/* Live feed */}
          {feed.length > 0 && (
            <div style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
              <div style={{ padding: "8px 16px", background: "#0e1119", borderBottom: "1px solid #1e2433", display: "flex", alignItems: "center", gap: 8 }}>
                <LiveDot /> <span style={{ fontFamily: "'Oswald'", fontSize: 14, fontWeight: 600, color: "#e8eaf0", textTransform: "uppercase" }}>Live Feed</span>
              </div>
              <div style={{ maxHeight: 180, overflowY: "auto", padding: "6px 0" }}>
                {feed.map((f, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, padding: "4px 16px", borderBottom: i < feed.length - 1 ? "1px solid #1e2433" : "none" }}>
                    <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 10, color: "#6b7385", minWidth: 40, paddingTop: 2 }}>{f.time}</span>
                    <span style={{ fontFamily: "'Barlow'", fontSize: 12, color: "#e8eaf0", lineHeight: 1.4, fontWeight: f.type === "score" ? 600 : 400 }}>
                      {f.type === "injury" && <span style={{ color: "#e74c3c", marginRight: 4 }}>⚕</span>}
                      {f.type === "score" && <span style={{ color: "#27ae60", marginRight: 4 }}>●</span>}
                      {f.type === "update" && <span style={{ color: "#f39c12", marginRight: 4 }}>◆</span>}
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bracket vis */}
          <div style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
            <div style={{ textAlign: "center", padding: "12px 16px", background: "#0e1119", borderBottom: "1px solid #1e2433" }}>
              <div style={{ fontFamily: "'Oswald'", fontSize: 14, fontWeight: 700, color: "#e8eaf0", textTransform: "uppercase", letterSpacing: "0.1em" }}>Road to Indianapolis</div>
              <div style={{ fontFamily: "'Barlow'", fontSize: 11, color: "#6b7385" }}>Final Four · April 4-6 · Lucas Oil Stadium</div>
            </div>
            <div style={{ padding: 16, display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 16, alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {["East", "South"].map(r => (
                  <div key={r}>
                    <div style={{ fontFamily: "'Oswald'", fontSize: 12, fontWeight: 700, color: regColors[r], textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>{r}</div>
                    {regions[r].matchups.map(m => (
                      <div key={m.id} style={{ marginBottom: 8, borderLeft: `2px solid ${regColors[r]}`, paddingLeft: 8 }}>
                        <TPill tk={m.top} teams={teams} compact score={m.score1} won={m.winner === m.top} lost={m.winner && m.winner !== m.top} />
                        <TPill tk={m.bottom} teams={teams} compact score={m.score2} won={m.winner === m.bottom} lost={m.winner && m.winner !== m.bottom} />
                        {(m.status === "live" || m.status === "halftime") && <div style={{ marginTop: 2 }}><Badge status={m.status} /></div>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div style={{ background: "#0e1119", border: "2px solid #1e2433", borderRadius: 12, padding: "16px 20px", textAlign: "center", minWidth: 130 }}>
                <div style={{ fontFamily: "'Oswald'", fontSize: 11, fontWeight: 700, color: "#f59e0b", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: 8 }}>Final Four</div>
                <div style={{ fontSize: 28, marginBottom: 4 }}>🏆</div>
                {sim && <div style={{ marginTop: 8, borderTop: "1px solid #1e2433", paddingTop: 8 }}>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 9, color: "#6b7385", textTransform: "uppercase", marginBottom: 4 }}>Top Picks</div>
                  {Object.entries(sim).sort((a, b) => parseFloat(b[1].champ) - parseFloat(a[1].champ)).slice(0, 4).map(([k, d]) => (
                    <div key={k} style={{ fontFamily: "'Barlow Condensed'", fontSize: 11, fontWeight: 600, color: "#e8eaf0", display: "flex", justifyContent: "space-between", padding: "1px 0" }}>
                      <span>{teams[k]?.name}</span><span style={{ color: "#27ae60" }}>{d.champ}%</span>
                    </div>
                  ))}
                </div>}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {["West", "Midwest"].map(r => (
                  <div key={r}>
                    <div style={{ fontFamily: "'Oswald'", fontSize: 12, fontWeight: 700, color: regColors[r], textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6, textAlign: "right" }}>{r}</div>
                    {regions[r].matchups.map(m => (
                      <div key={m.id} style={{ marginBottom: 8, borderRight: `2px solid ${regColors[r]}`, paddingRight: 8 }}>
                        <TPill tk={m.top} teams={teams} compact score={m.score1} won={m.winner === m.top} lost={m.winner && m.winner !== m.top} />
                        <TPill tk={m.bottom} teams={teams} compact score={m.score2} won={m.winner === m.bottom} lost={m.winner && m.winner !== m.bottom} />
                        {(m.status === "live" || m.status === "halftime") && <div style={{ marginTop: 2, textAlign: "right" }}><Badge status={m.status} /></div>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Championship odds table */}
          {sim && (
            <div style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, overflow: "hidden" }}>
              <div style={{ background: "#0e1119", padding: "10px 16px", borderBottom: "1px solid #1e2433", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "'Oswald'", fontSize: 16, fontWeight: 600, color: "#e8eaf0", textTransform: "uppercase" }}>Championship Odds</span>
                <span style={{ fontFamily: "'Barlow'", fontSize: 11, color: "#6b7385" }}>10K sims · live-adjusted</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Barlow Condensed'" }}>
                  <thead><tr style={{ borderBottom: "2px solid #1e2433" }}>
                    {["Team", "Seed", "Elite 8", "Final 4", "Finals", "Champ"].map(h => (
                      <th key={h} style={{ padding: "8px 12px", textAlign: h === "Team" ? "left" : "center", fontSize: 11, fontWeight: 600, color: "#6b7385", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {Object.entries(sim).sort((a, b) => parseFloat(b[1].champ) - parseFloat(a[1].champ)).map(([k, d], i) => {
                      const t = teams[k]; if (!t) return null;
                      const cv = parseFloat(d.champ), el = cv === 0;
                      return (
                        <tr key={k} style={{ borderBottom: "1px solid #1e2433", background: i < 4 ? `${t.color}08` : "transparent", opacity: el ? 0.35 : 1, cursor: "pointer" }} onClick={() => setSelTeam(k)}>
                          <td style={{ padding: "6px 12px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <div style={{ width: 3, height: 20, background: t.color, borderRadius: 2 }} />
                              <span style={{ fontWeight: 600, fontSize: 14, color: "#e8eaf0" }}>{t.name}</span>
                              {t.injuries?.length > 0 && <span style={{ fontSize: 9, color: "#e74c3c" }}>⚕</span>}
                            </div>
                          </td>
                          <td style={{ textAlign: "center", fontWeight: 700, fontSize: 14 }}>{t.seed}</td>
                          <td style={{ textAlign: "center", fontSize: 14 }}>{d.elite8}%</td>
                          <td style={{ textAlign: "center", fontSize: 14 }}>{d.finalFour}%</td>
                          <td style={{ textAlign: "center", fontSize: 14 }}>{d.finals}%</td>
                          <td style={{ textAlign: "center" }}><span style={{ fontWeight: 700, fontSize: 14, color: cv > 15 ? "#27ae60" : cv > 8 ? "#e67e22" : "#e8eaf0", background: cv > 15 ? "#27ae6015" : cv > 8 ? "#e67e2215" : "transparent", padding: "2px 8px", borderRadius: 4 }}>{d.champ}%</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>}

        {/* ── TAB: MATCHUPS ── */}
        {tab === "matchups" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
            {Object.entries(regions).map(([rk, reg]) => (
              <div key={rk} style={{ flex: "1 1 280px", minWidth: 280 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, borderBottom: `2px solid ${regColors[rk]}`, paddingBottom: 8 }}>
                  <span style={{ fontFamily: "'Oswald'", fontSize: 18, fontWeight: 700, color: regColors[rk], textTransform: "uppercase" }}>{reg.name}</span>
                  <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 12, color: "#6b7385" }}>{reg.location}</span>
                </div>
                {reg.matchups.map(m => <GameCard key={m.id} m={m} teams={teams} sim={sim} />)}
              </div>
            ))}
          </div>
        )}

        {/* ── TAB: SIMULATOR ── */}
        {tab === "simulator" && <>
          <div style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, padding: 20, marginBottom: 16 }}>
            <div style={{ fontFamily: "'Oswald'", fontSize: 18, fontWeight: 700, color: "#f59e0b", textTransform: "uppercase", marginBottom: 12 }}>Monte Carlo Simulator</div>
            <div style={{ fontFamily: "'Barlow'", fontSize: 13, color: "#6b7385", marginBottom: 16, lineHeight: 1.5 }}>
              Simulates the full remaining tournament using efficiency ratings, KenPom, SOS, tournament momentum, and live injury data. Completed games are locked in. Each live refresh auto-resims with updated parameters.
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 11, color: "#6b7385", textTransform: "uppercase", marginBottom: 4 }}>Simulations</div>
                <div style={{ display: "flex", gap: 4 }}>
                  {[1000, 5000, 10000, 50000].map(n => (
                    <button key={n} onClick={() => setSimN(n)} style={{ fontFamily: "'Barlow Condensed'", fontSize: 12, fontWeight: simN === n ? 700 : 400, color: simN === n ? "#f59e0b" : "#6b7385", background: simN === n ? "#f59e0b18" : "#0e1119", border: `1px solid ${simN === n ? "#f59e0b" : "#1e2433"}`, borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>{n.toLocaleString()}</button>
                  ))}
                </div>
              </div>
              <button onClick={doSim} disabled={isSim} style={{ fontFamily: "'Oswald'", fontSize: 14, fontWeight: 600, color: "#000", background: "#f59e0b", border: "none", borderRadius: 6, padding: "8px 24px", cursor: "pointer", textTransform: "uppercase", marginTop: 18, opacity: isSim ? 0.6 : 1 }}>
                {isSim ? "SIMULATING..." : "RUN SIMULATION"}
              </button>
            </div>
          </div>
          {sim && (
            <div style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
              <div style={{ background: "#0e1119", padding: "10px 16px", borderBottom: "1px solid #1e2433" }}>
                <span style={{ fontFamily: "'Oswald'", fontSize: 16, fontWeight: 600, color: "#e8eaf0", textTransform: "uppercase" }}>Results</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Barlow Condensed'" }}>
                  <thead><tr style={{ borderBottom: "2px solid #1e2433" }}>
                    {["Team", "Sd", "E8", "F4", "Fin", "🏆"].map(h => (
                      <th key={h} style={{ padding: "8px 10px", textAlign: h === "Team" ? "left" : "center", fontSize: 11, fontWeight: 600, color: "#6b7385", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>{Object.entries(sim).sort((a, b) => parseFloat(b[1].champ) - parseFloat(a[1].champ)).map(([k, d]) => {
                    const t = teams[k]; if (!t) return null; const cv = parseFloat(d.champ);
                    return (
                      <tr key={k} style={{ borderBottom: "1px solid #1e2433", opacity: cv === 0 ? 0.3 : 1 }}>
                        <td style={{ padding: "6px 10px", display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 3, height: 18, background: t.color, borderRadius: 2 }} /><span style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</span></td>
                        <td style={{ textAlign: "center", fontWeight: 700 }}>{t.seed}</td>
                        <td style={{ textAlign: "center" }}>{d.elite8}%</td>
                        <td style={{ textAlign: "center" }}>{d.finalFour}%</td>
                        <td style={{ textAlign: "center" }}>{d.finals}%</td>
                        <td style={{ textAlign: "center" }}><span style={{ fontWeight: 700, color: cv > 15 ? "#27ae60" : cv > 8 ? "#e67e22" : "#e8eaf0" }}>{d.champ}%</span></td>
                      </tr>
                    );
                  })}</tbody>
                </table>
              </div>
            </div>
          )}
          <div style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, padding: 20 }}>
            <div style={{ fontFamily: "'Oswald'", fontSize: 14, fontWeight: 600, color: "#6b7385", textTransform: "uppercase", marginBottom: 12 }}>How Live Data Feeds the Model</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
              {[
                { i: "📡", t: "Web Search", d: "Claude API + web search fetches live scores, injury reports, and news from the web" },
                { i: "🔒", t: "Path Locking", d: "Completed games lock in the winner — eliminated teams drop to 0% everywhere" },
                { i: "⚕️", t: "Injury Adjust", d: "Each injured player reduces team rating by -1.5 points in the logistic model" },
                { i: "🔥", t: "Momentum", d: "Tournament wins boost composite score, rewarding teams on hot streaks" },
                { i: "🔄", t: "Auto-Resim", d: "Every live refresh triggers 10K sim re-run with all updated parameters" },
                { i: "⏱", t: "Configurable", d: "Set auto-refresh from 30s to 120s, or hit manual refresh anytime" },
              ].map((f, i) => (
                <div key={i} style={{ background: "#0e1119", borderRadius: 6, padding: 12, border: "1px solid #1e2433" }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}>{f.i}</div>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 13, fontWeight: 600, color: "#e8eaf0", marginBottom: 2 }}>{f.t}</div>
                  <div style={{ fontFamily: "'Barlow'", fontSize: 11, color: "#6b7385", lineHeight: 1.4 }}>{f.d}</div>
                </div>
              ))}
            </div>
          </div>
        </>}

        {/* ── TAB: TEAMS ── */}
        {tab === "teams" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
            {Object.entries(teams).sort((a, b) => a[1].seed - b[1].seed).map(([k, t]) => {
              const el = sim && parseFloat(sim[k]?.champ || 0) === 0;
              return (
                <div key={k} onClick={() => setSelTeam(k)} style={{ background: "#12161f", border: "1px solid #1e2433", borderRadius: 8, padding: 12, cursor: "pointer", borderLeft: `4px solid ${t.color}`, opacity: el ? 0.4 : 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontFamily: "'Oswald'", fontSize: 16, fontWeight: 700 }}><span style={{ color: "#6b7385", fontSize: 13, marginRight: 6 }}>({t.seed})</span>{t.name}</div>
                      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 12, color: "#6b7385", marginTop: 2 }}>{t.record} · {t.conf} · {t.region}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "'Oswald'", fontSize: 13, color: "#6b7385" }}>KP #{t.kenpom}</div>
                      {sim && <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 12, fontWeight: 700, color: parseFloat(sim[k]?.champ) > 10 ? "#27ae60" : "#6b7385" }}>{sim[k]?.champ}%</div>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, marginTop: 8, fontFamily: "'Barlow Condensed'" }}>
                    {[["PPG", t.ppg], ["OFF", t.offRtg], ["DEF", t.defRtg]].map(([l, v]) => (
                      <span key={l}><span style={{ fontSize: 10, color: "#6b7385" }}>{l} </span><span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span></span>
                    ))}
                  </div>
                  {t.injuries?.length > 0 && <div style={{ fontFamily: "'Barlow'", fontSize: 10, color: "#e74c3c", marginTop: 4 }}>⚕ {t.injuries.join(" · ")}</div>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ borderTop: "1px solid #1e2433", padding: "16px 24px", marginTop: 24, textAlign: "center" }}>
        <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 11, color: "#6b7385" }}>2026 NCAA LIVE TRACKER · Claude API + Web Search · Monte Carlo with real-time adjustments</div>
      </div>

      {/* Team detail modal */}
      {selTeam && teams[selTeam] && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }} onClick={() => setSelTeam(null)}>
          <div style={{ background: "#12161f", borderRadius: 12, maxWidth: 520, width: "100%", maxHeight: "85vh", overflow: "auto", border: "1px solid #1e2433" }} onClick={e => e.stopPropagation()}>
            <div style={{ background: teams[selTeam].color, padding: "20px 24px", display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: "'Oswald'", fontSize: 28, fontWeight: 700, color: teams[selTeam].accent, textTransform: "uppercase", lineHeight: 1 }}>{teams[selTeam].name}</div>
                <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 14, color: `${teams[selTeam].accent}cc`, marginTop: 4 }}>#{teams[selTeam].seed} · {teams[selTeam].region} · {teams[selTeam].conf} · {teams[selTeam].record}</div>
              </div>
              <button onClick={() => setSelTeam(null)} style={{ background: `${teams[selTeam].accent}33`, border: "none", color: teams[selTeam].accent, width: 32, height: 32, borderRadius: 8, cursor: "pointer", fontSize: 18, fontWeight: 700 }}>×</button>
            </div>
            <div style={{ padding: "16px 24px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 16 }}>
                {[["PPG", teams[selTeam].ppg], ["OPP", teams[selTeam].oppg], ["FG%", (teams[selTeam].fgPct*100).toFixed(1)], ["3P%", (teams[selTeam].threePct*100).toFixed(1)], ["RPG", teams[selTeam].rpg], ["APG", teams[selTeam].apg], ["OFF", teams[selTeam].offRtg], ["DEF", teams[selTeam].defRtg]].map(([l, v]) => (
                  <div key={l} style={{ background: "#0e1119", borderRadius: 6, padding: "8px 6px", textAlign: "center", border: "1px solid #1e2433" }}>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 10, color: "#6b7385", textTransform: "uppercase" }}>{l}</div>
                    <div style={{ fontFamily: "'Oswald'", fontSize: 18, fontWeight: 600 }}>{v}</div>
                  </div>
                ))}
              </div>
              {sim && sim[selTeam] && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 16 }}>
                  {[["E8", sim[selTeam].elite8], ["F4", sim[selTeam].finalFour], ["Finals", sim[selTeam].finals], ["Champ", sim[selTeam].champ]].map(([l, v]) => (
                    <div key={l} style={{ background: "#0e1119", borderRadius: 6, padding: "8px", textAlign: "center", border: "1px solid #1e2433" }}>
                      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 10, color: "#6b7385", textTransform: "uppercase" }}>{l}</div>
                      <div style={{ fontFamily: "'Oswald'", fontSize: 16, fontWeight: 600, color: "#27ae60" }}>{v}%</div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ fontFamily: "'Oswald'", fontSize: 13, fontWeight: 600, color: "#6b7385", textTransform: "uppercase", marginBottom: 6 }}>Path</div>
              {teams[selTeam].tourneyPath.map((g, i) => (
                <div key={i} style={{ fontFamily: "'Barlow Condensed'", fontSize: 13, padding: "4px 8px", background: "#0e1119", borderRadius: 4, borderLeft: "3px solid #27ae60", marginBottom: 4 }}>R{i + 1}: {g}</div>
              ))}
              {teams[selTeam].injuries?.length > 0 && <>
                <div style={{ fontFamily: "'Oswald'", fontSize: 13, fontWeight: 600, color: "#e74c3c", textTransform: "uppercase", marginTop: 12, marginBottom: 6 }}>Injuries</div>
                {teams[selTeam].injuries.map((inj, i) => (
                  <div key={i} style={{ fontFamily: "'Barlow'", fontSize: 12, color: "#e74c3c", padding: "4px 8px", background: "#e74c3c12", borderRadius: 4, borderLeft: "3px solid #e74c3c", marginBottom: 4 }}>⚕ {inj}</div>
                ))}
              </>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
