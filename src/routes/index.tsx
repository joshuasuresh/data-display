import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDatasets, getRecords, getStats } from "@/services/api";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";
import { FilterBar } from "@/components/dashboard/FilterBar";
import { RecordsTable } from "@/components/table/RecordsTable";
import { Pagination } from "@/components/table/Pagination";
import { BulkActionBar } from "@/components/table/BulkActionBar";
import { RecordDetailDrawer } from "@/components/drawer/RecordDetailDrawer";
import { Toaster } from "@/components/ui/sonner";
import type { DomainRecord, SortKey } from "@/types";

const searchSchema = z.object({
  dataset: z.string().default("campaign_alpha").catch("campaign_alpha"),
  status: z.enum(["all", "valid", "invalid"]).optional().catch(undefined),
  search: z.string().optional().catch(undefined),
  commentSearch: z.string().optional().catch(undefined),
  sort: z.enum(["domain", "status", "updatedAt"]).optional().catch(undefined),
  dir: z.enum(["asc", "desc"]).optional().catch(undefined),
  page: z.number().int().min(1).default(1).catch(1),
  limit: z.number().int().min(10).max(500).default(50).catch(50),
});

export const Route = createFileRoute("/")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Domainscope — Domain records dashboard" },
      {
        name: "description",
        content:
          "Browse, filter, and inspect millions of domain records across datasets.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const search = Route.useSearch();
  const navigate = useNavigate();

  // Pre-warm dataset list (used by sidebar)
  useQuery({ queryKey: ["datasets"], queryFn: getDatasets });

  const queryKey = useMemo(
    () => [
      "records",
      search.dataset,
      search.status ?? "all",
      search.search ?? "",
      search.commentSearch ?? "",
      search.sort ?? "",
      search.dir ?? "",
      search.page,
      search.limit,
    ],
    [search],
  );

  const recordsQuery = useQuery({
    queryKey,
    queryFn: () =>
      getRecords({
        dataset: search.dataset,
        status: search.status,
        search: search.search,
        commentSearch: search.commentSearch,
        sort: search.sort,
        dir: search.dir,
        page: search.page,
        limit: search.limit,
      }),
    placeholderData: (prev: any) => prev,
  });

  const statsQuery = useQuery({
    queryKey: [
      "stats",
      search.dataset,
      search.status ?? "all",
      search.search ?? "",
      search.commentSearch ?? "",
    ],
    queryFn: () =>
      getStats({
        dataset: search.dataset,
        status: search.status,
        search: search.search,
        commentSearch: search.commentSearch,
      }),
  });

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [drawer, setDrawer] = useState<DomainRecord | null>(null);

  // Reset selection when query changes
  useEffect(() => {
    setSelected(new Set());
  }, [queryKey.join("|")]); // eslint-disable-line

  const records = recordsQuery.data?.items ?? [];

  const onSort = (k: SortKey) => {
    navigate({
      to: "/",
      search: (p: any) => {
        const cur = p as typeof search;
        const sameKey = cur.sort === k;
        const dir = sameKey ? (cur.dir === "asc" ? "desc" : "asc") : "asc";
        return { ...cur, sort: k, dir, page: 1 };
      },
    });
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h1 className="text-xl md:text-2xl font-semibold tracking-tight">
                Records overview
              </h1>
              <p className="text-sm text-muted-foreground">
                Dataset:{" "}
                <span className="text-foreground font-mono">{search.dataset}</span>
              </p>
            </div>
          </div>

          <SummaryCards stats={statsQuery.data} loading={statsQuery.isLoading} />
          <InsightsPanel 
            stats={statsQuery.data} 
            loading={statsQuery.isLoading} 
            onCommentClick={(comment) => {
              navigate({
                to: "/",
                search: (s: any) => ({ ...(s as typeof search), commentSearch: comment, page: 1 }),
              });
            }}
          />

          <div className="rounded-xl border border-border bg-card/40 p-3 md:p-4 space-y-3">
            <FilterBar />
            <BulkActionBar count={selected.size} onClear={() => setSelected(new Set())} />
            <RecordsTable
              records={records}
              loading={recordsQuery.isLoading}
              selected={selected}
              onToggleSelect={(id) =>
                setSelected((s: Set<string>) => {
                  const n = new Set(s);
                  n.has(id) ? n.delete(id) : n.add(id);
                  return n;
                })
              }
              onToggleAll={() =>
                setSelected((s: Set<string>) => {
                  const all = records.every((r) => s.has(r.id));
                  if (all) return new Set();
                  return new Set(records.map((r) => r.id));
                })
              }
              sort={search.sort}
              dir={search.dir}
              onSort={onSort}
              onRowClick={setDrawer}
            />
            <Pagination
              page={search.page}
              limit={search.limit}
              total={recordsQuery.data?.total ?? 0}
              onPageChange={(p: any) =>
                navigate({ to: "/", search: (s: any) => ({ ...(s as typeof search), page: p }) })
              }
              onLimitChange={(l) =>
                navigate({
                  to: "/",
                  search: (s: any) => ({ ...(s as typeof search), limit: l, page: 1 }),
                })
              }
            />
          </div>
        </main>
      </div>

      <RecordDetailDrawer
        record={drawer}
        open={!!drawer}
        onOpenChange={(o) => !o && setDrawer(null)}
      />
      <Toaster />
    </div>
  );
}
