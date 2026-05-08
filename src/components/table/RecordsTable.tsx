import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { DomainRecord, SortKey } from "@/types";
import { StatusBadge } from "./StatusBadge";
import { ArrowUpDown, ArrowUp, ArrowDown, MoreHorizontal } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { formatRelative } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/EmptyState";

interface Props {
  records: DomainRecord[];
  loading: boolean;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  sort?: SortKey;
  dir?: "asc" | "desc";
  onSort: (key: SortKey) => void;
  onRowClick: (r: DomainRecord) => void;
}

const ROW_H = 56;

export function RecordsTable({
  records,
  loading,
  selected,
  onToggleSelect,
  onToggleAll,
  sort,
  dir,
  onSort,
  onRowClick,
}: Props) {
  const parentRef = useRef<HTMLDivElement>(null);
  const virt = useVirtualizer({
    count: records.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_H,
    overscan: 8,
  });
  const allSelected = records.length > 0 && records.every((r) => selected.has(r.id));

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="grid grid-cols-[40px_minmax(0,1.4fr)_120px_minmax(0,2fr)_120px_40px] items-center px-4 h-11 border-b border-border bg-surface-2/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Checkbox
          checked={allSelected}
          onCheckedChange={onToggleAll}
          aria-label="Select all"
        />
        <SortHeader label="Domain" k="domain" sort={sort} dir={dir} onSort={onSort} />
        <SortHeader label="Status" k="status" sort={sort} dir={dir} onSort={onSort} />
        <div>Comment</div>
        <SortHeader label="Updated" k="updatedAt" sort={sort} dir={dir} onSort={onSort} />
        <div />
      </div>

      <div ref={parentRef} className="h-[560px] overflow-auto">
        {loading ? (
          <div className="p-2 space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <EmptyState
            title="No records match your filters"
            description="Try clearing filters or switching dataset."
          />
        ) : (
          <div style={{ height: virt.getTotalSize(), position: "relative" }}>
            {virt.getVirtualItems().map((vi) => {
              const r = records[vi.index];
              const isSel = selected.has(r.id);
              return (
                <div
                  key={r.id}
                  onClick={() => onRowClick(r)}
                  className={cn(
                    "absolute left-0 right-0 grid grid-cols-[40px_minmax(0,1.4fr)_120px_minmax(0,2fr)_120px_40px] items-center px-4 border-b border-border/60 cursor-pointer text-sm transition-colors",
                    "hover:bg-surface-2/50",
                    isSel && "bg-primary/5",
                  )}
                  style={{ height: ROW_H, transform: `translateY(${vi.start}px)` }}
                >
                  <div onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={isSel}
                      onCheckedChange={() => onToggleSelect(r.id)}
                    />
                  </div>
                  <div className="font-mono text-[13px] truncate" title={r.domain}>
                    {r.domain}
                  </div>
                  <div>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="text-muted-foreground truncate text-[13px]" title={r.comment}>
                    {r.comment || <span className="italic opacity-50">— no comment —</span>}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {formatRelative(r.updatedAt)}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRowClick(r);
                    }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function SortHeader({
  label,
  k,
  sort,
  dir,
  onSort,
}: {
  label: string;
  k: SortKey;
  sort?: SortKey;
  dir?: "asc" | "desc";
  onSort: (k: SortKey) => void;
}) {
  const active = sort === k;
  const Icon = !active ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      onClick={() => onSort(k)}
      className={cn(
        "flex items-center gap-1 hover:text-foreground transition-colors",
        active && "text-foreground",
      )}
    >
      {label}
      <Icon className="h-3 w-3" />
    </button>
  );
}
