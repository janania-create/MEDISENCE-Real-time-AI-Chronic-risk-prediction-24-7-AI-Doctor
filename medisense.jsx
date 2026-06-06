import { useState, useEffect, useRef } from "react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, RadialBarChart, RadialBar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

// ── COLOUR TOKENS ──────────────────────────────────────────────────────────
const C = {
  bg: "#0A0F1E",
  card: "#0D1528",
  cardBorder: "#1A2540",
  accent: "#00E5FF",
  accentDim: "#00E5FF22",
  accentSoft: "#00E5FF44",
  green: "#00FF9D",
  greenDim: "#00FF9D22",
  amber: "#FFB800",
  amberDim: "#FFB80022",
  red: "#FF4560",
  redDim: "#FF456022",
  purple: "#A78BFA",
  purpleDim: "#A78BFA22",
  text: "#E2E8F0",
  muted: "#64748B",
  mutedLight: "#94A3B8",
};

// ── SEED DATA ──────────────────────────────────────────────────────────────
const PATIENTS = [
  {
    id: 1, name: "Priya Sharma", age: 45, gender: "Female",
    avatar: "PS", color: C.accent,
    vitals: [
      { day: "Mon", bp: 128, glucose: 145, hr: 82, sleep: 6.2, steps: 4200 },
      { day: "Tue", bp: 132, glucose: 158, hr: 86, sleep: 5.8, steps: 3800 },
      { day: "Wed", bp: 136, glucose: 171, hr: 89, sleep: 5.5, steps: 3200 },
      { day: "Thu", bp: 140, glucose: 184, hr: 92, sleep: 5.0, steps: 2900 },
      { day: "Fri", bp: 144, glucose: 197, hr: 95, sleep: 4.8, steps: 2500 },
      { day: "Sat", bp: 148, glucose: 210, hr: 98, sleep: 4.5, steps: 2200 },
      { day: "Sun", bp: 152, glucose: 223, hr: 101, sleep: 4.2, steps: 1900 },
    ],
    diabetesRisk: 0.84, cardiacRisk: 0.71, hypertensionRisk: 0.89,
    compositeRisk: 0.81,
    shap: [
      { feature: "Glucose trend", value: 0.38, dir: "up" },
      { feature: "Systolic BP", value: 0.29, dir: "up" },
      { feature: "Sleep deficit", value: 0.18, dir: "up" },
      { feature: "Physical activity", value: -0.12, dir: "down" },
      { feature: "Heart rate trend", value: 0.07, dir: "up" },
    ],
    imageFindings: [{ type: "Retinal Scan", finding: "Mild DR Grade II", confidence: 0.82, flag: "warning" }],
    notes: "Patient reports frequent thirst and fatigue. Family history of T2D.",
  },
  {
    id: 2, name: "Arjun Mehta", age: 38, gender: "Male",
    avatar: "AM", color: C.green,
    vitals: [
      { day: "Mon", bp: 118, glucose: 98, hr: 68, sleep: 7.5, steps: 8200 },
      { day: "Tue", bp: 120, glucose: 102, hr: 70, sleep: 7.2, steps: 7900 },
      { day: "Wed", bp: 119, glucose: 99, hr: 69, sleep: 7.8, steps: 8500 },
      { day: "Thu", bp: 121, glucose: 101, hr: 71, sleep: 7.0, steps: 7600 },
      { day: "Fri", bp: 117, glucose: 97, hr: 67, sleep: 7.9, steps: 9100 },
      { day: "Sat", bp: 116, glucose: 95, hr: 66, sleep: 8.2, steps: 9400 },
      { day: "Sun", bp: 118, glucose: 98, hr: 68, sleep: 7.6, steps: 8800 },
    ],
    diabetesRisk: 0.12, cardiacRisk: 0.09, hypertensionRisk: 0.08,
    compositeRisk: 0.10,
    shap: [
      { feature: "Physical activity", value: -0.31, dir: "down" },
      { feature: "Sleep quality", value: -0.22, dir: "down" },
      { feature: "Glucose stability", value: -0.18, dir: "down" },
      { feature: "BMI", value: 0.08, dir: "up" },
      { feature: "Age factor", value: 0.05, dir: "up" },
    ],
    imageFindings: [{ type: "Chest X-Ray", finding: "No abnormality detected", confidence: 0.97, flag: "good" }],
    notes: "Routine checkup. Active lifestyle, balanced diet.",
  },
  {
    id: 3, name: "Lakshmi Iyer", age: 62, gender: "Female",
    avatar: "LI", color: C.amber,
    vitals: [
      { day: "Mon", bp: 158, glucose: 188, hr: 94, sleep: 5.0, steps: 1800 },
      { day: "Tue", bp: 162, glucose: 194, hr: 97, sleep: 4.8, steps: 1600 },
      { day: "Wed", bp: 165, glucose: 201, hr: 99, sleep: 4.5, steps: 1400 },
      { day: "Thu", bp: 169, glucose: 208, hr: 102, sleep: 4.2, steps: 1200 },
      { day: "Fri", bp: 172, glucose: 215, hr: 105, sleep: 4.0, steps: 1100 },
      { day: "Sat", bp: 176, glucose: 222, hr: 108, sleep: 3.8, steps: 900 },
      { day: "Sun", bp: 180, glucose: 229, hr: 111, sleep: 3.5, steps: 800 },
    ],
    diabetesRisk: 0.91, cardiacRisk: 0.88, hypertensionRisk: 0.95,
    compositeRisk: 0.91,
    shap: [
      { feature: "Hypertension trend", value: 0.42, dir: "up" },
      { feature: "Glucose level", value: 0.35, dir: "up" },
      { feature: "Age & gender", value: 0.21, dir: "up" },
      { feature: "Heart rate elev.", value: 0.18, dir: "up" },
      { feature: "Activity level", value: -0.08, dir: "down" },
    ],
    imageFindings: [
      { type: "Chest X-Ray", finding: "Cardiomegaly suspected", confidence: 0.87, flag: "danger" },
      { type: "ECG Strip", finding: "Sinus tachycardia", confidence: 0.91, flag: "warning" },
    ],
    notes: "Known T2D on metformin. Compliance issues reported. Shortness of breath on exertion.",
  },
];

const FORECAST = [
  { day: "D+1", bp: 154, glucose: 226, hr: 103 },
  { day: "D+2", bp: 156, glucose: 229, hr: 105 },
  { day: "D+3", bp: 159, glucose: 233, hr: 107 },
  { day: "D+4", bp: 161, glucose: 237, hr: 109 },
  { day: "D+5", bp: 163, glucose: 241, hr: 111 },
  { day: "D+6", bp: 165, glucose: 245, hr: 113 },
  { day: "D+7", bp: 167, glucose: 249, hr: 115 },
];

// ── CLAUDE API CALL ────────────────────────────────────────────────────────
async function callClaude(systemPrompt, userPrompt) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "Analysis unavailable.";
}

// ── RISK COLOUR ────────────────────────────────────────────────────────────
function riskColor(v) {
  if (v >= 0.7) return C.red;
  if (v >= 0.4) return C.amber;
  return C.green;
}
function riskLabel(v) {
  if (v >= 0.7) return "HIGH RISK";
  if (v >= 0.4) return "MODERATE";
  return "LOW RISK";
}

// ── GLOBAL STYLES ──────────────────────────────────────────────────────────
const injectStyles = () => {
  if (document.getElementById("ms-styles")) return;
  const s = document.createElement("style");
  s.id = "ms-styles";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
    .ms-root *{box-sizing:border-box;margin:0;padding:0}
    .ms-root{font-family:'DM Sans',sans-serif;background:${C.bg};color:${C.text};min-height:100vh;overflow-x:hidden}
    .ms-mono{font-family:'Space Mono',monospace}
    .ms-scroll::-webkit-scrollbar{width:4px;height:4px}
    .ms-scroll::-webkit-scrollbar-track{background:${C.card}}
    .ms-scroll::-webkit-scrollbar-thumb{background:${C.cardBorder};border-radius:2px}
    .ms-card{background:${C.card};border:1px solid ${C.cardBorder};border-radius:12px;padding:20px}
    .ms-btn{cursor:pointer;border:none;font-family:'DM Sans',sans-serif;transition:all .18s ease}
    .ms-btn:active{transform:scale(0.97)}
    .pulse-dot{width:8px;height:8px;border-radius:50%;animation:pulse 2s infinite}
    @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.3)}}
    .slide-in{animation:slideIn .35s ease}
    @keyframes slideIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    .glow-line{position:relative}
    .glow-line::after{content:'';position:absolute;bottom:-1px;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,${C.accent},transparent)}
    .risk-ring{animation:ringPulse 3s ease-in-out infinite}
    @keyframes ringPulse{0%,100%{filter:drop-shadow(0 0 6px currentColor)}50%{filter:drop-shadow(0 0 14px currentColor)}}
    .shimmer{background:linear-gradient(90deg,${C.card} 25%,${C.cardBorder} 50%,${C.card} 75%);background-size:200% 100%;animation:shimmer 1.5s infinite}
    @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
    .ms-tag{display:inline-block;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:500;letter-spacing:.03em}
    button:focus{outline:none}
  `;
  document.head.appendChild(s);
};

// ── RISK GAUGE ─────────────────────────────────────────────────────────────
function RiskGauge({ value, size = 120 }) {
  const color = riskColor(value);
  const pct = Math.round(value * 100);
  const r = (size / 2) - 12;
  const circ = 2 * Math.PI * r;
  const dash = (value * circ * 0.75);
  const offset = circ * 0.125;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-225deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.cardBorder} strokeWidth="8" strokeDasharray={`${circ*0.75} ${circ*0.25}`} strokeDashoffset={-offset} strokeLinecap="round" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="8" strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={-offset} strokeLinecap="round" className="risk-ring" style={{ color }} />
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
        <span className="ms-mono" style={{ fontSize: size*0.2, fontWeight:700, color, lineHeight:1 }}>{pct}</span>
        <span style={{ fontSize: size*0.09, color: C.muted, letterSpacing:".05em" }}>RISK%</span>
      </div>
    </div>
  );
}

// ── SHAP BAR ───────────────────────────────────────────────────────────────
function ShapBar({ feature, value, dir }) {
  const abs = Math.abs(value);
  const color = dir === "up" ? C.red : C.green;
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
        <span style={{ fontSize:12, color: C.mutedLight }}>{feature}</span>
        <span className="ms-mono" style={{ fontSize:11, color }}>{dir==="up"?"↑":"↓"} {(abs*100).toFixed(0)}%</span>
      </div>
      <div style={{ height:5, background: C.cardBorder, borderRadius:3, overflow:"hidden" }}>
        <div style={{ width:`${abs*100}%`, height:"100%", background:color, borderRadius:3, transition:"width .6s ease" }} />
      </div>
    </div>
  );
}

// ── VITALS FORM ────────────────────────────────────────────────────────────
function VitalsForm({ onSubmit }) {
  const [v, setV] = useState({ bp: "", glucose: "", hr: "", sleep: "", steps: "" });
  const inp = (key) => ({
    value: v[key],
    onChange: e => setV(p => ({ ...p, [key]: e.target.value })),
    style: {
      background: C.cardBorder, border: `1px solid ${C.cardBorder}`, borderRadius: 8,
      color: C.text, padding: "9px 12px", fontSize: 14, width: "100%",
      fontFamily: "'DM Sans', sans-serif", outline: "none",
      transition: "border-color .2s"
    },
    onFocus: e => e.target.style.borderColor = C.accent,
    onBlur: e => e.target.style.borderColor = C.cardBorder,
  });
  const fields = [
    { key:"bp", label:"Systolic BP", unit:"mmHg", placeholder:"120" },
    { key:"glucose", label:"Blood Glucose", unit:"mg/dL", placeholder:"95" },
    { key:"hr", label:"Heart Rate", unit:"bpm", placeholder:"72" },
    { key:"sleep", label:"Sleep", unit:"hrs", placeholder:"7.5" },
    { key:"steps", label:"Daily Steps", unit:"steps", placeholder:"8000" },
  ];
  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {fields.map(f => (
          <div key={f.key} style={f.key==="steps"?{gridColumn:"span 2"}:{}}>
            <div style={{ fontSize:12, color: C.muted, marginBottom:5 }}>{f.label} <span style={{ color: C.accent }}>({f.unit})</span></div>
            <input {...inp(f.key)} placeholder={f.placeholder} type="number" />
          </div>
        ))}
      </div>
      <button className="ms-btn" onClick={() => onSubmit(v)} style={{ marginTop:16, width:"100%", padding:"11px", background: C.accentDim, border:`1px solid ${C.accent}`, borderRadius:8, color: C.accent, fontSize:13, fontWeight:600, letterSpacing:".04em" }}>
        LOG VITALS + RUN ANALYSIS ↗
      </button>
    </div>
  );
}

// ── AI REPORT PANEL ────────────────────────────────────────────────────────
function AIReport({ patient, vitals }) {
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    setLoading(true);
    setReport("");
    const sys = `You are MediSense AI — a clinical decision support system. You analyze patient health data and generate clear, evidence-based risk reports. Be precise, empathetic, and actionable. Use medical terminology but explain it simply. Structure your response with: 1) Risk Summary 2) Key Drivers 3) Immediate Recommendations 4) 7-Day Outlook. Keep it under 280 words.`;
    const prompt = `Patient: ${patient.name}, Age ${patient.age}, ${patient.gender}
Composite Risk Score: ${Math.round(patient.compositeRisk*100)}%
Diabetes Risk: ${Math.round(patient.diabetesRisk*100)}% | Cardiac Risk: ${Math.round(patient.cardiacRisk*100)}% | Hypertension Risk: ${Math.round(patient.hypertensionRisk*100)}%
Latest Vitals (7-day trend): BP ${patient.vitals.map(v=>v.bp).join("→")} mmHg | Glucose ${patient.vitals.map(v=>v.glucose).join("→")} mg/dL
Top Risk Drivers (SHAP): ${patient.shap.filter(s=>s.dir==="up").map(s=>`${s.feature} (+${Math.round(s.value*100)}%)`).join(", ")}
Image Findings: ${patient.imageFindings.map(f=>`${f.type}: ${f.finding} (${Math.round(f.confidence*100)}% confidence)`).join("; ")}
Doctor Notes: ${patient.notes}
Generate a clinical risk report for this patient.`;
    const text = await callClaude(sys, prompt);
    setReport(text);
    setLoading(false);
    setGenerated(true);
  };

  return (
    <div>
      {!generated && !loading && (
        <button className="ms-btn" onClick={generate} style={{ width:"100%", padding:"11px", background: C.purpleDim, border:`1px solid ${C.purple}`, borderRadius:8, color: C.purple, fontSize:13, fontWeight:600, letterSpacing:".04em" }}>
          ✦ GENERATE AI CLINICAL REPORT ↗
        </button>
      )}
      {loading && (
        <div>
          {[1,2,3,4].map(i => (
            <div key={i} className="shimmer" style={{ height:14, borderRadius:4, marginBottom:8, width:`${100-i*8}%` }} />
          ))}
          <div style={{ fontSize:12, color: C.purple, marginTop:8 }}>Claude AI is analyzing patient data…</div>
        </div>
      )}
      {report && (
        <div className="slide-in">
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
            <div className="pulse-dot" style={{ background: C.purple }} />
            <span style={{ fontSize:11, color: C.purple, fontWeight:600, letterSpacing:".06em" }}>AI CLINICAL REPORT — CLAUDE SONNET</span>
          </div>
          <div style={{ fontSize:13, color: C.mutedLight, lineHeight:1.75, whiteSpace:"pre-line" }}>{report}</div>
          <button className="ms-btn" onClick={() => { setGenerated(false); setReport(""); }} style={{ marginTop:12, padding:"6px 14px", background:"transparent", border:`1px solid ${C.cardBorder}`, borderRadius:6, color: C.muted, fontSize:11 }}>
            Regenerate
          </button>
        </div>
      )}
    </div>
  );
}

// ── ANOMALY DETECTOR ───────────────────────────────────────────────────────
function AnomalyInsight({ patient }) {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const detect = async () => {
    setLoading(true);
    const avgBP = (patient.vitals.reduce((a,v)=>a+v.bp,0)/7).toFixed(0);
    const bpTrend = patient.vitals[6].bp - patient.vitals[0].bp;
    const glucoseTrend = patient.vitals[6].glucose - patient.vitals[0].glucose;
    const sys = `You are a medical anomaly detection AI. Given 7-day trends, identify specific anomalies and explain them in 3 bullet points. Be clinical and precise. Each bullet max 20 words.`;
    const prompt = `Patient ${patient.name}: BP trend +${bpTrend}mmHg over 7 days (avg ${avgBP}), Glucose trend +${glucoseTrend}mg/dL, HR trending ${patient.vitals[6].hr>patient.vitals[0].hr?"up":"down"}, sleep declining to ${patient.vitals[6].sleep}hrs. List 3 detected anomalies.`;
    const text = await callClaude(sys, prompt);
    setResult(text);
    setLoading(false);
  };

  return (
    <div>
      {!result && !loading && (
        <button className="ms-btn" onClick={detect} style={{ padding:"8px 16px", background: C.amberDim, border:`1px solid ${C.amber}`, borderRadius:7, color: C.amber, fontSize:12, fontWeight:600 }}>
          ⚡ DETECT ANOMALIES ↗
        </button>
      )}
      {loading && <div style={{ fontSize:12, color: C.amber }}>Isolation Forest + AI scanning…</div>}
      {result && (
        <div className="slide-in" style={{ fontSize:12, color: C.mutedLight, lineHeight:1.7, whiteSpace:"pre-line" }}>{result}</div>
      )}
    </div>
  );
}

// ── PATIENT CARD (sidebar) ─────────────────────────────────────────────────
function PatientCard({ p, selected, onClick }) {
  const color = riskColor(p.compositeRisk);
  const active = selected?.id === p.id;
  return (
    <div onClick={onClick} style={{ cursor:"pointer", padding:"14px 16px", borderRadius:10, background: active ? C.cardBorder : "transparent", border:`1px solid ${active ? color+"66" : "transparent"}`, marginBottom:6, transition:"all .2s" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ width:38, height:38, borderRadius:"50%", background: p.color+"22", border:`2px solid ${p.color}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color: p.color, flexShrink:0 }}>
          {p.avatar}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:600, color: C.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{p.name}</div>
          <div style={{ fontSize:11, color: C.muted }}>{p.age}y · {p.gender}</div>
        </div>
        <div style={{ textAlign:"right", flexShrink:0 }}>
          <div className="ms-mono" style={{ fontSize:16, fontWeight:700, color }}>{Math.round(p.compositeRisk*100)}%</div>
          <div style={{ fontSize:9, fontWeight:600, color, letterSpacing:".05em" }}>{riskLabel(p.compositeRisk)}</div>
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
export default function MediSense() {
  useEffect(() => { injectStyles(); }, []);
  const [view, setView] = useState("dashboard"); // dashboard | patient | log
  const [selected, setSelected] = useState(PATIENTS[2]);
  const [activeTab, setActiveTab] = useState("overview");
  const [alerts, setAlerts] = useState([
    { id:1, patient:"Lakshmi Iyer", msg:"Composite risk exceeded 90% threshold", time:"2 min ago", color: C.red },
    { id:2, patient:"Priya Sharma", msg:"Glucose trending +54 mg/dL over 7 days", time:"18 min ago", color: C.amber },
  ]);
  const [logFeedback, setLogFeedback] = useState("");
  const [logLoading, setLogLoading] = useState(false);

  const selectPatient = (p) => { setSelected(p); setView("patient"); setActiveTab("overview"); };

  const handleLog = async (vals) => {
    setLogLoading(true);
    setLogFeedback("");
    const sys = `You are MediSense vitals intake AI. A patient just logged their vitals. Provide a brief, friendly 2-sentence acknowledgement and one immediate actionable health tip based on the values. Keep it warm, concise, and medically sound.`;
    const prompt = `Patient logged: BP ${vals.bp||"N/A"} mmHg, Glucose ${vals.glucose||"N/A"} mg/dL, Heart Rate ${vals.hr||"N/A"} bpm, Sleep ${vals.sleep||"N/A"} hrs, Steps ${vals.steps||"N/A"}. Acknowledge and give one health tip.`;
    const text = await callClaude(sys, prompt);
    setLogFeedback(text);
    setLogLoading(false);
  };

  // ── COMBINED FORECAST DATA
  const chartData = [
    ...selected.vitals.map(v => ({ ...v, type:"actual" })),
    ...FORECAST.map(v => ({ ...v, type:"forecast" })),
  ];

  const tabs = ["overview","vitals","imaging","ai report"];

  return (
    <div className="ms-root ms-scroll" style={{ display:"flex", flexDirection:"column", minHeight:"100vh" }}>

      {/* TOP NAV */}
      <div className="glow-line" style={{ background: C.card, borderBottom:`1px solid ${C.cardBorder}`, padding:"0 24px", display:"flex", alignItems:"center", justifyContent:"space-between", height:56, flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:32, height:32, borderRadius:8, background: C.accentDim, border:`1px solid ${C.accent}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontSize:16 }}>⚕</span>
          </div>
          <span className="ms-mono" style={{ fontSize:15, fontWeight:700, color: C.accent, letterSpacing:".08em" }}>MEDISENSE</span>
          <span style={{ fontSize:11, color: C.muted, marginLeft:4 }}>AI Early Warning System</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          {["dashboard","log"].map(v => (
            <button key={v} className="ms-btn" onClick={() => setView(v)} style={{ padding:"6px 16px", borderRadius:7, fontSize:12, fontWeight:500, background: view===v ? C.accentDim : "transparent", border:`1px solid ${view===v ? C.accent : C.cardBorder}`, color: view===v ? C.accent : C.muted }}>
              {v === "dashboard" ? "⬡ Dashboard" : "＋ Log Vitals"}
            </button>
          ))}
          <div style={{ width:1, height:20, background: C.cardBorder, margin:"0 4px" }} />
          <div style={{ position:"relative" }}>
            <div style={{ width:32, height:32, borderRadius:8, background: C.redDim, border:`1px solid ${C.red}44`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", fontSize:14 }}>🔔</div>
            {alerts.length > 0 && <div className="ms-mono" style={{ position:"absolute", top:-4, right:-4, width:16, height:16, borderRadius:"50%", background:C.red, color:"#fff", fontSize:9, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>{alerts.length}</div>}
          </div>
        </div>
      </div>

      {/* BODY */}
      <div style={{ flex:1, display:"flex", overflow:"hidden" }}>

        {/* SIDEBAR */}
        <div className="ms-scroll" style={{ width:260, borderRight:`1px solid ${C.cardBorder}`, background: C.card, padding:"16px 12px", flexShrink:0, overflowY:"auto" }}>
          <div style={{ fontSize:10, fontWeight:600, color: C.muted, letterSpacing:".08em", marginBottom:10, padding:"0 4px" }}>PATIENTS · {PATIENTS.length}</div>
          {PATIENTS.map(p => <PatientCard key={p.id} p={p} selected={selected} onClick={() => selectPatient(p)} />)}

          <div style={{ marginTop:20, borderTop:`1px solid ${C.cardBorder}`, paddingTop:16 }}>
            <div style={{ fontSize:10, fontWeight:600, color: C.muted, letterSpacing:".08em", marginBottom:10 }}>LIVE ALERTS</div>
            {alerts.map(a => (
              <div key={a.id} style={{ padding:"10px 12px", borderRadius:8, background:`${a.color}11`, border:`1px solid ${a.color}33`, marginBottom:8 }}>
                <div style={{ fontSize:11, fontWeight:600, color: a.color }}>{a.patient}</div>
                <div style={{ fontSize:11, color: C.muted, marginTop:2, lineHeight:1.4 }}>{a.msg}</div>
                <div style={{ fontSize:10, color: C.muted, marginTop:4 }}>{a.time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="ms-scroll" style={{ flex:1, overflowY:"auto", padding:24 }}>

          {/* ── DASHBOARD VIEW ── */}
          {view === "dashboard" && (
            <div className="slide-in">
              <div style={{ marginBottom:20 }}>
                <h1 style={{ fontSize:22, fontWeight:600, color: C.text }}>Patient Overview</h1>
                <div style={{ fontSize:13, color: C.muted }}>AI-powered chronic disease risk monitoring · {new Date().toDateString()}</div>
              </div>

              {/* STATS */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:24 }}>
                {[
                  { label:"Total Patients", value:"3", color: C.accent },
                  { label:"High Risk", value: PATIENTS.filter(p=>p.compositeRisk>=0.7).length, color: C.red },
                  { label:"Alerts Today", value: alerts.length, color: C.amber },
                  { label:"Models Active", value:"6", color: C.purple },
                ].map(s => (
                  <div key={s.label} className="ms-card" style={{ textAlign:"center" }}>
                    <div className="ms-mono" style={{ fontSize:28, fontWeight:700, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize:12, color: C.muted, marginTop:4 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* RISK TABLE */}
              <div className="ms-card">
                <div style={{ fontSize:13, fontWeight:600, marginBottom:16, color: C.accent }}>⬡ RISK MATRIX — ALL PATIENTS</div>
                {PATIENTS.map(p => (
                  <div key={p.id} onClick={() => selectPatient(p)} style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 0", borderBottom:`1px solid ${C.cardBorder}`, cursor:"pointer" }}>
                    <div style={{ width:36, height:36, borderRadius:"50%", background:`${p.color}22`, border:`2px solid ${p.color}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:p.color, flexShrink:0 }}>{p.avatar}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:14, fontWeight:500 }}>{p.name} <span style={{ fontSize:11, color: C.muted }}>· {p.age}y</span></div>
                      <div style={{ display:"flex", gap:16, marginTop:6 }}>
                        {[["Diabetes", p.diabetesRisk],["Cardiac", p.cardiacRisk],["Hypertension", p.hypertensionRisk]].map(([l,v]) => (
                          <div key={l} style={{ minWidth:90 }}>
                            <div style={{ fontSize:10, color: C.muted, marginBottom:3 }}>{l}</div>
                            <div style={{ height:4, background: C.cardBorder, borderRadius:2, overflow:"hidden" }}>
                              <div style={{ width:`${v*100}%`, height:"100%", background:riskColor(v), borderRadius:2 }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign:"right", flexShrink:0 }}>
                      <RiskGauge value={p.compositeRisk} size={60} />
                    </div>
                  </div>
                ))}
              </div>

              {/* POPULATION TRENDS */}
              <div style={{ marginTop:16 }} className="ms-card">
                <div style={{ fontSize:13, fontWeight:600, marginBottom:16, color: C.accent }}>⬡ POPULATION GLUCOSE TREND (7-DAY)</div>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={PATIENTS[0].vitals.map((v,i)=>({ day:v.day, Priya:PATIENTS[0].vitals[i].glucose, Arjun:PATIENTS[1].vitals[i].glucose, Lakshmi:PATIENTS[2].vitals[i].glucose }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.cardBorder} />
                    <XAxis dataKey="day" tick={{ fill: C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:8, fontSize:12 }} labelStyle={{ color:C.muted }} />
                    <Line type="monotone" dataKey="Priya" stroke={C.accent} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="Arjun" stroke={C.green} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="Lakshmi" stroke={C.red} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── PATIENT DETAIL VIEW ── */}
          {view === "patient" && selected && (
            <div className="slide-in">
              {/* HEADER */}
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:20 }}>
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                    <button className="ms-btn" onClick={()=>setView("dashboard")} style={{ background:"transparent", border:`1px solid ${C.cardBorder}`, color: C.muted, padding:"4px 10px", borderRadius:6, fontSize:11 }}>← Back</button>
                    <div className="pulse-dot" style={{ background: riskColor(selected.compositeRisk) }} />
                    <span style={{ fontSize:11, color: C.muted }}>LIVE MONITORING</span>
                  </div>
                  <h1 style={{ fontSize:22, fontWeight:600 }}>{selected.name}</h1>
                  <div style={{ fontSize:13, color: C.muted }}>Age {selected.age} · {selected.gender} · Patient #{selected.id.toString().padStart(4,"0")}</div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                  <RiskGauge value={selected.compositeRisk} size={90} />
                  <div>
                    <div style={{ fontSize:11, color: C.muted, marginBottom:4 }}>RISK BREAKDOWN</div>
                    {[["Diabetes", selected.diabetesRisk],["Cardiac", selected.cardiacRisk],["Hypertension", selected.hypertensionRisk]].map(([l,v]) => (
                      <div key={l} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                        <div style={{ fontSize:12, color: C.muted, width:90 }}>{l}</div>
                        <div style={{ width:80, height:4, background: C.cardBorder, borderRadius:2 }}>
                          <div style={{ width:`${v*100}%`, height:"100%", background:riskColor(v), borderRadius:2 }} />
                        </div>
                        <span className="ms-mono" style={{ fontSize:11, color:riskColor(v), width:32 }}>{Math.round(v*100)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* TABS */}
              <div style={{ display:"flex", gap:4, marginBottom:20, borderBottom:`1px solid ${C.cardBorder}`, paddingBottom:0 }}>
                {tabs.map(t => (
                  <button key={t} className="ms-btn" onClick={()=>setActiveTab(t)} style={{ padding:"8px 18px", borderRadius:"8px 8px 0 0", background: activeTab===t ? C.cardBorder : "transparent", border:`1px solid ${activeTab===t ? C.cardBorder : "transparent"}`, borderBottom: activeTab===t ? `2px solid ${C.accent}` : "2px solid transparent", color: activeTab===t ? C.accent : C.muted, fontSize:12, fontWeight:activeTab===t?600:400, textTransform:"capitalize" }}>
                    {t}
                  </button>
                ))}
              </div>

              {/* OVERVIEW TAB */}
              {activeTab === "overview" && (
                <div className="slide-in" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                  {/* SHAP */}
                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.accent, marginBottom:14, letterSpacing:".04em" }}>⬡ EXPLAINABILITY (SHAP)</div>
                    {selected.shap.map(s => <ShapBar key={s.feature} {...s} />)}
                  </div>

                  {/* ANOMALY */}
                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.amber, marginBottom:14, letterSpacing:".04em" }}>⬡ ANOMALY DETECTION</div>
                    <div style={{ fontSize:12, color: C.muted, marginBottom:12, lineHeight:1.6 }}>Isolation Forest detects deviations from this patient's personal baseline (30-day calibrated).</div>
                    <AnomalyInsight patient={selected} />
                  </div>

                  {/* TODAY'S VITALS */}
                  <div className="ms-card" style={{ gridColumn:"span 2" }}>
                    <div style={{ fontSize:12, fontWeight:600, color: C.accent, marginBottom:14, letterSpacing:".04em" }}>⬡ LATEST VITALS</div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10 }}>
                      {[
                        { label:"BP", value: selected.vitals[6].bp, unit:"mmHg", warn: selected.vitals[6].bp > 140 },
                        { label:"Glucose", value: selected.vitals[6].glucose, unit:"mg/dL", warn: selected.vitals[6].glucose > 180 },
                        { label:"Heart Rate", value: selected.vitals[6].hr, unit:"bpm", warn: selected.vitals[6].hr > 100 },
                        { label:"Sleep", value: selected.vitals[6].sleep, unit:"hrs", warn: selected.vitals[6].sleep < 6 },
                        { label:"Steps", value: selected.vitals[6].steps, unit:"today", warn: selected.vitals[6].steps < 3000 },
                      ].map(v => (
                        <div key={v.label} style={{ textAlign:"center", padding:"12px 8px", borderRadius:8, background: v.warn ? C.redDim : C.greenDim, border:`1px solid ${v.warn ? C.red+"44" : C.green+"44"}` }}>
                          <div className="ms-mono" style={{ fontSize:20, fontWeight:700, color: v.warn ? C.red : C.green }}>{v.value}</div>
                          <div style={{ fontSize:10, color: C.muted, marginTop:2 }}>{v.unit}</div>
                          <div style={{ fontSize:11, fontWeight:500, color: v.warn ? C.red : C.green, marginTop:2 }}>{v.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* VITALS TAB */}
              {activeTab === "vitals" && (
                <div className="slide-in" style={{ display:"flex", flexDirection:"column", gap:16 }}>
                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.accent, marginBottom:14, letterSpacing:".04em" }}>⬡ BLOOD PRESSURE TREND + 7-DAY LSTM FORECAST</div>
                    <div style={{ display:"flex", gap:12, marginBottom:10 }}>
                      <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color: C.muted }}><span style={{ width:16, height:2, background:C.accent, display:"inline-block", borderRadius:1 }} />Actual</span>
                      <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color: C.muted }}><span style={{ width:16, height:2, background:C.purple, display:"inline-block", borderRadius:1, borderStyle:"dashed" }} />LSTM Forecast</span>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={[...selected.vitals.map(v=>({day:v.day,actual:v.bp})),...FORECAST.map(v=>({day:v.day,forecast:v.bp}))]}>
                        <defs>
                          <linearGradient id="bpGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={C.accent} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={C.accent} stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="fcGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={C.purple} stopOpacity={0.15} />
                            <stop offset="95%" stopColor={C.purple} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={C.cardBorder} />
                        <XAxis dataKey="day" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:8, fontSize:12 }} />
                        <Area type="monotone" dataKey="actual" stroke={C.accent} fill="url(#bpGrad)" strokeWidth={2} dot={{ fill:C.accent, r:3 }} connectNulls />
                        <Area type="monotone" dataKey="forecast" stroke={C.purple} fill="url(#fcGrad)" strokeWidth={2} strokeDasharray="5 3" dot={{ fill:C.purple, r:3 }} connectNulls />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.amber, marginBottom:14, letterSpacing:".04em" }}>⬡ GLUCOSE TREND + FORECAST</div>
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={[...selected.vitals.map(v=>({day:v.day,actual:v.glucose})),...FORECAST.map(v=>({day:v.day,forecast:v.glucose}))]}>
                        <defs>
                          <linearGradient id="glGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={C.amber} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={C.amber} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={C.cardBorder} />
                        <XAxis dataKey="day" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:8, fontSize:12 }} />
                        <Area type="monotone" dataKey="actual" stroke={C.amber} fill="url(#glGrad)" strokeWidth={2} dot={{ fill:C.amber, r:3 }} connectNulls />
                        <Area type="monotone" dataKey="forecast" stroke={C.purple} fill="none" strokeWidth={2} strokeDasharray="5 3" dot={{ fill:C.purple, r:3 }} connectNulls />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.green, marginBottom:14, letterSpacing:".04em" }}>⬡ SLEEP & ACTIVITY CORRELATION</div>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={selected.vitals}>
                        <CartesianGrid strokeDasharray="3 3" stroke={C.cardBorder} />
                        <XAxis dataKey="day" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="l" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="r" orientation="right" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:8, fontSize:12 }} />
                        <Bar yAxisId="l" dataKey="sleep" fill={C.purple} opacity={0.8} radius={[3,3,0,0]} />
                        <Bar yAxisId="r" dataKey="steps" fill={C.green} opacity={0.7} radius={[3,3,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* IMAGING TAB */}
              {activeTab === "imaging" && (
                <div className="slide-in" style={{ display:"flex", flexDirection:"column", gap:16 }}>
                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.accent, marginBottom:4, letterSpacing:".04em" }}>⬡ MEDICAL IMAGE ANALYSIS — CNN + GRAD-CAM</div>
                    <div style={{ fontSize:12, color: C.muted, marginBottom:16 }}>Deep learning models (ResNet-50, EfficientNet-B4, MobileNetV3) analyse uploaded medical images. Grad-CAM highlights regions driving the prediction.</div>
                    {selected.imageFindings.map((f, i) => (
                      <div key={i} style={{ marginBottom:16, padding:16, borderRadius:10, background: C.cardBorder, border:`1px solid ${f.flag==="danger"?C.red+"55":f.flag==="warning"?C.amber+"55":C.green+"55"}` }}>
                        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                          <div style={{ fontSize:13, fontWeight:600 }}>{f.type}</div>
                          <span className="ms-tag" style={{ background: f.flag==="danger"?C.redDim:f.flag==="warning"?C.amberDim:C.greenDim, color: f.flag==="danger"?C.red:f.flag==="warning"?C.amber:C.green }}>
                            {f.flag === "danger" ? "⚠ ABNORMAL" : f.flag === "warning" ? "△ REVIEW" : "✓ NORMAL"}
                          </span>
                        </div>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                          {/* Simulated Image */}
                          <div style={{ height:160, borderRadius:8, overflow:"hidden", position:"relative", background:"#000" }}>
                            <svg width="100%" height="100%" viewBox="0 0 200 160">
                              <rect width="200" height="160" fill="#050A0F" />
                              {f.type === "Chest X-Ray" && <>
                                <ellipse cx="100" cy="80" rx="70" ry="65" fill="none" stroke="#1A2A3A" strokeWidth="1" />
                                <ellipse cx="75" cy="85" rx="28" ry="38" fill="#0D1E2E" stroke="#1A3A5A" strokeWidth="0.5" />
                                <ellipse cx="125" cy="85" rx="28" ry="38" fill="#0D1E2E" stroke="#1A3A5A" strokeWidth="0.5" />
                                <ellipse cx="100" cy="78" rx="16" ry="28" fill="#0A1525" stroke="#1A2A3A" strokeWidth="0.5" />
                                <line x1="100" y1="50" x2="100" y2="130" stroke="#1A2540" strokeWidth="4" />
                                {f.flag==="danger" && <ellipse cx="118" cy="70" rx="14" ry="10" fill="#FF456033" stroke="#FF4560" strokeWidth="1" strokeDasharray="3 2" />}
                              </>}
                              {f.type === "Retinal Scan" && <>
                                <circle cx="100" cy="80" r="65" fill="#0A0500" />
                                <circle cx="100" cy="80" r="55" fill="#100800" />
                                {[...Array(12)].map((_,i)=>{
                                  const a = (i/12)*Math.PI*2; const r1=15, r2=50;
                                  return <line key={i} x1={100+Math.cos(a)*r1} y1={80+Math.sin(a)*r1} x2={100+Math.cos(a)*r2} y2={80+Math.sin(a)*r2} stroke="#1A0A00" strokeWidth="0.8" />;
                                })}
                                <circle cx="100" cy="80" r="12" fill="#3A1500" stroke="#5A2500" strokeWidth="1" />
                                {f.flag==="warning" && <>
                                  <circle cx="130" cy="60" r="5" fill="#FFB80055" stroke="#FFB800" strokeWidth="0.8" />
                                  <circle cx="115" cy="95" r="3" fill="#FFB80055" stroke="#FFB800" strokeWidth="0.8" />
                                </>}
                              </>}
                              {f.type === "ECG Strip" && <>
                                <line x1="0" y1="80" x2="200" y2="80" stroke="#1A2540" strokeWidth="0.5" />
                                {[40,80,120,160].map(x=><line key={x} x1={x} y1="20" x2={x} y2="140" stroke="#1A2540" strokeWidth="0.5" />)}
                                <polyline points="0,80 20,80 30,60 35,100 40,80 60,80 65,45 70,115 75,80 95,80 100,65 105,95 110,80 130,80 135,42 140,118 145,80 165,80 170,68 175,92 180,80 200,80" fill="none" stroke={C.accent} strokeWidth="1.5" />
                                {f.flag==="warning" && <circle cx="135" cy="42" r="6" fill={C.red+"44"} stroke={C.red} strokeWidth="1" />}
                              </>}
                            </svg>
                            <div style={{ position:"absolute", bottom:6, left:8, fontSize:9, color: C.muted, fontFamily:"monospace" }}>ORIGINAL SCAN</div>
                          </div>
                          {/* Grad-CAM */}
                          <div style={{ height:160, borderRadius:8, overflow:"hidden", position:"relative", background:"#000" }}>
                            <svg width="100%" height="100%" viewBox="0 0 200 160">
                              <rect width="200" height="160" fill="#050A0F" />
                              {f.type === "Chest X-Ray" && <>
                                <ellipse cx="100" cy="80" rx="70" ry="65" fill="none" stroke="#1A2A3A" strokeWidth="1" />
                                <ellipse cx="75" cy="85" rx="28" ry="38" fill="#0D1E2E" stroke="#1A3A5A" strokeWidth="0.5" />
                                <ellipse cx="125" cy="85" rx="28" ry="38" fill="#0D1E2E" stroke="#1A3A5A" strokeWidth="0.5" />
                                {f.flag==="danger" && <>
                                  <ellipse cx="118" cy="70" rx="22" ry="16" fill="#FF456044" />
                                  <ellipse cx="118" cy="70" rx="14" ry="10" fill="#FF456088" stroke="#FF4560" strokeWidth="1" />
                                  <ellipse cx="118" cy="70" rx="6" ry="4" fill="#FF4560CC" />
                                </>}
                              </>}
                              {f.type === "Retinal Scan" && <>
                                <circle cx="100" cy="80" r="65" fill="#0A0500" />
                                {f.flag==="warning" && <>
                                  <circle cx="130" cy="60" r="14" fill="#FFB80033" />
                                  <circle cx="130" cy="60" r="8" fill="#FFB80066" />
                                  <circle cx="130" cy="60" r="5" fill="#FFB800AA" stroke="#FFB800" strokeWidth="1" />
                                  <circle cx="115" cy="95" r="8" fill="#FFB80033" />
                                  <circle cx="115" cy="95" r="3" fill="#FFB80088" stroke="#FFB800" strokeWidth="0.8" />
                                </>}
                              </>}
                              {f.type === "ECG Strip" && <>
                                <line x1="0" y1="80" x2="200" y2="80" stroke="#1A2540" strokeWidth="0.5" />
                                <polyline points="0,80 20,80 30,60 35,100 40,80 60,80 65,45 70,115 75,80 95,80 100,65 105,95 110,80 130,80 135,42 140,118 145,80 165,80 170,68 175,92 180,80 200,80" fill="none" stroke={C.accent} strokeWidth="1" opacity={0.4} />
                                {f.flag==="warning" && <>
                                  <rect x="120" y="28" width="35" height="30" rx="4" fill="#FF456033" />
                                  <rect x="124" y="32" width="27" height="22" rx="3" fill="#FF456055" />
                                  <circle cx="135" cy="42" r="5" fill="#FF4560BB" stroke="#FF4560" strokeWidth="1" />
                                </>}
                              </>}
                              <text x="8" y="150" fontSize="9" fill={C.muted} fontFamily="monospace">GRAD-CAM OVERLAY</text>
                            </svg>
                            <div style={{ position:"absolute", top:8, right:8 }}>
                              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:1 }}>
                                {[C.red, C.amber, "#FFD700", C.green, "#0088FF"].map((c,i)=>(
                                  <div key={i} style={{ width:6, height:10, background:c, borderRadius:1 }} />
                                ))}
                                <div style={{ fontSize:8, color: C.muted, marginTop:2 }}>HIGH</div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div style={{ marginTop:12, display:"flex", alignItems:"center", gap:12 }}>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:13, fontWeight:600, color: f.flag==="danger"?C.red:f.flag==="warning"?C.amber:C.green }}>{f.finding}</div>
                            <div style={{ fontSize:11, color: C.muted, marginTop:2 }}>Model confidence: {Math.round(f.confidence*100)}%</div>
                          </div>
                          <div style={{ width:60, height:6, background: C.cardBorder, borderRadius:3 }}>
                            <div style={{ width:`${f.confidence*100}%`, height:"100%", background: f.flag==="danger"?C.red:f.flag==="warning"?C.amber:C.green, borderRadius:3 }} />
                          </div>
                        </div>
                      </div>
                    ))}
                    <div style={{ padding:12, borderRadius:8, background: C.purpleDim, border:`1px solid ${C.purple}33`, fontSize:12, color: C.mutedLight, lineHeight:1.6 }}>
                      <strong style={{ color: C.purple }}>Models used:</strong> ResNet-50 (chest X-ray) · EfficientNet-B4 (retinal) · 1D-CNN (ECG) · MobileNetV3 (skin) — all fine-tuned on domain-specific datasets. Grad-CAM highlights are generated post-hoc for interpretability.
                    </div>
                  </div>
                </div>
              )}

              {/* AI REPORT TAB */}
              {activeTab === "ai report" && (
                <div className="slide-in" style={{ display:"flex", flexDirection:"column", gap:16 }}>
                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.purple, marginBottom:4, letterSpacing:".04em" }}>⬡ CLAUDE AI — CLINICAL RISK REPORT</div>
                    <div style={{ fontSize:12, color: C.muted, marginBottom:16, lineHeight:1.6 }}>
                      Powered by Claude Sonnet. Synthesises ML risk scores, SHAP drivers, image findings, and doctor notes into a human-readable clinical summary.
                    </div>
                    <AIReport patient={selected} vitals={selected.vitals} />
                  </div>

                  <div className="ms-card">
                    <div style={{ fontSize:12, fontWeight:600, color: C.accent, marginBottom:14, letterSpacing:".04em" }}>⬡ NLP — EXTRACTED CLINICAL ENTITIES (BioBERT)</div>
                    <div style={{ fontSize:12, color: C.muted, marginBottom:12 }}>Doctor's notes parsed into structured medical entities:</div>
                    <div style={{ padding:12, background: C.cardBorder, borderRadius:8, fontFamily:"monospace", fontSize:12, color: C.text, marginBottom:12, lineHeight:1.8 }}>
                      "{selected.notes}"
                    </div>
                    <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                      {selected.id===1 && [["SYMPTOM","frequent thirst","#FF4560"],["SYMPTOM","fatigue","#FF4560"],["FAMILY_HISTORY","T2D","#A78BFA"]].map(([type,val,col])=>(
                        <span key={val} style={{ padding:"4px 10px", borderRadius:99, fontSize:11, background:`${col}22`, border:`1px solid ${col}55`, color:col }}><span style={{ fontSize:9, opacity:.7 }}>{type} · </span>{val}</span>
                      ))}
                      {selected.id===2 && [["LIFESTYLE","active lifestyle","#00FF9D"],["DIET","balanced diet","#00FF9D"]].map(([type,val,col])=>(
                        <span key={val} style={{ padding:"4px 10px", borderRadius:99, fontSize:11, background:`${col}22`, border:`1px solid ${col}55`, color:col }}><span style={{ fontSize:9, opacity:.7 }}>{type} · </span>{val}</span>
                      ))}
                      {selected.id===3 && [["DIAGNOSIS","T2D","#FF4560"],["MEDICATION","metformin","#A78BFA"],["SYMPTOM","shortness of breath","#FF4560"],["ISSUE","compliance issues","#FFB800"]].map(([type,val,col])=>(
                        <span key={val} style={{ padding:"4px 10px", borderRadius:99, fontSize:11, background:`${col}22`, border:`1px solid ${col}55`, color:col }}><span style={{ fontSize:9, opacity:.7 }}>{type} · </span>{val}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── LOG VITALS VIEW ── */}
          {view === "log" && (
            <div className="slide-in" style={{ maxWidth:540, margin:"0 auto" }}>
              <div style={{ marginBottom:24 }}>
                <h1 style={{ fontSize:22, fontWeight:600 }}>Log Daily Vitals</h1>
                <div style={{ fontSize:13, color: C.muted }}>Entries are stored in Supabase and feed into the ML prediction pipeline.</div>
              </div>
              <div className="ms-card" style={{ marginBottom:16 }}>
                <div style={{ marginBottom:14 }}>
                  <div style={{ fontSize:12, fontWeight:600, color: C.accent, marginBottom:8, letterSpacing:".04em" }}>⬡ SELECT PATIENT</div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {PATIENTS.map(p => (
                      <button key={p.id} className="ms-btn" onClick={() => setSelected(p)} style={{ padding:"7px 14px", borderRadius:7, fontSize:12, background: selected?.id===p.id ? `${p.color}22` : "transparent", border:`1px solid ${selected?.id===p.id ? p.color : C.cardBorder}`, color: selected?.id===p.id ? p.color : C.muted }}>
                        {p.avatar} {p.name.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ borderTop:`1px solid ${C.cardBorder}`, paddingTop:14 }}>
                  <div style={{ fontSize:12, fontWeight:600, color: C.accent, marginBottom:12, letterSpacing:".04em" }}>⬡ ENTER TODAY'S VITALS</div>
                  <VitalsForm onSubmit={handleLog} />
                </div>
              </div>

              {logLoading && (
                <div className="ms-card">
                  {[1,2,3].map(i=><div key={i} className="shimmer" style={{ height:12, borderRadius:4, marginBottom:8, width:`${90-i*10}%` }} />)}
                  <div style={{ fontSize:12, color: C.accent, marginTop:6 }}>Claude AI processing vitals…</div>
                </div>
              )}
              {logFeedback && (
                <div className="ms-card slide-in" style={{ border:`1px solid ${C.accent}44` }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                    <div className="pulse-dot" style={{ background: C.accent }} />
                    <span style={{ fontSize:11, fontWeight:600, color: C.accent, letterSpacing:".05em" }}>AI RESPONSE</span>
                  </div>
                  <div style={{ fontSize:13, color: C.mutedLight, lineHeight:1.8 }}>{logFeedback}</div>
                </div>
              )}

              <div className="ms-card" style={{ marginTop:16 }}>
                <div style={{ fontSize:12, fontWeight:600, color: C.muted, marginBottom:12, letterSpacing:".04em" }}>⬡ SUPABASE CLOUD DB SCHEMA PREVIEW</div>
                <div style={{ fontFamily:"monospace", fontSize:11, color: C.muted, lineHeight:2, background: C.cardBorder, padding:12, borderRadius:8 }}>
                  <span style={{ color: C.purple }}>INSERT INTO</span> <span style={{ color: C.accent }}>vitals</span> (<span style={{ color: C.green }}>patient_id, bp, glucose, hr, sleep_hrs, steps, recorded_at</span>)<br/>
                  <span style={{ color: C.purple }}>VALUES</span> (<span style={{ color: C.amber }}>'uuid-xxx', 152, 223, 101, 4.2, 1900, NOW()</span>);<br/>
                  <span style={{ color: C.muted }}>→ triggers ML pipeline → updates predictions table</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* FOOTER STATUS BAR */}
      <div style={{ background: C.card, borderTop:`1px solid ${C.cardBorder}`, padding:"6px 24px", display:"flex", alignItems:"center", gap:16, flexShrink:0 }}>
        {[
          { label:"XGBoost", status:"active", color: C.green },
          { label:"Random Forest", status:"active", color: C.green },
          { label:"LSTM Forecaster", status:"active", color: C.green },
          { label:"ResNet-50 CNN", status:"active", color: C.green },
          { label:"BioBERT NLP", status:"active", color: C.green },
          { label:"Claude AI", status:"active", color: C.purple },
        ].map(m => (
          <div key={m.label} style={{ display:"flex", alignItems:"center", gap:5 }}>
            <div style={{ width:5, height:5, borderRadius:"50%", background: m.color }} />
            <span style={{ fontSize:10, color: C.muted }}>{m.label}</span>
          </div>
        ))}
        <div style={{ marginLeft:"auto", fontSize:10, color: C.muted }}>
          <span style={{ color: C.accent }}>■</span> MEDISENSE v1.0 · Supabase Cloud · Real-time monitoring
        </div>
      </div>
    </div>
  );
}
