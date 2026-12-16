const paths = {
  logo: '<g transform="scale(.026316) translate(-56 -56)" stroke="none" stroke-width="0"><defs><linearGradient id="wmbg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1b2a6b"/><stop offset=".55" stop-color="#2a3fb8"/><stop offset="1" stop-color="#5a3fd6"/></linearGradient><linearGradient id="wmwing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd166"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient><radialGradient id="wmglow" cx=".3" cy=".25" r=".8"><stop stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs><rect x="56" y="56" width="912" height="912" rx="224" fill="url(#wmbg)"/><rect x="56" y="56" width="912" height="912" rx="224" fill="url(#wmglow)"/><g fill="url(#wmwing)" transform="translate(470 400) scale(1.18) translate(-470 -400)"><path d="M470 330C390 250 260 205 150 215C180 270 225 305 275 325C220 335 190 350 165 375C225 400 280 405 330 400C285 425 260 445 240 475C300 490 355 480 400 460C385 490 375 520 372 555C410 545 445 520 470 490Z"/></g><path d="M450 230L450 770L580 650L670 840L755 800L665 610L835 600Z" fill="#ffffff" stroke="#1b2a6b" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></g>',
  display: '<rect x="2" y="4" width="20" height="14" rx="2.8"/><path d="M8 21h8M12 18v3"/>',
  ridge: '<path d="m1 19 9-15 5 8 2-3 6 10ZM7 10l3 2 2-3"/>',
  reset: '<path d="M3 5v6h6M3.5 10a8.5 8.5 0 1 1 1.8 8"/>',
  star: '<path d="m12 2 3.2 6.5 7.1 1-5.1 5 1.2 7L12 18.2l-6.4 3.3 1.2-7-5.1-5 7.1-1Z"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  single: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  dual: '<circle cx="8" cy="12" r="6.5"/><circle cx="16" cy="12" r="6.5"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="3" stroke="none" fill="currentColor"/>',
  circle: '<path d="M16 4c-6-1-14 4-14 10 0 4 4 6 8 6 6 0 12-5 12-10 0-4-7-6-11-2"/>',
  type: '<path d="M4 8V5h16v3M12 5v15m-3 0h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  pointer:
    '<path d="M3 2.2 21 12q.9.5-.2.9l-7.1 1.2-3.4 6.8q-.4.8-.8-.1Z" fill="currentColor" stroke="white" stroke-width="1.3"/>',
  tune: '<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2.3"/><circle cx="16" cy="17" r="2.3"/>',
  eraser:
    '<path d="m3 13 10-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-9 9H8l-5-4a2 2 0 0 1 0-3ZM7 9l9 8M11 20h10"/>',
  play: '<path d="M7 4v16l13-8Z" fill="currentColor"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  drag: '<path stroke-width="3" d="M8 6h.1M16 6h.1M8 12h.1M16 12h.1M8 18h.1M16 18h.1"/>',
}
let instance = 0
export function icons() {
  for (const el of document.querySelectorAll('[data-icon]')) {
    // Full-colour glyphs carry gradients, so every copy needs its own ids (hidden copies cannot supply them).
    const suffix = instance++
    const glyph = paths[el.dataset.icon].replace(/\bwm[a-z]+/g, (id) => id + suffix)
    el.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
      glyph +
      '</svg>'
  }
}
