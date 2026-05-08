import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-6 py-12">
      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
        <Inbox className="h-5 w-5" />
      </div>
      <div className="mt-3 text-sm font-medium">{title}</div>
      {description && (
        <div className="mt-1 text-xs text-muted-foreground">{description}</div>
      )}
    </div>
  );
}
