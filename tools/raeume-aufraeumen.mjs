// Löscht verlassene Live-Räume (krimi/CODE), deren letztes Lebenszeichen (meta.aktiv, sonst meta.created)
// älter als 14 Tage ist, sowie Räume ohne meta. Läuft täglich als GitHub Action (.github/workflows/raeume.yml).
// Braucht das Firebase-Dienstkonto als JSON in der Umgebungsvariable FIREBASE_SA. Ohne Abhängigkeiten (Node 20).
// Probelauf ohne Löschen:  node tools/raeume-aufraeumen.mjs --nur-anzeigen
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const TAGE = 14, GRENZE = Date.now() - TAGE * 864e5, NUR_ANZEIGEN = process.argv.includes('--nur-anzeigen');
const sa = JSON.parse(process.env.FIREBASE_SA || '{}');
if (!sa.client_email || !sa.private_key) { console.error('FIREBASE_SA fehlt oder ist kein Dienstkonto-JSON.'); process.exit(1); }
const DB = readFileSync(new URL('../js/firebase-config.js', import.meta.url), 'utf8').match(/databaseURL:\s*"([^"]+)"/)[1];

const b64 = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
async function token() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'RS256', typ: 'JWT' }), body = b64({
    iss: sa.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' });
  const sig = createSign('RSA-SHA256').update(head + '.' + body).sign(sa.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }) });
  const j = await r.json(); if (!j.access_token) throw new Error('Anmeldung fehlgeschlagen: ' + JSON.stringify(j)); return j.access_token;
}

const tok = await token(), H = { headers: { authorization: 'Bearer ' + tok } };
const get = async (p, q = '') => { const r = await fetch(`${DB}/${p}.json${q}`, H); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
const codes = Object.keys(await get('krimi', '?shallow=true') || {});
let alt = 0;
for (const c of codes) {
  if (!/^[A-Z0-9]{4,12}$/.test(c)) continue;
  const meta = await get(`krimi/${c}/meta`);
  const zuletzt = Math.max(meta?.aktiv || 0, meta?.created || 0);
  if (zuletzt > GRENZE) continue;
  alt++;
  console.log(`${NUR_ANZEIGEN ? 'würde löschen' : 'lösche'} ${c} (zuletzt aktiv: ${zuletzt ? new Date(zuletzt).toISOString().slice(0, 10) : 'unbekannt'})`);
  if (!NUR_ANZEIGEN) { const r = await fetch(`${DB}/krimi/${c}.json`, { method: 'DELETE', ...H }); if (!r.ok) throw new Error(`Löschen ${c}: ${r.status}`); }
}
console.log(`${codes.length} Räume, ${alt} älter als ${TAGE} Tage${NUR_ANZEIGEN ? ' (nichts gelöscht)' : ' gelöscht'}.`);
