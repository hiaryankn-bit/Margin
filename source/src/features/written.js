// ================= Written section of a final simulation =================
// Work on paper under the same clock, photograph it, and the tutor marks each problem with the course rubric.
// Problems are original and generated from parameters. ref = a model solution: given to the tutor as the reference
// answer, and shown to the student as "Model solution" when they mark their own work. Lines are separated by \n.
//
// Self-marking works without an AI key. Reusable pieces (also for written practice, features/wpractice.js):
//   wHasAI()                     → true when the tutor can mark photos (inside Claude, or an API key is set)
//   wRefHtml(w, cid)             → HTML block "Model solution" for problem w ({ q, pts, ref }); without a ref it says
//                                  "No model solution for this problem" and shows the course rubric (cid optional)
//   wMarkInputHtml(id, w, val)   → labelled number input for a self-mark out of w.pts (half steps)
//   wSelfCardHtml(w, i, o)       → one problem card: question, model solution and mark input (id o.prefix + i,
//                                  default 'wsm' + i); o.title, o.val, o.note optional
//   wSelfMarkParse(v, pts)       → the mark as a number (0 to pts, whole or half marks), or null if invalid
//   wGradedRec(cid, w, r)        → an S.graded record for result r ({ s, self }); wGradedAdd(recs) adds records
//   wSelfMarkSave(cid, w, v, x)  → validates v, adds { at, c, q, s, t, self: true, ...x } to S.graded, saves;
//                                  returns { s, t, self: true } or null if v is not a valid mark
const lcm2 = (a, b) => (a / gcd(a, b)) * b;
const g9 = () => R(2, 9);
// Formatting for model solutions: signed numbers, coefficients, n-th roots and multiples of π
const wNum = n => minus(String(n));
const wCoef = (c, v) => (c === 1 ? v : c === -1 ? '−' + v : wNum(c) + v);
const wOver = (k, c2, v) => (c2 === 1 ? `${k}/${v}` : `${k}/(${c2}${v})`);
// r^(1/n) in simplest radical form, for r = 1, 8, 16, 27
function wRootStr(r, n) {
  if (r === 1) return '1';
  const b = r === 27 ? 3 : 2,
    e = r === 16 ? 4 : 3,
    g = gcd(e, n),
    p = e / g,
    q = n / g;
  if (q === 1) return String(b ** p);
  const w = Math.floor(p / q),
    rem = p % q,
    rad = { 2: '√', 3: '∛', 4: '∜' }[q];
  return rad ? `${w ? b ** w : ''}${rad}${b ** rem}` : `${b}<sup>${p}/${q}</sup>`;
}
// (num/den)π, reduced
function wPiStr(num, den) {
  const g = gcd(num, den),
    a = num / g,
    b = den / g;
  return `${a === 1 ? '' : a}π${b === 1 ? '' : '/' + b}`;
}
const WBANK = {
  m135: [
    () => {
      const x = g9(),
        y = g9();
      return {
        q: `Prove that for all integers a, b and c, if a ∣ b and a ∣ c, then a ∣ (${x}b − ${y}c).`,
        pts: 4,
        ref: `Let a, b, c ∈ ℤ and assume a ∣ b and a ∣ c.
By the definition of divisibility, there are integers k and ℓ with b = ka and c = ℓa.
Then ${x}b − ${y}c = ${x}(ka) − ${y}(ℓa) = (${x}k − ${y}ℓ)a.
Since ${x}k − ${y}ℓ is an integer (integers are closed under multiplication and subtraction), a ∣ (${x}b − ${y}c) by the definition of divisibility. ∎
(Equivalently: Divisibility of Integer Combinations, with the integers ${x} and −${y}.)`
      };
    },
    () =>
      pick([
        {
          q: 'Prove by induction that 1 + 3 + 5 + ⋯ + (2n − 1) = n² for every n ∈ ℕ.',
          pts: 6,
          ref: `Let P(n) be the statement 1 + 3 + ⋯ + (2n − 1) = n².
Base case, n = 1: the left side is 1 and the right side is 1² = 1, so P(1) is true.
Inductive hypothesis: assume P(k) is true for some k ∈ ℕ, that is, 1 + 3 + ⋯ + (2k − 1) = k².
Inductive step: 1 + 3 + ⋯ + (2k − 1) + (2(k + 1) − 1) = k² + (2k + 1) by the inductive hypothesis, and k² + 2k + 1 = (k + 1)². So P(k + 1) is true.
By the Principle of Mathematical Induction, P(n) is true for every n ∈ ℕ. ∎`
        },
        {
          q: 'Prove by induction that 1² + 2² + ⋯ + n² = n(n + 1)(2n + 1)/6 for every n ∈ ℕ.',
          pts: 6,
          ref: `Let P(n) be the statement 1² + 2² + ⋯ + n² = n(n + 1)(2n + 1)/6.
Base case, n = 1: the left side is 1² = 1 and the right side is 1 · 2 · 3/6 = 1, so P(1) is true.
Inductive hypothesis: assume P(k) is true for some k ∈ ℕ, that is, 1² + ⋯ + k² = k(k + 1)(2k + 1)/6.
Inductive step: 1² + ⋯ + k² + (k + 1)² = k(k + 1)(2k + 1)/6 + (k + 1)² by the inductive hypothesis
= (k + 1)[k(2k + 1) + 6(k + 1)]/6 = (k + 1)(2k² + 7k + 6)/6 = (k + 1)(k + 2)(2k + 3)/6,
which is n(n + 1)(2n + 1)/6 with n = k + 1. So P(k + 1) is true.
By the Principle of Mathematical Induction, P(n) is true for every n ∈ ℕ. ∎`
        },
        (() => {
          const a = R(3, 9);
          return {
            q: `Prove by induction that ${a - 1} ∣ (${a}ⁿ − 1) for every n ∈ ℕ.`,
            pts: 6,
            ref: `Let P(n) be the statement ${a - 1} ∣ (${a}ⁿ − 1).
Base case, n = 1: ${a}¹ − 1 = ${a - 1} = 1 · ${a - 1}, so ${a - 1} ∣ ${a - 1} and P(1) is true.
Inductive hypothesis: assume P(k) is true for some k ∈ ℕ, so ${a}<sup>k</sup> − 1 = ${a - 1}m for some integer m.
Inductive step: ${a}<sup>k+1</sup> − 1 = ${a} · ${a}<sup>k</sup> − 1 = ${a}(${a}<sup>k</sup> − 1) + (${a} − 1) = ${a} · ${a - 1}m + ${a - 1} = ${a - 1}(${a}m + 1).
Since ${a}m + 1 is an integer, ${a - 1} ∣ (${a}<sup>k+1</sup> − 1), so P(k + 1) is true.
By the Principle of Mathematical Induction, P(n) is true for every n ∈ ℕ. ∎`
          };
        })()
      ]),
    () => {
      let a, b, c;
      do {
        a = R(6, 40);
        b = R(6, 40);
      } while (gcd(a, b) === 1 || gcd(a, b) === Math.min(a, b));
      c = gcd(a, b) * R(2, 9);
      const [g, x0, y0] = egcd(a, b),
        k = c / g;
      return {
        q: `Find all integer solutions to ${a}x + ${b}y = ${c}. Justify each step.`,
        pts: 6,
        ref: `By the Euclidean Algorithm, gcd(${a}, ${b}) = ${g}. Since ${g} ∣ ${c}, the equation has integer solutions (Linear Diophantine Equation Theorem, part 1).
Back-substituting (Extended Euclidean Algorithm): ${a}(${wNum(x0)}) + ${b}(${wNum(y0)}) = ${g}. Multiplying by ${k}: ${a}(${wNum(x0 * k)}) + ${b}(${wNum(y0 * k)}) = ${c}, so x = ${wNum(x0 * k)}, y = ${wNum(y0 * k)} is one solution.
By the Linear Diophantine Equation Theorem, part 2, all solutions are x = ${wNum(x0 * k)} + ${b / g}n, y = ${wNum(y0 * k)} − ${a / g}n, n ∈ ℤ.`
      };
    },
    () => {
      const P = [3, 5, 7, 11],
        [m1, m2] = shuffle(P).slice(0, 2),
        r1 = R(1, m1 - 1),
        r2 = R(1, m2 - 1);
      let x = 0;
      while (x % m1 !== r1 || x % m2 !== r2) x++;
      const iv = inv(m1, m2),
        k0 = (x - r1) / m1;
      return {
        q: `Find all integers x with x ≡ ${r1} (mod ${m1}) and x ≡ ${r2} (mod ${m2}). Justify your answer.`,
        pts: 5,
        ref: `Since gcd(${m1}, ${m2}) = 1, the Chinese Remainder Theorem says the solutions form exactly one congruence class modulo ${m1 * m2}.
From the first congruence, x = ${r1} + ${m1}k for some k ∈ ℤ. Substituting into the second: ${r1} + ${m1}k ≡ ${r2} (mod ${m2}), so ${m1}k ≡ ${mod(r2 - r1, m2)} (mod ${m2}).
The inverse of ${m1} modulo ${m2} is ${iv} (${m1} · ${iv} = ${m1 * iv} ≡ 1), so k ≡ ${k0} (mod ${m2}), that is, k = ${k0} + ${m2}n with n ∈ ℤ.
Then x = ${r1} + ${m1}(${k0} + ${m2}n) = ${x} + ${m1 * m2}n. Check: ${x} = ${m1} · ${(x - r1) / m1} + ${r1} and ${x} = ${m2} · ${(x - r2) / m2} + ${r2}.
Answer: exactly the integers x ≡ ${x} (mod ${m1 * m2}).`
      };
    },
    () => ({
      q: 'Prove that if p is prime, a ∈ ℤ and p ∣ a², then p ∣ a.',
      pts: 4,
      ref: `Assume p is prime, a ∈ ℤ and p ∣ a², that is, p ∣ a · a.
By Euclid’s Lemma (Primes Dividing Products: if a prime divides a product of integers, it divides at least one of the factors), p ∣ a or p ∣ a.
Either way, p ∣ a. ∎
(Another route: if p ∤ a, then gcd(p, a) = 1, because the only positive divisors of p are 1 and p. Then p ∣ a · a with gcd(p, a) = 1 gives p ∣ a by Coprimeness and Divisibility, a contradiction.)`
    }),
    () => {
      const p = pick([2, 3, 5, 7]);
      return {
        q: `Prove that √${p} is irrational.`,
        pts: 5,
        ref: `Suppose, for a contradiction, that √${p} is rational. Since √${p} > 0, write √${p} = m/n with m, n ∈ ℕ and gcd(m, n) = 1 (lowest terms).
Squaring: ${p}n² = m², so ${p} ∣ m². Since ${p} is prime, ${p} ∣ m by Euclid’s Lemma.
Write m = ${p}k with k ∈ ℤ. Then ${p}n² = ${p * p}k², so n² = ${p}k². Hence ${p} ∣ n², and by Euclid’s Lemma again, ${p} ∣ n.
So ${p} is a common divisor of m and n, which gives gcd(m, n) ≥ ${p} > 1, contradicting gcd(m, n) = 1.
Therefore √${p} is irrational. ∎`
      };
    },
    () =>
      pick([
        {
          q: 'Prove that for all sets A, B and C, A ∖ (B ∪ C) = (A ∖ B) ∩ (A ∖ C).',
          pts: 5,
          ref: `Let A, B and C be sets. We show each side is a subset of the other.
(⊆) Let x ∈ A ∖ (B ∪ C). Then x ∈ A and x ∉ B ∪ C, so x ∉ B and x ∉ C. Hence x ∈ A ∖ B and x ∈ A ∖ C, so x ∈ (A ∖ B) ∩ (A ∖ C).
(⊇) Let x ∈ (A ∖ B) ∩ (A ∖ C). Then x ∈ A ∖ B and x ∈ A ∖ C, so x ∈ A, x ∉ B and x ∉ C. Since x is in neither B nor C, x ∉ B ∪ C, so x ∈ A ∖ (B ∪ C).
Both inclusions hold, so A ∖ (B ∪ C) = (A ∖ B) ∩ (A ∖ C). ∎`
        },
        {
          q: 'Prove or disprove: for all sets A, B and C, if A ∩ B ⊆ C, then A ⊆ C.',
          pts: 4,
          ref: `The statement is false. Counterexample: A = {1, 2}, B = {1}, C = {1}.
Then A ∩ B = {1} ⊆ C, so the hypothesis holds.
But 2 ∈ A and 2 ∉ C, so A ⊈ C, and the conclusion fails.
Since one choice of sets makes the implication false, the universally quantified statement is false.`
        },
        {
          q: 'Prove that for all sets A and B, A ⊆ B if and only if A ∩ B = A.',
          pts: 5,
          ref: `Let A and B be sets.
(⇒) Assume A ⊆ B. If x ∈ A ∩ B, then x ∈ A, so A ∩ B ⊆ A. If x ∈ A, then x ∈ B because A ⊆ B, so x ∈ A ∩ B; hence A ⊆ A ∩ B. Both inclusions give A ∩ B = A.
(⇐) Assume A ∩ B = A. Let x ∈ A. Then x ∈ A ∩ B, so x ∈ B. Hence A ⊆ B.
Both directions hold, so A ⊆ B if and only if A ∩ B = A. ∎`
        }
      ]),
    () => {
      const n = pick([3, 4, 6]),
        r = pick([1, 8, 16, 27]);
      const M = wRootStr(r, n),
        th = k => wPiStr(2 * k + 1, n),
        zk = k => `${M === '1' ? '' : M}(cos ${th(k)} + i sin ${th(k)})`;
      return {
        q: `Find all z ∈ ℂ with z${n === 3 ? '³' : n === 4 ? '⁴' : '⁶'} = −${r}. Give your answers in polar form and justify.`,
        pts: 6,
        ref: `In polar form, −${r} = ${r === 1 ? '' : r}(cos π + i sin π).
Write z = s(cos θ + i sin θ) with s > 0. By De Moivre’s Theorem, z<sup>${n}</sup> = s<sup>${n}</sup>(cos ${n}θ + i sin ${n}θ).
Two complex numbers in polar form are equal exactly when their moduli are equal and their arguments differ by a multiple of 2π, so s<sup>${n}</sup> = ${r} and ${n}θ = π + 2kπ, k ∈ ℤ.
So s = ${M} and θ = (2k + 1)π/${n}. The values k = 0, 1, …, ${n - 1} give ${n} distinct solutions, and every other k repeats one of these angles (Complex n-th Roots Theorem).
The solutions are: ${Array.from({ length: n }, (_, k) => `z<sub>${k}</sub> = ${zk(k)}`).join('; ')}.`
      };
    },
    () => {
      const p = pick([7, 11, 13, 17]),
        a = R(2, p - 1),
        e = R(200, 999);
      return {
        q: `Use Fermat’s Little Theorem to find the remainder when ${a}<sup>${e}</sup> is divided by ${p}.`,
        pts: 5,
        ref: (() => {
          const q = Math.floor(e / (p - 1)),
            s = e % (p - 1),
            ans = powmod(a, e, p);
          return `${p} is prime and ${p} ∤ ${a}, so Fermat’s Little Theorem gives ${a}<sup>${p - 1}</sup> ≡ 1 (mod ${p}).
Divide the exponent by ${p - 1}: ${e} = ${q} · ${p - 1} + ${s}.
So ${a}<sup>${e}</sup> = (${a}<sup>${p - 1}</sup>)<sup>${q}</sup> · ${a}<sup>${s}</sup> ≡ 1<sup>${q}</sup> · ${a}<sup>${s}</sup> ≡ ${ans} (mod ${p})${s > 1 ? `, reducing ${a}<sup>${s}</sup> modulo ${p} step by step` : ''}.
Since 0 ≤ ${ans} < ${p}, the remainder is ${ans}.`;
        })()
      };
    },
    () => {
      const [m, r] = pick([
        [3, 2],
        [4, 2],
        [4, 3],
        [5, 2],
        [5, 3],
        [8, 5]
      ]);
      const sqs = Array.from({ length: m }, (_, t) => (t * t) % m),
        set = [...new Set(sqs)].sort((u, v) => u - v);
      return {
        q: `Prove that there is no integer x with x² ≡ ${r} (mod ${m}).`,
        pts: 4,
        ref: `Let x ∈ ℤ. By the Division Algorithm, x leaves a remainder t ∈ {0, 1, …, ${m - 1}} when divided by ${m}, so x ≡ t (mod ${m}) (Congruent iff Same Remainder).
By Properties of Congruence, x² ≡ t² (mod ${m}). Checking every case:
${sqs.map((v, t) => `${t}² = ${t * t} ≡ ${v}`).join(', ')} (mod ${m}).
So x² is always congruent to one of ${set.join(', ')} modulo ${m}, and never to ${r}.
Hence there is no integer x with x² ≡ ${r} (mod ${m}). ∎`
      };
    },
    () => {
      const [p, q] = shuffle([5, 7, 11, 13]).slice(0, 2),
        f = (p - 1) * (q - 1);
      let e;
      do e = R(3, f - 1);
      while (gcd(e, f) !== 1);
      const d = inv(e, f),
        M = R(2, p * q - 1),
        C = powmod(M, e, p * q);
      return {
        q: `In RSA with p = ${p}, q = ${q} and e = ${e}: find d, then decrypt the ciphertext C = ${C}. Show your work.`,
        pts: 6,
        ref: `n = pq = ${p * q} and φ(n) = (p − 1)(q − 1) = ${f}.
d is the inverse of e modulo φ(n): solving ${e}d ≡ 1 (mod ${f}) with the Extended Euclidean Algorithm gives d = ${d}. Check: ${e} · ${d} = ${e * d} = ${(e * d - 1) / f} · ${f} + 1.
Decrypt: M ≡ C<sup>d</sup> = ${C}<sup>${d}</sup> (mod ${p * q}); by repeated squaring this gives M = ${M}.
Check: ${M}<sup>${e}</sup> ≡ ${C} (mod ${p * q}).`
      };
    }
  ],
  m137: [
    () => {
      const a = R(1, 7),
        b = R(1, 9),
        c = R(1, 7),
        d = R(1, 9);
      const L = frac2(a, c),
        K = Math.abs(b * c - a * d),
        c2 = c * c,
        an = `(${a}n + ${b})/(${c}n + ${d})`;
      return {
        q: `Prove directly from the definition that lim<sub>n→∞</sub> (${a}n + ${b})/(${c}n + ${d}) = ${L}.`,
        pts: 6,
        ch: 'seq',
        ref: K
          ? `Let a<sub>n</sub> = ${an}. Rough work: |a<sub>n</sub> − ${L}| = |${c}(${a}n + ${b}) − ${a}(${c}n + ${d})| / (${c}(${c}n + ${d})) = ${K}/(${c}(${c}n + ${d})) &lt; ${wOver(K, c2, 'n')}, since ${c}n + ${d} &gt; ${c}n &gt; 0.
Proof: let ε &gt; 0. Choose N ∈ ℕ with N ≥ ${wOver(K, c2, 'ε')} (for example N = ⌈${wOver(K, c2, 'ε')}⌉).
Then for every n &gt; N: |a<sub>n</sub> − ${L}| &lt; ${wOver(K, c2, 'n')} &lt; ${wOver(K, c2, 'N')} ≤ ε.
By the definition of the limit of a sequence, lim<sub>n→∞</sub> ${an} = ${L}. ∎`
          : `Let a<sub>n</sub> = ${an}. Here ${b} · ${c} = ${a} · ${d}, so ${a}n + ${b} = (${L})(${c}n + ${d}) and a<sub>n</sub> = ${L} for every n.
Proof: let ε &gt; 0 and choose N = 1. For every n &gt; N, |a<sub>n</sub> − ${L}| = 0 &lt; ε.
By the definition of the limit of a sequence, lim<sub>n→∞</sub> a<sub>n</sub> = ${L}. ∎`
      };
    },
    () => {
      const a = R(1, 5),
        k = 2 * a + 1;
      return {
        q: `Prove from the ε–δ definition that lim<sub>x→${a}</sub> x² = ${a * a}.`,
        pts: 6,
        ch: 'lim',
        ref: `Rough work: |x² − ${a * a}| = |x − ${a}| · |x + ${a}|. If |x − ${a}| &lt; 1, then ${a - 1} &lt; x &lt; ${a + 1}, so 0 &lt; ${2 * a - 1} &lt; x + ${a} &lt; ${k} and |x + ${a}| &lt; ${k}.
Proof: let ε &gt; 0 and choose δ = min{1, ε/${k}} &gt; 0.
Suppose 0 &lt; |x − ${a}| &lt; δ. Since δ ≤ 1, |x + ${a}| &lt; ${k}; since δ ≤ ε/${k}, |x − ${a}| &lt; ε/${k}.
So |x² − ${a * a}| = |x − ${a}| · |x + ${a}| &lt; (ε/${k}) · ${k} = ε.
By the ε–δ definition of the limit, lim<sub>x→${a}</sub> x² = ${a * a}. ∎`
      };
    },
    () =>
      pick([
        {
          q: 'Use the Squeeze Theorem to evaluate lim<sub>x→0</sub> x² cos(1/x). Justify each inequality.',
          pts: 4,
          ch: 'lim',
          ref: `For every x ≠ 0, −1 ≤ cos(1/x) ≤ 1 (the range of cosine).
Multiplying by x² &gt; 0 keeps the inequalities: −x² ≤ x² cos(1/x) ≤ x² for all x ≠ 0.
lim<sub>x→0</sub> (−x²) = 0 and lim<sub>x→0</sub> x² = 0 (limits of polynomials).
By the Squeeze Theorem, lim<sub>x→0</sub> x² cos(1/x) = 0.`
        },
        {
          q: 'Use the Squeeze Theorem to evaluate lim<sub>x→∞</sub> (sin x + 2)/x. Justify each inequality.',
          pts: 4,
          ch: 'lim',
          ref: `For every x, −1 ≤ sin x ≤ 1, so 1 ≤ sin x + 2 ≤ 3.
For x &gt; 0, dividing by x keeps the inequalities: 1/x ≤ (sin x + 2)/x ≤ 3/x.
lim<sub>x→∞</sub> 1/x = 0 and lim<sub>x→∞</sub> 3/x = 0.
By the Squeeze Theorem, lim<sub>x→∞</sub> (sin x + 2)/x = 0.`
        }
      ]),
    () => {
      const a = R(1, 6),
        b = R(2, 9);
      return {
        q: `Show that x³ + ${a}x − ${b} = 0 has a solution in the interval [0, 2]. Name the theorem you use and check its hypotheses.`,
        pts: 5,
        ch: 'cont',
        ref: `Let f(x) = x³ + ${a}x − ${b}. f is a polynomial, so it is continuous on ℝ, and in particular on [0, 2].
f(0) = −${b} &lt; 0 and f(2) = 8 + ${2 * a} − ${b} = ${8 + 2 * a - b} &gt; 0.
Since f is continuous on [0, 2] and 0 lies between f(0) and f(2), the Intermediate Value Theorem gives c ∈ (0, 2) with f(c) = 0.
So x³ + ${a}x − ${b} = 0 has a solution x = c in [0, 2]. ∎`
      };
    },
    () => {
      const a = R(1, 9);
      return pick([
        {
          q: `Use the limit definition of the derivative to find f′(x) for f(x) = 1/(x + ${a}).`,
          pts: 5,
          ch: 'deriv',
          ref: `For x ≠ −${a}: f′(x) = lim<sub>h→0</sub> [1/(x + h + ${a}) − 1/(x + ${a})]/h.
Combine the fractions: [(x + ${a}) − (x + h + ${a})]/(h(x + h + ${a})(x + ${a})) = −h/(h(x + h + ${a})(x + ${a})) = −1/((x + h + ${a})(x + ${a})) for h ≠ 0.
So f′(x) = lim<sub>h→0</sub> −1/((x + h + ${a})(x + ${a})) = −1/(x + ${a})², since the denominator is continuous in h and nonzero at h = 0.`
        },
        {
          q: `Use the limit definition of the derivative to find f′(x) for f(x) = √(x + ${a}).`,
          pts: 5,
          ch: 'deriv',
          ref: `For x &gt; −${a}: f′(x) = lim<sub>h→0</sub> [√(x + h + ${a}) − √(x + ${a})]/h.
Multiply by the conjugate: [(x + h + ${a}) − (x + ${a})]/(h(√(x + h + ${a}) + √(x + ${a}))) = 1/(√(x + h + ${a}) + √(x + ${a})) for h ≠ 0.
So f′(x) = lim<sub>h→0</sub> 1/(√(x + h + ${a}) + √(x + ${a})) = 1/(2√(x + ${a})), since √ is continuous and the denominator is positive at h = 0.`
        }
      ]);
    },
    () => {
      const a = R(1, 4),
        b = R(1, 6);
      return {
        q: `Find all values of k that make f continuous everywhere, where f(x) = kx + ${b} for x &lt; ${a} and f(x) = x² − k for x ≥ ${a}. Justify.`,
        pts: 5,
        ch: 'cont',
        ref: `On x &lt; ${a}, f(x) = kx + ${b} and on x &gt; ${a}, f(x) = x² − k are polynomials, so f is continuous there for every k. So f is continuous everywhere exactly when it is continuous at x = ${a}.
f(${a}) = ${a * a} − k. lim<sub>x→${a}⁺</sub> f(x) = ${a * a} − k and lim<sub>x→${a}⁻</sub> f(x) = ${wCoef(a, 'k')} + ${b} (limits of polynomials).
Continuity at ${a} needs both one-sided limits to equal f(${a}): ${wCoef(a, 'k')} + ${b} = ${a * a} − k, so ${a + 1}k = ${wNum(a * a - b)}.
So k = ${frac2(a * a - b, a + 1)}, and this is the only value.`
      };
    },
    () => {
      const s = pick([4, 9, 16, 25, 36, 49]),
        dx = pick([1, 2, -1]);
      return {
        q: `Find the linear approximation L(x) of f(x) = √x at a = ${s}, and use it to estimate √${s + dx}.`,
        pts: 4,
        ch: 'approx',
        ref: `f(x) = √x is differentiable for x &gt; 0, with f′(x) = 1/(2√x). At a = ${s}: f(${s}) = ${Math.sqrt(s)} and f′(${s}) = 1/${2 * Math.sqrt(s)}.
L(x) = f(a) + f′(a)(x − a) = ${Math.sqrt(s)} + (x − ${s})/${2 * Math.sqrt(s)}.
√${s + dx} ≈ L(${s + dx}) = ${Math.sqrt(s)} ${dx > 0 ? '+' : '−'} ${frac2(Math.abs(dx), 2 * Math.sqrt(s))} = ${frac2(2 * s + dx, 2 * Math.sqrt(s))}.`
      };
    },
    () => {
      const c = pick([2, 6, 12, 20]),
        L = (1 + Math.sqrt(1 + 4 * c)) / 2;
      return {
        q: `Let a₁ = 1 and a<sub>n+1</sub> = √(${c} + a<sub>n</sub>). Prove that the sequence is increasing and bounded above, and find its limit.`,
        pts: 8,
        ch: 'seq',
        ref: `Positive: a₁ = 1 &gt; 0, and each later term is a square root, so a<sub>n</sub> &gt; 0 for every n.
Bounded above by ${L} (induction): a₁ = 1 &lt; ${L}. If a<sub>n</sub> &lt; ${L}, then a<sub>n+1</sub> = √(${c} + a<sub>n</sub>) &lt; √(${c} + ${L}) = √${c + L} = ${L}. So a<sub>n</sub> &lt; ${L} for every n.
Increasing: since both sides are positive, a<sub>n+1</sub> &gt; a<sub>n</sub> ⟺ ${c} + a<sub>n</sub> &gt; a<sub>n</sub>² ⟺ a<sub>n</sub>² − a<sub>n</sub> − ${c} &lt; 0 ⟺ (a<sub>n</sub> − ${L})(a<sub>n</sub> + ${L - 1}) &lt; 0, which holds because 0 &lt; a<sub>n</sub> &lt; ${L}.
By the Monotone Convergence Theorem, (a<sub>n</sub>) converges; let ℓ = lim a<sub>n</sub>. Then ℓ ≥ a₁ = 1.
Also a<sub>n+1</sub> → ℓ, and √ is continuous, so ℓ = √(${c} + ℓ). Then ℓ² − ℓ − ${c} = 0, that is, (ℓ − ${L})(ℓ + ${L - 1}) = 0.
Since ℓ ≥ 1 &gt; 0, the limit is ℓ = ${L}.`
      };
    },
    () => ({
      q: 'Use the Mean Value Theorem to prove that |sin a − sin b| ≤ |a − b| for all real a and b.',
      pts: 5,
      ch: 'mvt',
      ref: `Let a, b ∈ ℝ. If a = b, both sides are 0. Otherwise, since both sides are symmetric in a and b, assume a &lt; b.
f(x) = sin x is continuous on [a, b] and differentiable on (a, b), with f′(x) = cos x, so the hypotheses of the Mean Value Theorem hold.
By the MVT there is c ∈ (a, b) with sin b − sin a = cos c · (b − a).
So |sin a − sin b| = |cos c| · |a − b| ≤ 1 · |a − b| = |a − b|, since |cos c| ≤ 1. ∎`
    }),
    () => {
      const a = R(1, 3),
        lo = -R(1, 3),
        hi = R(2, 4);
      const f = x => x ** 3 - 3 * a * a * x,
        crit = [-a, a].filter(x => x >= lo && x <= hi),
        out = [-a, a].filter(x => x < lo || x > hi),
        pts = [...new Set([lo, ...crit, hi])].sort((u, v) => u - v),
        vals = pts.map(f),
        mx = Math.max(...vals),
        mn = Math.min(...vals),
        at = v =>
          pts
            .filter(x => f(x) === v)
            .map(wNum)
            .join(' and x = ');
      return {
        q: `Find the absolute maximum and minimum of f(x) = x³ − ${3 * a * a}x on [${minus(lo)}, ${hi}]. Justify.`,
        pts: 6,
        ch: 'mvt',
        ref: `f is a polynomial, so it is continuous on the closed interval [${wNum(lo)}, ${hi}]. By the Extreme Value Theorem it has an absolute maximum and minimum there, and they occur at critical points or endpoints (Closed Interval Method).
f′(x) = 3x² − ${3 * a * a} = 3(x − ${a})(x + ${a}), which exists everywhere, so the critical points are x = ${a} and x = −${a}.${out.length ? ` x = ${out.map(wNum).join(' and ')} ${out.length > 1 ? 'are' : 'is'} not in the interval.` : ''}
Values: ${pts.map(x => `f(${wNum(x)}) = ${wNum(f(x))}`).join(', ')}.
Absolute maximum ${wNum(mx)} at x = ${at(mx)}; absolute minimum ${wNum(mn)} at x = ${at(mn)}.`
      };
    }
  ],
  phys: [
    () => {
      const art = (n, a) => (/^8/.test(String(Math.floor(n))) || /^1[18]$/.test(String(Math.floor(n))) ? a + 'n' : a);
      const h = R(10, 40),
        v = R(10, 25),
        th = pick([20, 30, 40, 50]);
      return {
        q: `A ball is launched from the top of ${art(h, 'a')} ${h} m cliff at ${v} m/s, ${th}° above the horizontal. Ignore air resistance. Find (a) the time until it lands on the flat ground below, (b) how far from the base of the cliff it lands, and (c) its speed just before landing.`,
        pts: 15,
        ref: (() => {
          const vx = v * Math.cos((th * Math.PI) / 180),
            vy = v * Math.sin((th * Math.PI) / 180),
            t = (vy + Math.sqrt(vy * vy + 2 * 9.8 * h)) / 9.8,
            vyf = vy - 9.8 * t;
          return [
            'After launch the only force is gravity: aₓ = 0, a_y = −g (up positive, origin at the launch point, g = 9.8 m/s²).',
            `Components: vₓ = v cos θ = ${v} cos ${th}° = ${sig(vx, 3)} m/s; v_y0 = v sin θ = ${sig(vy, 3)} m/s.`,
            `(a) It lands at y = −${h} m: −h = v_y0·t − ½gt² ⇒ 4.9t² − ${sig(vy, 3)}t − ${h} = 0 ⇒ t = [v_y0 + √(v_y0² + 2gh)]/g = ${sig(t, 3)} s (positive root).`,
            `(b) x = vₓt = ${sig(vx, 3)} × ${sig(t, 3)} = ${sig(vx * t, 3)} m.`,
            `(c) v_y = v_y0 − gt = ${sig(vyf, 3)} m/s, so speed = √(vₓ² + v_y²) = ${sig(Math.sqrt(vx * vx + vyf * vyf), 3)} m/s. Energy check: v = √(v₀² + 2gh) = ${sig(Math.sqrt(v * v + 2 * 9.8 * h), 3)} m/s.`
          ].join('\n');
        })()
      };
    },
    () => {
      const art = (n, a) => (/^8/.test(String(Math.floor(n))) || /^1[18]$/.test(String(Math.floor(n))) ? a + 'n' : a);
      const th = pick([20, 25, 30, 35]),
        mu = R(10, 30) / 100,
        d = R(2, 8);
      const a = 9.8 * (Math.sin((th * Math.PI) / 180) - mu * Math.cos((th * Math.PI) / 180));
      return {
        q: `A block is released from rest on ${art(th, 'a')} ${th}° ramp with coefficient of kinetic friction ${mu}. Draw a free-body diagram, then find (a) its acceleration and (b) its speed after sliding ${d} m.`,
        pts: 15,
        ref: [
          'FBD: weight mg straight down; normal force N perpendicular to the ramp; kinetic friction μₖN up the slope (opposite the motion). Axes: x down the slope, y perpendicular to it.',
          'y: N − mg cos θ = 0 ⇒ N = mg cos θ. x: mg sin θ − μₖN = ma.',
          `(a) a = g(sin θ − μₖ cos θ) = 9.8(sin ${th}° − ${mu} cos ${th}°) = ${sig(a, 3)} m/s² down the slope (the mass cancels).`,
          `(b) From rest: v² = 2ad ⇒ v = √(2 × ${sig(a, 3)} × ${d}) = ${sig(Math.sqrt(2 * a * d), 3)} m/s.`
        ].join('\n')
      };
    },
    () => {
      const m1 = R(2, 6),
        m2 = m1 + R(1, 5);
      const a = ((m2 - m1) * 9.8) / (m1 + m2),
        T = (2 * m1 * m2 * 9.8) / (m1 + m2);
      return {
        q: `Masses of ${m1} kg and ${m2} kg hang on either side of a light, frictionless pulley. Draw free-body diagrams and find (a) the acceleration of the masses and (b) the tension in the string.`,
        pts: 15,
        ref: [
          `FBDs: each block has tension T up and its weight down. A light, frictionless pulley means the same T on both sides. The ${m2} kg block accelerates down and the ${m1} kg block up, with the same magnitude a.`,
          `Equations: T − m₁g = m₁a (light block); m₂g − T = m₂a (heavy block).`,
          `(a) Add them: (m₂ − m₁)g = (m₁ + m₂)a ⇒ a = (${m2} − ${m1})(9.8)/(${m1 + m2}) = ${sig(a, 3)} m/s².`,
          `(b) T = m₁(g + a) = 2m₁m₂g/(m₁ + m₂) = ${sig(T, 3)} N (between m₁g = ${sig(m1 * 9.8, 3)} N and m₂g = ${sig(m2 * 9.8, 3)} N).`
        ].join('\n')
      };
    },
    () => {
      const art = (n, a) => (/^8/.test(String(Math.floor(n))) || /^1[18]$/.test(String(Math.floor(n))) ? a + 'n' : a);
      const m = R(1, 5) / 2,
        k = R(200, 900),
        h = R(5, 30) / 10;
      return {
        q: `${art(m, 'A')} ${m} kg block is pressed against a spring (k = ${k} N/m) on a frictionless track. When released, it slides up a ramp and reaches a maximum height of ${h} m. How far was the spring compressed? State the system and the energy principle you use.`,
        pts: 15,
        ref: [
          'System: block + spring + Earth. No friction and no external work, so ΔE_tot = ΔK + ΔU_s + ΔU_g = 0.',
          'Start: at rest, spring compressed x. End: at rest at the highest point, spring relaxed. ΔK = 0, ΔU_s = −½kx², ΔU_g = +mgh.',
          `½kx² = mgh ⇒ x = √(2mgh/k) = √(2 × ${m} × 9.8 × ${h}/${k}) = ${sig(Math.sqrt((2 * m * 9.8 * h) / k), 3)} m.`
        ].join('\n')
      };
    },
    () => {
      const art = (n, a) => (/^8/.test(String(Math.floor(n))) || /^1[18]$/.test(String(Math.floor(n))) ? a + 'n' : a);
      const m1 = R(5, 20) / 10,
        m2 = R(5, 30) / 10,
        v = R(3, 12),
        mu = R(20, 50) / 100;
      const vf = (m1 * v) / (m1 + m2);
      return {
        q: `${art(m1, 'A')} ${m1} kg puck moving at ${v} m/s hits ${art(m2, 'a')} ${m2} kg puck at rest, and they stick together. They then slide across a rough floor (μₖ = ${mu}). Find (a) their speed right after the collision and (b) how far they slide before stopping.`,
        pts: 15,
        ref: [
          'Two stages. The collision is brief, so momentum is conserved (but not kinetic energy). Then friction stops the pucks.',
          `(a) m₁v = (m₁ + m₂)V ⇒ V = ${m1} × ${v}/${sig(m1 + m2, 3)} = ${sig(vf, 3)} m/s.`,
          `(b) FBD while sliding: weight (m₁ + m₂)g down, normal force N = (m₁ + m₂)g up, kinetic friction μₖN backward. a = −μₖg = −${sig(mu * 9.8, 3)} m/s².`,
          `0 = V² − 2μₖg·d ⇒ d = V²/(2μₖg) = ${sig((vf * vf) / (2 * mu * 9.8), 3)} m (or: friction work μₖ(m₁ + m₂)g·d = ½(m₁ + m₂)V²).`
        ].join('\n')
      };
    },
    () => {
      const r = R(10, 60),
        th = pick([10, 15, 20, 25]);
      return {
        q: `A car goes around a frictionless curve of radius ${r} m banked at ${th}°. Draw a free-body diagram and find the speed at which no friction is needed.`,
        pts: 15,
        ref: [
          'FBD (seen from behind): weight mg straight down; normal force N perpendicular to the road surface, tilted θ from the vertical toward the centre. No friction. Horizontal axis toward the centre, vertical axis up.',
          'Vertical: N cos θ − mg = 0. Horizontal (centripetal): N sin θ = mv²/r.',
          `Divide: tan θ = v²/(rg) ⇒ v = √(rg tan θ) = √(${r} × 9.8 × tan ${th}°) = ${sig(Math.sqrt(9.8 * r * Math.tan((th * Math.PI) / 180)), 3)} m/s.`
        ].join('\n')
      };
    },
    () => {
      const h = R(10, 50) / 10;
      return {
        q: `A solid sphere (I = ⅖MR²) rolls without slipping from rest down a ramp, dropping a height of ${h} m. Find its speed at the bottom, and compare it with a block sliding down a frictionless ramp of the same height.`,
        pts: 15,
        ref: [
          'Rolling without slipping: v = ωR, and static friction does no work, so mechanical energy is conserved.',
          'Sphere: Mgh = ½Mv² + ½(⅖MR²)(v/R)² = (7/10)Mv².',
          `v_roll = √(10gh/7) = √(10 × 9.8 × ${h}/7) = ${sig(Math.sqrt((10 / 7) * 9.8 * h), 3)} m/s.`,
          `Block: Mgh = ½Mv² ⇒ v_slide = √(2gh) = ${sig(Math.sqrt(2 * 9.8 * h), 3)} m/s.`,
          'The sphere is slower (ratio √(5/7) ≈ 0.845): 2/7 of its kinetic energy goes into rotation.'
        ].join('\n')
      };
    },
    () => {
      const art = (n, a) => (/^8/.test(String(Math.floor(n))) || /^1[18]$/.test(String(Math.floor(n))) ? a + 'n' : a);
      const L = R(2, 6),
        M = R(10, 40),
        W = R(20, 80),
        th = pick([30, 40, 50]);
      const T = ((M * 9.8 * L) / 2 + W * 9.8 * L) / (L * Math.sin((th * Math.PI) / 180));
      const Hx = T * Math.cos((th * Math.PI) / 180),
        Vy = (M + W) * 9.8 - T * Math.sin((th * Math.PI) / 180);
      return {
        q: `A uniform ${M} kg beam, ${L} m long, is hinged to a wall and held horizontal by a cable from its far end to the wall, at ${th}° to the beam. ${art(W, 'A')} ${W} kg sign hangs from the far end. Find the tension in the cable.`,
        pts: 15,
        ref: [
          'FBD (beam): weight Mg at the middle (L/2); the sign’s rope pulling straight down on the far end with a force equal to the sign’s weight, Wg; cable tension T at the far end, at θ above the beam toward the wall; hinge force (H horizontal, V vertical) at the wall.',
          'Torques about the hinge (the hinge force has no torque there): T sin θ · L = Mg·L/2 + Wg·L.',
          `T = g(M/2 + W)/sin θ = 9.8(${M / 2} + ${W})/sin ${th}° = ${sig(T, 3)} N (the length cancels).`,
          `Hinge, if asked: H = T cos θ = ${sig(Hx, 3)} N away from the wall; V = (M + W)g − T sin θ = ${sig(Vy, 3)} N.`
        ].join('\n')
      };
    }
  ]
};
const WSPEC = { m135: { n: 4, mins: 90 }, m137: { n: 4, mins: 80 }, phys: { n: 2, mins: 60 } };
// Share of the total marks that's written, for the combined estimate
const WSHARE = { m135: 0.65, m137: 0.6, phys: 0.7 };
function pickWritten(cid) {
  const W = WSPEC[cid];
  if (!W || !WBANK[cid]) return null;
  return shuffle(WBANK[cid].slice())
    .slice(0, W.n)
    .map(g => g());
}

// ---------- stages ----------
// 'write' (clock running, work on paper) → 'photo' (photograph, the tutor marks) or 'self' (mark against the model
// solutions). Without a tutor, 'self' replaces 'photo'. If the tutor can't mark some answers, those go to 'self'.
const wHasAI = () => !!(IN_CLAUDE || aiCfg());
function writtenStage() {
  if (RD.wstage !== 'photo' && RD.wstage !== 'self' && (!RD.deadline || Date.now() < RD.deadline)) RD.wstage = 'write';
  else if (RD.wstage !== 'self') RD.wstage = wHasAI() ? 'photo' : 'self';
  if (RD.wstage !== 'write') clearInterval(MOCKT);
  RD.wimgs = RD.wimgs || {};
  RD.wself = RD.wself || {};
  mockPersist();
  focusView(writtenHtml());
  return true;
}
function writtenHtml() {
  const sp = RD.mock,
    W = sp.wq;
  const top = `<div class="qtop"><div class="qtop-in"><span class="t-label" style="flex:1">${esc(sp.title)}: written</span>${RD.wstage === 'write' ? mockTimerHtml() : ''}</div></div>`;
  if (RD.wstage === 'self') return top + wSelfStageHtml();
  const probs = W.map(
    (w, i) =>
      `<div class="wprob"><div class="wprob-h"><span class="t-sec">Question ${i + 1}</span><span class="t-label num">${w.pts} marks</span></div><div class="wq">${w.q}</div>${
        RD.wstage === 'photo'
          ? `<div class="wph">${(RD.wimgs[i] || []).map((a, j) => `<span class="wthumb"><img src="${a.thumb}" alt="Photo ${j + 1} of question ${i + 1}"><button class="icon-btn" data-act="wrm" data-id="${i}" data-j="${j}" aria-label="Remove photo">${ic('x', 14)}</button></span>`).join('')}<label class="btn btn-secondary btn-sm filebtn">${ic('image', 16)} ${(RD.wimgs[i] || []).length ? 'Add another page' : 'Photograph your answer'}<input type="file" class="wfile" data-wi="${i}" accept="image/*" capture="environment" multiple aria-label="Photo of your answer to question ${i + 1}"></label></div>`
          : ''
      }</div>`
  ).join('');
  const ready = wHasAI();
  if (RD.wstage === 'write')
    return `${top}<article class="read wsec"><h1 class="t-title">Written questions</h1><p class="t-sub">Answer these on paper. Show all your work, the way you would on the real exam. The clock is still running. When you finish, or time runs out, ${ready ? 'you’ll photograph each answer and it gets marked, or mark it yourself against a model solution' : 'you’ll mark each answer yourself against a model solution'}.</p>${probs}<div class="cta" style="margin:20px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wdone">I’m done writing</button></div></article>`;
  const any = Object.values(RD.wimgs).some(a => a && a.length);
  return `${top}<article class="read wsec"><h1 class="t-title">Photograph your answers</h1><p class="t-sub">Take one or more clear photos for each question, in good light, with the whole page in frame. Each answer is marked with the ${CREG[sp.cid].name} rubric, the way a TA would. Or mark them yourself against the model solutions.</p>${ready ? '' : `<div class="tnote">Photo marking needs the tutor. Add an API key under Ask, or mark your answers yourself.</div>`}${probs}
   <div class="stack" style="margin:20px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wmark"${ready && any ? '' : ' disabled'}>Mark my written answers</button><button class="btn btn-secondary btn-block" data-act="wself">Mark it myself</button><button class="btn btn-ghost btn-block" data-act="wskip">Skip marking</button></div></article>`;
}

// ---------- self-marking (reusable) ----------
function wRefHtml(w, cid) {
  const ref = w && w.ref != null ? String(w.ref).trim() : '';
  const body = ref
    ? ref
        .split('\n')
        .filter(l => l.trim())
        .map(l => `<p>${l}</p>`)
        .join('')
    : `<p>No model solution for this problem.${cid && typeof RUBRIC !== 'undefined' && RUBRIC[cid] ? ` Mark it the way a TA would. ${esc(RUBRIC[cid])}` : ' Mark it the way a TA would: credit for each correct, justified step.'}</p>`;
  return `<div class="tnote wref" style="margin-top:12px"><div class="t-label">Model solution</div>${body}</div>`;
}
function wMarkInputHtml(id, w, val, i) {
  return `<div class="stq-r" style="margin-top:12px"><span><label for="${id}">Your mark, out of ${w.pts}</label></span><input id="${id}" class="textin wsm" type="number" inputmode="decimal" min="0" max="${w.pts}" step="0.5" placeholder="0 to ${w.pts}" value="${val != null ? esc(String(val)) : ''}"${i != null ? ` data-wi="${i}"` : ''}></div>`;
}
function wSelfCardHtml(w, i, o = {}) {
  return `<div class="wprob"><div class="wprob-h"><span class="t-sec">${o.title || `Question ${i + 1}`}</span><span class="t-label num">${w.pts} marks</span></div><div class="wq">${w.q}</div>${o.note || ''}${wRefHtml(w, o.cid)}${wMarkInputHtml((o.prefix || 'wsm') + i, w, o.val, i)}</div>`;
}
function wSelfMarkParse(v, pts) {
  const t = String(v == null ? '' : v)
    .trim()
    .replace(',', '.')
    .replace(/½$/, '.5');
  if (!/^\d*\.?\d+$/.test(t)) return null;
  const n = Number(t);
  return n >= 0 && n <= pts && Number.isInteger(n * 2) ? n : null;
}
function wGradedRec(cid, w, r) {
  return {
    at: Date.now(),
    c: cid,
    q: strip(w.q).slice(0, 90),
    s: r ? r.s : null,
    t: w.pts,
    ...(r && r.self ? { self: true } : {})
  };
}
function wGradedAdd(recs) {
  if (recs.length) S.graded = [...recs, ...(S.graded || [])].slice(0, 30);
}
function wSelfMarkSave(cid, w, v, extra) {
  const s = wSelfMarkParse(v, w.pts);
  if (s == null) return null;
  const r = { s, t: w.pts, self: true };
  wGradedAdd([{ ...wGradedRec(cid, w, r), ...(extra || {}) }]);
  if (typeof save === 'function') save();
  return r;
}

// ---------- self-marking in the final simulation ----------
const wAIDone = r => !!(r && r.s != null && !r.self);
function wSelfStageHtml() {
  const sp = RD.mock,
    ready = wHasAI(),
    res = RD.wres || [];
  const fails = res.filter(r => r && r.s == null).length;
  const intro = fails
    ? `<div class="tnote">The tutor couldn’t mark ${fails === 1 ? 'one of your answers' : `${fails} of your answers`}. Mark ${fails === 1 ? 'it' : 'them'} yourself against the model solution.</div>`
    : ready
      ? ''
      : `<div class="tnote">No tutor is connected, so you mark these yourself. To have photos marked by the tutor instead, add an API key under Ask.</div>`;
  const cards = sp.wq
    .map((w, i) => {
      const r = res[i];
      if (wAIDone(r))
        return `<div class="wprob"><div class="wprob-h"><span class="t-sec">Question ${i + 1}</span><span class="t-label num">${r.s}/${w.pts}</span></div><div class="wq">${w.q}</div><p class="help">Marked by the tutor.</p></div>`;
      const note =
        r && (r.err || r.text) ? `<p class="help">${r.err ? esc(r.err) : 'The tutor’s reply had no score.'}</p>` : '';
      return wSelfCardHtml(w, i, { val: RD.wself[i], note, cid: sp.cid });
    })
    .join('');
  return `<article class="read wsec"><h1 class="t-title">Mark your answers</h1><p class="t-sub">Compare your work with each model solution and give yourself the mark a TA would: credit for each correct, justified step, not just the final answer. Whole or half marks.</p>${intro}${cards}
   <div class="stack" style="margin:20px 0"><button class="btn btn-primary btn-lg btn-block" data-act="wselfsave">Save my marks</button>${ready ? '<button class="btn btn-secondary btn-block" data-act="wphoto">Photograph them for the tutor instead</button>' : ''}<button class="btn btn-ghost btn-block" data-act="wskip">Skip marking</button></div></article>`;
}
function wSelfSaveAll() {
  const sp = RD.mock,
    res = (RD.wres || sp.wq.map(() => null)).slice(),
    recs = [];
  for (let i = 0; i < sp.wq.length; i++) {
    const w = sp.wq[i];
    if (wAIDone(res[i])) continue;
    const el = document.getElementById('wsm' + i),
      s = wSelfMarkParse(el ? el.value : RD.wself[i], w.pts);
    if (s == null) {
      toast(`Enter a mark from 0 to ${w.pts} for question ${i + 1} (whole or half marks)`, 'x');
      if (el) {
        el.setAttribute('aria-invalid', 'true');
        el.focus();
      }
      return false;
    }
    res[i] = { s, t: w.pts, self: true, text: '' };
    recs.push([i, wGradedRec(sp.cid, w, res[i])]);
  }
  RD.wres = res;
  wRecordOnce(recs);
  toast('Written marks saved', 'check');
  RD.wdone = true;
  mockEnd();
  return true;
}
// Add [index, record] pairs to S.graded, skipping problems of this mock already recorded (RD.wrec). Without this,
// marking photos again after a partly failed run would add the tutor's first marks a second time.
function wRecordOnce(pairs) {
  RD.wrec = RD.wrec || {};
  const recs = [];
  for (const [i, rec] of pairs)
    if (!RD.wrec[i]) {
      RD.wrec[i] = 1;
      recs.push(rec);
    }
  wGradedAdd(recs);
}
const wInMock = () => typeof RD !== 'undefined' && RD && RD.type === 'mock' && RD.mock && RD.mock.wq && !RD.done;
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
  if (!b || !wInMock()) return;
  const a = b.dataset.act;
  if (a === 'wself' || (a === 'wphoto' && wHasAI())) {
    RD.wstage = a === 'wself' ? 'self' : 'photo';
    mockPersist();
    focusView(writtenHtml());
  } else if (a === 'wselfsave') wSelfSaveAll();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t && t.classList && t.classList.contains('wsm') && t.dataset.wi != null && wInMock() && RD.wself) {
    RD.wself[t.dataset.wi] = t.value;
    mockPersist(); // typed marks survive a reload
  }
});

// ---------- photo marking by the tutor ----------
async function wAddFiles(i, files) {
  RD.wimgs[i] = RD.wimgs[i] || [];
  for (const f of files) {
    const a = { kind: 'image', name: f.name || 'answer.jpg' };
    try {
      await prepImage(f, a);
      RD.wimgs[i].push(a);
    } catch (e) {
      toast(e.message || 'That photo couldn’t be read', 'x');
    }
  }
  focusView(writtenHtml());
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.classList && t.classList.contains('wfile') && t.files.length && RD && RD.wimgs) {
    wAddFiles(Number(t.dataset.wi), [...t.files]);
    t.value = '';
  }
});
async function wMark() {
  const sp = RD.mock;
  RD.wres = sp.wq.map(() => null);
  const selfBtn = document.querySelector('[data-act="wself"]');
  if (selfBtn) selfBtn.disabled = true;
  for (let i = 0; i < sp.wq.length; i++) {
    const w = sp.wq[i],
      imgs = RD.wimgs[i] || [];
    const box = document.querySelector('[data-act="wmark"]');
    if (box) box.textContent = `Marking question ${i + 1} of ${sp.wq.length}…`;
    if (!imgs.length) {
      RD.wres[i] = { s: 0, t: w.pts, text: '**Verdict:** No photo was added for this question, so it gets 0.' };
      continue;
    }
    const content = `QUESTION: ${strip(w.q)}\nOUT OF: ${w.pts}\n${w.ref ? `REFERENCE ANSWER (for the marker only; the student hasn't seen it): ${strip(w.ref)}\n` : ''}(${imgs.length} photo${imgs.length > 1 ? 's' : ''} of the student's work attached.) This was written under timed exam conditions.\n\nMark this work now, in the required format.`;
    try {
      let text = '';
      await callAI(
        GRADE_SYS(sp.cid, false),
        [{ role: 'user', content, imgs: imgs.map(a => ({ mime: a.mime, b64: a.b64 })), blobs: imgs.map(a => a.blob) }],
        t => (text = t)
      );
      const sc = parseScore(text);
      RD.wres[i] = { s: sc ? Math.min(sc.s, w.pts) : null, t: w.pts, text };
    } catch (e) {
      RD.wres[i] = { s: null, t: w.pts, text: '', err: e.message || 'Marking failed' };
    }
  }
  // Record what the tutor marked; anything it couldn't mark goes to self-marking
  wRecordOnce(RD.wres.map((r, i) => (wAIDone(r) ? [i, wGradedRec(sp.cid, sp.wq[i], r)] : null)).filter(Boolean));
  if (RD.wres.some(r => !wAIDone(r))) {
    toast('Some answers couldn’t be marked. Mark them yourself.', 'x');
    RD.wstage = 'self';
    mockPersist();
    focusView(writtenHtml());
    return;
  }
  toast('Written answers marked', 'check');
  RD.wdone = true;
  mockEnd();
}
// Section added to the mock report
function writtenReportHtml(mcPct) {
  const sp = RD.mock;
  if (!sp.wq) return '';
  const t = sp.wq.reduce((a, w) => a + w.pts, 0);
  if (!RD.wres)
    return `<section class="rs"><h2 class="rs-h"><span class="rs-n">Written questions</span></h2><p>Not marked. ${sp.wq.length} questions, ${t} marks. ${wHasAI() ? 'You can still photograph them in Ask → Grade my work, or compare your work with the model solutions below.' : 'Compare your work with the model solutions below.'}</p>
   ${sp.wq.map((w, i) => `<details class="gex mq"><summary><span class="mqn">W${i + 1}</span> <span class="num">–/${w.pts}</span> · ${strip(w.q).slice(0, 70)}${strip(w.q).length > 70 ? '…' : ''}</summary><div class="mqp">${w.q}</div>${wRefHtml(w, sp.cid)}</details>`).join('')}</section>`;
  const s = RD.wres.reduce((a, r) => a + (r && r.s != null ? r.s : 0), 0);
  const unk = RD.wres.some(r => !r || r.s == null);
  const nSelf = RD.wres.filter(r => r && r.self).length,
    nAI = RD.wres.filter(wAIDone).length;
  const who = !nSelf
    ? 'The marks come from the tutor, so treat them as a TA’s estimate.'
    : !nAI
      ? 'You marked these yourself against the model solutions, so treat them as an estimate.'
      : 'Some marks come from the tutor and some are your own, so treat them as an estimate.';
  const share = WSHARE[sp.cid] || 0.6;
  const comb = Math.round((1 - share) * mcPct + share * ((100 * s) / t));
  return `<section class="rs"><h2 class="rs-h"><span class="rs-n">Written questions</span></h2>
   <p>Written: <b class="num">${Math.round(s * 10) / 10} / ${t}</b>${unk ? ' (some answers couldn’t be marked)' : ''}. Combined estimate for the whole exam: <b class="num">about ${comb}%</b>, weighting the written part at about ${Math.round(share * 100)}% of the marks, as on past papers. ${who}</p>
   ${sp.wq
     .map((w, i) => {
       const r = RD.wres[i] || {};
       return `<details class="gex mq ${r.s != null && r.s >= w.pts * 0.7 ? 'ok' : 'no'}"><summary><span class="mqn">W${i + 1}</span> <span class="num">${r.s != null ? `${r.s}/${w.pts}` : `–/${w.pts}`}</span>${r.self ? ' · self-marked' : ''} · ${strip(w.q).slice(0, 70)}${strip(w.q).length > 70 ? '…' : ''}</summary><div class="mqp">${w.q}</div>${r.self ? '<p>You marked this yourself against the model solution.</p>' : `<div class="mdx">${r.err ? esc(r.err) : md(String(r.text || '').replace(/^\*\*Score:\*\*[^\n]*\n?/, ''))}</div>`}${wRefHtml(w, sp.cid)}</details>`;
     })
     .join('')}</section>`;
}
