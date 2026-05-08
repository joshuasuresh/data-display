
## Domain Records Dashboard

A polished, enterprise-style analytics dashboard for browsing millions of domain records across multiple datasets. Built with mock data behind a service layer that mirrors a real REST API, so switching to Flask/FastAPI later is a drop-in replacement.

## Data model

Each record has exactly:
- `id`
- `dataset` (table name)
- `domain`
- `status` — `valid` | `invalid`
- `comment` — single string (short or long, may be empty)
- `createdAt`, `updatedAt`

## User experience

- **Layout**: Persistent left sidebar (dataset selector + nav), top header (global search, refresh, export, theme toggle), main workspace.
- **Workspace**: Summary cards row → compact insights chart → filter bar with active chips → large data table → right-side detail drawer on row click.
- **Feel**: Neutral dark-friendly palette, strong typography, subtle shadows, smooth transitions, skeletons while loading, toasts for actions, empty/error states everywhere.
- **Responsive**: Sidebar collapses to icons on tablet; cards reflow; table horizontally scrolls with sticky header.

## Core features

1. **Dataset selector** (sidebar) — list of tables with record counts and valid/invalid split badges; switching instantly reloads the workspace.
2. **Filter panel** — status (all/valid/invalid), debounced domain search, comment keyword search, clear-all, active filter chips.
3. **Summary cards** — total, valid, invalid, unique domains, records-with-comment count; recompute via `/stats` call on dataset/filter change.
4. **Data table** — Domain, Status (colored badge), Comment preview (truncated + expand), row actions; sortable columns, server-style pagination, row selection with bulk action bar, sticky header, virtualized rows so it scales to millions.
5. **Detail drawer** — opens right side; full domain, status, full comment, timestamps, copy buttons for domain and comment.
6. **Insights** — compact valid vs invalid donut + small trend/category bar; driven by stats endpoint.
7. **UX polish** — skeletons, empty/error states, toasts, debounce, refresh + export placeholders.

## Architecture

```text
src/
  routes/
    __root.tsx              app shell (sidebar + header + outlet)
    index.tsx               dashboard page
  components/
    layout/                 Sidebar, Header, Shell
    dashboard/              SummaryCards, InsightsPanel, FilterBar, ActiveFilterChips
    table/                  RecordsTable (virtualized), StatusBadge, CommentPreview, Pagination, BulkActionBar
    drawer/                 RecordDetailDrawer
    common/                 LoadingSkeletons, EmptyState, ErrorState
  services/
    api.ts                  typed client: getDatasets, getRecords, getRecord, getStats
    mock/
      mockApi.ts            implements api.ts contract against mock store with simulated latency + pagination
      generator.ts          seeded faker-style record generation
      datasets.ts           multiple mock tables with varied size/noise
  types/
    index.ts                Dataset, DomainRecord, RecordStatus, RecordsQuery, PaginatedResult, Stats
  hooks/
    useDatasets, useRecords, useRecordStats, useDebouncedValue
  lib/
    formatters, constants
```

- **Service contract** mirrors the future REST API exactly:
  - `GET /datasets` → `Dataset[]`
  - `GET /records?dataset&status&search&commentSearch&sort&page&limit` → `{ items, total, page, limit }`
  - `GET /records/:id` → `DomainRecord`
  - `GET /stats?dataset&...filters` → `Stats`
- Components only call hooks; hooks only call `services/api.ts`. Swapping mock for real backend = changing one import in `api.ts`.
- TanStack Query manages caching, background refresh, pagination keys. URL search params (via TanStack Router `validateSearch` + zod) drive dataset, filters, page, sort — shareable links and back/forward work naturally.

## Mock data layer

- Generator produces N records per dataset with realistic variation: ~80/20 valid/invalid, single comment per record varying from empty to long, repeated domains, occasional noise (unicode, very long strings).
- Multiple datasets of different sizes (e.g. 5k, 50k, 250k) — paginated/filtered server-side style so the UI never loads everything.
- Simulated latency (150–400ms) so loading skeletons and debounce behave like production.

## Technical details

- **Stack**: TanStack Start + Router + Query (template), Tailwind v4 + shadcn/ui, lucide-react, recharts for insights, @tanstack/react-virtual for table body.
- **Design tokens**: extend `src/styles.css` with neutral surface scale, status colors (success/destructive/warning), elevated card shadow, brand accent — all in `oklch`. Components use semantic tokens only.
- **State**: filters/pagination/sort/dataset live in URL search params; selection and drawer-open state local; all server data via TanStack Query keyed on the query object.
- **Sorting/pagination/filtering** are sent to the service layer as query params — mock does the work in-memory but components are unaware.
- **Virtualization**: `useVirtualizer` over the current page's rows; pagination controls below for cross-page navigation.
- **Export/refresh** wired as buttons that call placeholder service methods + show toast.

## Out of scope (now)

- Real backend, auth, write operations, cursor-based infinite scroll — structure supports adding these later without refactor.
