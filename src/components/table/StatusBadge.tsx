import { Badge } from "@/components/ui/badge";
import type { RecordStatus } from "@/types";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: RecordStatus }) {
  const valid = status === "valid";
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 font-medium border-transparent",
        valid
          ? "bg-success/15 text-success"
          : "bg-destructive/15 text-destructive",
      )}
    >
      {valid ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
      {valid ? "Valid" : "Invalid"}
    </Badge>
  );
}
