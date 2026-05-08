// Single switch point. Replace this import with a real HTTP client to
// connect to Flask/FastAPI. The function signatures match the planned
// REST endpoints exactly.
export {
  getDatasets,
  getRecords,
  getRecord,
  getStats,
} from "./mock/mockApi";
