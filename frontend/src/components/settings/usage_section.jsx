import { useEffect, useState } from 'react';
import { getUsage } from '../../api';

const FEATURE_LABELS = { chat: "Chat", quiz: "Quizzes", flashcards: "Flashcards" };
const fmt = (n) => n.toLocaleString();

// The backend's month runs on UTC (usage.month_start), so all date math here is UTC too.
// Otherwise someone in a negative-offset timezone would see usage land on the wrong day.
function buildSeries(usage) {
  const start = new Date(usage.period_start);
  const year = start.getUTCFullYear(), month = start.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const today = Math.min(new Date().getUTCDate(), daysInMonth);

  const perDay = new Map(usage.daily.map((d) => [Number(d.date.slice(8, 10)), d.tokens]));
  const points = [];
  let running = 0;
  for (let day = 1; day <= today; day++) {   // days with no usage still get a point, so the line is flat there
    const tokens = perDay.get(day) ?? 0;
    running += tokens;
    points.push({ day, tokens, total: running, date: new Date(Date.UTC(year, month, day)) });
  }
  return { points, daysInMonth };
}

export default function UsageSection() {
  const [usage, setUsage] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getUsage().then(setUsage).catch((err) => setError(err.message));
  }, []);

  if (error) return <Card><p className="text-red-400 text-sm">{error}</p></Card>;
  if (!usage) return <Card><p className="text-orange-200">Loading usage...</p></Card>;

  const { used_tokens: used, limit } = usage;
  const pct = limit > 0 ? used / limit : 0;
  const remaining = Math.max(limit - used, 0);
  const resets = new Date(usage.resets_at).toLocaleDateString(undefined, { month: "long", day: "numeric", timeZone: "UTC" });
  const { points, daysInMonth } = buildSeries(usage);

  // status: color always comes with a text label, never on its own
  const status = pct >= 1 ? { label: "Limit reached", bar: "bg-red-500", text: "text-red-400" }
    : pct >= 0.8 ? { label: "Running low", bar: "bg-amber-400", text: "text-amber-300" }
    : { label: null, bar: "bg-orange-500", text: "" };

  return (
    <Card>
      {/* headline number: the one thing most people come here to check */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-4xl font-bold text-orange-100 tabular-nums">
            {fmt(used)} <span className="text-lg font-normal text-orange-300">/ {fmt(limit)} tokens</span>
          </p>
          <p className="text-sm text-orange-200">
            {fmt(remaining)} left · resets {resets}
            {status.label && <span className={`ml-2 font-bold ${status.text}`}>⚠ {status.label}</span>}
          </p>
        </div>
        <p className="text-2xl text-orange-300 tabular-nums">{Math.round(pct * 100)}%</p>
      </div>

      {usage.new_account_ends_at && (
        <p className="text-sm text-orange-200 bg-amber-950/60 rounded p-2">
          🌱 New account: your limit is {fmt(limit)} tokens until{" "}
          {new Date(usage.new_account_ends_at).toLocaleDateString(undefined, { month: "long", day: "numeric" })},
          then it goes up to {fmt(usage.full_limit)}.
        </p>
      )}

      <div className="h-2 rounded-full bg-amber-950 overflow-hidden" role="meter"
        aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} aria-label="Monthly token usage">
        <div className={`h-full rounded-full ${status.bar}`} style={{ width: `${Math.min(pct, 1) * 100}%` }} />
      </div>

      <UsageChart points={points} daysInMonth={daysInMonth} limit={limit} />

      {usage.by_feature.length > 0 && <FeatureBreakdown items={usage.by_feature} used={used} />}

      <details className="text-sm text-orange-200">
        <summary className="cursor-pointer text-orange-300">Show daily table</summary>
        <table className="mt-2 w-full max-w-sm tabular-nums">
          <thead><tr className="text-left text-orange-300"><th>Date</th><th className="text-right">Tokens</th><th className="text-right">Month total</th></tr></thead>
          <tbody>
            {points.filter((p) => p.tokens > 0).map((p) => (
              <tr key={p.day}>
                <td>{p.date.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}</td>
                <td className="text-right">{fmt(p.tokens)}</td>
                <td className="text-right">{fmt(p.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  );
}

function Card({ children }) {
  return (
    <section className="border border-amber-700 rounded p-4 flex flex-col gap-4">
      <h3 className="text-xl text-orange-400">Usage this month</h3>
      {children}
    </section>
  );
}

// ---- Cumulative usage line, against a dashed line at the monthly limit ----
const W = 640, H = 220, PAD = { top: 16, right: 16, bottom: 28, left: 52 };

function UsageChart({ points, daysInMonth, limit }) {
  const [hover, setHover] = useState(null);   // index into points

  const last = points.at(-1)?.total ?? 0;
  const yMax = Math.max(limit, last) * 1.08 || 1;            // headroom so the limit line isn't on the edge
  const x = (day) => PAD.left + ((day - 1) / Math.max(daysInMonth - 1, 1)) * (W - PAD.left - PAD.right);
  const y = (v) => PAD.top + (1 - v / yMax) * (H - PAD.top - PAD.bottom);
  const baseline = y(0);

  const line = points.map((p, i) => `${i ? "L" : "M"}${x(p.day)},${y(p.total)}`).join(" ");
  const area = points.length ? `${line} L${x(points.at(-1).day)},${baseline} L${x(1)},${baseline} Z` : "";
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(limit * f));
  const xTicks = [1, 8, 15, 22, daysInMonth];
  const slot = (W - PAD.left - PAD.right) / Math.max(daysInMonth - 1, 1);
  const h = hover != null ? points[hover] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
        aria-label={`Cumulative token usage this month: ${fmt(last)} of ${fmt(limit)}`}
        onMouseLeave={() => setHover(null)}>
        {/* recessive grid + y labels */}
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#451a03" strokeWidth="1" />
            <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="#fdba74">
              {t >= 1000 ? `${Math.round(t / 1000)}k` : t}
            </text>
          </g>
        ))}
        {xTicks.map((d) => (
          <text key={d} x={x(d)} y={H - 8} textAnchor="middle" fontSize="11" fill="#fdba74">{d}</text>
        ))}

        {/* monthly limit reference line, direct-labeled */}
        <line x1={PAD.left} x2={W - PAD.right} y1={y(limit)} y2={y(limit)}
          stroke="#f87171" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x={W - PAD.right} y={y(limit) - 6} textAnchor="end" fontSize="11" fill="#fca5a5">Monthly limit</text>

        {/* the usage line itself */}
        {points.length > 0 && <>
          <path d={area} fill="#f97316" fillOpacity="0.15" />
          <path d={line} fill="none" stroke="#fb923c" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {/* "today" marker, so the reader sees where the line currently ends */}
          <circle cx={x(points.at(-1).day)} cy={y(last)} r="4.5" fill="#fb923c" stroke="black" strokeWidth="2" />
        </>}

        {/* crosshair */}
        {h && <>
          <line x1={x(h.day)} x2={x(h.day)} y1={PAD.top} y2={baseline} stroke="#fed7aa" strokeOpacity="0.5" />
          <circle cx={x(h.day)} cy={y(h.total)} r="4.5" fill="#fb923c" stroke="black" strokeWidth="2" />
        </>}

        {/* invisible hover targets: one full-height column per day, wider than the line */}
        {points.map((p, i) => (
          <rect key={p.day} x={x(p.day) - slot / 2} y={PAD.top} width={slot} height={baseline - PAD.top}
            fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
      </svg>

      {last === 0 && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-orange-300 pointer-events-none">
          No usage yet this month. Your chart fills in as you chat and make quizzes and flashcards.
        </p>
      )}

      {h && (
        <div className="absolute top-0 pointer-events-none rounded bg-amber-950 border border-amber-700 px-2 py-1 text-xs text-orange-100 tabular-nums whitespace-nowrap"
          style={{ left: `${(x(h.day) / W) * 100}%`, transform: `translateX(${h.day > daysInMonth / 2 ? "-105%" : "5%"})` }}>
          <div className="font-bold">{h.date.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}</div>
          <div>+{fmt(h.tokens)} that day</div>
          <div>{fmt(h.total)} total</div>
        </div>
      )}
    </div>
  );
}

// ---- Which features used the tokens: one hue, length = magnitude, labels in text color ----
function FeatureBreakdown({ items, used }) {
  const max = Math.max(...items.map((i) => i.tokens), 1);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-orange-300">By feature</p>
      {items.map((it) => (
        <div key={it.feature} className="grid grid-cols-[6rem_1fr_7rem] items-center gap-3 text-sm text-orange-200">
          <span>{FEATURE_LABELS[it.feature] ?? it.feature}</span>
          <div className="h-3 bg-amber-950/60 rounded">
            <div className="h-full bg-orange-400 rounded" style={{ width: `${(it.tokens / max) * 100}%` }} />
          </div>
          <span className="text-right tabular-nums">
            {fmt(it.tokens)} <span className="text-orange-300/70">({used ? Math.round((it.tokens / used) * 100) : 0}%)</span>
          </span>
        </div>
      ))}
    </div>
  );
}
