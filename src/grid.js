import { FDI_TOOTH_IDS, SITE_NAMES, getNotationLabel } from './utils.js';
import {
  getState, subscribe, selectTooth, resetTooth,
  setGM, setPD, setBOP, setPlaque, setRowBulk,
  setMobility, setFurcation, setToothMissing, setToothImplant,
  getALForTooth
} from './state.js';

let isShiftDown = false;

function createNumberInput(value, min, max, onChange){
  const input = document.createElement('input');
  input.type = 'number';
  input.inputMode = 'numeric';
  input.min = String(min); input.max = String(max);
  input.value = String(value ?? 0);
  input.addEventListener('change', () => onChange(Number(input.value||0)));
  return input;
}

function createCheckbox(checked, onChange){
  const input = document.createElement('input');
  input.type = 'checkbox'; input.className = 'checkbox'; input.checked = !!checked;
  input.addEventListener('change', () => onChange(input.checked));
  input.addEventListener('mouseenter', () => { if (isShiftDown) { input.checked = !input.checked; onChange(input.checked); } });
  return input;
}

function createRowHeader(label, small, onClick){
  const div = document.createElement('div');
  div.className = 'row-header';
  div.innerHTML = `${label} ${small ? `<span class="small">${small}</span>`:''}`;
  if (onClick){
    div.addEventListener('click', (e) => onClick(e));
  }
  return div;
}

export function initGrid(root){
  document.addEventListener('keydown', (e) => { if (e.key === 'Shift') isShiftDown = true; });
  document.addEventListener('keyup', (e) => { if (e.key === 'Shift') isShiftDown = false; });

  function render(){
    const state = getState();
    root.innerHTML = '';

    const table = document.createElement('div');
    table.className = 'table';

    // Header row with tooth labels
    const header = document.createElement('div'); header.className = 'thead';
    const headLabel = document.createElement('div'); headLabel.className = 'th th label'; headLabel.textContent = 'Tooth'; header.appendChild(headLabel);
    FDI_TOOTH_IDS.forEach(id => {
      const th = document.createElement('div');
      const t = state.teeth[id];
      th.className = `th tooth-head${t.missing ? ' missing':''}${t.implant ? ' implant':''}`;
      th.textContent = getNotationLabel(id, state.notation);
      th.title = 'Click to select. Shift+Click to reset.';
      th.addEventListener('click', (e) => { if (e.shiftKey) resetTooth(id); else selectTooth(id); });
      header.appendChild(th);
    });
    root.appendChild(header);

    // Gingival Margin row
    const gmRow = document.createElement('div'); gmRow.className = 'tr';
    gmRow.appendChild(createCellLabel(createRowHeader('Gingival Margin', '(mm)', null)));
    FDI_TOOTH_IDS.forEach(id => {
      gmRow.appendChild(createSiteNumberGrid(id, 'gm'));
    });
    root.appendChild(gmRow);

    // Probing Depth row
    const pdRow = document.createElement('div'); pdRow.className = 'tr';
    pdRow.appendChild(createCellLabel(createRowHeader('Probing Depth', '(mm)', null)));
    FDI_TOOTH_IDS.forEach(id => {
      pdRow.appendChild(createSiteNumberGrid(id, 'pd'));
    });
    root.appendChild(pdRow);

    // Attachment level (computed)
    const alRow = document.createElement('div'); alRow.className = 'tr';
    alRow.appendChild(createCellLabel(createRowHeader('Attachment Level', 'PD − GM (mm)', null)));
    FDI_TOOTH_IDS.forEach(id => {
      const al = getALForTooth(id);
      const cell = document.createElement('div'); cell.className = 'td';
      const grid = document.createElement('div'); grid.className = 'site-grid';
      al.forEach(v => {
        const input = createNumberInput(v, -20, 20, () => {}); input.readOnly = true;
        grid.appendChild(input);
      });
      cell.appendChild(grid); alRow.appendChild(cell);
    });
    root.appendChild(alRow);

    // BOP row
    const bopRow = document.createElement('div'); bopRow.className = 'tr';
    bopRow.appendChild(createCellLabel(createRowHeader('Bleeding on Probing', '(toggle)', (e) => {
      if (e.shiftKey) setRowBulk('bop', false); else setRowBulk('bop', true);
    })));
    FDI_TOOTH_IDS.forEach(id => {
      const t = state.teeth[id];
      bopRow.appendChild(createSiteCheckboxGrid(id, 'bop', t.bop));
    });
    root.appendChild(bopRow);

    // Plaque row
    const plaqueRow = document.createElement('div'); plaqueRow.className = 'tr';
    plaqueRow.appendChild(createCellLabel(createRowHeader('Plaque', '(toggle)', (e) => {
      if (e.shiftKey) setRowBulk('plaque', false); else setRowBulk('plaque', true);
    })));
    FDI_TOOTH_IDS.forEach(id => {
      const t = state.teeth[id];
      plaqueRow.appendChild(createSiteCheckboxGrid(id, 'plaque', t.plaque));
    });
    root.appendChild(plaqueRow);

    // Mobility
    const mobRow = document.createElement('div'); mobRow.className = 'tr';
    mobRow.appendChild(createCellLabel(createRowHeader('Mobility', '(0-3)', null)));
    FDI_TOOTH_IDS.forEach(id => {
      const t = state.teeth[id];
      const cell = document.createElement('div'); cell.className = 'td';
      const grid = document.createElement('div'); grid.className = 'site-grid';
      const input = createNumberInput(t.mobility, 0, 3, (v) => setMobility(id, v));
      input.step = '1'; input.max = '3';
      grid.appendChild(input);
      cell.appendChild(grid); mobRow.appendChild(cell);
    });
    root.appendChild(mobRow);

    // Furcation
    const furRow = document.createElement('div'); furRow.className = 'tr';
    furRow.appendChild(createCellLabel(createRowHeader('Furcation', '(0-3)', null)));
    FDI_TOOTH_IDS.forEach(id => {
      const t = state.teeth[id];
      const cell = document.createElement('div'); cell.className = 'td';
      const grid = document.createElement('div'); grid.className = 'site-grid';
      const input = createNumberInput(t.furcation, 0, 3, (v) => setFurcation(id, v));
      input.step = '1';
      grid.appendChild(input);
      cell.appendChild(grid); furRow.appendChild(cell);
    });
    root.appendChild(furRow);

    // Missing / Implant toggles
    const statusRow = document.createElement('div'); statusRow.className = 'tr';
    statusRow.appendChild(createCellLabel(createRowHeader('Status', '(Missing / Implant)', null)));
    FDI_TOOTH_IDS.forEach(id => {
      const t = state.teeth[id];
      const cell = document.createElement('div'); cell.className = 'td';
      const grid = document.createElement('div'); grid.className = 'site-grid';
      const miss = createCheckbox(t.missing, (v) => setToothMissing(id, v));
      const impl = createCheckbox(t.implant, (v) => setToothImplant(id, v));
      miss.title = 'Missing'; impl.title = 'Implant';
      grid.appendChild(miss); grid.appendChild(impl);
      cell.appendChild(grid); statusRow.appendChild(cell);
    });
    root.appendChild(statusRow);
  }

  render();
  subscribe(render);
}

function createCellLabel(el){
  const d = document.createElement('div'); d.className = 'td th label'; d.appendChild(el); return d;
}

function createSiteNumberGrid(toothId, kind){
  const state = getState(); const t = state.teeth[toothId];
  const values = kind === 'gm' ? t.gm : t.pd;
  const cell = document.createElement('div'); cell.className = 'td';
  const grid = document.createElement('div'); grid.className = 'site-grid';
  for (let i=0;i<6;i++){
    const input = createNumberInput(values[i], kind==='gm' ? -10 : 0, kind==='gm' ? 10 : 15, (v) => {
      if (kind==='gm') setGM(toothId, i, v); else setPD(toothId, i, v);
    });
    input.dataset.toothId = toothId; input.dataset.siteIndex = String(i);
    input.title = `${SITE_NAMES[i]} (${kind.toUpperCase()})`;
    if (t.missing){ input.disabled = true; }
    grid.appendChild(input);
  }
  cell.appendChild(grid); return cell;
}

function createSiteCheckboxGrid(toothId, kind, arr){
  const state = getState(); const t = state.teeth[toothId];
  const cell = document.createElement('div'); cell.className = 'td';
  const grid = document.createElement('div'); grid.className = 'site-grid';
  for (let i=0;i<6;i++){
    const cb = createCheckbox(arr[i], (v) => {
      if (kind==='bop') setBOP(toothId, i, v); else setPlaque(toothId, i, v);
    });
    cb.title = `${SITE_NAMES[i]} (${kind==='bop' ? 'BOP' : 'Plaque'})`;
    if (t.missing) cb.disabled = true;
    grid.appendChild(cb);
  }
  cell.appendChild(grid); return cell;
}
