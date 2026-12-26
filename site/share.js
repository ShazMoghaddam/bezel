// Shareable Studio links: the current tile travels in ?design=, as base64url
// JSON: { t: type, a: attributes, v: CSS variables, s: size }.

export const b64url = {
  encode: (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  decode: (code) => new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))),
};

// Never put in a shared link. A private calendar address works like a password:
// anyone who has it can read the calendar.
const PRIVATE = ['ics'];

/** The ?design= code for a tile, without empty settings or private ones. */
export function designCode(type, cfg) {
  const a = Object.fromEntries(Object.entries(cfg.attrs).filter(([k, v]) => !PRIVATE.includes(k) && v !== '' && v != null && v !== false));
  const v = Object.fromEntries(Object.entries(cfg.vars).filter(([, x]) => x !== '' && x != null));
  return b64url.encode(JSON.stringify({ t: type, a, v, s: cfg.size }));
}
