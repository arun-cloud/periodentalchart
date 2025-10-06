import { getState, serialize, loadFromObject } from './state.js';
import { debounce, downloadJson, readFileAsText } from './utils.js';

const LS_KEY = 'periodontal-chart-state-v1';

export function initPersistence({ saveBtn, loadInput }){
  saveBtn.addEventListener('click', () => {
    downloadJson(`periodontal-chart-${new Date().toISOString().slice(0,10)}.json`, serialize());
  });
  loadInput.addEventListener('change', async () => {
    const file = loadInput.files?.[0]; if (!file) return;
    const text = await readFileAsText(file);
    try { const obj = JSON.parse(text); loadFromObject(obj); }
    catch { alert('Invalid JSON file'); }
    finally { loadInput.value = ''; }
  });

  const saveLS = debounce(() => {
    const data = serialize();
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  }, 300);

  const observer = new MutationObserver(saveLS);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });

  // Initial load
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw){ const obj = JSON.parse(raw); loadFromObject(obj); }
  } catch {}
}
