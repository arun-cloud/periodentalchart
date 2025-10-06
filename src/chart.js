import { getState, subscribe, selectTooth, resetTooth, getALForTooth } from './state.js';
import { FDI_TOOTH_IDS, getNotationLabel } from './utils.js';

const CHART_HEIGHT = 260;
const CHART_PADDING = 24;
const MAX_PD = 15;

function scaleY(mm){
  const usable = CHART_HEIGHT - CHART_PADDING*2;
  return CHART_PADDING + usable - (usable * mm / MAX_PD);
}

function toothX(index, total){
  const width = 1000; // logical width; SVG viewBox scales it
  const padding = 20;
  const span = width - padding*2;
  return padding + (span * (index + 0.5) / total);
}

function buildPath(values){
  const step = 12;
  const points = values.map((mm, i) => `${i*step},${scaleY(mm)}`).join(' ');
  return points;
}

function severityClass(pd){
  const max = Math.max(...pd);
  if (max >= 6) return 'severity-6';
  if (max >= 4) return 'severity-45';
  return '';
}

export function initChart(root){
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1000 260');
  root.innerHTML = '';
  root.appendChild(svg);

  function render(){
    const state = getState();
    svg.innerHTML = '';

    // Split arches
    const upper = FDI_TOOTH_IDS.slice(0,16);
    const lower = FDI_TOOTH_IDS.slice(16);
    const arches = [upper, lower];

    arches.forEach((arch, archIndex) => {
      const archGroup = document.createElementNS(svg.namespaceURI, 'g');
      archGroup.setAttribute('transform', `translate(0, ${archIndex===0 ? 0 : 130})`);
      svg.appendChild(archGroup);

      arch.forEach((toothId, idx) => {
        const t = state.teeth[toothId];
        const gx = toothX(idx, arch.length);
        const group = document.createElementNS(svg.namespaceURI, 'g');
        group.setAttribute('class', `tooth-group${t.missing ? ' missing':''}`);
        group.setAttribute('transform', `translate(${gx-36}, 0)`);
        archGroup.appendChild(group);

        // Background guide
        const axis = document.createElementNS(svg.namespaceURI, 'line');
        axis.setAttribute('x1', '0'); axis.setAttribute('x2', '72');
        axis.setAttribute('y1', String(scaleY(0))); axis.setAttribute('y2', String(scaleY(0)));
        axis.setAttribute('class', 'axis');
        group.appendChild(axis);

        // Sites for buccal (0..2) and lingual (3..5)
        const buccalPd = t.pd.slice(0,3);
        const lingualPd = t.pd.slice(3,6);
        const buccalGm = t.gm.slice(0,3);
        const lingualGm = t.gm.slice(3,6);
        const buccalAl = getALForTooth(toothId).slice(0,3);
        const lingualAl = getALForTooth(toothId).slice(3,6);

        const renderSites = (offsetX, pd, gm, al) => {
          // Build pocket polygon between GM and PD
          const xStep = 24;
          const xPoints = [0, xStep, xStep*2];
          const pocketPath = [];
          const lineGm = [];
          const lineAl = [];
          for (let i=0;i<3;i++){
            const x = offsetX + xPoints[i];
            const yGm = scaleY(gm[i]);
            const yPd = scaleY(pd[i]);
            const yAl = scaleY(al[i]);
            pocketPath.push(`${x},${yGm}`);
            lineGm.push(`${x},${yGm}`);
            lineAl.push(`${x},${yAl}`);
          }
          // Close pocket path by returning via PD points
          for (let i=2;i>=0;i--){
            const x = offsetX + xPoints[i];
            const yPd = scaleY(pd[i]);
            pocketPath.push(`${x},${yPd}`);
          }
          const poly = document.createElementNS(svg.namespaceURI, 'polygon');
          poly.setAttribute('points', pocketPath.join(' '));
          poly.setAttribute('class', `pocket ${severityClass(pd)}`);
          group.appendChild(poly);

          const gmPath = document.createElementNS(svg.namespaceURI, 'polyline');
          gmPath.setAttribute('points', lineGm.join(' ')); gmPath.setAttribute('class', 'gm-line');
          group.appendChild(gmPath);

          const alPath = document.createElementNS(svg.namespaceURI, 'polyline');
          alPath.setAttribute('points', lineAl.join(' ')); alPath.setAttribute('class', 'al-line');
          group.appendChild(alPath);
        };

        renderSites(6, buccalPd, buccalGm, buccalAl);
        renderSites(6, lingualPd, lingualGm, lingualAl);

        // Tooth label
        const label = document.createElementNS(svg.namespaceURI, 'text');
        label.textContent = getNotationLabel(toothId, state.notation);
        label.setAttribute('class', 'tooth-label');
        label.setAttribute('x', '36');
        label.setAttribute('y', String(scaleY(-2)));
        group.appendChild(label);

        group.addEventListener('click', (e) => {
          if (e.shiftKey){ resetTooth(toothId); return; }
          selectTooth(toothId);
        });
        group.addEventListener('mousemove', (e) => {
          group.title = `Tooth ${toothId}\nPD: ${t.pd.join('/')}\nGM: ${t.gm.join('/')}`;
        });
      });
    });
  }

  render();
  subscribe(render);
}
