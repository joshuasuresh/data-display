import { Search, RefreshCw, Download, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function Header() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/" }) as { search?: string };
  const [value, setValue] = useState(search.search ?? "");
  const debounced = useDebouncedValue(value, 350);
  const qc = useQueryClient();

  useEffect(() => {
    if ((search.search ?? "") === debounced) return;
    navigate({
      to: "/",
      search: (prev: any) => ({ ...prev, search: debounced || undefined, page: 1 }) as never,
    });
  }, [debounced]); // eslint-disable-line

  return (
    <header className="h-16 border-b border-border bg-surface/60 backdrop-blur supports-[backdrop-filter]:bg-surface/40 sticky top-0 z-20">
      <div className="h-full px-4 md:px-6 flex items-center gap-3">
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search domains across this dataset…"
            className="pl-9 bg-background/60 border-border h-10"
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigate({
                to: "/",
                search: (prev: any) => ({ ...prev, search: undefined, status: undefined, commentSearch: undefined, page: 1 }) as never,
              });
              setValue("");
              qc.invalidateQueries();
              toast.success("Refreshed");
            }}
          >
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.info("Export queued (placeholder)")}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-primary" />
          </Button>
          <div className="ml-2 h-8 w-8 rounded-full bg-gradient-to-br from-primary to-chart-5 flex items-center justify-center text-xs font-semibold text-primary-foreground">
            AN
          </div>
        </div>
      </div>
    </header>
  );
}
