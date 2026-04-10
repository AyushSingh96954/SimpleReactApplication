import { useState, useEffect, useRef } from "react";

const COLORS = {
  blue: "#378ADD",
  teal: "#1D9E75",
  amber: "#BA7517",
  coral: "#D85A30",
  purple: "#7F77DD",
  gray: "#888780",
};

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function generateData() {
  const revenue = [42,55,38,67,72,61,80,74,90,85,95,112].map(v => v + Math.round((Math.random()-0.5)*8));
  const expenses = [30,34,28,40,44,39,48,45,52,50,55,60].map(v => v + Math.round((Math.random()-0.5)*5));
  const users = [1200,1350,1280,1500,1620,1580,1750,1700,1900,1850,2050,2200].map(v => v + Math.round((Math.random()-0.5)*80));
  return { revenue, expenses, users };
}

function useAnimatedValue(target, duration = 600) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const from = 0;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.round(from + (target - from) * p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
}

function BarChart({ revenue, expenses }) {
  const max = Math.max(...revenue, ...expenses) * 1.15;
  return (
    <svg viewBox={`0 0 ${months.length * 44 + 20} 160`} style={{ width: "100%", height: 160, overflow: "visible" }}>
      {months.map((m, i) => {
        const x = i * 44 + 10;
        const rh = (revenue[i] / max) * 130;
        const eh = (expenses[i] / max) * 130;
        return (
          <g key={m}>
            <rect x={x} y={130 - rh} width={16} height={rh} rx={3} fill={COLORS.blue} opacity={0.9} />
            <rect x={x + 18} y={130 - eh} width={16} height={eh} rx={3} fill={COLORS.teal} opacity={0.85} />
            <text x={x + 16} y={148} textAnchor="middle" fontSize={9} fill="#888">{m}</text>
          </g>
        );
      })}
      <line x1={10} y1={130} x2={months.length * 44 + 10} y2={130} stroke="#ccc" strokeWidth={0.5} />
    </svg>
  );
}

function LineChart({ users }) {
  const max = Math.max(...users) * 1.1;
  const min = Math.min(...users) * 0.9;
  const w = months.length * 44 + 20;
  const h = 140;
  const pts = users.map((v, i) => {
    const x = i * 44 + 10 + 16;
    const y = h - 10 - ((v - min) / (max - min)) * (h - 30);
    return `${x},${y}`;
  });
  const area = `M ${pts[0]} ` + pts.slice(1).map(p => `L ${p}`).join(" ") + ` L ${pts[pts.length-1].split(",")[0]},${h-10} L ${pts[0].split(",")[0]},${h-10} Z`;
  const line = `M ${pts[0]} ` + pts.slice(1).map(p => `L ${p}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: h, overflow: "visible" }}>
      <path d={area} fill={COLORS.purple} opacity={0.1} />
      <path d={line} fill="none" stroke={COLORS.purple} strokeWidth={2} strokeLinejoin="round" />
      {users.map((v, i) => {
        const x = i * 44 + 10 + 16;
        const y = h - 10 - ((v - min) / (max - min)) * (h - 30);
        return <circle key={i} cx={x} cy={y} r={3} fill={COLORS.purple} />;
      })}
      {months.map((m, i) => (
        <text key={m} x={i * 44 + 10 + 16} y={h - 2} textAnchor="middle" fontSize={9} fill="#888">{m}</text>
      ))}
      <line x1={10} y1={h - 10} x2={w - 10} y2={h - 10} stroke="#ccc" strokeWidth={0.5} />
    </svg>
  );
}

function DonutChart({ data }) {
  const total = data.reduce((a, b) => a + b.value, 0);
  let cumAngle = -Math.PI / 2;
  const slices = data.map(d => {
    const angle = (d.value / total) * 2 * Math.PI;
    const start = cumAngle;
    cumAngle += angle;
    const x1 = 60 + 45 * Math.cos(start);
    const y1 = 60 + 45 * Math.sin(start);
    const x2 = 60 + 45 * Math.cos(cumAngle);
    const y2 = 60 + 45 * Math.sin(cumAngle);
    const large = angle > Math.PI ? 1 : 0;
    return { ...d, x1, y1, x2, y2, large };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg viewBox="0 0 120 120" style={{ width: 110, height: 110, flexShrink: 0 }}>
        {slices.map((s, i) => (
          <path key={i} d={`M 60 60 L ${s.x1} ${s.y1} A 45 45 0 ${s.large} 1 ${s.x2} ${s.y2} Z`} fill={s.color} opacity={0.9} />
        ))}
        <circle cx={60} cy={60} r={28} fill="var(--color-background-primary)" />
        <text x={60} y={57} textAnchor="middle" fontSize={11} fontWeight={500} fill="var(--color-text-primary)">Total</text>
        <text x={60} y={70} textAnchor="middle" fontSize={10} fill="var(--color-text-secondary)">{total.toLocaleString()}</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {data.map((d, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--color-text-secondary)" }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
            <span>{d.label}</span>
            <span style={{ fontWeight: 500, color: "var(--color-text-primary)", marginLeft: "auto", paddingLeft: 8 }}>{Math.round(d.value / total * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricCard({ label, value, unit, delta, color }) {
  const animated = useAnimatedValue(value);
  const positive = delta >= 0;
  return (
    <div style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "14px 16px" }}>
      <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{unit}{animated.toLocaleString()}</span>
        <span style={{ fontSize: 12, color: positive ? "#1D9E75" : "#D85A30", fontWeight: 500 }}>
          {positive ? "+" : ""}{delta}%
        </span>
      </div>
    </div>
  );
}

const trafficData = [
  { label: "Organic", value: 4820, color: COLORS.blue },
  { label: "Direct", value: 2310, color: COLORS.teal },
  { label: "Referral", value: 1540, color: COLORS.amber },
  { label: "Social", value: 980, color: COLORS.purple },
];

const tableData = [
  { page: "/home", views: 12840, bounce: "32%", time: "2m 14s" },
  { page: "/pricing", views: 7430, bounce: "41%", time: "3m 05s" },
  { page: "/features", views: 5910, bounce: "28%", time: "4m 22s" },
  { page: "/blog", views: 4200, bounce: "55%", time: "1m 48s" },
  { page: "/docs", views: 3100, bounce: "19%", time: "6m 12s" },
];

export default function Dashboard() {
  const [range, setRange] = useState("12M");
  const [data] = useState(generateData);

  const totalRevenue = data.revenue.reduce((a, b) => a + b, 0);
  const totalExpenses = data.expenses.reduce((a, b) => a + b, 0);
  const profit = totalRevenue - totalExpenses;
  const latestUsers = data.users[data.users.length - 1];

  return (
    <div style={{ padding: "1.5rem 1rem", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)", maxWidth: 900 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 500, margin: 0 }}>Analytics dashboard</h1>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "2px 0 0" }}>Year to date · Apr 2025 – Apr 2026</p>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["3M","6M","12M"].map(r => (
            <button key={r} onClick={() => setRange(r)} style={{
              fontSize: 12, padding: "4px 12px", borderRadius: 6,
              border: range === r ? "1.5px solid #378ADD" : "0.5px solid var(--color-border-secondary)",
              background: range === r ? "#E6F1FB" : "transparent",
              color: range === r ? "#185FA5" : "var(--color-text-secondary)",
              cursor: "pointer"
            }}>{r}</button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12, marginBottom: "1.5rem" }}>
        <MetricCard label="Total revenue" value={totalRevenue} unit="$" delta={14} />
        <MetricCard label="Total expenses" value={totalExpenses} unit="$" delta={8} />
        <MetricCard label="Net profit" value={profit} unit="$" delta={22} />
        <MetricCard label="Active users" value={latestUsers} unit="" delta={11} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "1rem 1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>Revenue vs expenses</span>
            <div style={{ display: "flex", gap: 14, fontSize: 12, color: "var(--color-text-secondary)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: COLORS.blue }} />Revenue</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: COLORS.teal }} />Expenses</span>
            </div>
          </div>
          <BarChart revenue={data.revenue} expenses={data.expenses} />
        </div>
        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "1rem 1.25rem" }}>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Traffic sources</div>
          <DonutChart data={trafficData} />
        </div>
      </div>

      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "1rem 1.25rem", marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Monthly active users</div>
        <LineChart users={data.users} />
      </div>

      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "1rem 1.25rem" }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Top pages</div>
        <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              {["Page","Views","Bounce rate","Avg. time"].map(h => (
                <th key={h} style={{ textAlign: h === "Page" ? "left" : "right", padding: "6px 8px", fontWeight: 500, color: "var(--color-text-secondary)", fontSize: 12 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, i) => (
              <tr key={i} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                <td style={{ padding: "8px 8px", fontFamily: "var(--font-mono)", fontSize: 12 }}>{row.page}</td>
                <td style={{ padding: "8px 8px", textAlign: "right" }}>{row.views.toLocaleString()}</td>
                <td style={{ padding: "8px 8px", textAlign: "right" }}>{row.bounce}</td>
                <td style={{ padding: "8px 8px", textAlign: "right", color: "var(--color-text-secondary)" }}>{row.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
