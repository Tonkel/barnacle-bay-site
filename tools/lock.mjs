// Encrypts downloads/*.zip into locked/ for the site.
//   node tools/lock.mjs         keeps the current code (makes one the first time)
//   node tools/lock.mjs new     makes a new code
// The code is kept in downloads/CODE.txt, which git ignores. Never commit it.
import { webcrypto as c, randomInt } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
process.chdir(new URL('..', import.meta.url).pathname);
const CODE = 'downloads/CODE.txt', PART = 15e6, iterations = 600000;
const FILES = { windows: 'BarnacleBay-Windows.zip', mac: 'BarnacleBay-Mac.zip' };
const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';   // none that look alike
if (process.argv[2] === 'new' || !existsSync(CODE))
  writeFileSync(CODE, Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('')).join('-') + '\n');
const code = readFileSync(CODE, 'utf8').toUpperCase().replace(/[^A-Z0-9]/g, '');
if (code.length < 12) throw new Error('The code is too short: the locked files are public, so a short one can be guessed.');
const b64 = b => Buffer.from(b).toString('base64'), enc = new TextEncoder();
const salt = c.getRandomValues(new Uint8Array(16));
const raw = await c.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const seal = async (label, data) => {
  const iv = c.getRandomValues(new Uint8Array(12));
  return [b64(iv), Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(label) }, key, data))];
};
rmSync('locked', { recursive: true, force: true });
mkdirSync('locked');
const [iv, data] = await seal('check', enc.encode('ok'));
const out = { version: process.env.VERSION || '', salt: b64(salt), iterations, check: { iv, data: b64(data) }, files: {} };
for (const [which, name] of Object.entries(FILES)) {
  const zip = readFileSync(`downloads/${name}`), n = Math.ceil(zip.length / PART), parts = [];
  for (let i = 0; i < n; i++) {
    const [iv, data] = await seal(`${name}/${i}/${n}`, zip.subarray(i * PART, (i + 1) * PART));
    const file = `${which}-${i}.bin`;
    writeFileSync(`locked/${file}`, data);
    parts.push({ file, iv });
  }
  out.files[which] = { name, parts };
}
writeFileSync('locked/manifest.json', JSON.stringify(out));
console.log(`Locked. The code is ${readFileSync(CODE, 'utf8').trim()}`);
