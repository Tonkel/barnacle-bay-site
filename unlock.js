// The downloads are encrypted; this turns the code into the key, then fetches and unlocks them in the browser.
const form = document.getElementById('unlock'), say = document.getElementById('unlock-status');
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
export const tidy = code => code.toUpperCase().replace(/[^A-Z0-9]/g, '');
const get = async path => {
  const r = await fetch(path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r;
};
const open = (key, iv, label, data) =>
  crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(iv), additionalData: new TextEncoder().encode(label) }, key, data);

export async function unlock(code, which, progress = () => {}) {
  const m = await (await get('locked/manifest.json')).json();
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidy(code)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(m.salt), iterations: m.iterations },
    raw, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  try { await open(key, m.check.iv, 'check', bytes(m.check.data)); } catch { return null; }   // wrong code
  const f = m.files[which], parts = [];
  for (const [i, p] of f.parts.entries()) {
    progress(i / f.parts.length);
    parts.push(await open(key, p.iv, `${f.name}/${i}/${f.parts.length}`, await (await get(`locked/${p.file}`)).arrayBuffer()));
  }
  return { name: f.name, blob: new Blob(parts, { type: 'application/zip' }) };
}

form?.addEventListener('submit', async e => {
  e.preventDefault();
  const buttons = form.querySelectorAll('button');
  buttons.forEach(b => b.disabled = true);
  say.textContent = 'Checking the code…';
  try {
    const got = await unlock(form.code.value, e.submitter?.value ?? 'windows', p => say.textContent = `Downloading… ${Math.round(p * 100)}%. Keep this page open.`);
    if (!got) say.textContent = 'That code didn’t work. Check it and try again.';
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(got.blob);
      a.download = got.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      say.textContent = `Done. ${got.name} is in your downloads.`;
    }
  } catch (err) {
    console.error(err);
    say.textContent = 'The download failed. Check your connection and try again.';
  }
  buttons.forEach(b => b.disabled = false);
});
