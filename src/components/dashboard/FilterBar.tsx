import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Filter, X, MessageSquare } from "lucide-react";

export function FilterBar() {
  const search = useSearch({ from: "/" }) as {
    status?: string;
    commentSearch?: string;
    search?: string;
  };
  const navigate = useNavigate();
  const [comment, setComment] = useState(search.commentSearch ?? "");
  const debouncedComment = useDebouncedValue(comment, 350);

  useEffect(() => {
    if ((search.commentSearch ?? "") === debouncedComment) return;
    navigate({
      to: "/",
      search: (p: any) =>
        ({ ...p, commentSearch: debouncedComment || undefined, page: 1 }) as never,
    });
  }, [debouncedComment]); // eslint-disable-line

  const status = search.status ?? "all";
  const hasActive =
    (search.status && search.status !== "all") ||
    !!search.search ||
    !!search.commentSearch;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Filter className="h-4 w-4" />
        <span>Filters</span>
      </div>

      <Select
        value={status}
        onValueChange={(v) =>
          navigate({
            to: "/",
            search: (p: any) =>
              ({ ...p, status: v === "all" ? undefined : v, page: 1 }) as never,
          })
        }
      >
        <SelectTrigger className="w-[140px] h-9 bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="valid">Valid</SelectItem>
          <SelectItem value="invalid">Invalid</SelectItem>
        </SelectContent>
      </Select>

      <div className="relative">
        <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Comment keyword…"
          className="h-9 pl-9 w-[220px] bg-background"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 ml-1">
        {search.status && search.status !== "all" && (
          <Chip
            label={`status: ${search.status}`}
            onClear={() =>
              navigate({
                to: "/",
                search: (p: any) => ({ ...p, status: undefined, page: 1 }) as never,
              })
            }
          />
        )}
        {search.search && (
          <Chip
            label={`domain: ${search.search}`}
            onClear={() =>
              navigate({
                to: "/",
                search: (p: any) => ({ ...p, search: undefined, page: 1 }) as never,
              })
            }
          />
        )}
        {search.commentSearch && (
          <Chip
            label={`comment: ${search.commentSearch}`}
            onClear={() => {
              setComment("");
              navigate({
                to: "/",
                search: (p: any) => ({ ...p, commentSearch: undefined, page: 1 }) as never,
              });
            }}
          />
        )}
      </div>

      {hasActive && (
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto text-muted-foreground"
          onClick={() => {
            setComment("");
            navigate({
              to: "/",
              search: (p: any) =>
                ({
                  dataset: (p as { dataset?: string }).dataset,
                  page: 1,
                }) as never,
            });
          }}
        >
          Clear all
        </Button>
      )}
    </div>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <Badge variant="secondary" className="gap-1 pr-1 font-normal">
      {label}
      <button
        onClick={onClear}
        className="ml-0.5 rounded-sm p-0.5 hover:bg-foreground/10"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
