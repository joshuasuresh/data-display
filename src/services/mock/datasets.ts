import type { Dataset, DomainRecord } from "@/types";
import { generateRecords } from "./generator";

interface DatasetSpec {
  name: string;
  label: string;
  count: number;
  seed: number;
}

const SPECS: DatasetSpec[] = [
  { name: "campaign_alpha", label: "Campaign Alpha", count: 5_000, seed: 11 },
  { name: "campaign_beta", label: "Campaign Beta", count: 12_000, seed: 22 },
  { name: "watchlist_q1", label: "Watchlist Q1", count: 800, seed: 33 },
  { name: "bulk_intake_2026", label: "Bulk Intake 2026", count: 25_000, seed: 44 },
  { name: "legacy_archive", label: "Legacy Archive", count: 3_200, seed: 55 },
];

const store = new Map<string, DomainRecord[]>();
let datasets: Dataset[] | null = null;

export function getStore(name: string): DomainRecord[] {
  let s = store.get(name);
  if (!s) {
    const spec = SPECS.find((x) => x.name === name);
    if (!spec) throw new Error(`Unknown dataset: ${name}`);
    s = generateRecords(spec.name, spec.count, spec.seed);
    store.set(name, s);
  }
  return s;
}

export function listDatasets(): Dataset[] {
  if (datasets) return datasets;
  datasets = SPECS.map((spec) => {
    const recs = getStore(spec.name);
    const valid = recs.reduce((n, r) => n + (r.status === "valid" ? 1 : 0), 0);
    const updatedAt = recs.reduce(
      (max, r) => (r.updatedAt > max ? r.updatedAt : max),
      recs[0].updatedAt,
    );
    return {
      name: spec.name,
      label: spec.label,
      total: recs.length,
      valid,
      invalid: recs.length - valid,
      updatedAt,
    };
  });
  return datasets;
}
