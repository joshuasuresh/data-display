import { Card } from "@/components/ui/card";
import type { Stats } from "@/types";
import { formatNumber } from "@/lib/format";
import { Database, CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  stats?: Stats;
  loading?: boolean;
}

export function SummaryCards({ stats, loading }: Props) {
  const items = [
    { label: "Total records", value: stats?.total, icon: Database, tone: "text-foreground" },
    { label: "Valid", value: stats?.valid, icon: CheckCircle2, tone: "text-success" },
    { label: "Invalid", value: stats?.invalid, icon: XCircle, tone: "text-destructive" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {items.map((it) => (
        <Card key={it.label} className="p-4 border-border/70 bg-card shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {it.label}
            </span>
            <it.icon className={`h-4 w-4 ${it.tone}`} />
          </div>
          <div className="mt-3 text-2xl font-semibold tabular-nums">
            {loading || it.value === undefined ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              formatNumber(it.value)
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
