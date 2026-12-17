import fs from 'node:fs';

function solve(buf) {
  let cap = 1 << 15;
  let starts = new Int32Array(cap).fill(-1);
  let lens = new Int32Array(cap);
  let cnts = new Int32Array(cap);
  let hashes = new Uint32Array(cap);
  let used = 0;
  const n = buf.length;
  let s = -1;
  let h = 0;
  for (let i = 0; i <= n; i++) {
    const c = i < n ? buf[i] : 0;
    if (c >= 97 && c <= 122) {
      if (s < 0) { s = i; h = 5381; }
      h = ((h * 33) ^ c) >>> 0;
    } else if (s >= 0) {
      const len = i - s;
      let idx = h & (cap - 1);
      while (true) {
        if (starts[idx] < 0) {
          starts[idx] = s; lens[idx] = len; cnts[idx] = 1; hashes[idx] = h;
          used++;
          if (used * 10 > cap * 7) {
            const oc = cap, os = starts, ol = lens, on = cnts, oh = hashes;
            cap <<= 1;
            starts = new Int32Array(cap).fill(-1);
            lens = new Int32Array(cap);
            cnts = new Int32Array(cap);
            hashes = new Uint32Array(cap);
            for (let j = 0; j < oc; j++) {
              if (os[j] >= 0) {
                let k = oh[j] & (cap - 1);
                while (starts[k] >= 0) k = (k + 1) & (cap - 1);
                starts[k] = os[j]; lens[k] = ol[j]; cnts[k] = on[j]; hashes[k] = oh[j];
              }
            }
          }
          break;
        }
        if (hashes[idx] === h && lens[idx] === len) {
          const st = starts[idx];
          let ok = true;
          for (let j = 0; j < len; j++) {
            if (buf[st + j] !== buf[s + j]) { ok = false; break; }
          }
          if (ok) { cnts[idx]++; break; }
        }
        idx = (idx + 1) & (cap - 1);
      }
      s = -1;
    }
  }
  if (used === 0) return '';
  const entries = [];
  for (let i = 0; i < cap; i++) {
    if (starts[i] >= 0) {
      entries.push([buf.toString('ascii', starts[i], starts[i] + lens[i]), cnts[i]]);
    }
  }
  entries.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const k = entries.length < 10 ? entries.length : 10;
  let out = '';
  for (let i = 0; i < k; i++) out += entries[i][0] + ' ' + entries[i][1] + '\n';
  return out;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length >= 2) {
    fs.writeFileSync(args[1], solve(fs.readFileSync(args[0])));
    return;
  }
  let names;
  try {
    names = fs.readdirSync('/input');
  } catch (e) {
    return;
  }
  fs.mkdirSync('/output', { recursive: true });
  for (const name of names) {
    if (name.endsWith('.in')) {
      const res = solve(fs.readFileSync('/input/' + name));
      fs.writeFileSync('/output/' + name.slice(0, -3) + '.out', res);
    }
  }
}

main();
