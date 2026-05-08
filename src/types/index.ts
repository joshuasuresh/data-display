export type RecordStatus = "valid" | "invalid";

export interface DomainRecord {
  id: string;
  dataset: string;
  domain: string;
  status: RecordStatus;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface Dataset {
  name: string;
  label: string;
  total: number;
  valid: number;
  invalid: number;
  updatedAt: string;
}

export type SortKey = "domain" | "status" | "updatedAt";
export type SortDir = "asc" | "desc";

export interface RecordsQuery {
  dataset: string;
  status?: "all" | RecordStatus;
  search?: string;
  commentSearch?: string;
  sort?: SortKey;
  dir?: SortDir;
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Stats {
  total: number;
  valid: number;
  invalid: number;
  uniqueDomains: number;
  withComment: number;
  trend: { date: string; valid: number; invalid: number }[];
  commentBreakdown: { label: string; value: number }[];
}
