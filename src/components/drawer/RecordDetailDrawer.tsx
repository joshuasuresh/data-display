import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import type { DomainRecord } from "@/types";
import { StatusBadge } from "@/components/table/StatusBadge";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, Calendar, Hash, Database } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { toast } from "sonner";

interface Props {
  record: DomainRecord | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

export function RecordDetailDrawer({ record, open, onOpenChange }: Props) {
  const copy = (v: string, label: string) => {
    navigator.clipboard.writeText(v);
    toast.success(`${label} copied`);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col">
        <SheetHeader className="p-6 pb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <SheetTitle className="font-mono text-base truncate">
              {record?.domain ?? "—"}
            </SheetTitle>
            {record && <StatusBadge status={record.status} />}
          </div>
          <SheetDescription>Record details and metadata</SheetDescription>
        </SheetHeader>

        {record && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => copy(record.domain, "Domain")}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy domain
              </Button>
              <Button
                size="sm"
                variant="outline"
                asChild
              >
                <a
                  href={`https://${record.domain}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open
                </a>
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Meta icon={Hash} label="ID" value={record.id} mono />
              <Meta icon={Database} label="Dataset" value={record.dataset} />
              <Meta icon={Calendar} label="Created" value={formatDateTime(record.createdAt)} />
              <Meta icon={Calendar} label="Updated" value={formatDateTime(record.updatedAt)} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Comment
                </div>
                {record.comment && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2"
                    onClick={() => copy(record.comment, "Comment")}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              <div className="rounded-md border border-border bg-surface-2/40 p-4 text-sm leading-relaxed">
                {record.comment || (
                  <span className="italic text-muted-foreground">No comment recorded.</span>
                )}
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Meta({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-md border border-border bg-surface-2/40 p-3">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div className={`mt-1 text-sm truncate ${mono ? "font-mono" : ""}`} title={value}>
        {value}
      </div>
    </div>
  );
}
