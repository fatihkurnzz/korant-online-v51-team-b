// Array.prototype.sort / toSorted için V8'in algoritmasının (v8/third_party/v8/builtins/array-sort.tq: TimSort — ikili
// eklemeli sıralama, koşu yığını, dörtnala birleştirme) birebir JS aktarımı (DunyaMotoru).
// Neden: karşılaştırıcı TUTARLI olduğunda her kararlı sıralama aynı sonucu verir; ama tutarsız karşılaştırıcıda (rastgele,
// geçişsiz) sonuç ve karşılaştırıcının kaç kez / hangi sırayla çağrıldığı algoritmaya bağlıdır. shared/pvpops.js botInBand
// `[...Q_GRID].sort(() => rand() - 0.5)` ile karıştırır: Jint'in kendi sıralaması env.rand'ı farklı sayıda tüketir, Meydan'da
// başka yapay rakip çıkar (MotorTest [5] adım 49'da yakalandı). Bu aktarım karşılaştırıcıyı V8 ile aynı argümanlarla, aynı
// sırada çağırır; MotorTest [6] 'siralama' bölümü çağrı dizisini Node ile karşılaştırır.
// Karşılaştırıcısız sıralama Jint'te kalır (varsayılan karşılaştırma tam sıralamadır; kararlı her algoritma aynı sonucu verir).
// TypedArray#sort kapsam dışı (kurallarda yok). Saf C# (UnityEngine yok), netstandard2.1 / C# 9.
using Jint;

namespace Korant.Motor
{
    internal static class V8Siralama
    {
        const string Kaynak = @"
(() => {
  'use strict';
  const AP = Array.prototype, asilSort = AP.sort, asilToSorted = AP.toSorted;
  const koy = (o, ad, f) => Object.defineProperty(o, ad, { value: f, writable: true, enumerable: false, configurable: true });
  const MIN_GALLOP = 7;
  const uzunluk = o => { const n = Math.trunc(Number(o.length)); return n > 0 ? Math.min(n, Number.MAX_SAFE_INTEGER) : 0; };

  // V8 ArrayTimSortImpl: w (iş dizisi, tanımsız ve boşluklar çıkarılmış) yerinde sıralanır.
  function timsort(w, cmpFn) {
    const n = w.length;
    if (n < 2) return;
    const cmp = (x, y) => { const v = Number(cmpFn(x, y)); return v !== v ? 0 : v; }; // SortCompareUserFn: NaN → 0
    const runBase = [], runLen = [];
    let minGallop = MIN_GALLOP;
    const kopyala = (src, sp, dst, dp, len) => {
      if (src === dst && sp < dp) { for (let i = len - 1; i >= 0; i--) dst[dp + i] = src[sp + i]; }
      else for (let i = 0; i < len; i++) dst[dp + i] = src[sp + i];
    };
    function countAndMakeRun(lowArg, high) {
      const low = lowArg + 1;
      if (low === high) return 1;
      let runLength = 2;
      const elementLow = w[low], elementLowPre = w[low - 1];
      let order = cmp(elementLow, elementLowPre);
      const desc = order < 0;
      let prev = elementLow;
      for (let idx = low + 1; idx < high; ++idx) {
        const cur = w[idx];
        order = cmp(cur, prev);
        if (desc) { if (order >= 0) break; } else { if (order < 0) break; }
        prev = cur; ++runLength;
      }
      if (desc) { let a = lowArg, b = lowArg + runLength - 1; while (a < b) { const t = w[a]; w[a++] = w[b]; w[b--] = t; } }
      return runLength;
    }
    function binaryInsertionSort(low, startArg, high) {
      let start = low === startArg ? startArg + 1 : startArg;
      for (; start < high; ++start) {
        let left = low, right = start;
        const pivot = w[start];
        while (left < right) {
          const mid = left + ((right - left) >> 1);
          if (cmp(pivot, w[mid]) < 0) right = mid; else left = mid + 1;
        }
        for (let p = start; p > left; --p) w[p] = w[p - 1];
        w[left] = pivot;
      }
    }
    function gallopLeft(arr, key, base, length, hint) {
      let lastOfs = 0, offset = 1;
      let order = cmp(arr[base + hint], key);
      if (order < 0) {
        const maxOfs = length - hint;
        while (offset < maxOfs) {
          order = cmp(arr[base + hint + offset], key);
          if (order >= 0) break;
          lastOfs = offset; offset = (offset << 1) + 1;
          if (offset <= 0) offset = maxOfs;
        }
        if (offset > maxOfs) offset = maxOfs;
        lastOfs += hint; offset += hint;
      } else {
        const maxOfs = hint + 1;
        while (offset < maxOfs) {
          order = cmp(arr[base + hint - offset], key);
          if (order < 0) break;
          lastOfs = offset; offset = (offset << 1) + 1;
          if (offset <= 0) offset = maxOfs;
        }
        if (offset > maxOfs) offset = maxOfs;
        const tmp = lastOfs; lastOfs = hint - offset; offset = hint - tmp;
      }
      lastOfs++;
      while (lastOfs < offset) {
        const m = lastOfs + ((offset - lastOfs) >> 1);
        if (cmp(arr[base + m], key) < 0) lastOfs = m + 1; else offset = m;
      }
      return offset;
    }
    function gallopRight(arr, key, base, length, hint) {
      let lastOfs = 0, offset = 1;
      let order = cmp(key, arr[base + hint]);
      if (order < 0) {
        const maxOfs = hint + 1;
        while (offset < maxOfs) {
          order = cmp(key, arr[base + hint - offset]);
          if (order >= 0) break;
          lastOfs = offset; offset = (offset << 1) + 1;
          if (offset <= 0) offset = maxOfs;
        }
        if (offset > maxOfs) offset = maxOfs;
        const tmp = lastOfs; lastOfs = hint - offset; offset = hint - tmp;
      } else {
        const maxOfs = length - hint;
        while (offset < maxOfs) {
          order = cmp(key, arr[base + hint + offset]);
          if (order < 0) break;
          lastOfs = offset; offset = (offset << 1) + 1;
          if (offset <= 0) offset = maxOfs;
        }
        if (offset > maxOfs) offset = maxOfs;
        lastOfs += hint; offset += hint;
      }
      lastOfs++;
      while (lastOfs < offset) {
        const m = lastOfs + ((offset - lastOfs) >> 1);
        if (cmp(key, arr[base + m]) < 0) offset = m; else lastOfs = m + 1;
      }
      return offset;
    }
    function mergeLow(baseA, lengthA, baseB, lengthB) {
      const t = w.slice(baseA, baseA + lengthA);
      let dest = baseA, cT = 0, cB = baseB;
      w[dest++] = w[cB++];
      sonuc: {
        kopyaB: {
          if (--lengthB === 0) break sonuc;
          if (lengthA === 1) break kopyaB;
          for (;;) {
            let winsA = 0, winsB = 0;
            for (;;) {
              if (cmp(w[cB], t[cT]) < 0) {
                w[dest++] = w[cB++]; ++winsB; --lengthB; winsA = 0;
                if (lengthB === 0) break sonuc;
                if (winsB >= minGallop) break;
              } else {
                w[dest++] = t[cT++]; ++winsA; --lengthA; winsB = 0;
                if (lengthA === 1) break kopyaB;
                if (winsA >= minGallop) break;
              }
            }
            ++minGallop;
            let ilk = true;
            while (winsA >= MIN_GALLOP || winsB >= MIN_GALLOP || ilk) {
              ilk = false;
              minGallop = Math.max(1, minGallop - 1);
              winsA = gallopRight(t, w[cB], cT, lengthA, 0);
              if (winsA > 0) {
                kopyala(t, cT, w, dest, winsA); dest += winsA; cT += winsA; lengthA -= winsA;
                if (lengthA === 1) break kopyaB;
                if (lengthA === 0) break sonuc;
              }
              w[dest++] = w[cB++];
              if (--lengthB === 0) break sonuc;
              winsB = gallopLeft(w, t[cT], cB, lengthB, 0);
              if (winsB > 0) {
                kopyala(w, cB, w, dest, winsB); dest += winsB; cB += winsB; lengthB -= winsB;
                if (lengthB === 0) break sonuc;
              }
              w[dest++] = t[cT++];
              if (--lengthA === 1) break kopyaB;
            }
            ++minGallop;
          }
        }
        // CopyB: A'nın son öğesi birleşimin sonuna
        kopyala(w, cB, w, dest, lengthB);
        w[dest + lengthB] = t[cT];
        return;
      }
      if (lengthA > 0) kopyala(t, cT, w, dest, lengthA);
    }
    function mergeHigh(baseA, lengthA, baseB, lengthB) {
      const t = w.slice(baseB, baseB + lengthB);
      let dest = baseB + lengthB - 1, cT = lengthB - 1, cA = baseA + lengthA - 1;
      w[dest--] = w[cA--];
      sonuc: {
        kopyaA: {
          if (--lengthA === 0) break sonuc;
          if (lengthB === 1) break kopyaA;
          for (;;) {
            let winsA = 0, winsB = 0;
            for (;;) {
              if (cmp(t[cT], w[cA]) < 0) {
                w[dest--] = w[cA--]; ++winsA; --lengthA; winsB = 0;
                if (lengthA === 0) break sonuc;
                if (winsA >= minGallop) break;
              } else {
                w[dest--] = t[cT--]; ++winsB; --lengthB; winsA = 0;
                if (lengthB === 1) break kopyaA;
                if (winsB >= minGallop) break;
              }
            }
            ++minGallop;
            let ilk = true;
            while (winsA >= MIN_GALLOP || winsB >= MIN_GALLOP || ilk) {
              ilk = false;
              minGallop = Math.max(1, minGallop - 1);
              let k = gallopRight(w, t[cT], baseA, lengthA, lengthA - 1);
              winsA = lengthA - k;
              if (winsA > 0) {
                dest -= winsA; cA -= winsA;
                kopyala(w, cA + 1, w, dest + 1, winsA);
                lengthA -= winsA;
                if (lengthA === 0) break sonuc;
              }
              w[dest--] = t[cT--];
              if (--lengthB === 1) break kopyaA;
              k = gallopLeft(t, w[cA], 0, lengthB, lengthB - 1);
              winsB = lengthB - k;
              if (winsB > 0) {
                dest -= winsB; cT -= winsB;
                kopyala(t, cT + 1, w, dest + 1, winsB);
                lengthB -= winsB;
                if (lengthB === 1) break kopyaA;
                if (lengthB === 0) break sonuc;
              }
              w[dest--] = w[cA--];
              if (--lengthA === 0) break sonuc;
            }
            ++minGallop;
          }
        }
        // CopyA: B'nin ilk öğesi birleşimin başına
        dest -= lengthA; cA -= lengthA;
        kopyala(w, cA + 1, w, dest + 1, lengthA);
        w[dest] = t[cT];
        return;
      }
      if (lengthB > 0) kopyala(t, 0, w, dest - (lengthB - 1), lengthB);
    }
    function mergeAt(i) {
      const size = runLen.length;
      let baseA = runBase[i], lengthA = runLen[i];
      const baseB = runBase[i + 1];
      let lengthB = runLen[i + 1];
      runLen[i] = lengthA + lengthB;
      if (i === size - 3) { runBase[i + 1] = runBase[i + 2]; runLen[i + 1] = runLen[i + 2]; }
      runBase.length = size - 1; runLen.length = size - 1;
      const k = gallopRight(w, w[baseB], baseA, lengthA, 0);
      baseA += k; lengthA -= k;
      if (lengthA === 0) return;
      lengthB = gallopLeft(w, w[baseA + lengthA - 1], baseB, lengthB, lengthB - 1);
      if (lengthB === 0) return;
      if (lengthA <= lengthB) mergeLow(baseA, lengthA, baseB, lengthB); else mergeHigh(baseA, lengthA, baseB, lengthB);
    }
    const kurulu = n => n < 2 || runLen[n - 2] > runLen[n - 1] + runLen[n];
    function mergeCollapse() {
      while (runLen.length > 1) {
        let n = runLen.length - 2;
        if (!kurulu(n + 1) || !kurulu(n)) { if (runLen[n - 1] < runLen[n + 1]) --n; mergeAt(n); }
        else if (runLen[n] <= runLen[n + 1]) mergeAt(n);
        else break;
      }
    }
    function mergeForceCollapse() {
      while (runLen.length > 1) {
        let n = runLen.length - 2;
        if (n > 0 && runLen[n - 1] < runLen[n + 1]) --n;
        mergeAt(n);
      }
    }
    let minRun; { let m = n, r = 0; while (m >= 64) { r |= m & 1; m >>= 1; } minRun = m + r; }
    let remaining = n, low = 0;
    while (remaining !== 0) {
      let cur = countAndMakeRun(low, low + remaining);
      if (cur < minRun) { const forced = Math.min(minRun, remaining); binaryInsertionSort(low, low + cur, low + forced); cur = forced; }
      runBase.push(low); runLen.push(cur);
      mergeCollapse();
      low += cur; remaining -= cur;
    }
    mergeForceCollapse();
  }

  koy(AP, 'sort', function sort(comparefn) {
    if (comparefn !== undefined && typeof comparefn !== 'function') throw new TypeError('The comparison function must be either a function or undefined');
    if (comparefn === undefined) return asilSort.call(this);
    const o = Object(this), len = uzunluk(o), w = [];
    let tanimsiz = 0;
    for (let i = 0; i < len; i++) if (i in o) { const v = o[i]; if (v === undefined) tanimsiz++; else w.push(v); }
    timsort(w, comparefn);
    let i = 0;
    for (; i < w.length; i++) o[i] = w[i];
    for (let k = 0; k < tanimsiz; k++, i++) o[i] = undefined;
    for (; i < len; i++) delete o[i];
    return o;
  });
  if (typeof asilToSorted === 'function') koy(AP, 'toSorted', function toSorted(comparefn) {
    if (comparefn !== undefined && typeof comparefn !== 'function') throw new TypeError('The comparison function must be either a function or undefined');
    if (comparefn === undefined) return asilToSorted.call(this);
    const o = Object(this), len = uzunluk(o), w = [];
    let tanimsiz = 0;
    for (let i = 0; i < len; i++) { const v = o[i]; if (v === undefined) tanimsiz++; else w.push(v); }
    timsort(w, comparefn);
    for (let k = 0; k < tanimsiz; k++) w.push(undefined);
    return w;
  });
})();
";

        public static void Kur(Engine motor) => motor.Execute(Kaynak);
    }
}
