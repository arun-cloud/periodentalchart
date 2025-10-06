export const FDI_TOOTH_IDS = [
  // Upper right 11-18 (FDI uses 11..18, we render left-to-right visually)
  18,17,16,15,14,13,12,11,
  // Upper left 21-28
  21,22,23,24,25,26,27,28,
  // Lower left 31-38
  38,37,36,35,34,33,32,31,
  // Lower right 41-48
  41,42,43,44,45,46,47,48
].map(String);

export const SITE_NAMES = ["MB","B","DB","ML","L","DL"]; // 0..5

export function clamp(value, min, max) {
  if (Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function getNotationLabel(fdiId, notation) {
  if (notation === 'FDI') return fdiId;
  if (notation === 'Universal') return fdiToUniversal(fdiId);
  if (notation === 'Palmer') return fdiToPalmer(fdiId);
  return fdiId;
}

function fdiToUniversal(fdi) {
  const n = parseInt(fdi, 10);
  const map = {
    18:1,17:2,16:3,15:4,14:5,13:6,12:7,11:8,
    21:9,22:10,23:11,24:12,25:13,26:14,27:15,28:16,
    38:17,37:18,36:19,35:20,34:21,33:22,32:23,31:24,
    41:25,42:26,43:27,44:28,45:29,46:30,47:31,48:32
  };
  return String(map[n] ?? fdi);
}

function fdiToPalmer(fdi) {
  // Simple text form, not graphical corner brackets
  const map = {
    18:"\u2510 8",17:"\u2510 7",16:"\u2510 6",15:"\u2510 5",14:"\u2510 4",13:"\u2510 3",12:"\u2510 2",11:"\u2510 1",
    21:"\u250C 1",22:"\u250C 2",23:"\u250C 3",24:"\u250C 4",25:"\u250C 5",26:"\u250C 6",27:"\u250C 7",28:"\u250C 8",
    38:"\u2514 8",37:"\u2514 7",36:"\u2514 6",35:"\u2514 5",34:"\u2514 4",33:"\u2514 3",32:"\u2514 2",31:"\u2514 1",
    41:"\u2518 1",42:"\u2518 2",43:"\u2518 3",44:"\u2518 4",45:"\u2518 5",46:"\u2518 6",47:"\u2518 7",48:"\u2518 8"
  };
  return map[parseInt(fdi,10)] ?? fdi;
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

export function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}
