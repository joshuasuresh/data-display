import { Link, useSearch, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, Database, Activity } from "lucide-react";
import { getDatasets } from "@/services/api";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const search = useSearch({ from: "/" }) as { dataset?: string };
  const navigate = useNavigate();
  const { data: datasets, isLoading } = useQuery({
    queryKey: ["datasets"],
    queryFn: getDatasets,
  });
  const active = search.dataset;

  return (
    <aside className="hidden md:flex w-72 flex-col border-r border-border bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-semibold tracking-tight">Domainscope</div>
          <div className="text-[11px] text-muted-foreground">Analyst console</div>
        </div>
      </div>

      <nav className="px-3 py-4">
        <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </div>
        <Link
          to="/"
          className="mt-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium bg-sidebar-accent/60"
        >
          <LayoutGrid className="h-4 w-4" />
          Dashboard
        </Link>
      </nav>

      <div className="px-3 pb-2">
        <div className="flex items-center justify-between px-2 pb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Datasets
          </span>
          <span className="text-[11px] text-muted-foreground">
            {datasets?.length ?? "—"}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {isLoading &&
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 rounded-md bg-sidebar-accent/40 animate-pulse" />
          ))}
        {datasets?.map((d) => {
          const isActive = active === d.name;
          return (
            <button
              key={d.name}
              onClick={() =>
                navigate({
                  to: "/",
                  search: { dataset: d.name, page: 1 } as never,
                })
              }
              className={cn(
                "w-full text-left rounded-md px-3 py-2.5 transition-colors group",
                "hover:bg-sidebar-accent/70",
                isActive && "bg-sidebar-accent ring-1 ring-primary/40",
              )}
            >
              <div className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-medium truncate">{d.label}</span>
              </div>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                <span>{formatNumber(d.total)} records</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                <span className="text-success">{formatNumber(d.valid)} ✓</span>
                <span className="text-destructive">{formatNumber(d.invalid)} ✕</span>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
