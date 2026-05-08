import { Button } from "@/components/ui/button";
import { Trash2, Tag, X } from "lucide-react";
import { toast } from "sonner";

export function BulkActionBar({
  count,
  onClear,
}: {
  count: number;
  onClear: () => void;
}) {
  if (count === 0) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-2/70 px-3 py-2">
      <span className="text-sm font-medium">
        {count} selected
      </span>
      <div className="ml-auto flex items-center gap-1">
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.info("Tagging (placeholder)")}
        >
          <Tag className="h-3.5 w-3.5" />
          Tag
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.info("Delete (placeholder)")}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
        <Button size="sm" variant="ghost" onClick={onClear}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
