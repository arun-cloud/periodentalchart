import { initChart } from './chart.js';
import { initGrid } from './grid.js';
import { initPersistence } from './persistence.js';
import { getState, subscribe, resetAll, setNotation, setQuickEntry, selectTooth, setToothNotes } from './state.js';

function syncSelectedToothPanel(){
  const state = getState();
  const info = document.getElementById('selected-tooth-info');
  const notes = document.getElementById('tooth-notes');
  const id = state.selectedToothId;
  if (!id){ info.textContent = 'None'; notes.value = ''; notes.disabled = true; return; }
  info.textContent = `Tooth ${id}`;
  notes.value = state.teeth[id].notes || '';
  notes.disabled = false;
}

function bindControls(){
  const saveBtn = document.getElementById('save-json');
  const loadInput = document.getElementById('load-json-input');
  const printBtn = document.getElementById('print-pdf');
  const resetBtn = document.getElementById('reset-all');
  const notationSelect = document.getElementById('notation-select');
  const quickEntryToggle = document.getElementById('quick-entry-toggle');

  initPersistence({ saveBtn, loadInput });

  printBtn.addEventListener('click', () => window.print());
  resetBtn.addEventListener('click', () => {
    if (confirm('Reset all values?')) resetAll();
  });
  notationSelect.addEventListener('change', () => setNotation(notationSelect.value));
  quickEntryToggle.addEventListener('change', () => setQuickEntry(quickEntryToggle.checked));

  const notes = document.getElementById('tooth-notes');
  notes.addEventListener('input', () => {
    const id = getState().selectedToothId; if (!id) return; setToothNotes(id, notes.value);
  });
}

function init(){
  initChart(document.getElementById('chart-root'));
  initGrid(document.getElementById('grid-root'));
  bindControls();
  subscribe(syncSelectedToothPanel);
  syncSelectedToothPanel();
}

document.addEventListener('DOMContentLoaded', init);
