import type {
  Dataset,
  DomainRecord,
  PaginatedResult,
  RecordsQuery,
  Stats,
} from "@/types";
import { getStore, listDatasets } from "./datasets";

const delay = (ms = 180 + Math.random() * 220) =>
  new Promise<void>((res) => setTimeout(res, ms));

function applyFilters(records: DomainRecord[], q: RecordsQuery): DomainRecord[] {
  let out = records;
  if (q.status && q.status !== "all") {
    out = out.filter((r) => r.status === q.status);
  }
  if (q.search) {
    const s = q.search.toLowerCase();
    out = out.filter((r) => r.domain.toLowerCase().includes(s));
  }
  if (q.commentSearch) {
    const s = q.commentSearch.toLowerCase();
    out = out.filter((r) => r.comment.toLowerCase().includes(s));
  }
  if (q.sort) {
    const dir = q.dir === "desc" ? -1 : 1;
    const key = q.sort;
    out = [...out].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }
  return out;
}

export async function getDatasets(): Promise<Dataset[]> {
  await delay(120);
  return listDatasets();
}

export async function getRecords(
  q: RecordsQuery,
): Promise<PaginatedResult<DomainRecord>> {
  await delay();
  const all = applyFilters(getStore(q.dataset), q);
  const start = (q.page - 1) * q.limit;
  return {
    items: all.slice(start, start + q.limit),
    total: all.length,
    page: q.page,
    limit: q.limit,
  };
}

export async function getRecord(id: string): Promise<DomainRecord | null> {
  await delay(80);
  const dataset = id.split("-").slice(0, -1).join("-");
  const recs = getStore(dataset);
  return recs.find((r) => r.id === id) ?? null;
}

export async function getStats(
  q: Omit<RecordsQuery, "page" | "limit" | "sort" | "dir">,
): Promise<Stats> {
  await delay(150);
  const filtered = applyFilters(getStore(q.dataset), {
    ...q,
    page: 1,
    limit: 0,
  } as RecordsQuery);
  const valid = filtered.reduce((n, r) => n + (r.status === "valid" ? 1 : 0), 0);
  const withComment = filtered.reduce((n, r) => n + (r.comment ? 1 : 0), 0);
  const unique = new Set(filtered.map((r) => r.domain)).size;

  // Build 14-day trend from updatedAt
  const trendMap = new Map<string, { valid: number; invalid: number }>();
  const now = Date.now();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now - i * 86400000).toISOString().slice(0, 10);
    trendMap.set(d, { valid: 0, invalid: 0 });
  }
  for (const r of filtered) {
    const day = r.updatedAt.slice(0, 10);
    const e = trendMap.get(day);
    if (e) e[r.status]++;
  }
  // Comment breakdown — top 7 distinct comments
  const commentCounts = new Map<string, number>();
  for (const r of filtered) {
    const key = r.comment?.trim() ? r.comment : "No comment";
    commentCounts.set(key, (commentCounts.get(key) ?? 0) + 1);
  }
  const commentBreakdown = Array.from(commentCounts, ([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 7);

  return {
    total: filtered.length,
    valid,
    invalid: filtered.length - valid,
    uniqueDomains: unique,
    withComment,
    trend: Array.from(trendMap, ([date, v]) => ({ date, ...v })),
    commentBreakdown,
  };
}
