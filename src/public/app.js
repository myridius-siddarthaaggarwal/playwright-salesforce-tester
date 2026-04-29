const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const importResult = document.getElementById('importResult');
const datasetSelect = document.getElementById('datasetSelect');
const generateReviewBtn = document.getElementById('generateReviewBtn');
const generateAutoBtn = document.getElementById('generateAutoBtn');
const generateResult = document.getElementById('generateResult');
const moduleInput = document.getElementById('moduleInput');
const runModuleBtn = document.getElementById('runModuleBtn');
const runResult = document.getElementById('runResult');
const refreshRunsBtn = document.getElementById('refreshRunsBtn');
const runsResult = document.getElementById('runsResult');

uploadForm.addEventListener('submit', async event => {
  event.preventDefault();
  const file = fileInput.files?.[0];
  if (!file)
    return;

  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/import', { method: 'POST', body: formData });
  const json = await res.json();
  importResult.textContent = JSON.stringify(json, null, 2);
  await refreshDatasets();
});

generateReviewBtn.addEventListener('click', () => generate('review'));
generateAutoBtn.addEventListener('click', () => generate('auto'));
runModuleBtn.addEventListener('click', runModule);
refreshRunsBtn.addEventListener('click', refreshRuns);

async function generate(mode) {
  const datasetId = datasetSelect.value;
  if (!datasetId)
    return;

  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ datasetId, mode }),
  });
  const json = await res.json();
  generateResult.textContent = JSON.stringify(json, null, 2);
  await refreshRuns();
}

async function runModule() {
  const moduleName = moduleInput.value.trim();
  const res = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moduleName }),
  });
  const json = await res.json();
  runResult.textContent = JSON.stringify(json, null, 2);
  await refreshRuns();
}

async function refreshDatasets() {
  const res = await fetch('/api/datasets');
  const json = await res.json();

  datasetSelect.innerHTML = '';
  for (const dataset of json.datasets || []) {
    const option = document.createElement('option');
    option.value = dataset.id;
    option.textContent = `${dataset.name} (${dataset.moduleCount} modules)`;
    datasetSelect.appendChild(option);
  }
}

async function refreshRuns() {
  const res = await fetch('/api/runs');
  const json = await res.json();
  runsResult.textContent = JSON.stringify(json, null, 2);
}

await refreshDatasets();
await refreshRuns();
