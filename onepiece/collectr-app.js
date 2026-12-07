const COLLECTR_STORAGE_KEY = 'one-piece-collectr-snapshots-v1';
let collectrPending = null;
let collectrReadVersion = 0;
const collectrFile = document.querySelector('#collectr-file');
const collectrDrop = document.querySelector('#collectr-drop');
const collectrPreview = document.querySelector('#collectr-preview');
const collectrSave = document.querySelector('#collectr-save');

function collectrBatches() {
  const batches = JSON.parse(localStorage.getItem(COLLECTR_STORAGE_KEY) || '[]');
  if (!Array.isArray(batches) || batches.some(b => !b || !Array.isArray(b.changes))) throw new Error('Saved CSV imports are unreadable. Preserve your browser data before trying again.');
  return batches;
}
function collectrHoldings(holdings) {
  return CollectrImport.apply(holdings, collectrBatches());
}
function drawCollectrPreview(plan) {
  collectrPreview.replaceChildren();
  const summary = document.createElement('p');
  summary.textContent = `${plan.added} copies to add across ${plan.changes.length} printings. ${plan.unchanged.length} unchanged; ${plan.review.length} need review; ${plan.skipped} excluded rows. No cards will be removed.`;
  collectrPreview.append(summary);
  const list = document.createElement('ul');
  for (const change of plan.changes) {
    const item = document.createElement('li');
    item.textContent = `${change.card.name} · ${change.card.code} · ${change.card.setName} · ${change.card.variance}: ${change.current} → ${change.target} (+${change.delta})`;
    list.append(item);
  }
  for (const entry of plan.review) {
    const item = document.createElement('li');
    item.textContent = `Needs review — ${entry.name || 'Unnamed card'} · ${entry.code || 'No card number'} · ${entry.setName} · ${entry.variance} (${entry.quantity}): ${entry.reason} Not added.`;
    list.append(item);
  }
  collectrPreview.append(list);
  collectrSave.disabled = !plan.changes.length;
}
async function previewCollectr(file) {
  const version = ++collectrReadVersion;
  collectrPending = null;
  collectrSave.disabled = true;
  collectrPreview.textContent = 'Reading CSV…';
  try {
    if (!file || !/\.csv$/i.test(file.name)) throw new Error('Choose a Collectr .csv file.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Choose a CSV smaller than 5 MB.');
    const parsed = CollectrImport.parse(await file.text());
    if (version !== collectrReadVersion) return;
    const plan = CollectrImport.preview(parsed, allCards(), window.OnePieceCardCatalog?.cards || []);
    collectrPending = { parsed, plan };
    drawCollectrPreview(plan);
  } catch (error) {
    if (version === collectrReadVersion) collectrPreview.textContent = error.message;
  }
}
collectrFile.addEventListener('change', () => previewCollectr(collectrFile.files[0]));
collectrDrop.addEventListener('click', () => collectrFile.click());
collectrDrop.addEventListener('dragover', event => { event.preventDefault(); collectrDrop.classList.add('is-dragging'); });
collectrDrop.addEventListener('dragleave', () => collectrDrop.classList.remove('is-dragging'));
collectrDrop.addEventListener('drop', event => {
  event.preventDefault(); collectrDrop.classList.remove('is-dragging');
  if (event.dataTransfer.files.length !== 1) {
    ++collectrReadVersion; collectrPending = null; collectrSave.disabled = true;
    collectrPreview.textContent = 'Drop one complete Collectr export at a time.'; return;
  }
  previewCollectr(event.dataTransfer.files[0]);
});
collectrSave.addEventListener('click', async () => {
  if (!collectrPending) return;
  collectrSave.disabled = true;
  const save = () => {
    const fresh = CollectrImport.preview(collectrPending.parsed, allCards(), window.OnePieceCardCatalog?.cards || []);
    if (JSON.stringify(fresh.changes) !== JSON.stringify(collectrPending.plan.changes)) {
      collectrPending.plan = fresh; drawCollectrPreview(fresh);
      showCollectionToast('Collection changed. Review the refreshed preview.'); return;
    }
    if (!fresh.changes.length) return;
    const batches = collectrBatches();
    batches.push({ createdAt: new Date().toISOString(), changes: fresh.changes });
    // Persist first; failed writes never alter ownership or lose the preview.
    localStorage.setItem(COLLECTR_STORAGE_KEY, JSON.stringify(batches));
    collectrPending = null;
    renderCollection();
    collectrPreview.textContent = `${fresh.added} copies added. ${fresh.review.length} rows were left for review. Reimporting this export will not add those copies again.`;
    if (fresh.review.length) drawCollectrPreview({ ...fresh, added: 0, changes: [] });
    showCollectionToast(`${fresh.added} copies added from Collectr`);
  };
  try {
    if (navigator.locks) await navigator.locks.request(COLLECTR_STORAGE_KEY, save);
    else save();
  } catch (error) {
    collectrPreview.textContent = `Could not save CSV changes: ${error.message}. Your collection has not been changed. Choose the file again to review and retry.`;
    collectrPending = null;
  }
});
window.addEventListener('storage', event => {
  if ([COLLECTR_STORAGE_KEY, IMPORT_STORAGE_KEY, CUSTOM_COLLECTION_STORAGE_KEY].includes(event.key)) {
    importBatches = loadImportBatches(); customCards = loadCustomCards(); renderCollection();
  }
});
renderCollection();
