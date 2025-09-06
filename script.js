// script.js — gap-factor-lite
// CloseGap (Fermat near √N) → WideGap (Pollard–Rho Brent). BigInt everywhere.

"use strict";

/* ---------- Utilities (BigInt) ---------- */
function isqrt(n){
  if (n < 0n) throw new Error("sqrt of negative");
  if (n < 2n) return n;
  let x = n, y = (x + 1n) >> 1n;
  while (y < x) { x = y; y = (x + n / x) >> 1n; }
  return x;
}
function gcd(a,b){ while (b) { const t = a % b; a = b; b = t; } return a; }
function modPow(a,e,m){
  let r = 1n, x = a % m, ee = e;
  while (ee > 0n){
    if (ee & 1n) r = (r * x) % m;
    x = (x * x) % m; ee >>= 1n;
  }
  return r;
}
function isProbablePrime(n){ // deterministic <2^64, probabilistic beyond
  if (n < 2n) return false;
  for (const p of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]){
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n, s = 0n;
  while ((d & 1n) === 0n){ d >>= 1n; s++; }
  const bases = [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n];
  for (const a of bases){
    if (a % n === 0n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let pass = false;
    for (let r = 1n; r < s; r++){
      x = (x * x) % n;
      if (x === n - 1n){ pass = true; break; }
    }
    if (!pass) return false;
  }
  return true;
}

/* ---------- CloseGap: Fermat window near √N ---------- */
function closeGapFermat(N, maxSteps = 2_000_000){
  let a = isqrt(N);
  if (a * a < N) a += 1n;
  for (let i = 0; i < maxSteps; i++){
    const b2 = a*a - N;
    const b  = isqrt(b2);
    if (b*b === b2){
      const p = a - b, q = a + b;
      if (p > 1n && q > 1n && p*q === N) return [p, q];
    }
    a += 1n;
  }
  return null;
}

/* ---------- WideGap: Pollard–Rho (Brent) ---------- */
function rhoBrent(n){
  if (n % 2n === 0n) return 2n;
  const rnd = m => (BigInt(Math.floor(Math.random()*1e9)) % (m - 3n)) + 2n;
  let y = rnd(n), c = rnd(n), m = 1n << 8n; // larger batch for big N
  let g = 1n, r = 1n, q = 1n, x = 0n, ys = 0n;
  while (g === 1n){
    x = y;
    for (let i = 0n; i < r; i++) y = (y*y + c) % n;
    let k = 0n;
    while (k < r && g === 1n){
      ys = y;
      const lim = (m < (r - k) ? m : (r - k));
      for (let i = 0n; i < lim; i++){
        y = (y*y + c) % n;
        const diff = x > y ? x - y : y - x;
        q = (q * (diff % n)) % n;
      }
      g = gcd(q, n);
      k += m;
    }
    r <<= 1n;
  }
  if (g === n){
    do{
      ys = (ys*ys + c) % n;
      const diff = x > ys ? x - ys : ys - x;
      g = gcd(diff, n);
    } while (g === 1n);
  }
  return g;
}

/* ---------- Factorization: CloseGap → WideGap ---------- */
function factorRecursive(N, out, fermatSteps = 2_000_000){
  if (N === 1n) return;
  if (isProbablePrime(N)){ out.push(N); return; }

  // quick small-prime sieve
  for (const p of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n,41n,43n,47n]){
    if (N % p === 0n){ factorRecursive(p, out, fermatSteps); factorRecursive(N/p, out, fermatSteps); return; }
  }

  // CloseGap first
  const cg = closeGapFermat(N, fermatSteps);
  if (cg){
    factorRecursive(cg[0], out, fermatSteps);
    factorRecursive(cg[1], out, fermatSteps);
    return;
  }

  // WideGap fallback (Brent)
  let d = N;
  for (let tries = 0; d === N && tries < 10; tries++) d = rhoBrent(N);
  if (d === N){ out.push(N); return; } // give up gracefully
  factorRecursive(d, out, fermatSteps);
  factorRecursive(N / d, out, fermatSteps);
}

export function factorizeBigInt(N, fermatSteps = 2_000_000){
  const res = [];
  factorRecursive(N, res, fermatSteps);
  return res;
}

/* ---------- Optional UI hookup (index.html with #nin, #go, #out) ---------- */
(function attachUI(){
  if (typeof document === "undefined") return;
  const $ = s => document.querySelector(s);
  const nin = $('#nin'), go = $('#go'), out = $('#out');
  if (!nin || !go || !out) return;
  const log = s => out.textContent += s + "\n";
  const clearOut = () => out.textContent = "";
  go.onclick = ()=>{
    clearOut();
    const txt = nin.value.trim();
    if (!/^\d+$/.test(txt)){ log("Invalid input. Enter a decimal integer."); return; }
    const N = BigInt(txt);
    const t0 = performance.now();
    const fs = factorizeBigInt(N).sort((a,b)=> (a<b?-1:1));
    const t1 = performance.now();
    const prod = fs.reduce((p,x)=> p*x, 1n);
    log("N = " + N.toString());
    log("Factors ("+fs.length+"): " + fs.map(x=>x.toString()).join(" × "));
    log("Check: " + (prod === N));
    log("Time: " + (t1 - t0).toFixed(1) + " ms");
  };
})();
