import type { DomainRecord, RecordStatus } from "@/types";

// Seeded PRNG (mulberry32)
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TLDS = ["com", "net", "io", "co", "ai", "dev", "org", "app", "xyz", "tech", "cloud", "store"];
const WORDS = [
  "nova", "lyra", "atlas", "pixel", "quantum", "delta", "ember", "fjord", "glyph", "halo",
  "iris", "jade", "kilo", "lumen", "mango", "nimbus", "orbit", "prism", "quasar", "raven",
  "spark", "tide", "umbra", "vista", "wave", "xeno", "yarn", "zinc", "echo", "flux",
  "globe", "hive", "indigo", "jolt", "krypto", "laser", "metric", "node", "omega", "polar",
];
const COMMENT_TEMPLATES = [
  "",
  "Verified by automated scan.",
  "Flagged for manual review — suspicious WHOIS history.",
  "Resolved cleanly across all probes.",
  "DNS misconfiguration detected (SPF missing).",
  "High-confidence match against blocklist v3.2; recommend takedown coordination with registrar.",
  "Owner unreachable; certificate expired 2024-11-03.",
  "Looks legitimate — corporate registrar, long history, valid TLS chain.",
  "Possible typo-squat of a major brand. Worth comparing against the protected-marks list before any action.",
  "Re-checked after 24h cache expiry. Status unchanged.",
  "⚠️ unicode lookalike characters present in label",
  "Bulk-registered the same hour as 412 sibling domains. Pattern matches campaign #A19.",
];

function pick<T>(rand: () => number, arr: T[]) {
  return arr[Math.floor(rand() * arr.length)];
}

export function generateRecords(dataset: string, count: number, seed: number): DomainRecord[] {
  const rand = rng(seed);
  const out: DomainRecord[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const w1 = pick(rand, WORDS);
    const w2 = rand() > 0.55 ? pick(rand, WORDS) : "";
    const num = rand() > 0.7 ? Math.floor(rand() * 99) : "";
    const sep = rand() > 0.5 ? "-" : "";
    const tld = pick(rand, TLDS);
    const domain = `${w1}${sep}${w2}${num}.${tld}`.replace(/--/g, "-");
    const status: RecordStatus = rand() < 0.78 ? "valid" : "invalid";
    const comment = pick(rand, COMMENT_TEMPLATES);
    const created = now - Math.floor(rand() * 1000 * 60 * 60 * 24 * 120);
    const updated = created + Math.floor(rand() * 1000 * 60 * 60 * 24 * 10);
    out.push({
      id: `${dataset}-${i}`,
      dataset,
      domain,
      status,
      comment,
      createdAt: new Date(created).toISOString(),
      updatedAt: new Date(updated).toISOString(),
    });
  }
  return out;
}
