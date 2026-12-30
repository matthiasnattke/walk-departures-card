/* Walk Departures Card – departure board that knows how long you walk and says when to leave.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const WDP_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in walk-departures-card-lang.js (made from translations/*.json) and are loaded when needed.
const WDP_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const WDP_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const WDP_CARDS = new Set(), WDP_WAIT = {};
const WDP_LOAD = (l) => {
  if (WDP_WAIT[l]) return;
  WDP_WAIT[l] = import(new URL('./walk-departures-card-lang.js?v=' + WDP_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    WDP_FORM[l] = x.WDP_FORM; WDP_I18N[l] = x.WDP_I18N;
    WDP_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { WDP_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('walk-departures-card: language file not loaded, texts stay in English', e));
};
const WDP_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = WDP_ALIAS[w] || (WDP_CODES.includes(w) ? w : w.split('-')[0]);
  if (WDP_I18N[l]) return l;
  if (WDP_CODES.includes(l)) WDP_LOAD(l);
  return 'en';
};
const WDP_I18N = {
  en: {
    none: "No departures",
    gone: "not available",
    now: "now",
    cancel: "cancelled",
    walk: "{0} walk",
    late: "too late to catch",
    go: "leave now",
    goin: "leave in {0}",
    goat: "leave at {0}",
    plat: "Platform {0}",
    delay: "{0} late",
    next: "Next departure {0}",
  },
  de: {
    none: "Keine Abfahrten",
    gone: "nicht erreichbar",
    now: "jetzt",
    cancel: "fällt aus",
    walk: "{0} zu Fuß",
    late: "nicht mehr zu schaffen",
    go: "jetzt losgehen",
    goin: "losgehen in {0}",
    goat: "losgehen um {0}",
    plat: "Gleis {0}",
    delay: "{0} Verspätung",
    next: "nächste Abfahrt {0}",
  },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const WDP_UI = (o) => { const el = document.querySelector('home-assistant'); return o[WDP_LANG(el && el.hass)]; };
const WDP_FORM = {
  en: {
    entity: "Departure sensor",
    title: "Title",
    walk: "Walking time in minutes",
    count: "Departures shown",
    lines: "Only these lines, separated by commas",
    direction: "Only this direction",
    split: "Group by direction",
    compact: "Compact view",
    style: "Display mode",
    train: "Train",
    bus: "Bus",
    sleep_minutes: "Sleep when the next departure is further away than (minutes)",
  },
  de: {
    entity: "Abfahrtssensor",
    title: "Titel",
    walk: "Gehzeit in Minuten",
    count: "Gezeigte Abfahrten",
    lines: "Nur diese Linien, durch Kommas getrennt",
    direction: "Nur diese Richtung",
    split: "Nach Richtung gruppieren",
    compact: "Kompakte Ansicht",
    style: "Darstellung",
    train: "Zug",
    bus: "Bus",
    sleep_minutes: "Ruheansicht, wenn die nächste Abfahrt weiter weg ist als (Minuten)",
  },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let WDP_F = { n: 'en', t: {} }, WDP_L = null;
const WDP_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === WDP_L) return; WDP_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  WDP_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const WDP_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; WDP_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
const WDP_FILL = (s, ...a) => a.reduce((t, v, i) => t.split(`{${i}}`).join(v), s);
const WDP_ESC = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const WDP_REG = (h, id) => (h && h.entities && h.entities[id]) || {};
// All entities of the same device, without hidden ones.
// State and name in the user's language, as Home Assistant itself shows them.
const WDP_NAME = (h, id, short) => { const s = h.states[id], r = WDP_REG(h, id), d = h.devices && h.devices[r.device_id]; let n = String((s && s.attributes.friendly_name) || id || ''); const p = d && (d.name_by_user || d.name); if (short && p && n.startsWith(p + ' ')) n = n.slice(p.length + 1); return n; };
const WDP_MORE = (el, entityId) => entityId && el.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
const WDP_LOC = (h) => { const l = (h.locale && h.locale.language) || h.language || 'en'; try { new Intl.DateTimeFormat(l); return l; } catch (e) { return 'en'; } };
const WDP_CLOCK = (h, t) => { const l = WDP_LOC(h), h12 = new Intl.DateTimeFormat(l, { hour: 'numeric', ...WDP_F.t }).resolvedOptions().hour12; return new Date(t).toLocaleTimeString(l, { hour: h12 ? 'numeric' : '2-digit', minute: '2-digit', ...WDP_F.t }); };
// Right-to-left languages: number and unit stay together in their order.
const WDP_U = (t) => `\u2066${t}\u2069`;
const WDP_DUR = (m) => { const n = Math.max(0, Math.round(m)); return WDP_U(n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}`); };
const WDP_FORMOF = (schema) => { const T = WDP_UI(WDP_FORM); return { schema: schema(T), computeLabel: (s) => T[s.name] || s.title || '' }; };
const WDP_CSS = `ha-card{display:block;padding:16px;container-type:inline-size;box-sizing:border-box;--mut:var(--secondary-text-color,#666);--fg:var(--primary-text-color,#212121);--line:var(--divider-color,#ddd);--soft:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg)}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}.ti{font-size:19px;overflow-wrap:anywhere}.mu{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
button{font:inherit;font-size:13px;border:0;border-radius:99px;padding:7px 14px;min-height:34px;cursor:pointer;background:var(--soft);color:var(--fg)}button:disabled{cursor:default;opacity:.6}
svg text{font-family:inherit}`;
// Attribute names of the usual departure integrations; the first one that fits is taken.
const WDP_LISTS = ['next_departures', 'departures', 'next', 'departure_board', 'stop_events', 'data'];
const WDP_LINE = ['line_name', 'line.name', 'line', 'route', 'train', 'number', 'route_short_name'];
const WDP_DEST = ['destination', 'direction', 'headsign', 'final_stop', 'towards', 'trip_headsign'];
const wdpList = (s, own) => { const a = (s && s.attributes) || {}, k = [own, ...WDP_LISTS].find((x) => x && Array.isArray(a[x])); return k ? a[k] : null; };
const wdpPick = (d, keys) => { for (const k of keys) { const v = k.split('.').reduce((o, x) => (o == null ? o : o[x]), d); if (v != null && v !== '' && typeof v !== 'object') return v; } return null; };
const wdpTime = (v) => {
  if (v == null) return NaN; const n = Number(v); if (Number.isFinite(n) && n > 1e9) return n > 1e11 ? n : n * 1000;
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(v).trim()); if (m) { const d = new Date(); d.setHours(+m[1], +m[2], 0, 0); if (d.getTime() < Date.now() - 6 * 36e5) d.setDate(d.getDate() + 1); return d.getTime(); }
  return new Date(v).getTime();
};
const wdpIs = (h, i) => i.startsWith('sensor.') && (wdpList(h && h.states && h.states[i]) || []).some((d) => d && typeof d === 'object' && wdpPick(d, WDP_LINE) != null && wdpPick(d, WDP_DEST) != null);
class WalkDeparturesCard extends HTMLElement {
  static getStubConfig(h) { const S = (h && h.states) || {}; return { entity: (Object.keys(S).find((i) => wdpIs(h, i)) || Object.keys(S).find((i) => i.startsWith('sensor.') && (wdpList(S[i]) || []).some((d) => d && typeof d === 'object'))) || '', walk: 5 }; }
  static getConfigForm() {
    const num = (min, max) => ({ number: { mode: 'box', min, max } }), txt = { text: {} };
    return WDP_FORMOF((T) => [
      { name: 'entity', required: true, selector: { entity: { filter: { domain: 'sensor' } } } }, { name: 'title', selector: txt },
      { type: 'grid', name: '', schema: [{ name: 'walk', selector: num(0, 120) }, { name: 'count', selector: num(1, 20) }, { name: 'lines', selector: txt }, { name: 'direction', selector: txt }, { name: 'split', selector: { boolean: {} } }, { name: 'compact', selector: { boolean: {} } }, { name: 'style', selector: { select: { mode: 'dropdown', options: ['train', 'bus'].map((value) => ({ value, label: T[value] })) } } }, { name: 'sleep_minutes', selector: num(0, 1440) }] },
    ]);
  }
  setConfig(c) {
    if (!c || !String(c.entity || '').startsWith('sensor.')) throw new Error('entity (departure sensor) is required');
    this._c = c; this._sig = null; if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    WDP_A11Y(this, { keys: '.hd' });
  }
  connectedCallback() { this._t = setInterval(() => this._hass && this._render(), 20e3); }
  disconnectedCallback() { clearInterval(this._t); }
  getCardSize() { return this._c.compact ? 2 : 4; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  set hass(h) { if (!h) return; WDP_SYNC(h); this._hass = h; const s = h.states[this._c.entity], sig = WDP_LANG(h) + (s ? s.state + s.last_updated : '-'); if (sig !== this._sig) { this._sig = sig; this._render(); } }

  _rows(s) {
    const c = this._c, f = Number(c.delay_factor) > 0 ? Number(c.delay_factor) : 1, now = Date.now(), want = String(c.lines == null ? '' : c.lines).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean), dir = String(c.direction || '').trim().toLowerCase();
    const l = (wdpList(s, c.attribute) || []).filter((d) => d && typeof d === 'object').map((d) => {
      const T = (k) => wdpTime(wdpPick(d, k)), plan = T(['planned_departure', 'plannedWhen', 'planned_time', 'scheduled', 'scheduled_departure', 'aimed_departure_time', 'scheduledDeparture', 'scheduled_time']); let real = T(['departure_timestamp', 'timestamp', 'when', 'estimated_departure', 'expected_departure_time', 'expected', 'realtime', 'departure', 'due_at', 'departure_time', 'time', 'datetime']), delay = Number(wdpPick(d, ['delayDeparture', 'delay', 'delay_minutes'])) * f;
      if (!Number.isFinite(real)) { const m = Number(wdpPick(d, ['due_in', 'minutes', 'countdown', 'in'])); real = Number.isFinite(plan) ? plan + (delay || 0) * 6e4 : Number.isFinite(m) && wdpPick(d, ['due_in', 'minutes', 'countdown', 'in']) != null ? now + m * 6e4 : NaN; }
      if (!Number.isFinite(delay)) delay = Number.isFinite(plan) ? (real - plan) / 6e4 : 0;
      const no = wdpPick(d, ['is_cancelled', 'isCancelled', 'cancelled', 'canceled']);
      return { t: real, delay: Math.round(delay), sched: Number.isFinite(plan) ? plan : real - Math.round(delay) * 6e4, line: String(wdpPick(d, WDP_LINE) || '').trim(), dest: String(wdpPick(d, WDP_DEST) || ''), plat: wdpPick(d, ['platform', 'track', 'plannedPlatform', 'stop_platform']), no: no === true || no === 1 || /^(true|1)$/i.test(String(no)), msgs: d.messages };
    }).filter((r) => r.t > now - 30e3 && (!want.length || want.includes(r.line.toLowerCase()) || want.includes(r.line.split(/\s+/).pop().toLowerCase())) && (!dir || r.dest.toLowerCase().includes(dir))).sort((a, b) => a.t - b.t);
    // Some sources list the same journey twice.
    return l.filter((r, i) => !l.slice(0, i).some((o) => o.line === r.line && o.dest === r.dest && o.t === r.t));
  }

  _render() {
    const h = this._hass, c = this._c, T = WDP_I18N[WDP_LANG(h)], esc = WDP_ESC, s = h.states[c.entity], now = Date.now(), walk = Number(c.walk) > 0 ? Math.min(600, Number(c.walk)) : 0, rows = this._rows(s), n = Math.min(50, Math.max(1, Math.round(Number(c.count)) || (c.compact ? 1 : c.split ? 3 : 5)));
    const min = (r) => Math.floor((r.t - now) / 6e4 + 1e-6), ok = (r) => !r.no && min(r) >= walk, cut = (l) => (c.compact && l.some(ok) ? l.filter(ok) : l).slice(0, n), groups = c.split ? [...new Set(rows.map((r) => r.dest))].sort().map((d) => [d, cut(rows.filter((r) => r.dest === d))]) : [['', cut(rows)]];
    const row = (r, next) => {
      const m = min(r), go = m - walk, cls = r.no ? 'x' : walk && go < 0 ? 'miss' : walk && go <= 5 ? 'go' : next ? 'nx' : '', hint = r.no || !walk ? '' : go < 0 ? T.late : go === 0 ? T.go : go < 60 ? WDP_FILL(T.goin, WDP_DUR(go)) : WDP_FILL(T.goat, WDP_CLOCK(h, r.t - walk * 6e4));
      return `<li class="${cls}"><span class="tm">${esc(WDP_CLOCK(h, r.sched))}${r.delay > 0 && !r.no ? ` <em aria-label="${esc(WDP_FILL(T.delay, WDP_DUR(r.delay)))}">+${r.delay}</em>` : ''}</span>${r.line ? `<span class="ln ${/^(RE|RER|IRE|TER)\b|^RE\d/i.test(r.line) ? 're' : /^(RB|R)\s?\d/i.test(r.line) ? 'rb' : /^(S|ICE|IC|EC|TGV|RJX?|NJ)\s?\d*$|^(ICE|IC|EC|TGV|RJX?|NJ)\b/i.test(r.line) ? 'fv' : 'bu'}">${esc(r.line)}</span>` : ''}<span class="ds"><b>${esc(r.dest)}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</span>${r.plat != null ? `<span class="pf">${esc(WDP_FILL(T.plat, String(r.plat)))}</span>` : ''}<span class="cd">${r.no ? T.cancel : m < 1 ? T.now : WDP_DUR(m)}</span></li>`;
    };
    const body = groups.filter((g) => g[1].length).map(([d, l]) => { const i = l.findIndex(ok); return `${d && !c.compact ? `<h3>${esc(d)}</h3>` : ''}<ul>${l.map((r, k) => row(r, k === i)).join('')}</ul>`; }).join('') || `<p>${s && s.state !== 'unavailable' ? T.none : T.gone}</p>`;
    const title = c.title != null ? c.title : WDP_NAME(h, c.entity), bus = c.style === 'bus';
    const icon = bus ? '<svg viewBox="0 0 40 40" class="ic" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffd800" stroke="#007a3d" stroke-width="4"/><path d="M14,11v18M26,11v18M14,20h12" stroke="#007a3d" stroke-width="4.2" fill="none" stroke-linecap="square"/></svg>' : '<svg viewBox="0 0 40 40" class="ic" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="7" fill="#fff"/><path d="M13,8h14a4,4 0 0 1 4,4v14a4,4 0 0 1 -4,4h-14a4,4 0 0 1 -4,-4v-14a4,4 0 0 1 4,-4Zm0,5v7h14v-7Zm1.5,11a1.8,1.8 0 1 0 .01,0Zm11,0a1.8,1.8 0 1 0 .01,0ZM13,33l-2,3M27,33l2,3" fill="#0a2a66" stroke="#0a2a66" stroke-width="1.6" fill-rule="evenodd"/></svg>';
    // Nothing for a long time: only one quiet line until the next departure comes closer.
    const nx = rows.find((r) => !r.no), zz = Number(c.sleep_minutes), quiet = !!s && s.state !== 'unavailable' && zz > 0 && (!nx || nx.t - now > zz * 6e4);
    const says = (l) => (Array.isArray(l) ? l : []).map((m) => (typeof m === 'string' ? m : m && (m.text || m.message || m.title))).filter((m) => typeof m === 'string' && m), msgs = quiet || c.compact ? [] : [...new Set([...says(s && s.attributes.station_messages), ...rows.flatMap((r) => says(r.msgs))])].slice(0, 8);
    const foot = msgs.length ? `<div class="tk"><span style="animation-duration:${Math.max(14, Math.round(msgs.join('').length / 6))}s">${esc(msgs.join('  +++  '))}</span></div>` : '';
    this.shadowRoot.innerHTML = `<style>
ha-card{display:block;background:${bus ? '#1e2b26' : '#0a2a66'};color:#fff;border:0;padding:14px;font-variant-numeric:tabular-nums;container-type:inline-size;overflow:hidden}
.hd{display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:8px}.ic{width:34px;height:34px;flex:none}.hd>div{min-width:0}.ti{display:block;font-size:19px;font-weight:500;line-height:1.2;overflow-wrap:anywhere}.wk{display:block;font-size:13px;color:#d3dcee}.zs{margin:0}.zs .ic{width:24px;height:24px;filter:grayscale(.6)}.zs .ti{font-size:15px}
.tk{direction:ltr;margin-top:10px;background:rgba(0,0,0,.28);border-radius:6px;overflow:hidden;white-space:nowrap;font-size:13px;padding:5px 0}.tk span{display:inline-block;padding-inline-start:100%;animation:tick 14s linear infinite}.tk:hover span{animation-play-state:paused}@keyframes tick{to{transform:translateX(-100%)}}@media (prefers-reduced-motion:reduce){.tk{white-space:normal}.tk span{padding:0 8px}}
h3{font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:.05em;color:#d3dcee;border-bottom:1px solid rgba(255,255,255,.22);padding-bottom:3px;margin:12px 0 2px;overflow-wrap:anywhere}ul{list-style:none;margin:0;padding:0}
li{display:flex;align-items:center;gap:10px;padding:7px 6px;font-size:15px;border-top:1px solid rgba(255,255,255,.16)}ul li:first-child{border-top:0}
.tm{flex:none;font-weight:600;min-width:58px}em{font-style:normal;font-size:13px;color:#ffb4ab}.ln{flex:none;min-width:34px;max-width:88px;text-align:center;border-radius:5px;padding:2px 6px;font-size:13px;font-weight:700;background:#a0379a;color:#fff;box-sizing:border-box;overflow-wrap:anywhere}.re{background:#c8102e}.rb{background:#2468b4}.fv{background:#f0f0f0;color:#0a2a66}.pf{flex:none;font-size:13px;color:#d3dcee;max-width:26%;overflow-wrap:anywhere}
.ds{flex:1;min-width:0}.ds b{font-weight:500;display:block;overflow-wrap:anywhere}small{display:block;font-size:12.5px;color:#d5dff5;overflow-wrap:anywhere}.cd{flex:none;font-weight:700;text-align:end;max-width:34%}
.nx{background:rgba(255,255,255,.12);border-radius:7px}.go{background:#ffd800;color:#17202a;border-radius:7px}.go small{color:#17202a;font-weight:700}.go em{color:#9c0010}.go .pf{color:#17202a}.miss .tm,.miss b,.miss .cd{color:#aebbd9;font-weight:400}.x .tm,.x b{text-decoration:line-through}.x .cd{color:#ffb4ab}p{margin:8px 0 2px;color:#d5dff5}
@container (max-width:330px){li{flex-wrap:wrap;gap:4px 8px}.ds{order:9;flex-basis:100%}.cd{margin-inline-start:auto}}
</style><ha-card>${quiet ? `<div class="hd zs">${icon}<div><span class="ti">${esc(title)}</span><span class="wk">🌙 ${nx ? `${esc(WDP_FILL(T.next, WDP_CLOCK(h, nx.t)))}${nx.line || nx.dest ? ` · ${esc([nx.line, nx.dest].filter(Boolean).join(' → '))}` : ''}` : T.none}</span></div></div>` : `<div class="hd">${icon}<div>${title === '' ? '' : `<span class="ti">${esc(title)}</span>`}${walk ? `<span class="wk">🚶 ${WDP_FILL(T.walk, WDP_DUR(walk))}</span>` : ''}</div></div>${body}${foot}`}</ha-card>`;
    this.shadowRoot.querySelector('.hd').addEventListener('click', () => { if (/^\/(?!\/)/.test(String(c.path || ''))) { history.pushState(null, '', c.path); window.dispatchEvent(new CustomEvent('location-changed', { bubbles: true, composed: true })); } else WDP_MORE(this, c.entity); });
  }
}
if (!customElements.get('walk-departures-card')) customElements.define('walk-departures-card', WalkDeparturesCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'walk-departures-card')) window.customCards.push({ type: 'walk-departures-card', name: 'Walk Departures Card', description: 'Departure board that knows how long you walk and says when to leave', preview: true, documentationURL: 'https://github.com/matthiasnattke/walk-departures-card', getEntitySuggestion: (h, id) => (wdpIs(h, id) ? { config: { type: 'custom:walk-departures-card', entity: id, walk: 5 } } : null) });
console.info(`%c WALK-DEPARTURES-CARD %c ${WDP_VERSION} `, 'color:#fff;background:#0a2a66;font-weight:700', 'color:#0a2a66;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) WDP_LANG(el.hass); }
