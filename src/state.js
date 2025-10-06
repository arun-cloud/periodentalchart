import { FDI_TOOTH_IDS, SITE_NAMES, clamp } from './utils.js';

const MAX_PD = 15;
const MIN_GM = -10;
const MAX_GM = 10;

class Emitter {
  constructor(){ this.listeners = new Map(); }
  on(event, cb){
    const list = this.listeners.get(event) || []; list.push(cb); this.listeners.set(event, list);
    return () => this.off(event, cb);
  }
  off(event, cb){
    const list = this.listeners.get(event) || []; const i = list.indexOf(cb); if (i>=0) list.splice(i,1);
  }
  emit(event, payload){
    const list = this.listeners.get(event) || []; for (const cb of list) cb(payload);
  }
}

function createEmptyTooth(id){
  return {
    id,
    gm: [0,0,0,0,0,0], // Gingival margin per site
    pd: [0,0,0,0,0,0], // Probing depth per site
    bop: [false,false,false,false,false,false],
    plaque: [false,false,false,false,false,false],
    mobility: 0,
    furcation: 0,
    missing: false,
    implant: false,
    notes: ''
  };
}

function computeAL(pd, gm){
  return pd.map((v,i) => (v - (gm[i] ?? 0)));
}

const initialState = {
  notation: 'FDI',
  teeth: Object.fromEntries(FDI_TOOTH_IDS.map(id => [id, createEmptyTooth(id)])),
  selectedToothId: null,
  quickEntry: false,
  patient: { name: '', id: '', date: '' }
};

const emitter = new Emitter();
let state = structuredClone(initialState);

export function getState(){ return state; }
export function subscribe(cb){ return emitter.on('change', cb); }
function notify(){ emitter.emit('change', state); }

export function resetAll(){
  state = structuredClone(initialState);
  notify();
}

export function setNotation(notation){
  state.notation = notation;
  notify();
}

export function setQuickEntry(enabled){
  state.quickEntry = !!enabled; notify();
}

export function selectTooth(toothId){
  state.selectedToothId = toothId; notify();
}

export function setToothNotes(toothId, notes){
  const t = state.teeth[toothId]; if (!t) return; t.notes = notes; notify();
}

export function resetTooth(toothId){
  state.teeth[toothId] = createEmptyTooth(toothId); notify();
}

export function setToothMissing(toothId, missing){
  const t = state.teeth[toothId]; if (!t) return; t.missing = !!missing; notify();
}

export function setToothImplant(toothId, implant){
  const t = state.teeth[toothId]; if (!t) return; t.implant = !!implant; notify();
}

export function setMobility(toothId, value){
  const t = state.teeth[toothId]; if (!t) return; t.mobility = clamp(Number(value)||0, 0, 3); notify();
}

export function setFurcation(toothId, value){
  const t = state.teeth[toothId]; if (!t) return; t.furcation = clamp(Number(value)||0, 0, 3); notify();
}

export function setGM(toothId, siteIndex, value){
  const t = state.teeth[toothId]; if (!t) return; t.gm[siteIndex] = clamp(Number(value)||0, MIN_GM, MAX_GM); notify();
}

export function setPD(toothId, siteIndex, value){
  const t = state.teeth[toothId]; if (!t) return; t.pd[siteIndex] = clamp(Number(value)||0, 0, MAX_PD); notify();
}

export function setBOP(toothId, siteIndex, on){
  const t = state.teeth[toothId]; if (!t) return; t.bop[siteIndex] = !!on; notify();
}

export function setPlaque(toothId, siteIndex, on){
  const t = state.teeth[toothId]; if (!t) return; t.plaque[siteIndex] = !!on; notify();
}

export function setRowBulk(kind, on){
  for (const id of Object.keys(state.teeth)){
    const t = state.teeth[id];
    if (kind === 'bop') t.bop = t.bop.map(()=>!!on);
    if (kind === 'plaque') t.plaque = t.plaque.map(()=>!!on);
  }
  notify();
}

export function getALForTooth(toothId){
  const t = state.teeth[toothId]; if (!t) return [0,0,0,0,0,0];
  return computeAL(t.pd, t.gm);
}

export function serialize(){
  return {
    version: 1,
    notation: state.notation,
    quickEntry: state.quickEntry,
    patient: state.patient,
    teeth: state.teeth
  };
}

export function loadFromObject(obj){
  if (!obj || typeof obj !== 'object') return;
  const next = structuredClone(initialState);
  next.notation = obj.notation ?? next.notation;
  next.quickEntry = !!obj.quickEntry;
  next.patient = obj.patient ?? next.patient;
  if (obj.teeth && typeof obj.teeth === 'object'){
    for (const id of Object.keys(next.teeth)){
      if (obj.teeth[id]) next.teeth[id] = {
        ...createEmptyTooth(id),
        ...obj.teeth[id]
      };
    }
  }
  state = next; notify();
}
