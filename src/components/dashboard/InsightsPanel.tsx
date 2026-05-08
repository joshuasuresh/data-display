import { Card } from "@/components/ui/card";
import type { Stats } from "@/types";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/format";

interface Props {
  stats?: Stats;
  loading?: boolean;
  onCommentClick?: (comment: string) => void;
}

export function InsightsPanel({ stats, loading, onCommentClick }: Props) {
  const palette = [
    "var(--primary)",
    "var(--success)",
    "var(--warning)",
    "var(--destructive)",
    "var(--accent)",
    "var(--secondary)",
    "var(--muted-foreground)",
  ];
  const pie = stats
    ? stats.commentBreakdown.map((c, i) => ({
        name: c.label,
        value: c.value,
        color: palette[i % palette.length],
      }))
    : [];
  const pieTotal = pie.reduce((s, p) => s + p.value, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
      <Card className="p-5 lg:col-span-1 border-border/70">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Comment distribution</div>
            <div className="text-xs text-muted-foreground">Top 7 comments across records</div>
          </div>
        </div>
        <div className="h-44 mt-2">
          {loading || !stats ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pie}
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                  onClick={(data) => {
                    if (onCommentClick && data && data.name) {
                      onCommentClick(data.name);
                    }
                  }}
                  className={onCommentClick ? "cursor-pointer outline-none" : "outline-none"}
                >
                  {pie.map((p) => (
                    <Cell key={p.name} fill={p.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(value, name) => {
                    const v = Number(value) || 0;
                    const pct = pieTotal ? ((v / pieTotal) * 100).toFixed(1) : "0";
                    return [`${formatNumber(v)} (${pct}%)`, name as string];
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        {stats && (
          <ul className="mt-2 space-y-1 text-xs max-h-28 overflow-auto">
            {pie.map((p) => (
              <li 
                key={p.name} 
                className={`flex items-center gap-2 ${onCommentClick ? "cursor-pointer hover:bg-muted/50 rounded p-1 -m-1 transition-colors" : ""}`}
                onClick={() => onCommentClick?.(p.name)}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ background: p.color }}
                />
                <span className="truncate flex-1 text-muted-foreground" title={p.name}>
                  {p.name}
                </span>
                <span className="tabular-nums font-medium">{formatNumber(p.value)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-5 lg:col-span-2 border-border/70">
        <div>
          <div className="text-sm font-semibold">Activity (14 days)</div>
          <div className="text-xs text-muted-foreground">
            Records updated per day, by status
          </div>
        </div>
        <div className="h-52 mt-3">
          {loading || !stats ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trend}>
                <defs>
                  <linearGradient id="g-valid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--success)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g-invalid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--destructive)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--destructive)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  tickFormatter={(v: string) => v.slice(5)}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                  width={32}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="valid"
                  stroke="var(--success)"
                  fill="url(#g-valid)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="invalid"
                  stroke="var(--destructive)"
                  fill="url(#g-invalid)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
}
