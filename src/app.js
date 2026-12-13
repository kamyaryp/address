(() => {
'use strict';
const $ = s => document.querySelector(s);
/* ---- usability-test switches: edit the defaults here, or flip them per link with ?recv=1 / ?quick=1 (=0 turns one off) ---- */
const FLAG = (k, def) => { const m = location.search.match(new RegExp('[?&]' + k + '=([01])')); return m ? m[1] === '1' : def; };
const FEAT = {
  recipient: FLAG('recv', false),   /* details sheet: «گیرنده شخص دیگری است» → name + mobile, both required */
  quickChip: FLAG('quick', false),  /* tapping an address chip picks it and closes the picker — no «تایید آدرس» */
};
const fa = s => String(s).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const en = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const smoother = q => q * q * q * (q * (q * 6 - 15) + 10);
function bez(p1x, p1y, p2x, p2y) {
  const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx, cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x;
    for (let i = 0; i < 8; i++) { const e = sx(t) - x; if (Math.abs(e) < 1e-5) break; const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    return sy(clamp(t, 0, 1)); };
}
const EO = bez(.22, 1, .36, 1), EIO = bez(.45, 0, .25, 1), EIN = bez(.55, 0, .75, .2), ECLIP = bez(.2, .9, .1, 1);
const lerpHex = (a, b, t) => { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`; };

/* ---------------- icons (24 grid, filled like the DS set) ---------------- */
const P = {
  x: '<path fill="currentColor" d="M14.12 12.0013L19.06 7.06125C19.65 6.47125 19.65 5.52125 19.06 4.94125C18.47 4.36125 17.52 4.35125 16.94 4.94125L12 9.88125L7.06008 4.94133C6.47008 4.35133 5.52008 4.35133 4.94008 4.94133C4.36008 5.53133 4.35008 6.48133 4.94008 7.06133L9.88 12.0013L4.93996 16.9412C4.34996 17.5312 4.34996 18.4813 4.93996 19.0613C5.22996 19.3513 5.61996 19.5012 5.99996 19.5012C6.37996 19.5012 6.76996 19.3513 7.05996 19.0613L12 14.1212L16.94 19.0613C17.23 19.3513 17.62 19.5012 18 19.5012C18.38 19.5012 18.77 19.3513 19.06 19.0613C19.65 18.4713 19.65 17.5212 19.06 16.9412L14.12 12.0013Z"/>',
  gpsOff: '<circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4.2 4.2l15.6 15.6" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M4.2 4.2l15.6 15.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  homeO: '<path d="M4.25 10.3 12 4.2l7.75 6.1v8.45c0 .97-.78 1.75-1.75 1.75h-3.25v-4.9a1 1 0 0 0-1-1h-3.5a1 1 0 0 0-1 1v4.9H6c-.97 0-1.75-.78-1.75-1.75z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  workO: '<rect x="3.6" y="7.1" width="16.8" height="12.6" rx="2.6" stroke="currentColor" stroke-width="1.7"/><path d="M8.7 7.1V5.6c0-.83.67-1.5 1.5-1.5h3.6c.83 0 1.5.67 1.5 1.5v1.5M3.8 12.4c5.3 2.3 11.1 2.3 16.4 0M12 13.3v2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  heartO: '<path d="M12 19.6c-.24 0-.48-.07-.68-.2C8.8 17.7 3.75 13.9 3.75 9.4 3.75 7 5.6 5.1 7.9 5.1c1.65 0 3.1.9 4.1 2.35 1-1.45 2.45-2.35 4.1-2.35 2.3 0 4.15 1.9 4.15 4.3 0 4.5-5.05 8.3-7.57 10-.2.13-.44.2-.68.2z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  starO: '<path d="M12 3.9l2.47 5 5.53.8-4 3.9.94 5.5L12 16.5l-4.94 2.6.94-5.5-4-3.9 5.53-.8z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  pinO: '<path d="M12 20.6s-6.25-5.35-6.25-10.6a6.25 6.25 0 0 1 12.5 0c0 5.25-6.25 10.6-6.25 10.6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.2" stroke="currentColor" stroke-width="1.7"/>',
  clock: '<path fill="currentColor" fill-rule="evenodd" d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5zM13 7.5a1 1 0 1 0-2 0V12c0 .3.13.58.36.77l3 2.5a1 1 0 1 0 1.28-1.54L13 11.53z"/>',
  bookmark: '<path fill="currentColor" d="M7 3.25h10A2.25 2.25 0 0 1 19.25 5.5v14.6c0 .86-.98 1.35-1.67.84L12 16.8l-5.58 4.14c-.69.51-1.67.02-1.67-.84V5.5A2.25 2.25 0 0 1 7 3.25z"/>',
  trash: '<path fill="currentColor" d="M9.5 3.5a1 1 0 0 0-.95.68L8.28 5H4.75a.75.75 0 0 0 0 1.5h.6l.86 12.18A2.5 2.5 0 0 0 8.7 21h6.6a2.5 2.5 0 0 0 2.49-2.32l.86-12.18h.6a.75.75 0 0 0 0-1.5h-3.53l-.27-.82a1 1 0 0 0-.95-.68z"/>',
  check: '<path fill="currentColor" d="M9.37687 18.3112C8.99687 18.3112 8.60687 18.1613 8.31687 17.8713L3.93687 13.4913C3.34687 12.9013 3.34687 11.9513 3.93687 11.3713C4.52687 10.7913 5.47687 10.7812 6.05687 11.3713L9.36687 14.6812L17.9469 6.13125C18.5369 5.54125 19.4869 5.54125 20.0669 6.13125C20.6469 6.72125 20.6569 7.67125 20.0669 8.25125L10.4469 17.8713C10.1569 18.1613 9.76687 18.3112 9.38687 18.3112H9.37687Z"/>',
  arrowR: '<path fill="currentColor" d="M14.16 18.7352L20.21 12.7052C20.39 12.5252 20.5 12.2752 20.5 11.9952C20.5 11.7152 20.39 11.4652 20.21 11.2852L14.16 5.26516C13.77 4.87516 13.14 4.87516 12.75 5.26516C12.36 5.65516 12.36 6.29516 12.75 6.67516L17.08 10.9952H4.5C3.95 10.9952 3.5 11.4452 3.5 11.9952C3.5 12.5452 3.95 12.9952 4.5 12.9952H17.08L12.75 17.3152C12.55 17.5152 12.46 17.7652 12.46 18.0252C12.46 18.2852 12.56 18.5352 12.75 18.7352C13.14 19.1252 13.77 19.1252 14.17 18.7352H14.16Z"/>',
  star: '<path fill="currentColor" d="M20.023 8.57364L15.923 7.98364C15.693 7.95364 15.493 7.81364 15.383 7.59364L13.553 3.93364C13.383 3.61364 13.123 3.35364 12.813 3.18364C11.963 2.75364 10.913 3.08364 10.463 3.93364L8.63296 7.59364C8.52296 7.80364 8.32296 7.95364 8.08296 7.98364L3.99296 8.57364C3.59296 8.63364 3.25296 8.80364 2.99296 9.08364C2.66296 9.41364 2.50296 9.84364 2.50296 10.3036C2.50296 10.7636 2.70296 11.1836 3.02296 11.5036L5.99296 14.3636C6.15296 14.5136 6.23296 14.7536 6.19296 14.9836L5.49296 19.0036C5.43296 19.3836 5.49296 19.7636 5.67296 20.0836C5.89296 20.4936 6.25296 20.7936 6.69296 20.9236C6.86296 20.9736 7.03296 21.0036 7.20296 21.0036C7.48296 21.0036 7.75296 20.9336 8.00296 20.8036L11.663 18.9136C11.873 18.8036 12.133 18.8036 12.343 18.9136L15.983 20.7936C16.313 20.9736 16.683 21.0436 17.073 20.9836C18.013 20.8336 18.653 19.9436 18.503 18.9936L17.803 14.9836C17.763 14.7436 17.833 14.5136 18.013 14.3536L20.973 11.5136C21.253 11.2436 21.433 10.8936 21.483 10.5036C21.603 9.57364 20.943 8.71364 20.013 8.58364L20.023 8.57364Z"/>',
  work: '<g transform="translate(-6 -6)"><path fill="currentColor" d="M22.5225 12.705H21.105C21 11.6025 20.07 10.7325 18.9375 10.7325H17.055C15.9225 10.7325 14.9925 11.6025 14.8875 12.705H13.4775C11.94 12.705 10.6875 13.9575 10.6875 15.495V17.7825C10.6875 17.985 10.8 18.1725 10.98 18.2775C13.065 19.4325 15.4125 20.04 17.7675 20.04C17.9175 20.04 18.06 20.04 18.21 20.04C20.58 20.04 22.935 19.4325 25.02 18.2775C25.2 18.18 25.3125 17.9925 25.3125 17.7825V15.495C25.3125 13.9575 24.06 12.705 22.5225 12.705ZM16.0275 12.705C16.125 12.225 16.545 11.8575 17.055 11.8575H18.9375C19.4475 11.8575 19.875 12.225 19.9725 12.705H16.0275ZM25.29 20.025L25.155 22.545C25.0425 24.075 23.7525 25.2675 22.23 25.2675H13.7625C12.24 25.2675 10.9575 24.075 10.845 22.56L10.7025 20.025C10.68 19.6125 11.1075 19.515 11.49 19.68C13.41 20.52 15.3225 20.9925 17.22 21.105C17.34 21.105 17.4375 21.21 17.4375 21.33V22.23C17.4375 22.5375 17.6925 22.7925 18 22.7925C18.3075 22.7925 18.5625 22.5375 18.5625 22.23V21.3375C18.5625 21.2175 18.66 21.12 18.78 21.1125C20.7075 21.0225 22.62 20.5425 24.495 19.6875C24.8775 19.515 25.3125 19.6125 25.29 20.0325V20.025Z"/></g>',
  store: '<g transform="translate(-6 -6)"><path fill="currentColor" fill-rule="evenodd" d="M12.1575 13.0763C12.1575 12.1538 12.915 11.3963 13.8375 11.3963H22.185C23.115 11.3963 23.8725 12.1538 23.8725 13.0763C23.8725 13.1888 23.7675 13.2638 23.655 13.2413C23.4525 13.1963 23.25 13.1588 23.0325 13.1588H12.99C12.7725 13.1588 12.57 13.1888 12.3675 13.2413C12.2625 13.2638 12.15 13.1888 12.15 13.0763H12.1575ZM18.015 21.9488C17.445 21.9488 16.9875 22.4138 16.9875 22.9838V24.3788C16.9875 24.5063 17.085 24.6038 17.2125 24.6038H18.825C18.9525 24.6038 19.05 24.5063 19.05 24.3788V22.9838C19.05 22.4138 18.585 21.9488 18.0225 21.9488H18.015ZM23.5875 19.8263C23.4525 19.8488 23.3175 19.8638 23.175 19.8638H22.9875C22.4475 19.8638 21.9525 19.6988 21.5325 19.4288C21.45 19.3763 21.345 19.3763 21.2625 19.4288C20.8425 19.6988 20.34 19.8638 19.8075 19.8638H19.62C19.08 19.8638 18.585 19.6988 18.165 19.4288C18.0825 19.3763 17.9775 19.3763 17.895 19.4288C17.475 19.6988 16.9725 19.8638 16.44 19.8638H16.2525C15.7125 19.8638 15.2175 19.6988 14.7975 19.4288C14.715 19.3763 14.61 19.3763 14.5275 19.4288C14.1075 19.6988 13.605 19.8638 13.0725 19.8638H12.885C12.7425 19.8638 12.6075 19.8488 12.4725 19.8263C12.33 19.8038 12.1875 19.9088 12.1875 20.0513V22.9088C12.1875 23.8388 12.945 24.5963 13.875 24.5963H15.6675C15.795 24.5963 15.8925 24.4988 15.8925 24.3713V22.9763C15.8925 21.7838 16.86 20.8163 18.045 20.8163C19.23 20.8163 20.1975 21.7838 20.1975 22.9763V24.3713C20.1975 24.4988 20.295 24.5963 20.4225 24.5963H22.215C23.145 24.5963 23.9025 23.8388 23.9025 22.9088V20.0513C23.9025 19.9013 23.76 19.7963 23.6175 19.8188L23.5875 19.8263ZM23.04 13.9088H12.99C11.835 13.9088 10.89 14.8538 10.89 16.0088V17.1488C10.89 18.2288 11.775 19.1138 12.855 19.1138H13.0425C13.59 19.1138 14.0775 18.8888 14.43 18.5288C14.535 18.4163 14.7225 18.4163 14.835 18.5288C15.1875 18.8888 15.6825 19.1138 16.2225 19.1138H16.41C16.9575 19.1138 17.445 18.8888 17.7975 18.5288C17.9025 18.4163 18.09 18.4163 18.2025 18.5288C18.555 18.8888 19.05 19.1138 19.59 19.1138H19.7775C20.325 19.1138 20.8125 18.8888 21.165 18.5288C21.27 18.4163 21.4575 18.4163 21.57 18.5288C21.9225 18.8888 22.4175 19.1138 22.9575 19.1138H23.145C24.2325 19.1138 25.11 18.2363 25.11 17.1488V16.0088C25.11 14.8538 24.165 13.9088 23.01 13.9088H23.04Z"/></g>',
  home: '<path fill="currentColor" d="M10.62 3.55a2.2 2.2 0 0 1 2.76 0l6.65 5.32c.6.48.97 1.2.97 1.97v8.41a2.25 2.25 0 0 1-2.25 2.25H15.5a1 1 0 0 1-1-1v-4.25a2.5 2.5 0 0 0-5 0v4.25a1 1 0 0 1-1 1H5.25A2.25 2.25 0 0 1 3 19.25v-8.41c0-.77.36-1.49.97-1.97z"/>',
  heart: '<path fill="currentColor" d="M12 20.6c-.3 0-.6-.09-.85-.27C8.4 18.5 2.5 14.2 2.5 9.1 2.5 6.3 4.7 4 7.4 4c1.85 0 3.5 1 4.6 2.6C13.1 5 14.75 4 16.6 4c2.7 0 4.9 2.3 4.9 5.1 0 5.1-5.9 9.4-8.65 11.23-.25.18-.55.27-.85.27z"/>',
  search: '<circle cx="11" cy="11" r="6.75" stroke="currentColor" stroke-width="2"/><path d="M16.2 16.2l4.3 4.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mic: '<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  locate: '<path fill="currentColor" d="M20.36 3.64c.47.47.6 1.18.32 1.79l-6.83 14.86c-.6 1.3-2.5 1.15-2.88-.23l-1.27-4.57a.5.5 0 0 0-.35-.35l-4.57-1.27c-1.38-.38-1.53-2.28-.23-2.88L19.42 3.32c.61-.28 1.32-.15 1.79.32z"/>',
  pencil: '<path fill="currentColor" d="M4 17.4V20h2.6l10.5-10.5-2.6-2.6zM19.7 6.9a1.1 1.1 0 0 0 0-1.56L18.66 4.3a1.1 1.1 0 0 0-1.56 0l-1.3 1.3 2.6 2.6z"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  bolt: '<path fill="currentColor" d="M13.36 2.62 5.2 13.07c-.42.54-.04 1.33.65 1.33h4.85l-1.2 6.4c-.13.71.78 1.1 1.21.52l8.1-10.48c.42-.54.04-1.33-.65-1.33h-4.84l1.25-6.37c.14-.71-.77-1.1-1.21-.52z"/>',
  chevD: '<path d="M6.5 9.5 12 15l5.5-5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  pin: '<path fill="currentColor" fill-rule="evenodd" d="M12 2.5a7.5 7.5 0 0 0-7.5 7.5c0 5 6.2 10.6 6.8 11.1.4.32.96.32 1.36 0 .6-.5 6.84-6.1 6.84-11.1A7.5 7.5 0 0 0 12 2.5zm0 10.25a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5z"/>',
  road: '<path d="M7 3.5 4.5 20.5M17 3.5l2.5 17M12 4v3M12 10.5v3M12 17v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  tree: '<path fill="currentColor" d="M12 2.8c-2.9 0-5.2 2.3-5.2 5.1-1.6.8-2.6 2.4-2.6 4.2 0 2.7 2.2 4.8 4.9 4.8h1.9v3.6a1 1 0 0 0 2 0v-3.6h1.9c2.7 0 4.9-2.1 4.9-4.8 0-1.8-1-3.4-2.6-4.2 0-2.8-2.3-5.1-5.2-5.1z"/>',
  metro: '<rect x="3.5" y="3.5" width="17" height="17" rx="8.5" stroke="currentColor" stroke-width="2"/><path d="M8 15.5v-7l4 4.5 4-4.5v7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  district: '<path fill="currentColor" d="M3.6 6.3 8.4 4.2a1 1 0 0 1 .78-.01l5.65 2.3 4.6-2a1 1 0 0 1 1.4.92v12.3a1 1 0 0 1-.6.92l-4.8 2.1a1 1 0 0 1-.78.01l-5.65-2.3-4.6 2a1 1 0 0 1-1.4-.92V7.2a1 1 0 0 1 .6-.92zM9 6.5v11l6 2.4v-11z"/>',
};
const NAV_ARROW = P.locate;
if (typeof FIG_ICONS !== 'undefined') Object.assign(P, FIG_ICONS);   // Assets icon system (Figma UuA20tq2UczquWOYXLaA0o)
P.nav = NAV_ARROW;
P.histO = P.recent;
P.gymO = '<path fill="currentColor" d="M17.465 2.29301C17.855 1.90201 18.488 1.90201 18.879 2.29301L21.707 5.12101C22.098 5.51201 22.098 6.14501 21.707 6.53501C21.317 6.92601 20.683 6.92601 20.293 6.53501L17.465 3.70701C17.074 3.31701 17.074 2.68301 17.465 2.29301ZM12.13 2.67901C13.034 1.77401 14.501 1.77401 15.406 2.67901L21.321 8.59401C22.226 9.49901 22.226 10.966 21.321 11.87L20.002 13.19C19.097 14.095 17.63 14.095 16.725 13.19L15.889 12.354L12.354 15.889L13.19 16.725C14.095 17.63 14.095 19.097 13.19 20.002L11.87 21.321C10.966 22.226 9.49901 22.226 8.59401 21.321L2.67901 15.406C1.77401 14.501 1.77401 13.034 2.67901 12.13L3.99801 10.81C4.90301 9.90501 6.37001 9.90501 7.27501 10.81L8.11101 11.646L11.646 8.11101L10.81 7.27501C9.90501 6.37001 9.90501 4.90301 10.81 3.99801L12.13 2.67901ZM13.544 4.09301L12.224 5.41301C12.1 5.53601 12.1 5.73701 12.224 5.86001L13.061 6.69701L17.303 10.939L18.14 11.776C18.263 11.9 18.464 11.9 18.587 11.776L19.907 10.456C20.031 10.333 20.031 10.132 19.907 10.008L13.992 4.09301C13.868 3.96901 13.667 3.96901 13.544 4.09301ZM13.061 9.52501L9.52501 13.061L10.939 14.475L14.475 10.939L13.061 9.52501ZM5.41301 12.224L4.09301 13.544C3.96901 13.667 3.96901 13.868 4.09301 13.992L10.008 19.907C10.132 20.031 10.333 20.031 10.456 19.907L11.776 18.587C11.9 18.464 11.9 18.263 11.776 18.14L10.939 17.303L6.69701 13.061L5.86001 12.224C5.73701 12.1 5.53601 12.1 5.41301 12.224ZM2.29301 17.465C2.68301 17.074 3.31701 17.074 3.70701 17.465L6.53501 20.293C6.92601 20.683 6.92601 21.317 6.53501 21.707C6.14501 22.098 5.51201 22.098 5.12101 21.707L2.29301 18.879C1.90201 18.488 1.90201 17.855 2.29301 17.465Z"/>';   // Assets dumbbell
P.gym = '<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12.632 2.516C13.32 1.828 14.436 1.828 15.124 2.516L21.484 8.876C22.172 9.564 22.172 10.68 21.484 11.368L19.952 12.9C19.264 13.588 18.148 13.588 17.46 12.9L11.1 6.54C10.412 5.852 10.412 4.736 11.1 4.048L12.632 2.516ZM17.282 2.528C17.578 2.232 18.059 2.232 18.355 2.528L21.306 5.479C21.602 5.775 21.602 6.256 21.306 6.552C21.009 6.848 20.529 6.848 20.233 6.552L17.282 3.601C16.986 3.305 16.986 2.825 17.282 2.528ZM11.784 9.265C12.052 8.998 12.485 8.998 12.752 9.265L14.735 11.248C15.002 11.515 15.002 11.948 14.735 12.216L12.216 14.735C11.948 15.002 11.515 15.002 11.248 14.735L9.265 12.752C8.998 12.485 8.998 12.052 9.265 11.784L11.784 9.265ZM4.048 11.1C4.736 10.412 5.852 10.412 6.54 11.1L12.9 17.46C13.588 18.148 13.588 19.264 12.9 19.952L11.368 21.484C10.68 22.172 9.564 22.172 8.876 21.484L2.516 15.124C1.828 14.436 1.828 13.32 2.516 12.632L4.048 11.1ZM2.528 17.282C2.825 16.986 3.305 16.986 3.601 17.282L6.552 20.233C6.848 20.529 6.848 21.009 6.552 21.306C6.256 21.602 5.775 21.602 5.479 21.306L2.528 18.355C2.232 18.059 2.232 17.578 2.528 17.282Z"/>';   // Assets dumbbell-fill
P.dots = '<path fill="currentColor" d="M13.26 18.02C13.26 18.72 12.69 19.28 12 19.28C11.31 19.28 10.74 18.71 10.74 18.02C10.74 17.33 11.31 16.76 12 16.76C12.69 16.76 13.26 17.33 13.26 18.02ZM12 10.74C11.3 10.74 10.74 11.31 10.74 12C10.74 12.69 11.31 13.26 12 13.26C12.69 13.26 13.26 12.69 13.26 12C13.26 11.31 12.69 10.74 12 10.74ZM12 7.23997C12.7 7.23997 13.26 6.66997 13.26 5.97997C13.26 5.28997 12.69 4.71997 12 4.71997C11.31 4.71997 10.74 5.28997 10.74 5.97997C10.74 6.66997 11.31 7.23997 12 7.23997Z"/>';   // Assets ellipsis-vertical
P.gpsOffF = '<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M20.55 19.7138C20.4 19.8638 20.21 19.9338 20.02 19.9338C19.83 19.9338 19.64 19.8638 19.49 19.7138L17.23 17.4438C15.34 19.8038 12.93 21.6238 12 21.6238C10.56 21.6238 3.97003 16.2838 3.97003 10.6538C3.97003 8.89375 4.54004 7.20375 5.60004 5.81375L3.44003 3.65375C3.15003 3.36375 3.15003 2.88375 3.44003 2.59375C3.73003 2.30375 4.21004 2.30375 4.50004 2.59375L20.56 18.6538C20.85 18.9438 20.85 19.4237 20.56 19.7138H20.55ZM18.81 13.2238C18.9 13.3238 19.03 13.3738 19.16 13.3738C19.2 13.3738 19.24 13.3738 19.28 13.3638C19.45 13.3238 19.58 13.1938 19.64 13.0338C19.89 12.2538 20.02 11.4638 20.02 10.6738C20.02 6.24375 16.42 2.64375 11.99 2.64375C11.13 2.64375 10.33 2.77375 9.61003 3.02375C9.45003 3.08375 9.33003 3.21375 9.29003 3.38375C9.25003 3.55375 9.30004 3.72375 9.42004 3.85375L18.82 13.2438L18.81 13.2238Z"/>';   // Assets map-pin-slash-fill
P.hist = '<path fill="currentColor" d="M5.25805 3.81664C7.98105 1.63164 11.723 0.856639 15.264 2.07864C20.737 3.97264 23.647 9.94964 21.754 15.4226C19.871 20.9036 13.895 23.8166 8.41105 21.9216C5.03805 20.7586 2.61605 18.0426 1.72205 14.8106C1.50205 14.0116 1.97005 13.1856 2.76805 12.9646C3.56705 12.7436 4.39305 13.2126 4.61405 14.0106C5.24405 16.2906 6.95005 18.2446 9.39105 19.0856C13.307 20.4386 17.5731 18.3596 18.9191 14.4406C20.271 10.5336 18.191 6.26664 14.285 4.91464C11.79 4.05364 9.17405 4.57964 7.24505 6.07064H7.97305C8.80105 6.07064 9.47305 6.74164 9.47305 7.57064C9.47305 8.39864 8.80105 9.07064 7.97305 9.07064H3.75805C2.92905 9.07064 2.25805 8.39864 2.25805 7.57064V3.33264C2.25805 2.50364 2.92905 1.83264 3.75805 1.83264C4.58605 1.83264 5.25805 2.50364 5.25805 3.33264V3.81664ZM11.504 8.70364C11.504 7.87564 12.176 7.20364 13.004 7.20364C13.832 7.20364 14.504 7.87564 14.504 8.70364V12.8016C14.504 13.3296 14.227 13.8186 13.774 14.0896L10.6 15.9866C9.88805 16.4116 8.96705 16.1796 8.54205 15.4676C8.11705 14.7566 8.34905 13.8356 9.06105 13.4106L11.504 11.9506V8.70364Z"/>';                                                   // blue current-location arrow (the set has none)
P.grip = '<path stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M5 9.25h14M5 14.75h14"/>';
window.__P = P;   // test hook (icon metrics)
const ic = n => `<svg class="ic-${n}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${P[n] || ''}</svg>`;
const fillIcons = (root = document) => root.querySelectorAll('i[data-ic]').forEach(e => { if (!e.firstChild) e.innerHTML = ic(e.dataset.ic); });
const KINDS = { home: { t: 'خانه', ic: 'homeO' }, work: { t: 'محل کار', ic: 'workO' }, heart: { t: 'خانواده', ic: 'starO' }, star: { t: 'دیگر', ic: 'starO' }, gym: { t: 'باشگاه', ic: 'gymO' } };
const solid = k => String(k || '').replace(/O$/, '');
const pinGlyph = k => k === 'histO' ? 'histO' : solid(k);   // history stays regular (outline) on pins

/* ---------------- procedural map (Tehran north-west style, matches the delivery-flow map) ---------------- */
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(20261124);
const RA = 16 * Math.PI / 180, CO = Math.cos(RA), SI = Math.sin(RA), C0 = 1200;
const toW = (u, v) => [C0 + (u - C0) * CO - (v - C0) * SI, C0 + (u - C0) * SI + (v - C0) * CO];
const toL = (x, y) => [C0 + (x - C0) * CO + (y - C0) * SI, C0 - (x - C0) * SI + (y - C0) * CO];
const EXT = 1800;                    // the map reaches 1800px past the original 2400px core on every side (6000×6000) — room to roam in usability tests
const LO = -560 - EXT, HI = 2960 + EXT;
const VMAJ = [{ c: -1820, n: 'بلوار کوهک', w: 18 }, { c: -1160, n: 'بلوار کاشانی', w: 22 }, { c: -500, n: 'بلوار ایران‌زمین', w: 18 }, { c: 160, n: 'بلوار عدل', w: 18 }, { c: 820, n: 'بلوار سردار جنگل', w: 22 }, { c: 1480, n: 'بلوار اشرفی اصفهانی', w: 18 }, { c: 2140, n: 'بزرگراه یادگار امام', w: 30, hw: 1 }, { c: 2800, n: 'خیابان پیامبر', w: 18 }, { c: 3460, n: 'بلوار شهرزیبا', w: 22 }, { c: 4120, n: 'بزرگراه آزادگان', w: 30, hw: 1 }];
const HMAJ = [{ c: -1740, n: 'بلوار ارغوان', w: 18 }, { c: -1080, n: 'بلوار دریا', w: 22 }, { c: -420, n: 'بلوار فرحزادی', w: 18 }, { c: 240, n: 'بلوار مخبری', w: 18 }, { c: 900, n: 'بلوار تعاون', w: 22 }, { c: 1560, n: 'خیابان مرزداران', w: 18 }, { c: 2200, n: 'بلوار پونک', w: 18 }, { c: 2860, n: 'بلوار فردوس', w: 22 }, { c: 3520, n: 'بزرگراه همت', w: 30, hw: 1 }, { c: 4180, n: 'خیابان ستارخان', w: 18 }];
const ZONES = [
  { u0: 880, u1: 1200, v0: 952, v1: 1250, type: 'park', n: 'بوستان پرواز' },
  { u0: 1540, u1: 1790, v0: 296, v1: 520, type: 'park', n: 'بوستان گلها' },
  { u0: 216, u1: 440, v0: 1616, v1: 1880, type: 'park', n: 'بوستان شقایق' },
  { u0: 1546, u1: 1690, v0: 962, v1: 1062, type: 'bldg', n: 'مجتمع تجاری پونک' },
  { u0: 884, u1: 1000, v0: 296, v1: 380, type: 'bldg', n: 'بیمارستان شهران' },
  { u0: -990, u1: -670, v0: -900, v1: -600, type: 'park', n: 'بوستان جوانمردان' },
  { u0: 2340, u1: 2600, v0: -210, v1: 30, type: 'park', n: 'بوستان نیایش' },
  { u0: 2990, u1: 3270, v0: 2400, v1: 2660, type: 'park', n: 'بوستان آزادگان' },
  { u0: -290, u1: -50, v0: 2410, v1: 2650, type: 'park', n: 'بوستان کوثر' },
  { u0: 3660, u1: 3920, v0: -875, v1: -625, type: 'park', n: 'بوستان پردیس' },
  { u0: -1670, u1: -1310, v0: 1060, v1: 1400, type: 'park', n: 'بوستان چیتگر' },
  { u0: 2340, u1: 2600, v0: 3730, v1: 3970, type: 'park', n: 'بوستان ارم' },
  { u0: 360, u1: 620, v0: -1530, v1: -1290, type: 'park', n: 'بوستان لاله‌ها' },
  { u0: 3055, u1: 3205, v0: 1180, v1: 1280, type: 'bldg', n: 'مجتمع تجاری ستاره' },
  { u0: -235, u1: -105, v0: 522, v1: 618, type: 'bldg', n: 'بیمارستان مهر' },
  { u0: 1735, u1: 1885, v0: -800, v1: -700, type: 'bldg', n: 'دانشکده فنی' },
  { u0: -895, u1: -765, v0: 3145, v1: 3235, type: 'bldg', n: 'کتابخانه مرکزی' },
  { u0: 3715, u1: 3865, v0: 3140, v1: 3240, type: 'bldg', n: 'مرکز خرید آفتاب' },
  { u0: 1065, u1: 1235, v0: 3135, v1: 3245, type: 'bldg', n: 'مجموعه ورزشی پیروزی' },
  { u0: 2410, u1: 2530, v0: 1185, v1: 1275, type: 'bldg', n: 'هتل آسمان' },
  { u0: -1555, u1: -1425, v0: -135, v1: -45, type: 'bldg', n: 'دبیرستان فرهنگ' },
];
const DISTRICTS = [{ n: 'شهران', u: 470, v: 560 }, { n: 'پونک شمالی', u: 1830, v: 640 }, { n: 'اندیشه', u: 520, v: 1960 }, { n: 'پونک جنوبی', u: 1820, v: 1880 },
  { n: 'کن', u: -1700, v: -1700 }, { n: 'سولقان', u: -615, v: -1700 }, { n: 'باغ فیض', u: 470, v: -1700 }, { n: 'جنت‌آباد شمالی', u: 1830, v: -1700 }, { n: 'جنت‌آباد جنوبی', u: 3200, v: -1700 }, { n: 'جنت‌آباد مرکزی', u: -1700, v: -570 }, { n: 'سردار جنگل', u: -615, v: -570 }, { n: 'مرزداران', u: 470, v: -570 }, { n: 'شهرک نفت', u: 1830, v: -570 }, { n: 'سازمان برنامه', u: 3200, v: -570 }, { n: 'شهرک غرب', u: -1700, v: 560 }, { n: 'سعادت‌آباد', u: -615, v: 560 }, { n: 'ستارخان', u: 3200, v: 560 }, { n: 'اکباتان', u: -1700, v: 1880 }, { n: 'فردوس', u: -615, v: 1880 }, { n: 'شهرزیبا', u: 3200, v: 1880 }, { n: 'دهکده المپیک', u: -1700, v: 3200 }, { n: 'چیتگر', u: -615, v: 3200 }, { n: 'شهرک راه‌آهن', u: 470, v: 3200 }, { n: 'بهاران', u: 1830, v: 3200 }, { n: 'پیامبر', u: 3200, v: 3200 }];
const METROS = [{ n: 'ایستگاه مترو سردار جنگل', u: 850, v: 935 }, { n: 'ایستگاه مترو مرزداران', u: 1512, v: 1592 }, { n: 'ایستگاه مترو شهرک غرب', u: 2830, v: 935 }, { n: 'ایستگاه مترو ستارخان', u: 3490, v: 2235 }, { n: 'ایستگاه مترو چیتگر', u: -1130, v: 1595 }, { n: 'ایستگاه مترو کاشانی', u: -1130, v: 275 }, { n: 'ایستگاه مترو اکباتان', u: 190, v: 2895 }];
const NAMES = ['بنفشه', 'آلاله', 'آویشن', 'اطلسی', 'بابونه', 'پامچال', 'پونه', 'ریحان', 'زنبق', 'سنبل', 'سوسن', 'شب‌بو', 'شمشاد', 'عطرگل', 'کوکب', 'گلبرگ', 'مینا', 'نیلوفر', 'یاسمن', 'البرز', 'دماوند', 'سهند', 'سبلان', 'زاگرس', 'الوند', 'توچال', 'دنا', 'بینالود', 'خلیج', 'دریا', 'ساحل', 'رود', 'چشمه', 'باران', 'شبنم', 'مهتاب', 'خورشید', 'ستاره', 'کهکشان', 'افق', 'پگاه', 'سپیده', 'شفق', 'روشن', 'امید', 'آزادی', 'پیروزی', 'دانش', 'فرهنگ', 'هنر', 'ادب', 'مهربان', 'دلگشا', 'گلستان', 'بوستان', 'شادمان', 'لاله', 'یاس', 'گلها', 'نسترن', 'شقایق', 'سهیل', 'بهشت', 'گلزار', 'سعادت', 'میلاد', 'فرزانه', 'شکوفه', 'اعلایی', 'رجایی', 'بهشتی', 'فجر', 'مریم', 'نرگس', 'ارغوان', 'سپیدار', 'کاج', 'صنوبر', 'سرو', 'افرا', 'نارون', 'اقاقیا', 'مهر', 'آبان', 'آذر', 'بهار', 'شبنم', 'باران', 'ستاره', 'نیلوفر', 'لادن', 'سوسن', 'پروین', 'الوند', 'دماوند', 'سبلان', 'توچال', 'البرز', 'زاگرس', 'کوهسار', 'حافظ', 'سعدی', 'فردوسی', 'مولوی', 'عطار', 'نظامی', 'خیام', 'وحدت', 'امید', 'گلستان', 'پرستو', 'قناری', 'کبوتر', 'چکاوک', 'شاهین', 'مهتاب', 'آفتاب', 'سپهر', 'کیوان', 'ناهید', 'پونه', 'ریحان', 'ترنج', 'انار', 'بادام', 'زیتون', 'صبا', 'نسیم', 'آرش', 'کاوه', 'بهمن', 'گلبرگ', 'یگانه', 'فرهنگ', 'دانش', 'بوعلی', 'رازی', 'خوارزمی', 'شریعتی', 'طالقانی', 'مطهری', 'جمالزاده', 'نوبهار', 'ابریشم', 'آسمان', 'روشن'];
const SEGS = [];
let nameI = 0, numI = 3;
function nextName(kind) {
  const nm = NAMES[nameI++ % NAMES.length];
  if (kind === 'st') return { s: nm, f: 'خیابان ' + nm };
  if (kind === 'dead') return { s: nm, f: 'بن‌بست ' + nm };
  if (R() < .3) { const k = fa(numI++); return { s: k, f: 'کوچه ' + k }; }
  return { s: nm, f: 'کوچه ' + nm };
}
function subtract(iv, cuts) {
  let res = [iv];
  for (const [c, d] of cuts) { const nr = []; for (const [a, b] of res) { if (d <= a || c >= b) { nr.push([a, b]); continue; } if (c > a) nr.push([a, c]); if (d < b) nr.push([d, b]); } res = nr; }
  return res.filter(([a, b]) => b - a > 28);
}
function addStreet(dir, c, a, b, w, kind) {
  const cuts = ZONES.filter(z => dir === 'h' ? (c > z.v0 - 12 && c < z.v1 + 12) : (c > z.u0 - 12 && c < z.u1 + 12))
    .map(z => dir === 'h' ? [z.u0 - 12, z.u1 + 12] : [z.v0 - 12, z.v1 + 12]);
  const parts = subtract([a, b], cuts); if (!parts.length) return;
  const nm = nextName(kind);
  parts.forEach(([p, q]) => SEGS.push({ dir, c, p, q, w, n: nm.s, full: nm.f, major: false }));
}
(function genStreets() {
  const uB = [LO, ...VMAJ.map(m => m.c), HI], vB = [LO, ...HMAJ.map(m => m.c), HI];
  const uw = [0, ...VMAJ.map(m => m.w), 0], vw = [0, ...HMAJ.map(m => m.w), 0];
  for (let i = 0; i < uB.length - 1; i++) for (let j = 0; j < vB.length - 1; j++) {
    const u0 = uB[i] + uw[i] / 2, u1 = uB[i + 1] - uw[i + 1] / 2, v0 = vB[j] + vw[j] / 2, v1 = vB[j + 1] - vw[j + 1] / 2;
    const horiz = R() < .62, s = 46 + R() * 14;
    const [A0, A1, B0, B1, d1, d2] = horiz ? [u0, u1, v0, v1, 'h', 'v'] : [v0, v1, u0, u1, 'v', 'h'];
    let k = 0;
    for (let c = B0 + s * .72; c < B1 - s * .45; c += s * (.86 + R() * .28), k++) {
      const wide = k % 3 === 1, w = wide ? 9 : 6;
      if (R() < .8 || wide) addStreet(d1, c, A0, A1, w, wide ? 'st' : 'al');
      else { const len = (A1 - A0) * (.35 + R() * .35); R() < .5 ? addStreet(d1, c, A0, A0 + len, 6, 'dead') : addStreet(d1, c, A1 - len, A1, 6, 'dead'); }
    }
    const cn = 1 + (R() < .45 ? 1 : 0);
    for (let m = 0; m < cn; m++) { const c = A0 + (A1 - A0) * (m + 1) / (cn + 1) + (R() - .5) * 60; addStreet(d2, c, B0, B1, 8, 'st'); }
  }
  VMAJ.forEach(m => SEGS.push({ dir: 'v', c: m.c, p: LO, q: HI, w: m.w, n: m.n, full: m.n, major: true, hw: m.hw }));
  HMAJ.forEach(m => SEGS.push({ dir: 'h', c: m.c, p: LO, q: HI, w: m.w, n: m.n, full: m.n, major: true }));
})();
const segA = g => g.dir === 'h' ? [g.p, g.c] : [g.c, g.p];
const segB = g => g.dir === 'h' ? [g.q, g.c] : [g.c, g.q];
function segDist(g, u, v) {
  const along = g.dir === 'h' ? u : v, across = g.dir === 'h' ? v : u;
  const da = along < g.p ? g.p - along : along > g.q ? along - g.q : 0;
  return Math.hypot(da, across - g.c);
}
function segNearest(g, u, v) { const along = clamp(g.dir === 'h' ? u : v, g.p, g.q); return g.dir === 'h' ? [along, g.c] : [g.c, along]; }

function buildMapSVG() {
  const r1 = n => Math.round(n * 10) / 10;
  const WS = 2400 + 2 * EXT; let s = `<svg width="${WS}" height="${WS}" viewBox="${-EXT} ${-EXT} ${WS} ${WS}" style="left:${-EXT}px;top:${-EXT}px" xmlns="http://www.w3.org/2000/svg"><defs>`;   /* world coords stay as they were; the svg just reaches further */
  const big = `x="${LO - 300}" y="${LO - 300}" width="${HI - LO + 600}" height="${HI - LO + 600}"`;
  s += `</defs><g transform="rotate(16 1200 1200)"><rect ${big} fill="#E9E9E9"/>`;
  // zones
  ZONES.forEach(z => {
    if (z.type === 'park') {
      s += `<rect x="${z.u0}" y="${z.v0}" width="${z.u1 - z.u0}" height="${z.v1 - z.v0}" rx="18" fill="#DCE6D4"/>`;
      const cx = (z.u0 + z.u1) / 2, cy = (z.v0 + z.v1) / 2, rw = (z.u1 - z.u0) / 2 - 26, rh = (z.v1 - z.v0) / 2 - 26;
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${rw}" ry="${rh}" fill="none" stroke="#fff" stroke-width="3.5" opacity=".9"/>`;
      s += `<path d="M${z.u0} ${cy + 20}C${cx - rw / 2} ${cy - 30} ${cx + rw / 3} ${cy + 50} ${z.u1} ${cy - 10}M${cx - 30} ${z.v0}C${cx - 10} ${cy - 40} ${cx + 40} ${cy + 20} ${cx + 10} ${z.v1}" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>`;
      if (z.u1 - z.u0 > 280) s += `<ellipse cx="${cx + 40}" cy="${cy + 52}" rx="44" ry="26" fill="#C8DCE4"/>`;
      for (let t = 0; t < 26; t++) { const a = R() * 6.28, rr = Math.sqrt(R()); s += `<circle cx="${r1(cx + Math.cos(a) * rw * rr)}" cy="${r1(cy + Math.sin(a) * rh * rr)}" r="${r1(4 + R() * 5)}" fill="#CFDDC4"/>`; }
    } else {
      s += `<rect x="${z.u0}" y="${z.v0}" width="${z.u1 - z.u0}" height="${z.v1 - z.v0}" rx="6" fill="#CFE0E6" stroke="#B7D0DA" stroke-width="1.5"/>`;
    }
  });
  // minor roads batched by width
  const byW = {};
  SEGS.filter(g => !g.major).forEach(g => { const a = segA(g), b = segB(g); (byW[g.w] = byW[g.w] || []).push(`M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}`); });
  Object.keys(byW).forEach(w => { s += `<path d="${byW[w].join('')}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; });
  // majors
  SEGS.filter(g => g.major).forEach(g => {
    const a = segA(g), b = segB(g), d = `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
    if (g.hw) { s += `<path d="${d}" stroke="#E2D9BE" stroke-width="${g.w + 3}" fill="none"/><path d="${d}" stroke="#FBF5E3" stroke-width="${g.w}" fill="none"/><path d="${d}" stroke="#E9DFC2" stroke-width="1.2" fill="none"/>`; }
    else s += `<path d="${d}" stroke="#fff" stroke-width="${g.w}" fill="none"/>`;
  });
  [[820, 900], [1480, 1560], [160, 240], [-500, -420], [2800, 2860], [3460, 240], [-1160, 2200], [-1160, -1080], [3460, 3520]].forEach(([u, v]) => { s += `<circle cx="${u}" cy="${v}" r="34" fill="#fff"/><circle cx="${u}" cy="${v}" r="18" fill="#DCE6D4"/>`; });
  // labels
  const T = (x, y, txt, size, wt, fill, halo, hw, rot) => `<text class="m-lbl" x="${r1(x)}" y="${r1(y)}" font-size="${size}" font-weight="${wt}" fill="${fill}" stroke="${halo}" stroke-width="${hw}" text-anchor="middle" dominant-baseline="central"${rot ? ` transform="rotate(${rot} ${r1(x)} ${r1(y)})"` : ''}>${txt}</text>`;
  SEGS.filter(g => !g.major && g.q - g.p > 170).forEach(g => {
    const m = (g.p + g.q) / 2, [x, y] = g.dir === 'h' ? [m, g.c] : [g.c, m];
    s += T(x, y, g.n, g.w > 7 ? 13 : 12, g.w > 7 ? 500 : 400, g.w > 7 ? '#5f5f5f' : '#777', '#fff', 3.5, g.dir === 'v' ? 90 : 0);
  });
  SEGS.filter(g => g.major).forEach(g => {
    const cross = (g.dir === 'h' ? VMAJ : HMAJ).map(m => m.c), pts = [LO, ...cross, HI];
    for (let i = 0; i < pts.length - 1; i++) { if ((i + (g.dir === 'h' ? 1 : 0)) % 2) continue; const m = (pts[i] + pts[i + 1]) / 2 + 40; const [x, y] = g.dir === 'h' ? [m, g.c] : [g.c, m];
      s += T(x, y, g.n, 15, 600, g.hw ? '#8a7a4a' : '#4d4d4d', g.hw ? '#FBF5E3' : '#fff', 4.5, g.dir === 'v' ? 90 : 0); }
  });
  ZONES.forEach(z => { const cx = (z.u0 + z.u1) / 2, cy = (z.v0 + z.v1) / 2;
    s += z.type === 'park' ? T(cx, cy - 8, z.n, 14, 600, '#5E8456', '#DCE6D4', 3.5, 0) : T(cx, cy, z.n, 12, 600, '#4E7480', '#CFE0E6', 3, 0); });
  METROS.forEach(m => { s += `<circle cx="${m.u}" cy="${m.v}" r="9" fill="#2B4C9B" stroke="#fff" stroke-width="2"/><text x="${m.u}" y="${m.v + .5}" font-size="10" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="central" font-family="Arial">M</text>` + T(m.u + 14, m.v + 22, m.n.replace('ایستگاه ', ''), 10.5, 500, '#2B4C9B', '#fff', 3, 0); });
  DISTRICTS.forEach(d => { s += T(d.u, d.v, d.n, 24, 800, '#3D4A7A', '#E9E9E9', 6, 0); });
  s += `</g></svg>`;
  return s;
}

/* ---------------- reverse geocoding ---------------- */
function geocode(wx, wy) {
  const [u, v] = toL(wx, wy);
  let best = null, bd = 1e9, maj = null, bm = 1e9;
  for (const g of SEGS) { const d = segDist(g, u, v) - g.w / 2; if (g.major) { if (d < bm) { bm = d; maj = g; } } else if (d < bd) { bd = d; best = g; } }
  let dist = DISTRICTS[0], dd = 1e9; DISTRICTS.forEach(D => { const d = Math.hypot(D.u - u, D.v - v); if (d < dd) { dd = d; dist = D; } });
  const zone = ZONES.find(z => u > z.u0 && u < z.u1 && v > z.v0 && v < z.v1);
  const onMaj = bm < bd || bm < 8;
  const short = zone ? zone.n : onMaj ? maj.n : best.full;
  const parts = [dist.n, maj.n]; if (zone) parts.push(zone.n); else if (!onMaj) parts.push(best.full); else if (best && bd < 70) parts.push('نبش ' + best.full);
  return { short, full: parts.join('، '), district: dist.n, major: maj.n };
}

/* ---------------- DOM refs ---------------- */
const phone = $('#phone'), home = $('#home'), homeDim = $('#homeDim'), modal = $('#modal'), mapWrap = $('#mapWrap'), world = $('#world'), pinsL = $('#pins'), mapDim = $('#mapDim');
const sheet = $('#sheet'), sheetBg = $('#sheetBg'), dock = $('#dock'), cta = $('#cta'), ctaL = $('#ctaL');
const cpin = $('#cpin'), cpBody = $('#cpBody'), cpShadow = $('#cpShadow'), cpX = $('#cpX'), cpRing = $('#cpRing'), cpIc = $('#cpIc');
const cTitle = $('#cTitle'), bubble = $('#bubble'), bubbleT = $('#bubbleT'), cpPill = $('#cpPill'), cpT = $('#cpT');
const selLEl = $('#selL'), sEl = $('#search'), fabBg = $('#fabBg'), gpsCard = $('#gpsCard'), gpsT = $('#gpsT');
let JAM = /[?&]gps=off/.test(location.search);
const itemsL = $('#items'), lh = $('#lh'), pb = $('#pb'), pic = $('#pic'), ptEl = $('#pt'), psEl = $('#ps'), addRow = $('#addRow'), chipFade = $('#chipFade'), cnt = $('#cnt');
const locBtn = $('#locBtn'), hintEl = $('#hint'), toastEl = $('#toast'), formL = $('#formL');

/* ---------------- geometry ---------------- */
let W = 390, H = 844, SC = 1;
const DOCK = 90, NAVB = 116, TT = 34, CTA_DROP = 64, CH_TOP = 110 + TT, CARD_H = 44, CHIP_G = 6, ROW_TOP = 104, ROW_H = 76, ROW_P = 76, Z0 = .7, ZMIN = .5, ZMAX = 2.4;
const colY = () => H - 72 - (ITEMS.length ? CH_TOP + CARD_H + 24 : 42 + TT + 52 + 16);   // no chips → search sits 16px above the CTA
let YCOL = 590, YEXP = 124, YFORM = 284, BAR_TOP = 772, CW = 374;
let SB = 0, PHONE_R = 48, IS_MOB = false;   // home-indicator inset on phones; the frame's corner radius (concentric with the 40px card at 8px)
function safeBottom() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;bottom:0;height:0;padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(d); const v = parseFloat(getComputedStyle(d).paddingBottom) || 0; d.remove(); return v; }
function fit() {
  fit.wasExp = !!(S && sy.t === YEXP);
  if (typeof fabBg !== 'undefined') { fabBg.style.top = ''; fabBg.style.transform = ''; fabBg.style.__c = {}; }   /* phone ⇄ desktop switch moves it differently */
  const mob = innerWidth <= 600; IS_MOB = mob;
  document.body.classList.toggle('mob', mob);
  if (mob) { SC = 1; phone.style.transform = 'none'; phone.style.height = ''; W = phone.clientWidth; H = phone.clientHeight; }
  else { W = 390; H = Math.round(Math.max(560, Math.min(932, innerHeight - 48))); SC = 1; phone.style.height = H + 'px'; phone.style.transform = 'translate(-50%,-50%)'; }
  SB = mob ? safeBottom() : 0; phone.style.setProperty('--sb', SB + 'px'); PHONE_R = mob ? 0 : 48;
  BAR_TOP = H - 72 - SB; YCOL = colY(); YEXP = 124; YFORM = formY(); CW = W - 16;
  if (S && S.mode === 'select' && !S.anim && !sg) sy.snap(fit.wasExp ? YEXP : YCOL);
  if (S && S.mode === 'form') sy.snap(YFORM);
}
let YEXP_prev = 112;
const pt = e => { const r = phone.getBoundingClientRect(); return { x: (e.clientX - r.left) / SC, y: (e.clientY - r.top) / SC }; };
const rel = el => { const r = el.getBoundingClientRect(), p = phone.getBoundingClientRect(); return { l: (r.left - p.left) / SC, t: (r.top - p.top) / SC, r: (r.right - p.left) / SC, b: (r.bottom - p.top) / SC, w: r.width / SC, h: r.height / SC }; };

/* ---------------- springs & tweens ---------------- */
class Spring {
  constructor(x, k = 260, c = 28) { this.x = x; this.t = x; this.v = 0; this.k = k; this.c = c; }
  set(t, k, c, v) { this.t = t; if (k) this.k = k; if (c) this.c = c; if (v !== undefined) this.v = v; return this; }
  snap(x) { this.x = this.t = x; this.v = 0; return this; }
  step(dt) {
    if (this.v === 0 && this.x === this.t) return;
    const n = Math.max(1, Math.ceil(dt / .004)), h = dt / n;
    for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.t) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
    if (Math.abs(this.v) < .002 && Math.abs(this.x - this.t) < .002) { this.x = this.t; this.v = 0; }
  }
}
const SPRINGS = [];
const spr = (x, k, c) => { const s = new Spring(x, k, c); SPRINGS.push(s); return s; };
const sy = spr(900, 380, 36);       // sheet top
let ringT0 = -1e9;                   // landing ring: driven by frame() — starting a CSS animation here re-layered the card above it (one-frame flash)
const lift = spr(0, 520, 34);       // center pin lift (1 = 16px)
const jamS = spr(0, 260, 24);
const lsS = spr(0, 240, 30);        // list scroll spring: momentum after a flick, soft return from the ends
const kbL = spr(0, 300, 30);         // details form: how far the CTA/sheet ride up above the in-app keyboard       // GPS banner behind the card top (0 hidden → 1 out)
const bs = spr(0, 420, 30);         // bubble presence
const ctaV = spr(1, 300, 30);
const pillS = spr(0, 220, 30);      // pin head: circle (0) ⇄ capsule with the label (1) — critically damped: a plain ease, no bounce
const csS = spr(0, 260, 30);        // chip row scroll (RTL, + reveals items to the left)
const formS = spr(0, 210, 27);      // form presence
let ls = 0;                         // list scroll when expanded (follows lsS unless a finger holds it)
const TW = [];
const tween = (dur, fn, ease = EO, done, delay = 0) => { const t = { t0: performance.now() + delay, dur, fn, ease, done }; TW.push(t); return t; };
const killTween = t => { const i = TW.indexOf(t); if (i >= 0) TW.splice(i, 1); };

/* ---------------- state ---------------- */
const INIT = () => ([
  { id: 1, kind: 'home', title: 'خانه', u: 604, v: 1132, plate: '12', floor: '2', unit: '4' },
  { id: 2, kind: 'work', title: 'محل کار', u: 1268, v: 638, plate: '86', unit: '' },
  { id: 4, kind: 'gym', title: 'باشگاه', u: 302, v: 1418, plate: '31', unit: '' },
  { id: 3, kind: 'star', title: 'خانه مامان', u: 1662, v: 1498, plate: '7', floor: '1', unit: '2' },
]);
// previous delivery addresses that were never saved ("history")
const INIT_HIST = () => ([
  { id: 101, type: 'hist', u: 1176, v: 1386, plate: '5', unit: '1', when: 'دیروز' },
  { id: 104, type: 'hist', u: 1096, v: 772, plate: '23', unit: '3', when: '۲ روز پیش' },
  { id: 102, type: 'hist', u: 1902, v: 984, plate: '19', unit: '', when: '۵ روز پیش' },
  { id: 105, type: 'hist', u: 1452, v: 548, plate: '9', unit: '', when: 'هفته پیش' },
  { id: 106, type: 'hist', u: 1388, v: 880, plate: '61', unit: '5', when: '۲ هفته پیش' },
  { id: 103, type: 'hist', u: 704, v: 424, plate: '44', unit: '8', when: '۳ هفته پیش' },
  { id: 107, type: 'hist', u: 2620, v: 2380, plate: '14', unit: '2', when: 'ماه پیش' },
  { id: 108, type: 'hist', u: -260, v: -300, plate: '3', unit: '', when: '۲ ماه پیش' },
  { id: 109, type: 'hist', u: 3300, v: 760, plate: '27', unit: '6', when: '۳ ماه پیش' },
  { id: 110, type: 'hist', u: -700, v: 2100, plate: '52', unit: '', when: '۴ ماه پیش' },
]);
const USER = (() => { const [x, y] = toW(968, 1328); return { x, y }; })();
let ADDR = [], HIST = [];
const byOrd = (a, b) => (a.ord || 0) - (b.ord || 0);
const ALL = () => ADDR.concat(HIST).sort(byOrd);   // one user-defined order across saved + history (set in «آدرس‌های من»)
const topOrd = () => ADDR.concat(HIST).reduce((m, a) => Math.min(m, a.ord || 0), 0) - 1;
const isHist = a => a && a.type === 'hist';
const iconOf = a => isHist(a) ? (a.when ? 'histO' : 'pinO') : (KINDS[a.kind] || KINDS.star).ic;
// on the map: saved addresses + places delivered to before; an untitled, unsaved, never-delivered point is not shown
const onMap = a => !isHist(a) || !!a.when;
let S = null;
const cam = { x: 1200, y: 1200, z: Z0 };
const zBase = () => JAM ? Z0 * 1.35 : Z0;   // GPS jammed → start a little closer
const fuOf = (floor, unit) => [floor ? 'طبقه ' + fa(floor) : '', unit ? 'واحد ' + fa(unit) : ''].filter(Boolean).join('، ');   // «طبقه ۲، واحد ۴» in the address line
const lineOf = (street, plate, fu) => street + '، پلاک ' + fa(plate) + (fu ? '، ' + fu : '');
function prepAddr(a) {
  [a.x, a.y] = toW(a.u, a.v); const g = geocode(a.x, a.y); a.street = g.full; a.dist = g.district;
  if (isHist(a)) a.title = g.short;
  if (a.fu == null) a.fu = fuOf(a.floor, a.unit);
  a.line = lineOf(a.street, a.plate, a.fu); return a;
}

/* ---------------- items (chip ⇄ row): saved, then history ---------------- */
const mctx = document.createElement('canvas').getContext('2d');
const measure = (t, f = '500 13px Digikala') => { mctx.font = f; return Math.ceil(mctx.measureText(t).width); };
const distOf = a => a.dist || (a.dist = geocode(a.x, a.y).district);          // short summary: the neighbourhood
const chipW = a => Math.max(80, measure(a.title, '500 15px Digikala') + measure(` (${distOf(a)})`, '400 15px Digikala') + 58);   /* 8 + icon 24 + 8 | text | 8 + 8, plus the border */
let ITEMS = [];
const nS = () => ADDR.length;
function buildItems(flip) {
  const old = new Map(ITEMS.map(it => [it.a.id, it]));
  itemsL.innerHTML = '';
  ITEMS = ALL().map(a => {
    const h = isHist(a);
    const el = document.createElement('div'); el.className = 'it' + (h ? ' hist' : ''); el.dataset.id = a.id;
    el.innerHTML = `<div class="it-act"></div><div class="it-hl"></div><div class="it-bg"></div><div class="it-dv"></div><div class="it-ic"><span class="it-icbg"></span><i data-ic="${iconOf(a)}"></i></div><div class="it-t"></div><div class="it-s"></div><div class="it-a"></div><button class="it-m" type="button" aria-label="گزینه‌ها" aria-haspopup="menu"><i data-ic="dots"></i></button>`;
    el.querySelector('.it-t').innerHTML = `<span class="tn"></span><span class="ts"></span>`; el.querySelector('.it-t .tn').textContent = a.title; el.querySelector('.it-t .ts').textContent = ` (${distOf(a)})`;
    el.querySelector('.it-a').textContent = h && a.when ? `آخرین ارسال ${a.when} · ${a.line}` : a.line;
    fillIcons(el); itemsL.appendChild(el);
    const o = old.get(a.id);
    const it = { a, h, el, bg: el.querySelector('.it-bg'), icw: el.querySelector('.it-ic'), icbg: el.querySelector('.it-icbg'), t: el.querySelector('.it-t'), ad: el.querySelector('.it-a'), ed: el.querySelector('.it-m'), sb: el.querySelector('.it-s'), ts: el.querySelector('.it-t .ts'), dv: el.querySelector('.it-dv'), gl: el.querySelector('.it-ic i'),
      w: chipW(a), ox: spr(0, 300, 30), oy: spr(0, 300, 30), sc: spr(1, 420, 20), pr: spr(1, 600, 28), last: o ? o.last : null, born: !o && flip };
    if (flip && o && o.last) it.flipFrom = o.last;
    el.addEventListener('click', e => { const idx = ALL().indexOf(a); if (e.target.closest('.it-m')) { e.stopPropagation(); openRowMenu(it, idx); return; } if (rowMenu.classList.contains('on')) { closeRowMenu(); return; } pickSaved(idx); });
    el.addEventListener('pointerdown', () => { if (curP() > .5) el.classList.add('down'); else it.pr.set(.96); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => { it.pr.set(1); el.classList.remove('down'); }));
    return it;
  });
  cnt.textContent = fa(ADDR.length + HIST.length);
  if (window.__mgrChip) itemsL.appendChild(window.__mgrChip);
  { const y = colY(); if (y !== YCOL) { const was = YCOL; YCOL = y; if (S && S.mode === 'select' && Math.abs(sy.t - was) < 1) sy.set(YCOL, 300, 32); } }   // innerHTML reset above removed it
  if (window.__MG && window.__MG.open && !window.__MG.drag) renderMgr();
  if (window.__sendAsk) window.__sendAsk();
  if (flip) { const p = curP(); ITEMS.forEach((it, i) => { const r = rectFor(i, p); if (it.flipFrom) { it.ox.snap(it.flipFrom.x - r.x); it.oy.snap(it.flipFrom.y - r.y); it.ox.set(0); it.oy.set(0); } if (it.born) { it.sc.snap(.35); it.sc.set(1, 380, 16); } }); }
  old.forEach(o => { [o.ox, o.oy, o.sc, o.pr].forEach(s => { const k = SPRINGS.indexOf(s); if (k >= 0) SPRINGS.splice(k, 1); }); });
}
const chipAcc = i => { let acc = 0; for (let j = 0; j < i; j++) acc += ITEMS[j].w + CHIP_G; return acc; };
const chipsTotal = () => { const n = Math.min(ITEMS.length, CHIP_MAX); return n ? chipAcc(n - 1) + ITEMS[n - 1].w : 0; };
const MGR_T = 'آدرس‌های من';
const CHIP_MAX = 5;   /* the card (and the search) show at most 5 address chips; «آدرس‌های من» has them all */
const mgrW = () => measure(MGR_T, '500 15px Digikala') + 20 + 8 + 32 + 2;
const hasMgr = () => ADDR.length > 0;   // nothing saved → no manage chip
const maxCS = () => Math.max(0, chipsTotal() + (hasMgr() ? CHIP_G + mgrW() : 0) - (CW - 24));
const addRowY = () => ROW_TOP + ITEMS.length * ROW_P;
// chips ⇄ list is a state swap with choreographed pops (S.lm flips at a drag threshold, S.lmT = when):
//   → list:  the search pops out and the title pops in; the chips pop out right→left, then the rows rise in from below, top first.
//   → chips: the rows drop out bottom-up, the title pops out, the search and the chips pop back in.
const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const eOut = t => 1 - Math.pow(1 - t, 3);                                       // cubic out
const eExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);                        // expo out — the rows' rise
const eBack = (t, c = 1.45) => 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);   // gentle overshoot — the pops
const lmT = () => performance.now() - (S && S.lmT != null ? S.lmT : -1e9);
function chipRect(i) { const it = ITEMS[i]; return { x: CW - 12 - chipAcc(i) + csS.x - it.w, y: CH_TOP, w: it.w, h: CARD_H }; }
function rowRect(i) { return { x: 12, y: ROW_TOP + i * ROW_P - ls, w: CW - 24, h: ROW_H }; }
function rectFor(i) {
  const n = ITEMS.length, T = lmT();
  if (S && S.lm) {
    const a = cl01((T - i * 10) / 110);                                          // chip pops out (fast)
    const b = cl01((T - 40 - i * 32) / 440), k = eExpo(b);                      // row rises from below, overlapping
    if (a < 1 && b <= 0) { const r = chipRect(i); return { ...r, q: 0, e: 0, f: 1 - eOut(a), s: 1 - .3 * eOut(a), dy: 0 }; }
    return { ...rowRect(i), q: 1, e: 1, f: cl01(b * 2.4), s: 1, dy: (1 - k) * 56 };
  }
  const a = cl01((T - (n - 1 - i) * 6) / 100);                                   // row drops out (fast)
  const b = cl01((T - 50 - i * 22) / 380);                                       // chip pops in, overlapping
  if (a < 1 && b <= 0) { const r = rowRect(i); return { ...r, q: 1, e: 1, f: 1 - eOut(a), s: 1, dy: eOut(a) * 14 }; }
  return { ...chipRect(i), q: 0, e: 0, f: i < CHIP_MAX ? cl01(b * 2.4) : 0, s: .7 + .3 * eBack(b), dy: 0 };
}
function curP() { if (!S) return 0; if (S.mode === 'form') return S.pHold || 0; if (S.mode !== 'select' || S.fromForm) return 0; return clamp((YCOL - sy.x) / (YCOL - YEXP), 0, 1); }

/* ---------------- saved + history pins on the map (no vendors) ---------------- */
const pinSVG = (grad) => `<svg width="36" height="47.74" viewBox="0 0 36 47.7433" fill="none"><path fill="url(#${grad})" filter="url(#gpinIn)" d="M36 17.9965C36 26.276 30.4053 33.2581 22.7782 35.3505C21.6083 35.673 20.5658 36.3555 19.8759 37.3604L18.5335 39.3178C18.2785 39.6928 17.7235 39.6928 17.461 39.3178L16.1786 37.4504C15.4811 36.4305 14.4537 35.688 13.2613 35.358C5.0192 33.1231 -0.875472 25.1586 0.106974 16.0016C1.00692 7.72203 7.64406 1.0474 15.9236 0.117451C26.7905 -1.10498 36 7.37705 36 18.004V17.9965Z"/><ellipse cx="18" cy="43.46" rx="6.86" ry="1.29" fill="url(#gpinSh)"/></svg>`;
let SPINS = [], STPINS = [];
function buildPins() {
  pinsL.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gpin" x1="18" y1="0" x2="18" y2="39.6" gradientUnits="userSpaceOnUse"><stop stop-color="#717374"/><stop offset="1" stop-color="#404449"/></linearGradient><linearGradient id="gpinS" x1="18" y1="0" x2="18" y2="39.6" gradientUnits="userSpaceOnUse"><stop stop-color="#A3A6A8"/><stop offset="1" stop-color="#7C8086"/></linearGradient><radialGradient id="gpinSh" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(18 43.46) scale(6.86 1.29)"><stop stop-opacity=".3"/><stop offset="1" stop-opacity="0"/></radialGradient><filter id="gpinIn" x="0" y="-2" width="36" height="43.6" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="b"/><feBlend in="SourceGraphic" in2="b" result="s"/><feColorMatrix in="SourceAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="h"/><feOffset dy="2"/><feGaussianBlur stdDeviation="4"/><feComposite in2="h" operator="arithmetic" k2="-1" k3="1"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.3 0"/><feBlend in2="s" result="e1"/><feColorMatrix in="SourceAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="h2"/><feOffset dy="-2"/><feGaussianBlur stdDeviation="4"/><feComposite in2="h2" operator="arithmetic" k2="-1" k3="1"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.3 0"/><feBlend in2="e1"/></filter></defs></svg>`;
  const ud = document.createElement('div'); ud.className = 'udot' + (JAM ? ' jam' : ''); pinsL.appendChild(ud); STPINS = [{ el: ud, x: USER.x, y: USER.y, s: 1 }];
  SPINS = ALL().filter(onMap).map(a => { const el = document.createElement('div'); el.className = 'spin'; el.innerHTML = pinSVG('gpin') + `<span class="ico">${ic(pinGlyph(iconOf(a)))}</span>`; el.dataset.id = a.id; el.title = a.title; pinsL.appendChild(el); return { el, a, s: 1 }; });
}

/* ---------------- center pin icon / bubble text ---------------- */
const PIN_ICONS = ['home', 'work', 'heart', 'star', 'gym', 'histO'];
cpIc.innerHTML = '<span class="dot"></span>' + PIN_ICONS.map(k => `<i data-ic="${k}" data-k="${k}" class="off"></i>`).join('');
fillIcons(cpIc);
function setPinIcon(k) { k = pinGlyph(k); if (!PIN_ICONS.includes(k)) k = ''; cpIc.querySelector('.dot').classList.toggle('off', !!k); cpIc.querySelectorAll('i').forEach(e => e.classList.toggle('off', e.dataset.k !== k)); }
const bIc = bubble.querySelector('.bolt');
function setBubble() {
  const g = S.geo; if (!g) return;
  const a = S.sel >= 0 ? ALL()[S.sel] : null, k = a ? iconOf(a) : 'pin';
  if (bIc.dataset.k !== k) { bIc.dataset.k = k; bIc.innerHTML = ic(k); }
  bubble.classList.toggle('hist', isHist(a));
  const name = a ? a.title : g.short;   /* the label lives inside the pin: «ارسال به خانه» / «ارسال به خیابان …» (named like a past delivery) */
  bubbleT.textContent = 'ارسال به ' + name;
  const hintOnly = !!S.panHint; cpin.classList.toggle('hint', hintOnly);   /* before the first pan: a black pin with only «برای تغییر محل، نقشه را بکشید» */
  const glyph = !!a && !hintOnly; S.pillDot = !glyph;   /* no glyph → the dot gives way to the text */
  cpT.innerHTML = '';
  if (hintOnly) { cpT.textContent = PAN_HINT; S.pillW = 28 + Math.min(220, measure(PAN_HINT, '500 13px Digikala')); }
  else { cpT.append('ارسال به '); const bb = document.createElement('b'); bb.textContent = name; cpT.append(bb); S.pillW = (glyph ? 50 : 28) + Math.min(220, measure('ارسال به ') + measure(name, '700 13px Digikala')); }
  cpT.style.right = (glyph ? 36 : 14) + 'px';
}

/* ---------------- pin block (collapsed sheet) & CTA ---------------- */
let picKey = '';
function setPic(k, grey) {
  pic.classList.toggle('grey', !!grey);
  if (picKey === k) return; picKey = k;
  const old = pic.querySelector('i'); if (old) { old.style.opacity = '0'; old.style.transform = 'scale(.4)'; setTimeout(() => old.remove(), 260); }
  const n = document.createElement('i'); n.dataset.ic = k; n.innerHTML = ic(k); n.style.opacity = '0'; n.style.transform = 'scale(.4)'; pic.appendChild(n);
  requestAnimationFrame(() => requestAnimationFrame(() => { n.style.opacity = ''; n.style.transform = ''; }));
}
function updatePB() {
  const g = S.geo; const a = S.sel >= 0 ? ALL()[S.sel] : null;
  pb.classList.toggle('loading', !g || S.moving || S.geoPending);
  if (!g) return;
  ptEl.textContent = a ? a.line : g.full;
}
let ctaCur = '';
function setCta(label, enabled) {
  cta.classList.toggle('dis', !enabled);
  if (label === ctaCur && !setCta.instant) return; ctaCur = label;
  if (setCta.instant) { clearTimeout(setCta.t); ctaL.textContent = label; ctaL.style.transition = 'none'; ctaL.style.opacity = ''; ctaL.style.transform = ''; void ctaL.offsetWidth; ctaL.style.transition = ''; return; }
  ctaL.style.opacity = '0'; ctaL.style.transform = 'translateY(6px)';
  clearTimeout(setCta.t); setCta.t = setTimeout(() => { ctaL.textContent = label; ctaL.style.transition = 'none'; ctaL.style.transform = 'translateY(-6px)'; void ctaL.offsetWidth; ctaL.style.transition = ''; ctaL.style.opacity = ''; ctaL.style.transform = ''; }, 140);
}
function ctaState() {
  if (!S) return;
  if (S.mode === 'form') { setCta(S.formKind === 'edit' ? 'ذخیره تغییرات' : 'تایید آدرس', true); return; }
  if (S.list) { setCta('افزودن آدرس جدید', true); return; }
  const busy = S.moving || S.geoPending || !S.geo;
  setCta('تایید آدرس', !busy);
}

/* ---------------- toast / hint ---------------- */
const toastAct = $('#toastAct');
function toast(t, ms = 2200, act) {
  $('#toastT').textContent = t; toastEl.classList.add('on');
  toastAct.style.display = act ? '' : 'none'; toastEl.classList.toggle('has-act', !!act);
  toastAct.onclick = act ? () => { toastEl.classList.remove('on'); act.fn(); } : null; if (act) toastAct.textContent = act.label;
  clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('on'), ms);
}
const PAN_HINT = 'برای تغییر محل، نقشه را بکشید';   // stays up until the first pan
function hint(t, ms = 2600) { hintEl.textContent = t; hintEl.classList.add('on'); clearTimeout(hint.t); if (ms === Infinity) return; hint.t = setTimeout(() => hintEl.classList.remove('on'), ms); }

/* ---------------- camera ---------------- */
let fly = null, zt = null, inert = null;
const anchorY = () => (NAVB + Math.min(sy.x, YCOL) - (JAM ? 46 : 0)) / 2 + 30;
function stopCam() { fly = null; zt = null; inert = null; }
function flyTo(x, y, z1, dur, cb, keepSel) {
  const d = Math.hypot(x - cam.x, y - cam.y) * cam.z;
  if (dur == null) dur = clamp(380 + d * .55, 380, 1100);
  fly = { x0: cam.x, y0: cam.y, z0: cam.z, x1: x, y1: y, z1: z1 || cam.z, t0: performance.now(), dur, cb, dip: clamp(d / 1800, 0, .38) };
  if (d > 6) { startMove(keepSel); panDone(); }   /* a chip / search / ⌖ pick counts as the first move too */
}
function zoomTo(z1, dur = 340) { zt = { z0: cam.z, z1: clamp(z1, ZMIN, ZMAX), t0: performance.now(), dur }; }
function panDone() { if (S && S.panHint) { S.panHint = false; setBubble(); } }   /* the hint lives in the pin's label (second line) until the first pan */
function startMove(silent) {
  if (!S.moving) { S.moving = true; lift.set(1, 520, 34); bs.set(0, 520, 40); }
  S.geoPending = false; clearTimeout(S.geoT);
  if (S.sel >= 0 && !silent) S.sel = -1;
  if (!silent) setPinIcon('');
  pb.classList.add('loading'); ctaState();
}
function settle() {
  inert = null;
  // magnetic snap to a saved address nearby
  let bi = -1, bd = 52;
  ALL().forEach((a, i) => { if (!onMap(a)) return; const d = Math.hypot(a.x - cam.x, a.y - cam.y) * cam.z; if (d < bd) { bd = d; bi = i; } });
  if (bi >= 0 && bd > .5) { const a = ALL()[bi]; fly = { x0: cam.x, y0: cam.y, z0: cam.z, x1: a.x, y1: a.y, z1: cam.z, t0: performance.now(), dur: 260, dip: 0, cb: () => land(bi) }; return; }
  land(bi);
}
function land(idx) {
  S.moving = false; S.sel = idx;
  lift.set(0, 980, 33);   /* light drop: quick, one small bounce */
  ringT0 = performance.now();
  S.geoPending = true; pb.classList.add('loading'); ctaState();
  setPinIcon(idx >= 0 ? iconOf(ALL()[idx]) : '');
  if (idx >= 0) formFollow(idx); else if (S.mode === 'form') $('#tfAddr').classList.add('busy');
  clearTimeout(S.geoT);
  S.geoT = setTimeout(() => {
    S.geoPending = false; S.geo = geocode(cam.x, cam.y);
    setBubble(); bs.set(1, 380, 17); updatePB(); ctaState();
    if (S.mode === 'form') { $('#tfAddr').classList.remove('busy'); if (idx < 0) formFollow(-1); }
    if (S.mode === 'form') $('#fSub').textContent = fSubFor(S.geo);
  }, idx >= 0 ? 160 : 420);
  if (idx >= 0) ensureChipVisible(idx);
}
function ensureChipVisible(i) {
  if (!ITEMS[i]) return; const acc = chipAcc(i);
  const w = ITEMS[i].w, right = CW - 12 - acc + csS.t, left = right - w;
  if (left < 12) csS.set(clamp(csS.t + (12 - left) + 24, 0, maxCS()), 220, 28);
  else if (right > CW - 12) csS.set(clamp(csS.t - (right - (CW - 12)) - 24, 0, maxCS()), 220, 28);
}
const pickSaved = i => FEAT.quickChip ? quickPick(i) : selectSaved(i);
function quickPick(i) {   /* FEAT.quickChip: the chip is the decision — the picker closes straight away, the map catches up while it's hidden */
  if (i < 0 || S.mode !== 'select' || S.busy) return;
  const a = ALL()[i]; S.sel = i; setPinIcon(iconOf(a)); ensureChipVisible(i);
  S.afterClose = () => { stopCam(); cam.x = a.x; cam.y = a.y; cam.z = Math.max(cam.z, zBase()); S.moving = false; S.geoPending = false; clearTimeout(S.geoT); S.geo = geocode(a.x, a.y); S.sel = ALL().indexOf(a); panDone(); setPinIcon(iconOf(a)); setBubble(); bs.snap(1); updatePB(); ctaState(); };
  S.busy = true; setTimeout(() => { S.busy = false; closeModal(a); }, 140);   /* a beat for the chip's press to read */
}
/* chips scrolled by hand drift back to the start after 5 s untouched */
const CHIP_RESET_MS = 5000;
function armChipReset() {
  clearTimeout(armChipReset.t);
  armChipReset.t = setTimeout(() => {
    if (!S || S.mode !== 'select' || sg || S.busy || curP() > .05 || sEl.classList.contains('on')) { if (S && S.mode === 'select' && csS.t > 0) armChipReset(); return; }   /* busy now → try again later */
    const i = S.sel, keep = i >= 0 && i < Math.min(ITEMS.length, CHIP_MAX) ? Math.max(0, chipAcc(i) + ITEMS[i].w + 24 - CW) : 0;   /* …but never past the selected chip */
    if (csS.t > keep) csS.set(keep, 140, 24);   /* a soft glide home, no bounce */
  }, CHIP_RESET_MS);
}
function selectSaved(i) {
  if (i < 0 || S.mode !== 'select' || S.busy) return;
  const a = ALL()[i]; const p = curP();
  S.sel = i; setPinIcon(iconOf(a)); ensureChipVisible(i);
  if (p > .3) { sy.set(YCOL, 300, 32); lsS.set(0, 260, 32); }
  const z = Math.max(cam.z, zBase());
  if (Math.hypot(a.x - cam.x, a.y - cam.y) < .5) { panDone(); land(i); return; }   /* picking the chip already under the pin is still a choice: it ends the hint and lets the CTA in */
  flyTo(a.x, a.y, z, null, () => land(i), true);
}

/* ---------------- map gestures ---------------- */
const ptrs = new Map(); let mg = null;
mapWrap.addEventListener('pointerdown', e => {
  if (!S || S.mode === 'closed' || S.busy || curP() > .5) return;
  e.preventDefault(); mapWrap.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, pt(e));
  fly = null; zt = null; inert = null;
  if (ptrs.size === 1) { const p = pt(e); mg = { x0: p.x, y0: p.y, lx: p.x, ly: p.y, lt: performance.now(), moved: false, vx: 0, vy: 0, target: e.target }; }
  else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; mg.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; mg.moved = true; startMove(); panDone(); }
  mapWrap.classList.add('grabbing');
});
mapWrap.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !mg) return;
  const p = pt(e); ptrs.set(e.pointerId, p);
  if (ptrs.size >= 2 && mg.pinch) { const [a, b] = [...ptrs.values()]; cam.z = clamp(mg.pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / mg.pinch.d, ZMIN, ZMAX); return; }
  const now = performance.now(), dx = p.x - mg.lx, dy = p.y - mg.ly, dt = Math.max(1, now - mg.lt);
  if (!mg.moved && Math.hypot(p.x - mg.x0, p.y - mg.y0) > 4) { mg.moved = true; startMove(); panDone(); }
  if (mg.moved) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; mg.vx = mg.vx * .6 + (dx / dt) * .4; mg.vy = mg.vy * .6 + (dy / dt) * .4; }
  mg.lx = p.x; mg.ly = p.y; mg.lt = now;
});
const mapUp = e => {
  if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
  if (ptrs.size > 0) { if (mg) { const q = [...ptrs.values()][0]; mg.lx = q.x; mg.ly = q.y; mg.pinch = null; } return; }
  mapWrap.classList.remove('grabbing');
  if (!mg) return;
  const g = mg; mg = null;
  if (g.moved) {
    const age = performance.now() - g.lt;
    if (age < 70 && Math.hypot(g.vx, g.vy) > .08) inert = { vx: g.vx, vy: g.vy };
    else settle();
  } else {
    const sp = g.target.closest && g.target.closest('.spin');
    if (sp && S.mode === 'select') { selectSaved(ALL().findIndex(a => a.id == sp.dataset.id)); return; }
    if (S.mode === 'form' || S.mode === 'select') { const ay = anchorY(); const wx = cam.x + (g.x0 - W / 2) / cam.z, wy = cam.y + (g.y0 - ay) / cam.z; flyTo(wx, wy, cam.z, 360, () => settle()); }
  }
};
mapWrap.addEventListener('pointerup', mapUp); mapWrap.addEventListener('pointercancel', mapUp);
mapWrap.addEventListener('wheel', e => {
  if (!S || S.mode === 'closed' || curP() > .5) return; e.preventDefault();
  const k = e.ctrlKey ? .012 : .0022; cam.z = clamp(cam.z * Math.exp(-e.deltaY * k), ZMIN, ZMAX); zt = null;
  liveUntil = performance.now() + 260;
}, { passive: false });
mapWrap.addEventListener('dblclick', e => { if (!S || S.mode === 'closed') return; zoomTo(cam.z * 1.6); });

/* ---------------- sheet gestures (drag / wheel) ---------------- */
let sg = null;
const listMax = () => { const end = addRowY() + 56; return Math.max(0, end + 14 - (BAR_TOP - 12 - YEXP)); };
const rub = (x, d = 120) => d * (1 - 1 / (x / d + 1));
function sheetDown(e) {
  if (!S || S.busy) return;
  if (e.target.closest('input')) return;
  const p = pt(e);
  if (S.mode === 'form') {            // drag the grabber down to leave the form
    if (p.y - sy.x > 40) return;
    sg = { form: true, x0: p.x, y0: p.y, sy0: sy.x, axis: 'y', lt: performance.now(), lx: p.x, ly: p.y, vx: 0, vy: 0 };
  } else if (S.mode === 'select') {
    clearTimeout(armChipReset.t); sg = { x0: p.x, y0: p.y, sy0: sy.x, cs0: csS.x, ls0: ls, axis: null, lt: performance.now(), lx: p.x, ly: p.y, vx: 0, vy: 0, onChips: curP() < .15 && (p.y - sy.x - (S.cd || 0)) > CH_TOP - 8 && (p.y - sy.x - (S.cd || 0)) < CH_TOP + CARD_H + 8 };   /* S.cd: the card sits lower while the CTA is away */
  } else return;
  window.addEventListener('pointermove', sMove); window.addEventListener('pointerup', sUp); window.addEventListener('pointercancel', sUp);
}
sheet.addEventListener('pointerdown', sheetDown);
function sMove(e) {
  if (!sg) return; const p = pt(e), dx = p.x - sg.x0, dy = p.y - sg.y0, now = performance.now(), dt = Math.max(1, now - sg.lt);
  if (sg.form) { sg.vy = sg.vy * .6 + ((p.y - sg.ly) / dt) * .4; sg.ly = p.y; sg.lt = now; let t = sg.sy0 + dy; if (t < sg.sy0) t = sg.sy0 - rub(sg.sy0 - t, 50); sy.snap(t); S.dragged = Math.abs(dy) > 4; return; }
  if (!sg.axis) { if (Math.hypot(dx, dy) < 6) return; sg.axis = (Math.abs(dx) > Math.abs(dy) && sg.onChips) ? 'x' : 'y'; S.dragged = true; sy.snap(sy.x); csS.snap(csS.x); sg.x0 = p.x; sg.y0 = p.y; sg.lx = p.x; sg.ly = p.y; return; }
  sg.vx = sg.vx * .6 + ((p.x - sg.lx) / dt) * .4; sg.vy = sg.vy * .6 + ((p.y - sg.ly) / dt) * .4; sg.lx = p.x; sg.ly = p.y; sg.lt = now;
  if (sg.axis === 'x') { let v = sg.cs0 + dx; const m = maxCS(); if (v < 0) v = -rub(-v, 80); if (v > m) v = m + rub(v - m, 80); csS.snap(v); return; }
  let t = sg.sy0 + dy;
  if (!S.lm) {                                    // collapsed card: a short, resisted lift — letting go above the threshold opens the search
    if (t < YCOL) t = YCOL - rub(YCOL - t, 120); else if (t > YCOL) t = YCOL + rub(t - YCOL, 90);
    sy.snap(t); return;
  }
  if (sg.sy0 <= YEXP + 1) {
    const want = sg.ls0 - dy, lm = listMax();
    if (want >= 0) { ls = want > lm ? lm + rub(want - lm, 60) : want; t = YEXP; }
    else { ls = 0; t = YEXP - want; }
    lsS.snap(ls);
  }
  if (t < YEXP) t = YEXP - rub(YEXP - t, 90);
  if (t > YCOL) t = YCOL + rub(t - YCOL, 90);
  sy.snap(t);
}
function sUp() {
  window.removeEventListener('pointermove', sMove); window.removeEventListener('pointerup', sUp); window.removeEventListener('pointercancel', sUp);
  if (!sg) return; const g = sg; sg = null;
  setTimeout(() => S.dragged = false, 0);
  if (g.form) { if (sy.x - g.sy0 > 90 || g.vy > .45) closeForm(); else sy.set(YFORM, 320, 30); return; }
  if (!g.axis) return;
  if (g.axis === 'x') { const m = maxCS(); const proj = clamp(csS.x + g.vx * 260, 0, m); csS.set(proj, 120, 22); armChipReset(); return; }
  const v = g.vy, lm = listMax();
  if (!S.lm) { const go = (YCOL - sy.x > 26 && v < .25) || v < -.45; sy.set(YCOL, 380, 36, go ? 0 : v * 1000); if (go) openSearch(); return; }
  const proj = sy.x + v * 200;
  let target = proj < (YCOL + YEXP) / 2 ? YEXP : YCOL;
  if (v < -.35) target = YEXP; if (v > .35 && ls <= 0) target = YCOL;
  if (target === YCOL) lsS.set(0, 260, 32);
  else lsS.set(clamp(ls - v * 320, 0, lm), 170, 26);   /* momentum, then rest inside the list */
  sy.set(target, 380, 36, v * 1000);
}
sheet.addEventListener('click', e => { if (S && S.dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
let wAcc = 0;
sheet.addEventListener('wheel', e => {
  if (!S || S.mode !== 'select') return; e.preventDefault();
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { csS.snap(clamp(csS.x - e.deltaX, 0, maxCS())); armChipReset(); return; }
  const lm = listMax();
  if (!S.lm) {                                    // wheel / trackpad up → search
    wAcc += e.deltaY; sy.snap(clamp(sy.x - e.deltaY * .25, YCOL - 36, YCOL + 16));
    clearTimeout(sheet.wt); sheet.wt = setTimeout(() => { const go = wAcc > 30; wAcc = 0; sy.set(YCOL, 380, 34); if (go) openSearch(); }, 90);
    return;
  }
  if (sy.t === YEXP && Math.abs(sy.x - YEXP) < 2 && (e.deltaY > 0 ? lsS.t < lm : lsS.t > 0)) { lsS.set(clamp(lsS.t + e.deltaY, 0, lm), 300, 34); return; }
  wAcc += e.deltaY;
  sy.snap(clamp(sy.x - e.deltaY * .6, YEXP - 30, YCOL + 30));
  clearTimeout(sheet.wt); sheet.wt = setTimeout(() => { const t = Math.abs(wAcc) > 20 ? (wAcc > 0 ? YEXP : YCOL) : (sy.x < (YCOL + YEXP) / 2 ? YEXP : YCOL); if (t === YCOL) lsS.set(0, 260, 32); sy.set(t, 380, 34); wAcc = 0; }, 90);
}, { passive: false });

/* ---------------- buttons ---------------- */
cta.addEventListener('click', () => {
  if (!S || S.busy || cta.classList.contains('dis')) return;
  if (S.mode === 'form') { saveForm(); return; }
  if (S.list) { addNew(); return; }
  if (S.sel >= 0) { confirmSel(); return; }
  if (S.geo) openForm('new');
});
$('#navClose').addEventListener('click', () => { if (!S || S.busy) return; closeModal(null); });
$('#navBack').addEventListener('click', () => { if (S && S.mode === 'form' && !S.busy) closeForm(); });
locBtn.addEventListener('click', () => { if (!S || S.mode === 'closed') return; if (JAM) { gpsCard.classList.remove('pulse'); void gpsCard.offsetWidth; gpsCard.classList.add('pulse'); hint('تا رفع اختلال، محل را روی نقشه یا با جستجو انتخاب کنید', 3000); return; } flyTo(USER.x, USER.y, Math.max(cam.z, 1.3), null, () => settle()); });
function addNew() { sy.set(YCOL, 300, 32); lsS.set(0, 260, 32); S.list = false; ctaState(); if (!JAM) flyTo(USER.x, USER.y, Math.max(cam.z, 1.2), null, () => settle()); setTimeout(() => hint('پین را روی محل دقیق قرار دهید'), 380); }
addRow.addEventListener('click', addNew);

/* ---------------- open / close ---------------- */
const addrBtn = $('#addrBtn');
// ---- home = the Digikala Jet home prototype (bitarafsajad/dk-prototyping · jet-home), packed into one string by build.py.
// Its «تحویل به …» button opens our address picker; the picked title is written back into it.
const homeFrame = $('#homeFrame');
const HOME_HTML = __HOME__;
/* The home talks to us by postMessage only. Hosts that serve the page sandboxed (CSP sandbox → opaque origin, e.g. doclib)
   make the srcdoc iframe cross-origin, so reaching into its DOM silently fails — that is why the picker didn't open there.
   A small bridge script is injected into the home's <head>: it intercepts «تحویل به», reports the button's rect,
   and writes / rolls our title into the home's address slot. */
const HOME_BRIDGE = `<script>(function(){
var SEL='.sh__locBtn, .home__loc', TXT='.sh__addressText, .home__locPlace', title=null;
var ask=null,aqBusy=0,aqEl=null,PIN='<svg class="aq__pin" viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2.00122C16.65 2.00122 20.5 5.72122 20.5 10.3212C20.5 12.6412 19.66 14.7912 18.27 16.6112C16.74 18.6212 14.85 20.3712 12.73 21.7512C12.24 22.0712 11.81 22.0912 11.27 21.7512C9.13 20.3712 7.25 18.6212 5.73 16.6112C4.34 14.7912 3.5 12.6312 3.5 10.3212C3.5 5.72122 7.34 2.00122 11.99 2.00122ZM11.99 7.78122C10.45 7.78122 9.19 9.05122 9.19 10.5812C9.19 12.1112 10.45 13.3312 11.99 13.3312C13.53 13.3312 14.8 12.1212 14.8 10.5812C14.8 9.04122 13.53 7.78122 11.99 7.78122Z"/></svg>',PEN='<svg class="aq__pen" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5394 20.1847C20.5394 20.6304 20.1698 21 19.724 21H13.1579C12.7122 21 12.3426 20.6304 12.3426 20.1847C12.3426 19.739 12.7122 19.3693 13.1579 19.3693H19.724C20.1698 19.3693 20.5394 19.739 20.5394 20.1847ZM15.0495 10.9986L9.58134 6.98718C9.44001 6.87847 9.23346 6.91109 9.12475 7.06328L4.26538 13.7925C3.7327 14.5535 3.45005 15.4666 3.46092 16.4015V18.3257C3.47179 18.3909 3.47179 18.4562 3.48266 18.5214C3.48266 18.5323 3.48266 18.554 3.48266 18.5649V18.978C3.49353 20.0325 4.50455 20.7934 5.51556 20.4999L6.1352 20.3151L7.9398 19.7824C8.9182 19.4998 9.76615 18.891 10.3423 18.0648L15.1147 11.4552C15.2234 11.3139 15.1908 11.1073 15.0386 10.9986H15.0495ZM16.0061 9.67234C16.1475 9.78105 16.354 9.74844 16.4627 9.59624L17.2998 8.43304C18.1369 7.29157 17.8868 5.69353 16.7454 4.86732L14.8538 3.4867C13.7232 2.66049 12.1143 2.91053 11.2881 4.05199L10.451 5.20433C10.3423 5.34565 10.3749 5.5522 10.5163 5.66091C11.462 6.35666 14.7125 8.73743 15.9953 9.68321L16.0061 9.67234Z"/></svg>';
/* «تحویل به …؟» card (state A): asked on every app start; a chip or the picker answers it and it folds into the usual «تحویل به» line (state B) */
document.documentElement.classList.add('ask');
(function(){var st=document.createElement('style');st.textContent='html.ask .sh__loc{visibility:hidden}html.ask .home__searchBlock{pointer-events:none}html.ask .sh__field,html.ask .sh:not(.is-collapsed) .sh__mic{pointer-events:auto}html.ask .home[data-mode=top] .home__headerBg{transform:translate3d(0,calc(var(--blk-y) + 76px - var(--safe-top) - 260px),0)!important}.aq{position:relative;margin:-52px 16px 0;height:136px;box-sizing:border-box;border-radius:16px;border:1px solid #e8e8e8;overflow:hidden;direction:rtl;font-family:Digikala,system-ui,sans-serif;background:linear-gradient(-30.93deg,#f5f5f5 32.57%,rgba(245,245,245,0) 84.86%),url(__HOMEMAP__) 0 -236.5px/358px auto no-repeat,#f5f5f5;box-shadow:inset 0 4px 8px #ffffffb3}.aq__mp{position:absolute;left:112px;top:12px;width:20px;height:22px;pointer-events:none;will-change:transform}.aq__mp svg{position:absolute;inset:0;width:20px;height:22px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.22))}.aq__ring{position:absolute;left:50%;top:100%;width:26px;height:10px;margin:-5px 0 0 -13px;border-radius:50%;border:1.5px solid #ed1944;box-sizing:border-box;opacity:0;will-change:transform,opacity;animation:aqRing 2.6s cubic-bezier(.2,.7,.3,1) .9s infinite}@keyframes aqRing{0%{transform:scale(.3);opacity:.7}70%{opacity:0}100%{transform:scale(1.7);opacity:0}}.aq__top{position:absolute;right:16px;left:16px;top:16px;height:44px;display:flex;align-items:center;gap:8px}.aq__pin{width:24px;height:24px;flex:none;color:#000}.aq__t{flex:1;min-width:0;font-weight:700;font-size:19px;line-height:30px;color:#000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}.aq__edit{all:unset;box-sizing:border-box;flex:none;width:44px;height:44px;border-radius:999px;background:#f5f5f5;border:1px solid #c0c3c4;box-shadow:inset 0 4px 8px #ffffffb3,0 4px 16px #0000001a;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;color:#000;transition:transform .15s}.aq__edit:active{transform:scale(.96)}.aq__pen{width:24px;height:24px}.aq__row{position:absolute;left:0;right:0;top:76px;height:60px;box-sizing:border-box;display:flex;gap:6px;padding:0 16px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 44px);mask-image:linear-gradient(to right,transparent 0,#000 44px)}.aq__row.end{-webkit-mask-image:none;mask-image:none}.aq__row::-webkit-scrollbar{display:none}.aq__chip{all:unset;box-sizing:border-box;flex:none;height:44px;min-width:80px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 16px 0 8px;border-radius:22px;background:#f5f5f5;border:1px solid #d6d6d6;font-weight:500;font-size:15px;line-height:24px;color:#000;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .2s,border-color .2s,color .2s}.aq__ic{width:24px;height:24px;flex:none;display:grid;place-items:center}.aq__ic svg{width:22px;height:22px;display:block}svg.ic-homeO{transform:scale(.9)}svg.ic-histO{transform:scale(.94)}svg.ic-starO{transform:scale(1.03)}svg.ic-workO,svg.ic-gymO{transform:scale(1.06)}.aq__ts{font-weight:400;color:#737373;transition:color .2s}.aq__chip:active{transform:scale(.97)}.aq__chip.on{background:#ed1944;border-color:#ed1944;color:#fff;box-shadow:0 4px 12px rgba(237,25,68,.28)}.aq__chip.on .aq__ts{color:#ffffffcc}';(document.head||document.documentElement).appendChild(st);})();
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function aq(){return aqEl;}
function place(el){el=el||aq();if(!el||!ask)return;var sp=document.querySelector('.home__spacer');if(sp&&el.previousElementSibling!==sp)sp.parentNode.insertBefore(el,sp.nextSibling);}
function build(){if(!ask)return;var el=aq();if(!el){el=aqEl=document.createElement('div');el.className='aq';el.__grow=1;el.addEventListener('click',onAq);}el.innerHTML='<span class="aq__mp"><span class="aq__ring"></span><svg viewBox="0 0 36 39.6"><defs><linearGradient id="aqR" x1="18" y1="0" x2="18" y2="39.6" gradientUnits="userSpaceOnUse"><stop stop-color="#F44468"/><stop offset="1" stop-color="#C8123A"/></linearGradient></defs><path fill="url(#aqR)" d="M36 17.9965C36 26.276 30.4053 33.2581 22.7782 35.3505C21.6083 35.673 20.5658 36.3555 19.8759 37.3604L18.5335 39.3178C18.2785 39.6928 17.7235 39.6928 17.461 39.3178L16.1786 37.4504C15.4811 36.4305 14.4537 35.688 13.2613 35.358C5.0192 33.1231 -0.875472 25.1586 0.106974 16.0016C1.00692 7.72203 7.64406 1.0474 15.9236 0.117451C26.7905 -1.10498 36 7.37705 36 18.004V17.9965Z"/><circle cx="18" cy="18" r="6.5" fill="#fff"/></svg></span><div class="aq__top">'+PIN+'<span class="aq__t">'+esc(ask.title)+'</span><button type="button" class="aq__edit" aria-label="انتخاب آدرس دیگر">'+PEN+'</button></div><div class="aq__row">'+ask.chips.map(function(c){return '<button type="button" class="aq__chip'+(c.id==ask.sel?' on':'')+'" data-id="'+c.id+'" style="width:'+(+c.w||0)+'px"><span class="aq__ic">'+c.icon+'</span><span><span class="aq__tn">'+esc(c.title)+'</span><span class="aq__ts"> ('+esc(c.dist)+')</span></span></button>';}).join('')+'</div>';place(el);var rw=el.querySelector('.aq__row');rw.addEventListener('scroll',rowEnd,{passive:true});rowEnd();chk();}
function rowEnd(){var r=aqEl&&aqEl.querySelector('.aq__row');if(r)r.classList.toggle('end',Math.abs(r.scrollLeft)>=r.scrollWidth-r.clientWidth-2);}
function enter(){var el=aq();if(!el||!el.animate)return;var E='cubic-bezier(.22,1,.36,1)',k=function(n,f,t,d,dur,ez){if(n)n.animate([f,t],{duration:dur||460,delay:d,easing:ez||E,fill:'backwards'});};if(el.__grow){el.__grow=0;el.animate([{height:'52px',opacity:0},{height:'136px',opacity:1}],{duration:460,easing:'cubic-bezier(.32,.72,0,1)',fill:'backwards'});}else k(el,{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'},0,420);k(el.querySelector('.aq__top'),{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'},90);var c=el.querySelectorAll('.aq__chip');for(var i=0;i<c.length&&i<4;i++)k(c[i],{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'},160+i*55);k(el.querySelector('.aq__mp'),{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'},320,520,'cubic-bezier(.34,1.4,.64,1)');}
function onAq(e){var c=e.target.closest('.aq__chip');if(c){if(aqBusy)return;aqBusy=1;var l=aq().querySelectorAll('.aq__chip');for(var i=0;i<l.length;i++)l[i].classList.toggle('on',l[i]===c);post({t:'pick',id:c.getAttribute('data-id')});return;}if(e.target.closest('.aq__edit'))post({t:'open',rect:rect()});}
function roll(){var l=document.querySelectorAll(TXT);for(var i=0;i<l.length;i++)if(l[i].animate)l[i].animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});}
function fold(delay,done){var el=aq();ask=null;if(!el){document.documentElement.classList.remove('ask');done&&done();return;}setTimeout(function(){var a=el.animate([{height:'136px',opacity:1},{height:'52px',opacity:0}],{duration:400,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'});a.onfinish=function(){el.remove();if(aqEl===el)aqEl=null;document.documentElement.classList.remove('ask');aqBusy=0;done&&done();post({t:'rect',rect:rect()});};},delay||0);}
function btn(){var l=document.querySelectorAll(SEL);for(var i=0;i<l.length;i++){var r=l[i].getBoundingClientRect();if(r.width&&r.height&&getComputedStyle(l[i]).visibility!=='hidden')return l[i];}return null;}
function rect(){var b=(ask&&aq())||btn();if(!b)return null;var r=b.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};}
function post(m){m.__addr=1;try{parent.postMessage(m,'*');}catch(e){}}
function apply(){place();if(title==null)return;var l=document.querySelectorAll(TXT);for(var i=0;i<l.length;i++)if(l[i].textContent!==title)l[i].textContent=title;}
function bump(d){var b=btn();if(b&&b.animate)b.animate([{transform:'scale(1)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:d||480,easing:'cubic-bezier(.34,1.56,.64,1)',delay:d?0:160});}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(SEL);if(!b)return;e.preventDefault();e.stopPropagation();post({t:'open',rect:rect()});},true);
new MutationObserver(apply).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
addEventListener('message',function(e){var d=e.data;if(!d||!d.__addr)return;
 if(d.t==='ask'){ask={title:d.title,chips:d.chips,sel:d.sel};aqBusy=0;document.documentElement.classList.add('ask');build();}
 else if(d.t==='noask'){fold(0);}
 else if(d.t==='askIn'){enter();}
 else if(d.t==='title'&&d.roll&&(ask||aq())){title=d.title;fold(d.delay||0,function(){apply();roll();var l=document.querySelectorAll('.sh__label');for(var i=0;i<l.length;i++)if(l[i].animate)l[i].animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});});}
 else if(d.t==='title'){title=d.title;apply();if(d.roll){var l=document.querySelectorAll(TXT);for(var i=0;i<l.length;i++)if(l[i].animate)l[i].animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});bump();}}
 else if(d.t==='bump')bump(d.dur);
 else if(d.t==='rect')post({t:'rect',rect:rect()});});
var rq=0;function rep(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;post({t:'rect',rect:rect()});});}
addEventListener('scroll',rep,{passive:true,capture:true});addEventListener('resize',rep);
addEventListener('load',function(){post({t:'ready'});rep();setTimeout(rep,600);});
var shown=false;function chk(){if(!shown&&(btn()||(aq()&&aq().isConnected))){shown=true;requestAnimationFrame(function(){requestAnimationFrame(function(){post({t:'shown'});});});}}new MutationObserver(chk).observe(document.documentElement,{childList:true,subtree:true});addEventListener('load',chk);
})();<\/script>`;
let homeTitle = 'محل کار', homeBtn = null;
let ASK = true;   /* the home asks «تحویل به …؟» on every app start (and from the stage's «Ask for address» button) until a chip or the picker answers */
const homeLabel = a => isHist(a) ? `${a.dist}، ${a.title}` : `${a.title}، ${a.dist}`;   /* «محل کار، پونک شمالی» · «پونک جنوبی، خیابان بهمن» */
function sendAsk() {
  const L = ALL().slice(0, CHIP_MAX), s0 = L[0];
  if (!s0) { ASK = false; toHome({ t: 'noask' }); return; }
  ASK = true; if (S.mode === 'closed') S.homeId = s0.id;   /* the suggestion is what the picker opens on */
  toHome({ t: 'ask', title: `تحویل به ${s0.title}؟`, sel: s0.id, chips: L.map(a => ({ id: a.id, title: a.title, dist: distOf(a), icon: ic(iconOf(a)), w: chipW(a) })) });   /* the picker chips' own data: icon + title + (neighbourhood) */
}
window.__sendAsk = () => { if (ASK && S) sendAsk(); };   /* buildItems → keeps the card's title and chips in step with the address flow (rename, add, delete, reorder) */
const toHome = m => { try { m.__addr = 1; homeFrame.contentWindow.postMessage(m, '*'); } catch (e) {} };
function locRect() {                             // the home's address button, in phone coordinates
  const f = rel(homeFrame); if (!homeBtn) return f;
  const r = homeBtn; return { l: f.l + r.l, t: f.t + r.t, r: f.l + r.r, b: f.t + r.b, w: r.w, h: r.h };
}
function setHomeAddr(t) { homeTitle = t; toHome({ t: 'title', title: t }); }
addEventListener('message', e => {
  const d = e.data; if (!d || !d.__addr || e.source !== homeFrame.contentWindow) return;
  if (d.rect) homeBtn = d.rect;
  if (d.t === 'ready') { setHomeAddr(homeTitle); if (ASK && S) sendAsk(); }
  else if (d.t === 'pick' && S && S.mode === 'closed') { const a = ALL().find(x => String(x.id) === String(d.id)); if (a) { S.homeId = a.id; ASK = false; rollHome(homeLabel(a), 240); } }
  else if (d.t === 'shown') hideSplash();
  else if (d.t === 'open' && S && S.mode === 'closed' && !S.busy) openModal();
});
homeFrame.addEventListener('load', () => setHomeAddr(homeTitle));
const splashT0 = performance.now();
function hideSplash() {                         // at least a beat of the splash, never a flash of it
  const el = $('#splash'); if (!el || el.classList.contains('off')) return;
  setTimeout(() => { el.classList.add('off'); if (ASK) toHome({ t: 'askIn' }); phone.classList.remove('booting'); setTimeout(() => el.remove(), 450); }, Math.max(0, 450 - (performance.now() - splashT0)));
}
setTimeout(hideSplash, 6000);                    // fallback
homeFrame.srcdoc = HOME_HTML.replace('<head>', '<head>' + HOME_BRIDGE);
function openModal() {
  if (S.mode !== 'closed') return;
  S.mode = 'select'; S.busy = true; S.fromForm = false; S.pHold = 0; setModalLive(true); modal.classList.remove('form');
  const r = locRect(); const a = ALL().find(x => x.id === S.homeId) || null; const ai = a ? ALL().indexOf(a) : -1;
  const tx = a ? a.x : USER.x, ty = a ? a.y : USER.y;
  cam.x = tx; cam.y = ty; cam.z = zBase(); stopCam();   /* the page morph is the zoom — a second map zoom inside it cost a repaint per frame */
  S.sel = ai; S.moving = false; S.geo = geocode(tx, ty); setPinIcon(a ? iconOf(a) : ''); updatePB(); setBubble(); ctaState();
  /* one continuous reveal: card and address are already in place inside the growing clip — no empty card, no skeleton, no late pops */
  { const LL = ALL(); SPINS.forEach(p => { p.el.style.transition = 'none'; p.el.classList.toggle('hide', S.sel === LL.indexOf(p.a)); }); void modal.offsetWidth; SPINS.forEach(p => { p.el.style.transition = ''; }); }   /* the chosen place's map pin is hidden at once — no ghost pin under the centre pin */
  S.geoPending = false; pb.classList.remove('loading'); updatePB(); cta.classList.remove('done'); setCta.instant = true; ctaState(); setCta.instant = false;
  bs.snap(0); lift.snap(1.6);
  csS.snap(0); if (ai >= 0) { ensureChipVisible(ai); csS.snap(csS.t); }
  sy.snap(YCOL); ls = 0; lsS.snap(0); formS.snap(0);
  S.entT0 = 0;
  setTimeout(() => lift.set(0, 620, 30), 240);        // the pin lands once the page is mostly open
  setTimeout(() => { ringT0 = performance.now(); }, 470);
  setTimeout(() => { bs.set(1, 380, 24); S.busy = false; }, 520);
  gpsCard.classList.remove('on'); if (JAM) setTimeout(() => { if (JAM && S.mode !== 'closed') gpsCard.classList.add('on'); }, 820);
  if (!S.hinted) { S.hinted = true; S.panHint = true; setBubble(); }
  pageMorph(r, true, () => { home.style.visibility = 'hidden'; });
}
/* home ⇄ picker: the picker slides up from the bottom like a sheet and slides back down on close; the home only dims behind it.
   transform/opacity only, run by WAAPI on the compositor — every layer involved is pre-promoted in CSS, so nothing re-layers mid-animation. */
let morphA = [];
/* the picker stays painted (opacity 0, inert) while closed, so opening never has to paint + rasterize the whole map from scratch */
function setModalLive(on) { modal.inert = !on; modal.classList.toggle('live', on); }
const EZ_IN = 'cubic-bezier(.32,.72,0,1)', EZ_OUT = 'cubic-bezier(.32,0,.67,0)';
function pageMorph(r, opening, done) {
  morphA.forEach(a => a.cancel()); morphA = [];
  const down = `translate3d(0,${Math.ceil(H + 2)}px,0)`, up = 'translate3d(0,0,0)';
  const dur = (opening ? 500 : 360) * TS(), easing = opening ? EZ_IN : EZ_OUT;
  const kf = (a, b) => opening ? [a, b] : [b, a];
  modal.style.opacity = '1';
  morphA = [
    modal.animate(kf({ transform: down }, { transform: up }), { duration: dur, easing, fill: 'both' }),
    homeDim.animate(kf({ opacity: 0 }, { opacity: .28 }), { duration: dur, easing, fill: 'both' })
  ];
  /* rounded top while it travels (a sheet), squared off only as it settles. A separate animation, so the slide itself stays on
     the compositor; the corners only change in the last stretch, when the sheet is already at rest. Removed when the open
     finishes — a rounded clip left on the picker breaks Safari's blur masks. */
  const R = IS_MOB ? 40 : 48, round = `${R}px ${R}px 0 0`, rest = IS_MOB ? '0px 0px 0 0' : round;
  morphA.push(modal.animate(opening ? [{ borderRadius: round }, { borderRadius: round, offset: .8 }, { borderRadius: rest }]
                                    : [{ borderRadius: rest }, { borderRadius: round, offset: .15 }, { borderRadius: round }], { duration: dur, easing: 'linear', fill: 'both' }));
  morphA[0].onfinish = () => { if (opening) { morphA[0].cancel(); morphA[2].cancel(); } if (done) done(); };
}
function morphEnd() { morphA.forEach(a => a.cancel()); morphA = []; modal.style.opacity = ''; }
function confirmSel() {
  const a = ALL()[S.sel]; S.busy = true; cta.classList.add('done');
  setTimeout(() => closeModal(a), 520);
}
function closeModal(a) {
  if (S.mode === 'closed') return;
  S.busy = true; S.pHold = 0; resetSearch(); hintEl.classList.remove('on'); document.activeElement && document.activeElement.blur && document.activeElement.blur();
  home.style.visibility = '';
  const r = locRect();
  if (sy.t < YCOL) sy.set(YCOL, 300, 34);   /* the card rides inside the shrinking page; only an expanded list folds back */
  bs.set(0, 500, 40);
  pageMorph(r, false, () => {
    setModalLive(false); morphEnd();
    modal.classList.remove('form'); formS.snap(0);
    S.mode = 'closed'; S.busy = false; S.fromForm = false; cta.classList.remove('done');
    if (a) { S.homeId = a.id; ASK = false; rollHome(homeLabel(a)); }
    if (S.afterClose) { const f = S.afterClose; S.afterClose = null; f(); }
    if (ASK) sendAsk();   /* closed with ✕: the card suggests the (possibly reordered) first address again */
  }, 60);
}
function rollHome(title, delay) {               // new title rolls into the home's «تحویل به» slot (folding the «تحویل به …؟» card first, if it's up)
  homeTitle = title; toHome({ t: 'title', title, roll: true, delay: delay || 0 });
}

/* ---------------- «آدرس‌های من» — full-page manager: reorder (drag the grip), edit / delete (⋮), add (v39) ---------------- */
const mgrEl = $('#mgr'), mgBody = $('#mgBody'), mgMenu = $('#mgMenu');
const mgrChip = document.createElement('button'); mgrChip.type = 'button'; mgrChip.className = 'mgr-chip'; mgrChip.innerHTML = `<i data-ic="pencil"></i>${MGR_T}`;
fillIcons(mgrChip); itemsL.appendChild(mgrChip);
/* activate on a clean press-release ourselves (a click can be swallowed right after a swipe of the chips row) */
let mgPress = null;
mgrChip.addEventListener('pointerdown', e => { mgPress = { x: e.clientX, y: e.clientY, t: performance.now() }; });
mgrChip.addEventListener('pointerup', e => { const q = mgPress; mgPress = null; if (!q || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 10 || performance.now() - q.t > 700) return; setTimeout(() => { if (!S.dragged) openMgr(); }, 0); });
mgrChip.addEventListener('click', e => { e.stopPropagation(); if (S && S.dragged) return; openMgr(); });
const MG = window.__MG = { open: false, anim: [], menuA: null, drag: null }; window.__mgrChip = mgrChip;
const MG_H = 72;
function renderMgr() {
  const row = (a, saved) => {
    const i = ALL().indexOf(a), sub = isHist(a) && a.when ? `آخرین ارسال ${a.when} · ${a.line}` : a.line;
    return `<div class="mg-row${S && S.sel === i ? ' sel' : ''}" data-id="${a.id}">${saved ? `<span class="mg-g" aria-label="جابه‌جایی">${ic('grip')}</span>` : ''}<span class="ri">${ic(iconOf(a))}</span><span class="rt"><b></b><span></span></span>`
      + `<button class="mg-m" type="button" aria-label="گزینه‌ها">${ic('dots')}</button></div>`;
  };
  const L = ALL();
  const h = L.length ? `<div class="mg-list" id="mgSaved">${L.map(a => row(a, true)).join('')}</div>` : `<div class="mg-empty">هنوز آدرسی ندارید.<br>با «افزودن آدرس جدید» اولین آدرس را بسازید.</div>`;
  mgBody.innerHTML = h;
  mgBody.querySelectorAll('.mg-row').forEach(el => { const a = ALL().find(x => String(x.id) === el.dataset.id); if (!a) return; el.querySelector('.rt b').textContent = a.title; el.querySelector('.rt span').textContent = isHist(a) && a.when ? `آخرین ارسال ${a.when} · ${a.line}` : a.line; });
}
function slideSheet(el, opening, done) {
  MG.anim.forEach(a => a.cancel());
  const down = `translate3d(0,${Math.ceil(H + 2)}px,0)`, up = 'translate3d(0,0,0)', dur = (opening ? 480 : 340) * TS();
  const R = IS_MOB ? 40 : 48, round = `${R}px ${R}px 0 0`, rest = IS_MOB ? '0px 0px 0 0' : round;
  MG.anim = [
    el.animate(opening ? [{ transform: down }, { transform: up }] : [{ transform: up }, { transform: down }], { duration: dur, easing: opening ? EZ_IN : EZ_OUT, fill: 'both' }),
    el.animate(opening ? [{ borderRadius: round }, { borderRadius: round, offset: .8 }, { borderRadius: rest }] : [{ borderRadius: rest }, { borderRadius: round, offset: .15 }, { borderRadius: round }], { duration: dur, easing: 'linear', fill: 'both' })
  ];
  MG.anim[0].onfinish = () => { if (opening) MG.anim.forEach(a => a.cancel()); if (done) done(); };
}
function openMgr(back) {
  if (!S || S.mode === 'closed' || MG.open || (S.busy && !back)) return;
  if (!ADDR.length && !HIST.length) return;
  MG.open = true; closeRowMenu(); hintEl.classList.remove('on');
  if (sEl.classList.contains('on')) { sIn.blur(); sEl.classList.add('nokb'); }
  renderMgr(); mgBody.scrollTop = 0;
  mgrEl.inert = false; mgrEl.classList.add('on');
  slideSheet(mgrEl, true);
}
function closeMgr(then) {
  if (!MG.open) return;
  MG.open = false; mgMenuClose(); mgrEl.inert = true;
  slideSheet(mgrEl, false, () => { mgrEl.classList.remove('on'); MG.anim.forEach(a => a.cancel()); MG.anim = []; if (then) then(); });
  if (sEl.classList.contains('on') && !then) renderResults(sIn.value);
}
$('#mgClose').addEventListener('click', () => closeMgr());
$('#mgAdd').addEventListener('click', () => closeMgr(() => { if (sEl.classList.contains('on')) resetSearch(); addNew(); }));
// tap a row → deliver there: back to the map with it selected
mgBody.addEventListener('click', e => {
  const rowEl = e.target.closest('.mg-row'); if (!rowEl || MG.drag) return;
  const a = ALL().find(x => String(x.id) === rowEl.dataset.id); if (!a) return;
  if (e.target.closest('.mg-m')) { e.stopPropagation(); mgMenuOpen(rowEl, a); return; }
  if (e.target.closest('.mg-g')) return;
  if (MG.menuA) { mgMenuClose(); return; }
  closeMgr(() => { if (sEl.classList.contains('on')) closeSearch(); selectSaved(ALL().indexOf(a)); });
});
function mgMenuOpen(rowEl, a) {
  if (MG.menuA === a) { mgMenuClose(); return; }
  mgMenuClose(); MG.menuA = a; MG.menuRow = rowEl;
  const m = rowEl.querySelector('.mg-m'); m.classList.add('on');
  const pr = mgrEl.getBoundingClientRect(), r = m.getBoundingClientRect(), sc = pr.width / mgrEl.offsetWidth || 1;
  const x = (r.left - pr.left) / sc, yB = (r.bottom - pr.top) / sc + 4, yT = (r.top - pr.top) / sc - 4, mh = 2 * 44 + 12;
  const up = yB + mh > mgrEl.offsetHeight - 96; mgMenu.classList.toggle('up', up);
  mgMenu.style.left = Math.max(8, x - 4) + 'px'; mgMenu.style.top = (up ? yT - mh : yB) + 'px';
  mgMenu.classList.add('on');
}
function mgMenuClose() { if (MG.menuRow) { const m = MG.menuRow.querySelector('.mg-m'); if (m) m.classList.remove('on'); } MG.menuA = null; MG.menuRow = null; mgMenu.classList.remove('on'); }
mgBody.addEventListener('scroll', () => mgMenuClose(), { passive: true });
mgrEl.addEventListener('pointerdown', e => { if (MG.menuA && !e.target.closest('#mgMenu') && !e.target.closest('.mg-m')) mgMenuClose(); }, true);
mgMenu.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !MG.menuA) return; e.stopPropagation();
  const a = MG.menuA, rowEl = MG.menuRow; mgMenuClose(); const idx = ALL().indexOf(a); if (idx < 0) return;
  if (b.dataset.a === 'edit') {
    closeMgr(() => { if (sEl.classList.contains('on')) resetSearch(); S.backToMgr = true; openForm('edit', ALL().indexOf(a)); });
  } else {                                     // row folds away, then the usual delete (toast with undo)
    const an = rowEl.animate([{ height: MG_H + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    an.onfinish = () => { deleteAt(ALL().indexOf(a)); if (!ADDR.length && !HIST.length) closeMgr(); };
  }
});
// reorder: press the grip, drag; the others slide out of the way; drop re-orders ADDR (chips, list and pins follow)
mgBody.addEventListener('pointerdown', e => {
  const g = e.target.closest('.mg-g'); if (!g || MG.drag) return;
  const rowEl = g.closest('.mg-row'), list = rowEl.parentElement, rows = [...list.children], from = rows.indexOf(rowEl);
  e.preventDefault(); mgMenuClose();
  try { g.setPointerCapture(e.pointerId); } catch (_) {}
  MG.drag = { rowEl, rows, from, to: from, y0: e.clientY, sc: (mgrEl.getBoundingClientRect().height / mgrEl.offsetHeight) || 1, id: e.pointerId, g };
  rowEl.classList.add('drag'); rowEl.style.transform = 'scale(1.02)';
});
mgBody.addEventListener('pointermove', e => {
  const d = MG.drag; if (!d || e.pointerId !== d.id) return;
  const dy = (e.clientY - d.y0) / d.sc, n = d.rows.length;
  const y = clamp(dy, -d.from * MG_H - 12, (n - 1 - d.from) * MG_H + 12);
  d.rowEl.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(1.02)`;
  const to = clamp(Math.round(d.from + y / MG_H), 0, n - 1);
  if (to !== d.to) { d.to = to; d.rows.forEach((r, k) => { if (r === d.rowEl) return; let s = 0; if (d.from < to && k > d.from && k <= to) s = -MG_H; if (d.from > to && k < d.from && k >= to) s = MG_H; r.style.transform = s ? `translate3d(0,${s}px,0)` : ''; }); }
});
function mgDrop(e) {
  const d = MG.drag; if (!d || (e && e.pointerId !== d.id)) return;
  d.rowEl.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1), box-shadow .22s';
  d.rowEl.style.transform = `translate3d(0,${(d.to - d.from) * MG_H}px,0)`;
  setTimeout(() => {
    d.rowEl.classList.remove('drag');
    if (d.to !== d.from) {
      const selA = ALL()[S.sel], L = ALL(), a = L.splice(d.from, 1)[0]; L.splice(d.to, 0, a); L.forEach((x, k) => { x.ord = k; });
      buildItems(false); buildPins(); S.sel = selA ? ALL().indexOf(selA) : -1; updatePB(); setBubble();
      if (S.sel >= 0) ensureChipVisible(S.sel);
    }
    MG.drag = null; renderMgr();
  }, 230);
}
mgBody.addEventListener('pointerup', mgDrop); mgBody.addEventListener('pointercancel', mgDrop);
fillIcons(mgrEl);

/* ---------------- form (address details sheet) ---------------- */
// Title is free text. Suggestions sit under the field; nothing is required.
// With a title the address joins the titled group; without one it's still in «آدرس‌های من» under its street name.
const SUG = ['home', 'work', 'gym'];   // + «سایر» (free text)
const TCHIP = k => SUG.find(x => norm(KINDS[x].t) === norm(k || ''));
const sugsEl = $('#sugs');
sugsEl.innerHTML = SUG.map(k => `<button class="sug" type="button" data-k="${k}"><i data-ic="${KINDS[k].ic}"></i><span class="t">${KINDS[k].t}</span></button>`).join('') + `<button class="sug" type="button" data-k="other"><i data-ic="starO"></i><span class="t">سایر</span></button>`;
fillIcons(sugsEl);
const inAddr = $('#inAddr'), inPlate = $('#inPlate'), inFloor = $('#inFloor'), inUnit = $('#inUnit'), inTitle = $('#inTitle'), tIc = $('#tIc');
const fx4 = $('#fx4'), inRcvOn = $('#inRcvOn'), inRcvName = $('#inRcvName'), inRcvTel = $('#inRcvTel');
fx4.hidden = !FEAT.recipient;
const rcvOn = () => FEAT.recipient && inRcvOn.checked;
const telOk = v => /^09[0-9]{9}$/.test(en(v || ''));
function setRcv(on, a) { inRcvOn.checked = !!on; fx4.classList.toggle('on', !!on); inRcvName.value = on && a && a.rcv ? a.rcv.name : ''; inRcvTel.value = on && a && a.rcv ? fa(a.rcv.tel) : ''; $('#tfRcvName').classList.remove('err'); $('#tfRcvTel').classList.remove('err'); }
inRcvOn.addEventListener('change', () => {
  fx4.classList.toggle('on', inRcvOn.checked); $('#tfRcvName').classList.remove('err'); $('#tfRcvTel').classList.remove('err');
  if (inRcvOn.checked && NATIVE_KB) inRcvName.focus({ preventScroll: true });   /* inside the tap, so iOS raises its keyboard */
  setTimeout(formRefit, 340);
});
inRcvTel.addEventListener('input', () => { const v = fa(en(inRcvTel.value).replace(/[^0-9]/g, '')).slice(0, 11); if (inRcvTel.value !== v) inRcvTel.value = v; if (telOk(v)) $('#tfRcvTel').classList.remove('err'); });
inRcvName.addEventListener('input', () => { if (inRcvName.value.trim()) $('#tfRcvName').classList.remove('err'); });
function rcvCheck() {   /* both fields are required once the box is ticked; returns the first bad field */
  if (!rcvOn()) return null;
  const badN = !inRcvName.value.trim(), badT = !telOk(inRcvTel.value);
  $('#tfRcvName').classList.toggle('err', badN); $('#tfRcvTel').classList.toggle('err', badT);
  return badN ? inRcvName : badT ? inRcvTel : null;
}
[inAddr, inPlate, inFloor, inUnit, inTitle, inRcvName, inRcvTel].forEach(el => {
  el.addEventListener('focus', () => { KB_T = el; if (modal.classList.contains('kb-on')) setTimeout(formReveal, 60); setKBMode(el.dataset.num ? 'pad' : false); setPreds(el === inFloor ? ['همکف', 'زیرزمین'] : []); });
  el.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== KB_T) KB_T = null; }, 0));
  el.addEventListener('input', () => predSync());
});
const kindOfTitle = t => { t = norm(t || ''); const k = SUG.find(k => norm(KINDS[k].t) === t); return k || (/باشگاه|ورزش|gym/i.test(t) ? 'gym' : t ? 'star' : ''); };
let tIcKey = null;
function syncTitle() {
  const k = kindOfTitle(inTitle.value), icn = k ? KINDS[k].ic : 'pin';
  const on = S && S.tOther ? 'other' : TCHIP(inTitle.value) || '';
  const gym = on === 'other' || on === 'gym';   /* باشگاه isn't offered at first: once «سایر» is tapped it takes «سایر»'s place */
  sugsEl.querySelectorAll('.sug').forEach(b => { b.classList.toggle('on', b.dataset.k === on); b.hidden = b.dataset.k === 'gym' ? !gym : b.dataset.k === 'other' ? gym : false; });
  $('#tfTitle').classList.toggle('other', on === 'other');
  if (tIcKey !== icn) { tIcKey = icn; tIc.innerHTML = `<i data-ic="${icn}">${ic(icn)}</i>`; }
  tIc.classList.toggle('has', !!k);
  $('#clrTitle').style.visibility = inTitle.value ? 'visible' : 'hidden';
}
sugsEl.addEventListener('click', e => {
  const b = e.target.closest('.sug'); if (!b) return; const k = b.dataset.k;
  if (k === 'other') {                                   // «سایر»: a free-text title; tap again to drop the title
    if (S.tOther) { S.tOther = false; inTitle.value = ''; inTitle.blur(); }
    else { S.tOther = true; if (TCHIP(inTitle.value)) inTitle.value = ''; if (NATIVE_KB) inTitle.focus({ preventScroll: true }); /* iOS raises its keyboard only for a focus inside the tap */ else setTimeout(() => { if (S.tOther) inTitle.focus({ preventScroll: true }); }, 340); /* after the field has opened, so the keyboard scroll sees its real height */ }
  } else { S.tOther = false; const t = KINDS[k].t; inTitle.value = norm(inTitle.value) === norm(t) ? '' : t; if (document.activeElement === inTitle) inTitle.blur(); }
  syncTitle(); setTimeout(formRefit, 340);
});
inTitle.addEventListener('input', syncTitle);
$('#clrTitle').addEventListener('click', () => { inTitle.value = ''; syncTitle(); inTitle.focus({ preventScroll: true }); });
inAddr.addEventListener('input', () => { S.addrEdited = true; });
$('#clrAddr').addEventListener('click', () => { inAddr.value = ''; S.addrEdited = true; inAddr.focus(); });
[inPlate, inFloor, inUnit, inAddr, inTitle, inRcvName, inRcvTel].forEach(inp => inp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (NATIVE_KB) { e.preventDefault(); kbAct('go'); } else saveForm(); }));
inPlate.addEventListener('input', () => { const v = fa(en(inPlate.value).replace(/[^0-9]/g, '')).slice(0, 5); if (inPlate.value !== v) inPlate.value = v; });   // digits only — typed, pasted or from the pad
$('#fClose').addEventListener('click', () => { if (S && S.mode === 'form' && !S.busy) closeForm(); });
const fSubFor = g => g ? `${g.district} · برای دقت بیشتر، نقشه را جابه‌جا کنید` : '';
const lineOf2 = (street, plate, fu) => street + (plate ? '، پلاک ' + fa(plate) : '') + (fu ? '، ' + fu : '');
// form fields ← a saved address (edit) or the pin's own location (new)
function fillForm(a) {
  $('#fTitle').textContent = a ? 'ویرایش آدرس' : 'جزئیات آدرس';
  S.addrEdited = !!a; S.loaded = !!a;
  inAddr.value = a ? a.street : (S.geo ? S.geo.full : '');
  inPlate.value = a && a.plate ? fa(a.plate) : ''; inFloor.value = a && a.floor != null && a.floor !== '' ? fa(a.floor) : ''; inUnit.value = a && a.unit != null && a.unit !== '' ? fa(a.unit) : '';
  inTitle.value = a && !isHist(a) ? a.title : ''; S.tOther = !!(inTitle.value && !TCHIP(inTitle.value)); syncTitle();
  setRcv(!!(a && a.rcv), a);
}
function flashFields(els) { els.forEach(el => el && el.animate([{ backgroundColor: '#FBECE7' }, { backgroundColor: '#F5F5F5' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' })); }
// map moved while the details sheet is open
function formFollow(idx) {
  if (S.mode !== 'form') return;
  if (idx >= 0) {                                  // landed on a saved place → edit it, show its data
    if (S.formKind === 'edit' && S.editI === idx) return;
    S.formKind = 'edit'; S.editI = idx; fillForm(ALL()[idx]); ctaState();
    flashFields([...document.querySelectorAll('#formL .tf .box')]);
    return;
  }
  if (S.formKind === 'edit') {                     // left a saved place → it's a new address again
    S.formKind = 'new'; S.editI = undefined; const keep = !S.loaded;
    $('#fTitle').textContent = 'جزئیات آدرس';
    if (!keep) { inPlate.value = ''; inFloor.value = ''; inUnit.value = ''; inTitle.value = ''; S.tOther = false; syncTitle(); setRcv(false); }
    S.loaded = false; ctaState();
  }
  inAddr.value = S.geo ? S.geo.full : ''; S.addrEdited = false;   // نشانی follows the pin, still editable
  flashFields([inAddr.closest('.box')]);
}
// form + keyboard: the sheet rises so the focused field stays visible, the CTA rides on top of the keyboard
function formKB(on) {
  if (!S || S.mode !== 'form') return;
  sy.set(YFORM, 300, 32);   /* full page already: the form area shrinks above the keyboard instead */
  if (on && KB_T) setTimeout(formReveal, 320);
}
function formReveal() {                       // keep the focused field fully above the CTA + keyboard
  if (!KB_T || S.mode !== 'form') return;
  const r = KB_T.closest('.tf').getBoundingClientRect(), f = formL.getBoundingClientRect();
  if (r.bottom > f.bottom - 8) formL.scrollBy({ top: (r.bottom - f.bottom + 16) / SC, behavior: 'smooth' }); if (r.top < f.top) formL.scrollBy({ top: (r.top - f.top - 8) / SC, behavior: 'smooth' });
}
function formRefit() { if (!S || S.mode !== 'form') return; YFORM = formY(); formKB(modal.classList.contains('kb-on')); setTimeout(formReveal, 340); }   /* the «سایر» field changed the form's height */
function formY() { return 0; }   /* the details sheet is full page */
function openForm(kind, i) {
  if (S.busy) return;
  const a = kind === 'edit' ? ALL()[i] : null;
  S.pHold = curP(); S.fromForm = false; S.mode = 'form'; S.formKind = kind; S.editI = i; modal.classList.add('form');
  resetSearch(); hintEl.classList.remove('on');
  fillForm(a);
  $('#fSub').textContent = fSubFor(a ? geocode(a.x, a.y) : S.geo);
  formL.scrollTop = 0; YFORM = formY();
  sy.set(YFORM, 240, 29); lsS.set(0, 240, 29); formS.set(1, 200, 26);
  if (S.tOther) setTimeout(formRefit, 360);   /* the «سایر» field opens with the form: size the sheet once it has its height */
  if (a) { S.sel = i; flyTo(a.x, a.y, 1.45, null, () => land(i), true); }
  else zoomTo(Math.max(cam.z, 1.45), 520);
  bs.set(0, 500, 40);
  ctaState();
}
function closeForm() {
  if (S.backToMgr) { S.backToMgr = false; setTimeout(() => openMgr(true), 380); }
  S.mode = 'select'; S.fromForm = true; S.pHold = 0; modal.classList.remove('form'); document.activeElement && document.activeElement.blur && document.activeElement.blur();
  sy.set(YCOL, 300, 30); formS.set(0, 260, 30); zoomTo(zBase(), 520);
  if (S.geo && !S.moving && !S.geoPending) bs.set(1, 380, 17);
  ctaState();
}
function dropPin(idx) { const a = ALL()[idx], sp = SPINS.find(p => p.a === a); if (sp) sp.el.animate([{ translate: '0 -26px', scale: '.5', opacity: 0 }, { translate: '0 0', scale: '1', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
function makeRec(base) {
  const plate = en(inPlate.value).replace(/[^0-9]/g, ''), floor = inFloor.value.trim(), unit = inUnit.value.trim(), fu = fuOf(floor, unit);
  const g = S.geo || geocode(cam.x, cam.y);
  const street = inAddr.value.trim() || g.full, t = inTitle.value.trim(), [u, v] = toL(cam.x, cam.y);
  const rec = Object.assign(base || {}, { u, v, x: cam.x, y: cam.y, plate, floor, unit, fu, street, dist: geocode(cam.x, cam.y).district, line: lineOf2(street, plate, fu) });
  if (rcvOn()) rec.rcv = { name: inRcvName.value.trim(), tel: en(inRcvTel.value) }; else delete rec.rcv;
  if (t) { rec.title = t; rec.kind = kindOfTitle(t); delete rec.type; }
  else { rec.type = 'hist'; rec.title = g.short; rec.kind = ''; }
  return rec;
}
function saveForm() {
  if (S.busy || S.moving || S.geoPending) return;
  { const bad = rcvCheck(); if (bad) { bad.focus({ preventScroll: true }); setTimeout(() => bad.closest('.tf').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60); return; } }   /* recipient fields are the only required ones */
  S.busy = true; cta.classList.add('done'); document.activeElement && document.activeElement.blur && document.activeElement.blur();
  if (S.formKind === 'new') {                 // new address → joins «آدرس‌های من» and becomes the delivery address
    setTimeout(() => {
      const a = makeRec({ id: Date.now() });
      a.ord = topOrd(); (isHist(a) ? HIST : ADDR).unshift(a);   // new address goes to the top
      S.pHold = 0; buildItems(false); buildPins(); S.sel = ALL().indexOf(a);
      closeModal(a);
      setTimeout(() => toast(isHist(a) ? 'به آدرس‌های من اضافه شد' : `«${a.title}» به آدرس‌های من اضافه شد`), 520);
    }, 480);
    return;
  }
  setTimeout(() => {                           // edit: the item may move between the titled and untitled groups
    const old = ALL()[S.editI], wasH = isHist(old), pos = (wasH ? HIST : ADDR).indexOf(old);
    (wasH ? HIST : ADDR).splice(pos, 1);
    const a = makeRec(old), nowH = isHist(a);
    (nowH ? HIST : ADDR).splice(nowH === wasH ? pos : 0, 0, a);
    S.pHold = 0; buildItems(true); const idx = ALL().indexOf(a);
    const it = ITEMS[idx]; it.sc.snap(.9); it.sc.set(1, 420, 14); if (!nowH && wasH) setTimeout(() => burst(idx), 360);
    buildPins(); S.sel = idx; setPinIcon(iconOf(a));
    cta.classList.remove('done'); S.busy = false;
    closeForm(); setBubble(); updatePB(); ctaState(); ensureChipVisible(idx);
    toast('تغییرات ذخیره شد');
  }, 480);
}
const rowMenu = $('#rowMenu'); let menuFor = null;
function openRowMenu(it, idx) {
  if (menuFor && menuFor.it === it) { closeRowMenu(); return; }
  closeRowMenu(true); menuFor = { it, a: it.a, ls };
  const r = it.last, mh = 2 * 44 + 12, below = r.y + (ROW_H + 32) / 2 + 4, room = BAR_TOP - 12 - sy.x;
  const up = below + mh > room; rowMenu.classList.toggle('up', up);
  rowMenu.style.left = (r.x - 2) + 'px'; rowMenu.style.top = (up ? r.y + (ROW_H - 32) / 2 - mh - 4 : below) + 'px';
  it.ed.classList.add('on'); rowMenu.classList.add('on');
}
function closeRowMenu() { if (!menuFor) return; menuFor.it.ed.classList.remove('on'); menuFor = null; rowMenu.classList.remove('on'); }
rowMenu.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !menuFor) return; e.stopPropagation();
  const idx = ALL().indexOf(menuFor.a); closeRowMenu(); if (idx < 0) return;
  if (b.dataset.a === 'edit') openForm('edit', idx); else deleteAt(idx);
});
rowMenu.addEventListener('pointerdown', e => e.stopPropagation());
document.addEventListener('pointerdown', e => { if (menuFor && !e.target.closest('#rowMenu') && !e.target.closest('.it-m')) closeRowMenu(); }, true);
function deleteAt(idx) {                     // from the list row's trash button; undo from the toast
  if (S.busy) return;
  const a = ALL()[idx], arr = isHist(a) ? HIST : ADDR, pos = arr.indexOf(a), wasSel = S.sel === idx, selA = ALL()[S.sel];
  arr.splice(pos, 1); buildItems(true); buildPins();
  if (wasSel) { S.sel = -1; setPinIcon(''); } else S.sel = selA ? ALL().indexOf(selA) : -1;
  setBubble(); updatePB(); ctaState();
  toast(`«${a.title}» حذف شد`, 4500, { label: 'بازگردانی', fn: () => {
    const cur = ALL()[S.sel];
    arr.splice(Math.min(pos, arr.length), 0, a); buildItems(true); buildPins(); const i = ALL().indexOf(a); dropPin(i);
    S.sel = cur ? ALL().indexOf(cur) : -1;
    if (S.mode === 'select' && S.sel < 0 && Math.hypot(a.x - cam.x, a.y - cam.y) < 2) { S.sel = i; setPinIcon(iconOf(a)); }
    const it = ITEMS[i]; it.sc.snap(.4); it.sc.set(1, 380, 16); setBubble(); updatePB(); ctaState();
  } });
}
function burst(i) {
  const it = ITEMS[i]; if (!it || !it.last) return;
  const cx = it.last.x + it.last.w - 20, cy = it.last.y + 22;
  const cols = ['#ED1944', '#F44468', '#CAF200', '#21A663', '#2F62D9', '#ED1944', '#FFB547', '#ED1944'];
  for (let k = 0; k < 10; k++) {
    const d = document.createElement('span'); d.className = 'burst'; const ang = k / 10 * Math.PI * 2 + .2, r = 26 + (k % 3) * 9;
    d.style.left = cx + 'px'; d.style.top = cy + 'px'; d.style.background = cols[k % cols.length];
    d.style.setProperty('--dx', Math.cos(ang) * r + 'px'); d.style.setProperty('--dy', Math.sin(ang) * r + 'px');
    if (k % 2) { d.style.width = d.style.height = '4px'; }
    selLEl.appendChild(d); setTimeout(() => d.remove(), 700);
  }
}

/* ---------------- search ---------------- */
const norm = s => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').replace(/[ًٌٍَُِّْ]/g, '').replace(/ۀ|هٔ/g, 'ه').trim();
let SIDX = [];
const distTxt = d => d < 950 ? `${fa(Math.max(50, Math.round(d / 50) * 50))} متر` : `${fa((d / 1000).toFixed(1).replace(/\.0$/, '')).replace('.', '٫')} کیلومتر`;   // map units ≈ metres
function buildIndex() {
  const seen = new Set();
  SEGS.forEach(g => {
    const m = (g.p + g.q) / 2, [u, v] = g.dir === 'h' ? [m, g.c] : [g.c, m];
    let dist = DISTRICTS[0], dd = 1e9; DISTRICTS.forEach(D => { const d = Math.hypot(D.u - u, D.v - v); if (d < dd) { dd = d; dist = D; } });
    const key = g.full + '|' + (g.major ? '' : dist.n); if (seen.has(key)) return; seen.add(key);
    SIDX.push({ t: g.full, s: g.major ? 'بلوار / بزرگراه' : dist.n, ic: 'pinO', seg: g, u, v, rank: g.major ? 0 : g.w > 7 ? 1 : 2 });
  });
  ZONES.forEach(z => SIDX.push({ t: z.n, s: 'مکان', ic: z.type === 'park' ? 'pinO' : 'store', u: (z.u0 + z.u1) / 2, v: (z.v0 + z.v1) / 2, rank: 0, poi: 1 }));
  METROS.forEach(m => SIDX.push({ t: m.n, s: 'مترو', ic: 'pinO', u: m.u + 20, v: m.v + 20, rank: 0, poi: 1 }));
  DISTRICTS.forEach(d => SIDX.push({ t: d.n, s: 'محله', ic: 'pinO', u: d.u, v: d.v + 40, rank: 0, poi: 1 }));
  SIDX.forEach(x => x.nt = norm(x.t));
}
const sIn = $('#sIn'), sRes = $('#sRes'), sClr = $('#sClr');
const hl = (t, q) => { if (!q) return t; const i = norm(t).indexOf(q); if (i < 0) return t; return t.slice(0, i) + '<mark>' + t.slice(i, i + q.length) + '</mark>' + t.slice(i + q.length); };
const RECENT = ['پونک شمالی', 'بلوار سردار جنگل', 'مترو مرزداران', 'بوستان پرواز', 'خیابان بهار'];
const kbPred = $('#kbPred'), kbRows = $('#kbRows');
const kbEl = $('#kb');
let PREDS = [];
function setPreds(list) { PREDS = list || []; predSync(); }
// the suggestion bar opens only once typing has started (and there is something to suggest); the keys stay put, the keyboard just grows at the top
function predSync() {
  const t = kbTarget(), v = t ? t.value.trim() : '';
  const list = !v ? [] : t === sIn ? PREDS : PREDS.filter(p => p.startsWith(v) && p !== v);
  kbPred.querySelectorAll('button').forEach((b, i) => { b.textContent = list[i] || ''; b.dataset.t = list[i] || ''; });
  const off = !list.length; if (kbEl.classList.contains('nopred') !== off) { kbEl.classList.toggle('nopred', off); sheetGeo(); }
}
const kbHeight = () => KB_H - (kbEl.classList.contains('nopred') ? 44 : 0);
function sChipFade(el) {                       // same rule as the card: the left fade fades away at the end of the row
  if (!el) return; const max = el.scrollWidth - el.clientWidth, rem = Math.max(0, max - Math.abs(el.scrollLeft) - 1), a = max <= 0 ? 1 : .12 + .88 * (1 - Math.min(1, rem / 64));
  const mk = a >= .999 ? 'none' : `linear-gradient(to right, rgba(0,0,0,${a.toFixed(2)}) 0, #000 64px)`; el.style.webkitMaskImage = el.style.maskImage = mk;
}
function renderResults(q) {
  sIn0.classList.toggle('has', !!sIn.value);
  q = norm(q); sClr.classList.toggle('off', !q); let h = '', k = 0;
  const row = (icn, t, s, attr, red, extra, v) => `<button class="s-row${v ? ' v' : ''}${icn ? '' : ' t'}" type="button" ${attr} style="animation-delay:calc(var(--d0, 0ms) + ${(k++) * 22}ms)">${icn ? `<span class="ri${red === 'blue' ? ' blue' : ''}">${ic(icn)}</span>` : ''}<span class="rt"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</span>${extra || ''}</button>`;
  const L = ALL(); let preds = [];
  if (!q) {
    // the addresses are listed as rows below, so the chip row keeps only «آدرس‌های من»
    h += `${hasMgr() ? `<div class="s-chips s-addr"><button class="s-chip mgr" type="button" data-mgr="1">${ic('pencil')}${MGR_T}</button></div>` : ''}<div class="s-list">`;
    h += JAM ? row('gpsOff', 'موقعیت فعلی من', 'در دسترس نیست · اختلال در GPS', 'data-user="1" style="opacity:.55"', 0) : row('nav', 'موقعیت فعلی من', 'استفاده از GPS', 'data-user="1"', 'blue');
    L.slice(0, CHIP_MAX).forEach((a, i) => { h += row(iconOf(a), a.title, a.when ? `آخرین ارسال ${a.when} · ${a.line}` : a.line, `data-saved="${i}"`, 0); });   // the same addresses as the chips above, as rows
    h += `</div>`; preds = RECENT.slice(0, 3);
  } else {
    const res = [];
    SIDX.forEach((x, i) => { const n = x.nt; let sc = -1; if (n.startsWith(q)) sc = 0; else if ((' ' + n).includes(' ' + q)) sc = 1; else if (n.includes(q)) sc = 2; if (sc >= 0) res.push({ ix: i, sc: sc * 3 + x.rank }); });
    res.sort((a, b) => a.sc - b.sc);
    const mine = L.map((a, i) => [a, i]).filter(([a]) => norm(a.title).includes(q) || norm(a.line).includes(q));
    const top = res.slice(0, 8).map(r => SIDX[r.ix]);
    const chips = [...new Set(top.map(x => x.t))].slice(0, 5);
    if (chips.length) h += `<div class="s-chips">${chips.map(t => `<button class="s-chip" type="button" data-q="${t}">${t}</button>`).join('')}</div>`;
    h += `<div class="s-list">`;
    top.forEach(x => { h += row(x.ic, hl(x.t, q), x.s, `data-ix="${SIDX.indexOf(x)}"`, 0); });
    if (top.length && mine.length) h += `<div class="s-div"></div>`;
    mine.forEach(([a, i]) => { h += row(iconOf(a), hl(a.title, q), '', `data-saved="${i}"`, !isHist(a), '', true); });
    h += `</div>`;
    if (!top.length && !mine.length) h = `<div class="s-empty">نتیجه‌ای برای «${q}» پیدا نشد.<br>نام خیابان، کوچه یا محله را امتحان کنید.</div>`;
    preds = [...new Set([...mine.map(([a]) => a.title), ...top.map(x => x.t)])].slice(0, 3);
  }
  sRes.innerHTML = h; sRes.scrollTop = 0; setPreds(preds);
  const ac = sRes.querySelector('.s-addr'); if (ac) { ac.addEventListener('scroll', () => sChipFade(ac), { passive: true }); requestAnimationFrame(() => sChipFade(ac)); }
}
sIn.addEventListener('input', () => { sRes.style.setProperty('--d0', '0ms'); renderResults(sIn.value); });
// the in-app keyboard does the typing; the real input only takes focus (for the caret + a desktop keyboard) once the
// search page is fully open, and never on touch screens — otherwise the phone's own keyboard pops up over the collapsed card
const TOUCH = matchMedia('(pointer: coarse)').matches;
// phones (iOS / Android) type with their own keyboard; the in-app one is only for the desktop frame (?kb=app forces it on a phone — tests)
const NATIVE_KB = TOUCH && !/[?&]kb=app\b/.test(location.search);
if (TOUCH && !NATIVE_KB) sIn.readOnly = true;
if (NATIVE_KB) {
  document.body.classList.add('nkb');
  [inAddr, inFloor, inUnit, inTitle].forEach(el => el.setAttribute('inputmode', 'text'));
  inPlate.setAttribute('inputmode', 'numeric'); inPlate.setAttribute('pattern', '[0-9]*');
  inRcvName.setAttribute('inputmode', 'text'); inRcvName.setAttribute('autocomplete', 'name'); inRcvTel.setAttribute('inputmode', 'tel'); inRcvTel.setAttribute('autocomplete', 'tel'); inRcvName.setAttribute('enterkeyhint', 'next'); inRcvTel.setAttribute('enterkeyhint', 'done');
  sIn.setAttribute('inputmode', 'search'); sIn.setAttribute('enterkeyhint', 'search');
  [inAddr, inPlate, inFloor, inUnit].forEach(el => el.setAttribute('enterkeyhint', 'next')); inTitle.setAttribute('enterkeyhint', 'done');
}
let VV_KB = 0;   // how much of the page the phone's keyboard covers (visual viewport vs layout viewport)
function vvKB() { const v = window.visualViewport; return NATIVE_KB && v ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) : 0; }
if (NATIVE_KB && window.visualViewport) { const up = () => { const k = vvKB(); if (k !== VV_KB) { VV_KB = k; sheetGeo(); } }; visualViewport.addEventListener('resize', up); visualViewport.addEventListener('scroll', up); }
sIn.addEventListener('keydown', e => { if (e.key === 'Enter' && NATIVE_KB) { e.preventDefault(); sIn.blur(); kbAct('go'); } });
function softFocus() { if ((TOUCH && !NATIVE_KB) || !sEl.classList.contains('on') || sEl.classList.contains('closing') || sEl.classList.contains('nokb')) return; sIn.focus({ preventScroll: true }); }
sClr.addEventListener('click', () => { sIn.value = ''; renderResults(''); softFocus(); });
// keyboard (iOS Persian, as in the Figma frame) — types into the field
let KB_T = null, KB_NUM = false;   // the form input the keyboard types into (search uses sIn)
const kbTarget = () => sEl.classList.contains('on') ? sIn : KB_T;
let setKBMode;
(function buildKeyboard() {
  const R1 = ['ض','ص','ق','ف','غ','ع','ه','خ','ح','ج','چ'], R2 = ['ش','س','ی','ب','ل','ا','ت','ن','م','ک','گ'], R3 = ['ظ','ط','ژ','ز','ر','ذ','د','پ','و','ث'];
  const key = c => `<button class="k" type="button" data-k="${c}">${c}</button>`;
  const del = '<svg viewBox="0 0 24 24" fill="none"><path d="M8.6 5h10.2A2.2 2.2 0 0 1 21 7.2v9.6a2.2 2.2 0 0 1-2.2 2.2H8.6a1.6 1.6 0 0 1-1.2-.55L2.8 13.1a1.7 1.7 0 0 1 0-2.2l4.6-5.35A1.6 1.6 0 0 1 8.6 5z" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M11.2 9.2l5.6 5.6M16.8 9.2l-5.6 5.6" stroke="#000" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const hs = '<svg viewBox="0 0 16 16" fill="none" style="width:16px;height:16px"><path d="M8 1.5v13" stroke="#000" stroke-width="1.6" stroke-dasharray="1.6 1.9" stroke-linecap="round"/><path d="M5 3.2h6M5 12.8h6" stroke="#000" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const N1 = ['۱','۲','۳','۴','۵','۶','۷','۸','۹','۰'], N2 = ['-','/','،','.','(',')','٫','»','«','؟'], N3 = ['_','#','+','=','٪','@','!'];
  setKBMode = num => { KB_NUM = num;
  kbRows.classList.toggle('pad', num === 'pad');
  if (num === 'pad') {                           // پلاک / طبقه / واحد: digits only — a phone number pad, no letters, no symbols
    const r = a => `<div class="row">${a.map(key).join('')}</div>`;
    kbRows.innerHTML = r(['۱', '۲', '۳']) + r(['۴', '۵', '۶']) + r(['۷', '۸', '۹'])
      + `<div class="row"><button class="k alt go" type="button" data-k="go">بعدی</button>${key('۰')}<button class="k alt del" type="button" data-k="del" aria-label="پاک کردن">${del}</button></div>`;
    return;
  }
  const [a1, a2, a3] = num ? [N1, N2, N3] : [R1, R2, R3];
  kbRows.innerHTML = `<div class="row">${a1.map(key).join('')}</div><div class="row">${a2.map(key).join('')}</div><div class="row3"><div class="lt">${a3.map(key).join('')}</div><button class="k alt del" type="button" data-k="del" aria-label="پاک کردن">${del}</button></div><div class="row" style="gap:6px"><button class="k alt num" type="button" data-k="num">${num ? 'الفبا' : '۱۲۳'}</button><button class="k" type="button" data-k="space">فاصله</button><button class="k hs" type="button" data-k="zwnj" aria-label="نیم‌فاصله">${hs}</button><button class="k alt go" type="button" data-k="go">${kbTarget() && kbTarget() !== sIn ? 'بعدی' : 'برو'}</button></div>`; };
  setKBMode(false);
})();
function kbAct(k) {
  const t = kbTarget(); if (!t) return;
  if (k === 'num') { setKBMode(!KB_NUM); return; }
  if (k === 'go') {
    if (t === sIn) { const first = sRes.querySelector('.s-row:not([data-user])'); if (first) first.click(); return; }
    const order = [inAddr, inPlate, inFloor, inUnit].concat(S && S.tOther ? [inTitle] : [], rcvOn() ? [inRcvName, inRcvTel] : []), nx = order[order.indexOf(t) + 1];
    if (nx) nx.focus({ preventScroll: true }); else t.blur();
    return;
  }
  if (t.dataset && t.dataset.num && k !== 'del' && !/^[۰-۹]$/.test(k)) return;   // numeric fields take digits only
  let v = t.value;
  if (k === 'del') v = [...v].slice(0, -1).join('');
  else if (k === 'space') v += ' ';
  else if (k === 'zwnj') v += '‌';
  else v += k;
  t.value = v; t.dispatchEvent(new Event('input', { bubbles: true }));
}
function kbSync() {
  const c = sEl.classList, inSearch = c.contains('on') && !c.contains('opening') && !c.contains('nokb') && !c.contains('closing');
  const inForm = !!(S && S.mode === 'form' && KB_T && document.activeElement === KB_T);
  const on = (inSearch || inForm) && !NATIVE_KB;
  if (modal.classList.contains('kb-on') !== on) { modal.classList.toggle('kb-on', on); modal.classList.toggle('kb-fast', !on); }
  const lift = inForm ? (NATIVE_KB ? Math.max(0, VV_KB - SB) : kbHeight()) : 0;   /* CTA sits 20px above the keyboard — the same as its side margin */ if (kbL.t !== lift) { kbL.set(lift); formKB(inForm); }
}
kbRows.addEventListener('pointerdown', e => { const b = e.target.closest('.k'); if (!b) return; e.preventDefault(); b.classList.add('down'); kbAct(b.dataset.k); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => kbRows.addEventListener(ev, () => kbRows.querySelectorAll('.k.down').forEach(b => setTimeout(() => b.classList.remove('down'), 80))));
kbPred.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !b.dataset.t) return; const t = kbTarget(); if (!t) return; t.value = b.dataset.t; t.dispatchEvent(new Event('input', { bubbles: true })); });
kbPred.addEventListener('pointerdown', e => e.preventDefault());
// card → search: the card itself grows into the full page (Apple-Maps style). The search field and the chips ride
// along inside it at the same card-local spots; on the way back it shrinks from every side and lands on the card.
// Driven by frame() with inline styles: what's drawn and what the code believes are always the same thing.
const sBoxEl = $('#sBox'), sBackEl = $('#sBack'), sSheet = $('#sSheet'), sNav = $('#search .s-nav'), sGrab = $('#sSheet .grab'), sTitle = $('#sSheet .ctitle');
const sIn0 = $('#sIn0'), sPh = $('#sPh');
const SPH = 'سفارشت به کجا ارسال بشه؟', KB_H = 335, NAV_DROP = 10;
const OPEN_EZ = bez(.32, .72, 0, 1), CLOSE_EZ = bez(.45, 0, .15, 1);
const TS = () => window.__TS || 1;   // test hook: stretch timers/tweens for frame-by-frame checks
let sBusy = false, cardA = .9;
const SSH = { cur: null, tw: null };
const cardBox = () => ({ top: sy.x + (S && S.cd || 0), left: 8, right: 8, bottom: 8, a: cardA, drop: TT, g: 1, r: 40 });   /* drop TT: the card's search sits under its title */
const fullBox = { top: 0, left: 0, right: 0, bottom: 0, a: 1, drop: NAV_DROP, g: 0, r: 48 };
function setPH(t) { sPh.textContent = t; }
function applySheet(c) {
  const st = sSheet.style; st.top = c.top.toFixed(2) + 'px'; st.left = c.left.toFixed(2) + 'px'; st.right = c.right.toFixed(2) + 'px'; st.bottom = c.bottom.toFixed(2) + 'px';
  st.backgroundColor = `rgba(255,255,255,${c.a.toFixed(3)})`; st.borderRadius = (c.r != null ? c.r : 40).toFixed(2) + 'px';
  const tf = `translateY(${c.drop.toFixed(2)}px)`; sNav.style.transform = tf; sRes.style.transform = tf; sGrab.style.opacity = c.g.toFixed(3); sTitle.style.opacity = clamp(c.g * 1.6 - .6, 0, 1).toFixed(3);
}
function sheetTo(from, to, dur, ease, done) { SSH.cur = { ...from }; SSH.tw = { from, to, t0: performance.now(), dur: dur * TS(), ease, done }; applySheet(from); }
function sheetTick(now) {
  const tw = SSH.tw; if (!tw) return;
  const k = cl01((now - tw.t0) / tw.dur), e = tw.ease(k), c = {};
  for (const key in tw.to) c[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * e;
  SSH.cur = c; applySheet(c);
  if (k >= 1) { SSH.tw = null; tw.done && tw.done(); }
}
function sKill() { SSH.tw = null; }
function sheetGeo() { sEl.style.setProperty('--kbB0', (NATIVE_KB ? VV_KB : 0) + 'px'); sEl.style.setProperty('--kbB', (NATIVE_KB ? VV_KB : kbHeight()) + 'px'); }
function openSearch() {
  if (!S || S.mode !== 'select' || S.busy || sBusy) return;
  sheetGeo(); clearTimeout(openSearch.t);
  sEl.classList.remove('closing', 'nokb', 'ready'); sEl.classList.add('opening');
  sRes.style.setProperty('--d0', '240ms');
  sIn.value = ''; sClr.classList.add('off'); setPH(ptEl.textContent || SPH);
  toastEl.classList.remove('on'); hintEl.classList.remove('on'); renderResults('');
  const chips = sRes.querySelector('.s-addr'); if (chips) chips.scrollLeft = -csS.x;   // same scroll as the card
  sEl.classList.add('on'); modal.classList.add('searching');
  if (NATIVE_KB) sIn.focus({ preventScroll: true });   /* phones: inside the tap, so iOS / Android raise their keyboard with the sheet */
  fullBox.r = PHONE_R; sheetTo(cardBox(), fullBox, 560, OPEN_EZ, () => { kbAllow(); softFocus(); });
  requestAnimationFrame(() => requestAnimationFrame(() => sEl.classList.add('ready')));
  openSearch.t = setTimeout(kbAllow, 320 * TS());   // keyboard follows the sheet — only once it's really up
}
function sheetIsOpen() { return sEl.classList.contains('on') && !sEl.classList.contains('closing') && !!SSH.cur && SSH.cur.top < 90; }
function kbAllow() { if (sheetIsOpen()) sEl.classList.remove('opening'); }
function resetSearch() {                        // hard reset: no half-open state can survive (replay, modal close, form)
  clearTimeout(openSearch.t); sKill(); sBusy = false;
  sEl.classList.remove('on', 'closing', 'nokb', 'ready', 'opening'); modal.classList.remove('searching', 'sclose');
}
function closeSearch() {
  if (!sEl.classList.contains('on') || sBusy) return;
  sBusy = true; sIn.blur(); clearTimeout(openSearch.t);
  const from = SSH.cur ? { ...SSH.cur } : { ...fullBox };
  sIn.value = ''; sClr.classList.add('off'); sIn0.classList.remove('has'); setPH(ptEl.textContent || SPH);
  const chips = sRes.querySelector('.s-addr'); if (chips) chips.scrollTo({ left: -csS.x, behavior: 'smooth' });
  sRes.scrollTo({ top: 0, behavior: 'smooth' });
  sEl.classList.remove('opening', 'ready'); sEl.classList.add('closing'); modal.classList.add('sclose');
  sheetTo(from, cardBox(), 680, CLOSE_EZ, () => {   // the sheet now sits exactly on the card: swap without a frame of difference
    modal.classList.remove('searching', 'sclose');
    requestAnimationFrame(() => { sEl.classList.remove('on', 'closing', 'nokb'); sKill(); sBusy = false; });
  });
}
// keyboard can be dismissed: tap empty space or start scrolling; tap the field to bring it back
function kbHide() { if (!sEl.classList.contains('on') || sEl.classList.contains('nokb')) return; sEl.classList.add('nokb'); sIn.blur(); }
function kbShow() { if (!sEl.classList.contains('nokb')) return; sEl.classList.remove('nokb'); softFocus(); }
sRes.addEventListener('pointerdown', e => { if (!e.target.closest('.s-row,.s-chip')) kbHide(); });
sRes.addEventListener('scroll', () => { if (sRes.scrollTop > 6) kbHide(); }, { passive: true });
sBoxEl.addEventListener('pointerdown', e => { if (!e.target.closest('#sClr')) kbShow(); });
sheetGeo();
pb.addEventListener('click', () => { if (curP() < .3) openSearch(); });
$('#lhClose').addEventListener('click', () => { if (!S || S.busy) return; lsS.set(0, 260, 32); sy.set(YCOL, 300, 32); });
$('#sBack').addEventListener('click', closeSearch);
sRes.addEventListener('click', e => {
  const c = e.target.closest('.s-chip'); if (c && c.dataset.q != null) { sIn.value = c.dataset.q; sRes.style.setProperty('--d0', '0ms'); renderResults(sIn.value); return; }
  if (c && c.dataset.saved != null) { closeSearch(); selectSaved(+c.dataset.saved); return; }
  if (c && c.dataset.mgr) { openMgr(); return; }
  const r = e.target.closest('.s-row'); if (!r) return; closeSearch();
  if (r.dataset.user) { if (JAM) { hint('موقعیت‌یاب در دسترس نیست؛ آدرس را جستجو کنید یا روی نقشه بگذارید', 3000); return; } flyTo(USER.x, USER.y, Math.max(cam.z, 1.4), null, () => settle()); return; }
  if (r.dataset.saved != null) { if (curP() > .3) sy.set(YCOL); pickSaved(+r.dataset.saved); return; }
  const x = SIDX[+r.dataset.ix]; let u = x.u, v = x.v;
  if (x.seg) { const [cu, cv] = toL(cam.x, cam.y); [u, v] = segNearest(x.seg, cu, cv); if (x.seg.major) { } }
  const [wx, wy] = toW(u, v); if (curP() > .3) sy.set(YCOL);
  flyTo(wx, wy, Math.max(cam.z, 1.35), null, () => settle());
});

/* ---------------- render loop ---------------- */
let lastT = performance.now(), lastMapT = '', liveUntil = 0, wasLive = false;
const fxEls = [...document.querySelectorAll('.fx-a')];
const cGrab = document.querySelector('#sheet > .grab');
// write a style only when it changed — the loop runs every frame and unchanged writes still cost style/layer work
const ss = (st, k, v) => { const c = st.__c || (st.__c = {}); if (c[k] !== v) { c[k] = v; st[k] = v; } };
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  for (let i = TW.length - 1; i >= 0; i--) { const t = TW[i]; const k = (now - t.t0) / t.dur; if (k < 0) continue; const e = t.ease(clamp(k, 0, 1)); t.fn(e); if (k >= 1) { TW.splice(i, 1); t.done && t.done(); } }
  SPRINGS.forEach(s => s.step(dt));
  if (!S || S.mode === 'closed') { requestAnimationFrame(frame); return; }
  // camera
  if (fly) { const k = clamp((now - fly.t0) / fly.dur, 0, 1), e = EIO(k); cam.x = lerp(fly.x0, fly.x1, e); cam.y = lerp(fly.y0, fly.y1, e); cam.z = lerp(fly.z0, fly.z1, e) * (1 - fly.dip * Math.sin(Math.PI * k)); if (k >= 1) { const cb = fly.cb; fly = null; cb ? cb() : settle(); } }
  if (zt) { const k = clamp((now - zt.t0) / zt.dur, 0, 1); if (k > 0) { cam.z = lerp(zt.z0, zt.z1, (zt.ease || EIO)(k)); if (k >= 1) zt = null; } }
  if (inert) { const ms = dt * 1000; cam.x -= inert.vx * ms / cam.z; cam.y -= inert.vy * ms / cam.z; const f = Math.pow(.9955, ms); inert.vx *= f; inert.vy *= f; if (Math.hypot(inert.vx, inert.vy) < .025) settle(); }
  { const [cu, cv] = toL(cam.x, cam.y), M = 700, u = clamp(cu, LO + M, HI - M), v = clamp(cv, LO + M, HI - M); if (u !== cu || v !== cv) [cam.x, cam.y] = toW(u, v); }   /* keep the camera inside the (rotated) street grid, so its empty edge never shows */
  const isLive = !!(mg || fly || zt || inert || now < liveUntil); if (isLive !== wasLive) { world.classList.toggle('live', isLive); wasLive = isLive; }
  if (S.fromForm && S.mode === 'select' && Math.abs(sy.x - YCOL) < 1) S.fromForm = false;
  const ay = anchorY(), z = cam.z;
  const mt = `translate3d(${(W / 2 - cam.x * z).toFixed(2)}px,${(ay - cam.y * z).toFixed(2)}px,0) scale(${z.toFixed(4)})`;
  if (mt !== lastMapT) { ss(world.style, 'transform', mt); lastMapT = mt; }
  const proj = (x, y) => [W / 2 + (x - cam.x) * z, ay + (y - cam.y) * z];
  STPINS.forEach(p => { let [x, y] = proj(p.x, p.y); if (JAM) { x += Math.sin(now / 900) * 26 + Math.sin(now / 370) * 9; y += Math.cos(now / 1100) * 22 + Math.sin(now / 510) * 8; } ss(p.el.style, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${p.s})`); });
  const LL = ALL(); SPINS.forEach(p => { const [x, y] = proj(p.a.x, p.a.y); ss(p.el.style, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${p.s})`); p.el.classList.toggle('hide', S.sel === LL.indexOf(p.a) && !S.moving && Math.hypot(p.a.x - cam.x, p.a.y - cam.y) < 2); });

  sheetTick(performance.now()); kbSync();
  if (!sg || sg.axis !== 'y') ls = Math.max(0, lsS.x);
  const p = curP(), fp = clamp(formS.x, 0, 1);
  // sheet — while the map moves the CTA steps aside and the card's content settles down into its place (S.cd)
  { const tg = S.mode === 'select' && !S.list && (S.moving || S.geoPending || !S.geo || S.panHint || !S.hinted) ? 0 : 1;   /* no CTA until the map has been moved once and the spot is located */ if (ctaV.t !== tg) ctaV.set(tg, tg ? 300 : 340, tg ? 30 : 34); }
  const cd = (1 - clamp(ctaV.x, 0, 1)) * CTA_DROP * (1 - clamp(p * 3, 0, 1)) * (1 - fp); S.cd = cd; const syv = sy.x + cd;
  ss(sheet.style, 'transform', `translate3d(0,${syv.toFixed(2)}px,0)`); ss(sheet.style, 'height', Math.max(0, H - 8 - syv) + 'px'); if (IS_MOB) ss(fabBg.style, 'transform', `translate3d(0,${(syv - 48).toFixed(1)}px,0)`); else ss(fabBg.style, 'top', (syv - 48).toFixed(1) + 'px');
  ss(cTitle.style, 'opacity', (1 - clamp(Math.max(p * 3, fp * 2), 0, 1)).toFixed(3));   /* desktop: moved by top — Safari drops backdrop-blur masks in a transformed layer; phones have no blur there, so a cheap GPU move */
  const inner = Math.max(0, BAR_TOP - 12 - sy.x - kbL.x);
  ss(selLEl.style, 'height', inner + 'px');
  { const q = S.mode === 'form' ? 0 : p, r = 255, g = 255, b2 = 255, al = lerp(IS_MOB ? .97 : .94, 1, Math.max(q, fp, clamp(S.jv || 0, 0, 1))); cardA = al; /* opaque while the GPS banner sits behind it */ ss(sheetBg.style, 'opacity', al.toFixed(3)); }
  { const k = clamp(fp, 0, 1), o = (-8 * k).toFixed(2) + 'px'; ss(sheetBg.style, 'left', o); ss(sheetBg.style, 'right', o); ss(sheetBg.style, 'bottom', o); ss(sheetBg.style, 'borderRadius', lerp(40, PHONE_R, k).toFixed(2) + 'px'); ss(cGrab.style, 'opacity', (1 - clamp(k * 2, 0, 1)).toFixed(3)); }   /* details sheet: the card grows to the phone's edges */
  {     const v = clamp(ctaV.x, 0, 1.05); ss(cta.style, 'opacity', v > .999 ? '' : clamp(v, 0, 1).toFixed(3)); ss(cta.style, 'transform', Math.abs(v - 1) < .001 ? '' : `translateY(${((1 - v) * 14).toFixed(2)}px) scale(${(.94 + .06 * v).toFixed(4)})`); ss(dock.style, 'pointerEvents', v < .5 ? 'none' : '');   /* the whole dock, or its empty box swallows taps on the lowered chips */ }
  ss(dock.style, 'transform', `translate3d(0,${(Math.max(0, sy.x - YCOL) - kbL.x).toFixed(2)}px,0)`);
  const pV = S.mode === 'form' ? (S.pHold || 0) * (1 - fp) : p;
  ss(mapDim.style, 'opacity', (pV * .34).toFixed(3));
  // pin
  const L = lift.x, pv = 1 - clamp(pV * 1.6, 0, 1);
  let sq = 0; if (L < .3 && lift.v < 0) sq = clamp(-lift.v / 30, 0, 1) * .045;   /* a hint of squash, not a heavy thud */
  if (L < 0) sq = Math.max(sq, clamp(-L * .35, 0, .04));
  ss(cpin.style, 'transform', `translate3d(${W / 2}px,${ay}px,0)`);
  { const k = (performance.now() - ringT0) / 1000; const on = k >= 0 && k < 1, e = on ? 1 - Math.pow(1 - k, 2.4) : 1;   /* soft landing ripple: eases in, swells a little, dissolves */
    ss(cpRing.style, 'opacity', on ? (.9 * Math.min(1, k / .08) * Math.pow(1 - k, 1.35)).toFixed(3) : '0'); ss(cpRing.style, 'transform', `scale(${on ? lerp(.4, 1.3, e).toFixed(3) : 1})`); } ss(cpin.style, 'opacity', pv);
  ss(cpBody.style, 'transform', `translateY(${(-L * 16).toFixed(2)}px) scale(${1 + sq * .6},${1 - sq})`);
  const Lc = clamp(L, 0, 2);
  ss(cpShadow.style, 'transform', `scale(${1 - .38 * clamp(Lc, 0, 1)})`); ss(cpShadow.style, 'opacity', 1 - .5 * clamp(Lc, 0, 1));
  ss(cpX.style, 'opacity', clamp(L, 0, 1) * (L < 2 ? 1 : 0));
  { const tg = bs.t > .5 && fp < .5 ? 1 : 0; if (pillS.t !== tg) pillS.set(tg, tg ? 220 : 520, tg ? 30 : 46);   /* opens with a simple ease-out (ζ≈1, no overshoot); closes briskly */
    const k = clamp(pillS.x, 0, 1), w = Math.max(42, 42 + ((S.pillW || 42) - 42) * k);   /* head: circle ⇄ capsule */
    ss(cpPill.style, 'width', w.toFixed(2) + 'px'); ss(cpPill.style, 'left', (21 - w / 2).toFixed(2) + 'px'); const to = clamp((k - .45) / .55, 0, 1); ss(cpT.style, 'opacity', to.toFixed(3)); ss(cpIc.firstElementChild.style, 'opacity', S.pillDot ? clamp(1 - k * 1.6, 0, 1).toFixed(3) : ''); }
  const B = bs.x; ss(bubble.style, 'opacity', clamp(B * 1.6, 0, 1) * (1 - fp)); ss(bubble.style, 'transform', `translateY(${(-L * 16 + (1 - B) * 10).toFixed(2)}px) scale(${(.55 + .45 * B).toFixed(3)})`);
  { const tg = JAM && S.mode === 'select' ? 1 : 0; if (jamS.t !== tg) jamS.set(tg); }
  const jv = clamp(jamS.x, 0, 1.2) * (1 - sstep(0, .35, p)) * (1 - fp); S.jv = jv;
  ss(gpsCard.style, 'top', (syv - 46 * jv).toFixed(1) + 'px'); ss(gpsCard.style, 'opacity', jv > .01 ? 1 : 0);
  if (menuFor && (Math.abs(menuFor.ls - ls) > 2 || p < .9)) closeRowMenu();
  ss(locBtn.style, 'transform', `translate3d(0,${(syv - 58 - 46 * jv).toFixed(1)}px,0)`); ss(locBtn.style, 'opacity', clamp(1 - pV * 3, 0, 1) * (1 - fp)); ss(locBtn.style, 'pointerEvents', pV < .2 && fp < .2 ? 'auto' : 'none');
  // selection layer
  const selL = selLEl; ss(selL.style, 'opacity', 1 - clamp(fp * 1.7, 0, 1)); ss(selL.style, 'pointerEvents', fp > .3 ? 'none' : '');
  ss(formL.style, 'opacity', clamp(fp * 1.4 - .25, 0, 1)); ss(formL.style, 'height', inner + 'px');
  fxEls.forEach((el, k) => { const q = clamp(fp * 1.5 - k * .12, 0, 1); ss(el.style, 'opacity', q); ss(el.style, 'transform', `translateY(${((1 - EO(q)) * 18).toFixed(2)}px)`); });
  const entK = i => S.entT0 ? EO(clamp((now - S.entT0 - i * 48) / 440, 0, 1)) : 1;
  { const want = S.mode === 'select' && !S.fromForm && (S.lm ? p > .2 : p > .3);   /* hysteresis */
    if (want !== !!S.lm) { S.lm = want; S.lmT = performance.now(); S.list = want; ctaState(); closeRowMenu(); modal.classList.toggle('listing', want); } }
  { const T = lmT();
    if (S.lm) {
      const a = eOut(cl01(T / 100)), b = cl01((T - 30) / 380);                   /* search pops out, title pops in */
      ss(pb.style, 'opacity', (1 - a).toFixed(3)); ss(pb.style, 'transform', `scale(${(1 - .06 * a).toFixed(4)})`); ss(pb.style, 'pointerEvents', 'none');
      ss(lh.style, 'opacity', cl01(b * 2.4).toFixed(3)); ss(lh.style, 'transform', `scale(${(.9 + .1 * eBack(b)).toFixed(4)})`);
    } else {
      const a = eOut(cl01(T / 90)), b = cl01((T - 40) / 380);                    /* title pops out, search pops back */
      ss(lh.style, 'opacity', (1 - a).toFixed(3)); ss(lh.style, 'transform', `scale(${(1 - .06 * a).toFixed(4)})`);
      ss(pb.style, 'opacity', cl01(b * 2.4).toFixed(3)); ss(pb.style, 'transform', `scale(${(.94 + .06 * eBack(b)).toFixed(4)})`); ss(pb.style, 'pointerEvents', b > .5 ? '' : 'none');
    } }
  const n = ITEMS.length;
  ss(addRow.style, 'top', (addRowY() - ls) + 'px');
  const mcs = maxCS(); { const fa_ = S.lm ? 1 : clamp(1 - (mcs - csS.x) / 64, 0, 1); /* fade relaxes as the row reaches its end */ const mk = S.lm ? `linear-gradient(to bottom, transparent ${ROW_TOP - 12}px, #000 ${ROW_TOP + 4}px)` /* list scrolls under the header, not over it */ : `linear-gradient(to right, rgba(0,0,0,${(.12 + .88 * fa_).toFixed(2)}) 0, #000 64px)`; if (itemsL._mk !== mk) { itemsL._mk = mk; ss(itemsL.style, 'webkitMaskImage', itemsL.style.maskImage = mk); } }
  if (!sg && (csS.t < 0 || csS.t > mcs)) csS.set(clamp(csS.t, 0, mcs), 260, 30);
  { const show = hasMgr() && !S.lm && S.mode === 'select', w = mgrW(), lf = ITEMS.length ? rectFor(Math.min(ITEMS.length, CHIP_MAX) - 1).f : 1;
    ss(mgrChip.style, 'transform', `translate3d(${(CW - 12 - chipsTotal() - (ITEMS.length ? CHIP_G : 0) + csS.x - w).toFixed(1)}px,${CH_TOP}px,0)`);
    ss(mgrChip.style, 'width', w + 'px'); ss(mgrChip.style, 'opacity', show ? (lf * clamp(1 - p * 6, 0, 1)).toFixed(3) : '0'); ss(mgrChip.style, 'pointerEvents', show && p < .1 ? 'auto' : 'none'); }
  ITEMS.forEach((it, i) => {
    const r = rectFor(i), e = r.e;
    const x = r.x + it.ox.x, y = r.y + it.oy.x + r.dy;
    it.last = { x, y, w: r.w, h: r.h };
    const st = it.el.style;
    ss(st, 'left', x.toFixed(2) + 'px'); ss(st, 'top', y.toFixed(2) + 'px'); ss(st, 'width', r.w.toFixed(2) + 'px'); ss(st, 'height', r.h.toFixed(2) + 'px');
    ss(st, 'borderRadius', lerp(22, 20, e).toFixed(2) + 'px');
    const en_ = entK(i + 1), s = it.sc.x * it.pr.x;
    ss(st, 'transform', `translateY(${((1 - en_) * 18).toFixed(2)}px) scale(${(s * r.s).toFixed(4)})`);
    ss(st, 'opacity', (en_ * clamp(it.sc.x * 1.4 - .3, 0, 1) * r.f).toFixed(3)); ss(st, 'pointerEvents', r.f < .3 ? 'none' : '');
    const k1 = (1 - e).toFixed(3), on = S.sel === i;            // chip (card) → plain divided row
    ss(it.bg.style, 'background', `rgba(245,245,245,${k1})`); ss(it.bg.style, 'borderColor', on ? `rgba(0,0,0,${k1})` : `rgba(214,214,214,${k1})`);
    ss(it.bg.style, 'boxShadow', on ? `inset 0 0 0 1px rgba(0,0,0,${k1})` : ''); it.bg.style.setProperty('--il', on ? 0 : k1);
    it.el.classList.toggle('sel', on);
    it.el.classList.toggle('rowsel', on && e === 1);
    ss(it.dv.style, 'right', '4px'); ss(it.dv.style, 'opacity', sstep(.5, 1, r.q) * (i === n - 1 || on || S.sel === i + 1 ? 0 : 1));
    const isz = lerp(24, 44, e), gsz = 24, icx = r.w - lerp(20, 26, e), icy = lerp(CARD_H / 2, ROW_H / 2, e);
    ss(it.icw.style, 'width', it.icw.style.height = isz + 'px'); ss(it.icw.style, 'left', (icx - isz / 2) + 'px'); ss(it.icw.style, 'top', (icy - isz / 2) + 'px');
    if (it._g !== gsz) { it._g = gsz; ss(it.gl.style, 'width', it.gl.style.height = gsz + 'px'); ss(it.gl.style, 'margin', (-gsz / 2) + 'px 0 0 ' + (-gsz / 2) + 'px'); }
    ss(it.icbg.style, 'opacity', e); ss(it.icw.style, 'color', on && e === 1 ? '#fff' : '#000');
    ss(it.t.style, 'right', lerp(40, 60, e) + 'px'); ss(it.t.style, 'left', lerp(16, 44, e) + 'px'); ss(it.t.style, 'top', lerp(10, 14, e) + 'px'); ss(it.t.style, 'fontWeight', Math.round(lerp(500, 700, e))); ss(it.ts.style, 'opacity', 1 - sstep(0, .35, r.q)); 
    
    const ae = sstep(.45, 1, r.q); ss(it.ad.style, 'right', '60px'); ss(it.ad.style, 'left', '44px'); ss(it.ad.style, 'top', (42 + (1 - ae) * 8) + 'px'); ss(it.ad.style, 'opacity', ae);
    const eo = sstep(.6, 1, r.q), ept = r.q > .9 ? 'auto' : 'none';
    ss(it.ed.style, 'left', '0px'); ss(it.ed.style, 'top', ((ROW_H - 32) / 2) + 'px'); ss(it.ed.style, 'opacity', eo); ss(it.ed.style, 'pointerEvents', ept);
    ss(it.el.style, 'zIndex', it.born ? 99 : n - i);
  });
  requestAnimationFrame(frame);
}

/* ---------------- boot / replay ---------------- */
function reset() {
  TW.length = 0; stopCam();
  if (S) clearTimeout(S.geoT);
  ADDR = INIT().map(prepAddr); HIST = INIT_HIST().map(prepAddr); ADDR.concat(HIST).forEach((a, i) => { a.ord = i; });
  S = { mode: 'closed', sel: -1, homeId: 2, geo: null, moving: false, geoPending: false, busy: false, entT0: 0, hinted: false };
  setModalLive(false); morphEnd(); home.style.visibility = ''; modal.classList.remove('form', 'listing');
  resetSearch(); toastEl.classList.remove('on'); formS.snap(0); hintEl.classList.remove('on'); cta.classList.remove('done');
  setHomeAddr('محل کار');
  buildItems(false); buildPins(); sendAsk(); if (!$('#splash')) toHome({ t: 'askIn' });
  ctaCur = ''; ctaL.textContent = 'تایید آدرس';
}
function autoOpen() {
  const td = $('#tapdot'), r = locRect();
  td.style.left = (r.l + r.w * .55) + 'px'; td.style.top = (r.t + r.h / 2) + 'px';
  setTimeout(() => { td.classList.remove('go'); void td.offsetWidth; td.classList.add('go'); }, 650);
  setTimeout(() => toHome({ t: 'bump', dur: 360 }), 760);
  setTimeout(() => openModal(), 980);
}
function setJam(on) {
  JAM = on; modal.classList.toggle('jam', on); gpsT.setAttribute('aria-pressed', on);
  gpsCard.classList.toggle('on', on && S && S.mode !== 'closed');
  locBtn.classList.toggle('jam', on); locBtn.querySelector('i').innerHTML = ic(on ? 'gpsOffF' : 'nav');
  locBtn.setAttribute('aria-label', on ? 'موقعیت‌یاب: اختلال' : 'موقعیت فعلی من');
  pinsL.querySelectorAll('.udot').forEach(u => u.classList.toggle('jam', on));
  if (on && S && S.mode === 'select' && !S.busy) zoomTo(Math.max(cam.z, zBase()), 600);
  if (sEl.classList.contains('on')) renderResults(sIn.value);
}
gpsT.addEventListener('click', () => setJam(!JAM));
/* usability flags on the desktop stage — flip FEAT live, no reload */
function setFeat(k, on) {
  FEAT[k] = on; $(k === 'recipient' ? '#ffRecv' : '#ffQuick').setAttribute('aria-pressed', on);
  if (k === 'recipient') { fx4.hidden = !on; if (!on) setRcv(false); if (S && S.mode === 'form') setTimeout(formRefit, 60); }
}
$('#ffRecv').addEventListener('click', () => setFeat('recipient', !FEAT.recipient));
$('#ffQuick').addEventListener('click', () => setFeat('quickChip', !FEAT.quickChip));
setFeat('recipient', FEAT.recipient); setFeat('quickChip', FEAT.quickChip);
addrBtn.addEventListener('click', () => { if (S.mode === 'closed' && !S.busy) openModal(); });
$('#replay').addEventListener('click', () => { reset(); });
document.addEventListener('keydown', e => { if ((e.key === 'g' || e.key === 'G' || e.key === 'گ') && !(e.target && e.target.tagName === 'INPUT')) { setJam(!JAM); return; } if (e.key === 'Escape') { if (sEl.classList.contains('on')) closeSearch(); else if (S.mode === 'form') closeForm(); else if (S.mode === 'select') closeModal(null); } });
let rzT = 0, rzH = 0, rzW = 0;
window.addEventListener('resize', () => { cancelAnimationFrame(rzT); rzT = requestAnimationFrame(() => { if (innerHeight === rzH && innerWidth === rzW) return; rzH = innerHeight; rzW = innerWidth; fit(); }); });

fillIcons();
world.innerHTML = buildMapSVG();
buildIndex();
fit();
reset();
setJam(JAM);
requestAnimationFrame(frame);
const go = () => { ITEMS.forEach(it => it.w = chipW(it.a)); window.READY = true; if (/[?&]open\b/.test(location.search)) autoOpen(); };   // the user opens the address picker themselves (?open = demo/test auto-open)
(document.fonts && document.fonts.load ? Promise.all([document.fonts.load('500 15px Digikala'), document.fonts.load('700 15px Digikala')]).catch(() => {}) : Promise.resolve()).then(go);
window.__app = { get ITEMS() { return ITEMS; }, get cs() { return [csS.x, maxCS()]; }, csS, get HIST() { return HIST; }, buildItems, buildPins, setJam, get S() { return S; }, cam, sy, get ADDR() { return ADDR; }, openModal, openForm, selectSaved, flyTo, settle, YS: () => ({ YCOL, YEXP, YFORM }), openSearch, renderResults, lift, ls: () => ls, lm: () => listMax() };
})();
