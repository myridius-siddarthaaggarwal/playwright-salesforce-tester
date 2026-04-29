const datasets = new Map();
const runs = new Map();

export function saveDataset(dataset) {
  datasets.set(dataset.id, dataset);
}

export function getDataset(id) {
  return datasets.get(id);
}

export function listDatasets() {
  return [...datasets.values()].map(dataset => ({
    id: dataset.id,
    name: dataset.name,
    moduleCount: dataset.modules.length,
    rowCount: dataset.rowCount,
    createdAt: dataset.createdAt,
  }));
}

export function saveRun(run) {
  runs.set(run.id, run);
}

export function updateRun(id, updates) {
  const current = runs.get(id);
  if (!current)
    return;
  runs.set(id, { ...current, ...updates });
}

export function getRun(id) {
  return runs.get(id);
}

export function listRuns() {
  return [...runs.values()].map(run => ({
    id: run.id,
    status: run.status,
    module: run.module,
    createdAt: run.createdAt,
    completedAt: run.completedAt,
  }));
}
