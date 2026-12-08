# Independent answer checks

`node tests/answers_test.js` (from `source/`) makes 500 questions for every topic that has a check and asks the check
whether the option the generator marked correct really is correct. CI runs it on every push.

A check must work the answer out **again, on its own**, from the question's text (or data attached to the question).
It must never call the generator's code. Checks run in their own sandbox, so the app's functions aren't even in
scope there: only the helpers below are.

## Files

One file per course; each squad owns its file and edits nothing else here.

| File | Courses |
| --- | --- |
| `m135.js` | MATH 135 (`m135_*`) |
| `m137.js` | MATH 137 (`m137_*`) |
| `phys.js` | PHYS 121 (`phys_*`) |
| `chem.js` | CHEM 120 (`chem_*`), CHEM 120L (`chlab_*`), PHYS 121L (`phlab_*`) |

## Writing a check

```js
check('<courseId>_<nodeId>', q => true | 'reason it is wrong' | null);
```

- The key is the course id and the topic id from `src/courses/<course>.js` (or the `id` of a node added with `xNode`),
  for example `m135_inv` or `phys_proj`. An unknown key fails the run. Each key can be registered once.
- `q` is one generated question. A multi-part question is checked part by part, and each part has `q.partOf`
  (`[part number, number of parts]`).
- Return `true` when the marked answer is right, or a short string saying what is wrong (it is printed with the
  prompt). Return `null` for a form of the topic your check doesn't handle: it is counted as "not checked".
- A topic counts as covered only when at least one question in the run was actually checked.
- A check that throws counts as a failure, so match the prompt with a regex and return `null` when it doesn't match.

Useful fields on `q`: `prompt` (HTML), `options` (`[{ key, html }]`), `answer` (the marked key; for "choose all"
questions, `q.sel` is true and `answer` is `'s0,s2'`), `num` (when present, `num.value` is the numeric answer and
`num.mod` the modulus for a congruence class). `'nota'` is the key of "None of the above is correct."

## Helpers

| Helper | What it does |
| --- | --- |
| `strip(html)` | Plain text. `<sup>x</sup>` becomes `^x` (`10<sup>5</sup>` → `10^5`, `[a]<sup>−1</sup>` → `[a]^−1`), `<sub>` text stays inline (`ℤ<sub>47</sub>` → `ℤ47`), entities are decoded |
| `nums(text)` | Every number, in order. Understands the unicode minus `−`, decimals and `a×10^b` |
| `options(q)` | `[{ key, text, value, correct }]`: plain text, first number in it (or `NaN`) and whether it is marked |
| `correctText(q)` | Plain text of the marked option, or an array of texts for a "choose all" question |
| `correctNum(q)` | `q.num.value` when present, otherwise the first number in the marked option |
| `isNota(q)` | `true` when "None of the above" is the marked answer |
| `approx(a, b, rel = 0.02)` | `a` and `b` agree within a relative tolerance |
| `checkNum(q, expected, rel, unit)` | For numeric multiple choice: the marked option shows `expected`, no other option also shows it, and when "None of the above" is marked, no option shows it. Without `rel` an option "shows" a value when it is that value rounded to the digits it displays (`13.2` shows 13.17; `13.1` doesn't). Pass `rel` (e.g. `0.01`) when the generator rounds constants differently from you |
| `halfUnit(text)`, `shows(option, expected, rel)` | The pieces `checkNum` uses |
| `gcd(a, b)`, `egcd(a, b)` → `[g, x, y]` with `ax + by = g`, `mod(a, m)` (always ≥ 0) | Number theory |
| `modinv(a, m)` | Inverse of `a` mod `m` by trying every residue, or `null` |
| `powmod(b, e, m)` | `b^e mod m`, exact (BigInt inside) |
| `isPrime(n)` | Trial division |

## Worked example 1: MATH 135, modular inverses (`m135_inv`, in `m135.js`)

The topic mixes four forms: "Find [a]⁻¹ in ℤm", "Use Fermat's Little Theorem to find [a]⁻¹ in ℤp", "Does [a] have a
multiplicative inverse in ℤm?" and proof-structure parts. The check handles the first three and skips the proofs.

```js
check('m135_inv', q => {
  const t = strip(q.prompt);
  let m;
  // "Find [a]^−1 in ℤm."  → the marked class x must satisfy a·x ≡ 1 (mod m), and no other option may too
  if ((m = t.match(/Find \[(\d+)\]\^[−-]1 in ℤ(\d+)/))) {
    const a = +m[1],
      n = +m[2],
      inv = modinv(a, n);
    if (inv === null) return `[${a}] has no inverse in ℤ${n}, so the question has no answer`;
    const x = mod(correctNum(q), n);
    if (x !== inv) return `marked [${x}], but ${a}·${x} ≡ ${mod(a * x, n)} (mod ${n}); the inverse is [${inv}]`;
    const also = options(q).filter(o => !o.correct && mod(o.value, n) === inv);
    return also.length ? `option ${also[0].text} is also the inverse` : true;
  }
  // "Use Fermat's Little Theorem to find [a]⁻¹ in ℤp, as a number from 0 to p−1."  → a^(p−2) mod p
  if ((m = t.match(/find \[(\d+)\]⁻¹ in ℤ(\d+), as a number from 0 to (\d+)/))) {
    const a = +m[1],
      p = +m[2];
    if (!isPrime(p)) return `ℤ${p}: Fermat's Little Theorem needs a prime modulus`;
    if (+m[3] !== p - 1) return `range says 0 to ${m[3]}, expected 0 to ${p - 1}`;
    const want = powmod(a, p - 2, p);
    return correctNum(q) === want || `marked ${correctNum(q)}, but ${a}^${p - 2} mod ${p} = ${want}`;
  }
  // "Does [a] have a multiplicative inverse in ℤm?"  → yes exactly when gcd(a, m) = 1
  if ((m = t.match(/Does \[(\d+)\] have a multiplicative inverse in ℤ(\d+)\?/))) {
    const g = gcd(+m[1], +m[2]),
      want = g === 1 ? 'Yes' : 'No';
    return correctText(q) === want || `marked ${correctText(q)}, but gcd(${m[1]}, ${m[2]}) = ${g}`;
  }
  return null; // another form of this topic: not checked here
});
```

Note the two independent routes: the first form is checked by brute force (`modinv` tries every residue), the second
with Fermat (`powmod`), and neither uses the Euclidean algorithm the generator uses.

## Worked example 2: PHYS 121, projectiles (`phys_proj`, in `phys.js`)

```js
check('phys_proj', q => {
  const t = strip(q.prompt);
  const g = (t.match(/g = ([\d.]+)/) || [0, 9.81])[1] * 1;
  let m;
  if (
    (m = t.match(
      /launched from level ground at ([\d.]+) m\/s, ([\d.]+)° above the horizontal\. What is its (horizontal range|maximum height|time of flight)\?/
    ))
  ) {
    const v = +m[1],
      th = (+m[2] * Math.PI) / 180;
    if (m[3] === 'horizontal range') return checkNum(q, (v * v * Math.sin(2 * th)) / g, null, ' m');
    if (m[3] === 'maximum height') return checkNum(q, (v * Math.sin(th)) ** 2 / (2 * g), null, ' m');
    return checkNum(q, (2 * v * Math.sin(th)) / g, null, ' s');
  }
  // Aimed straight across: crossing time = width / boat speed, drift = current × time
  if (
    (m = t.match(
      /boat moves at ([\d.]+) m\/s relative to the water and heads straight across a ([\d.]+) m wide river flowing at ([\d.]+) m\/s\. How far downstream/
    ))
  ) {
    const u = +m[1],
      w = +m[2],
      c = +m[3];
    return checkNum(q, (w / u) * c, null, ' m');
  }
  return null; // a conceptual or symbolic form: not checked here
});
```

`checkNum` also catches the two quieter bugs: "None of the above" marked while a listed option is right, and two
options that both show the right value.

## Running

```
node tests/answers_test.js                 # every check, 500 questions per topic
node tests/answers_test.js m135_inv        # just these topics
N=2000 node tests/answers_test.js m135_inv # more questions
MIN_COVER=20 node tests/answers_test.js    # also fail if fewer than 20 topics are covered
```

The output gives passed / failed / not checked per topic, the first three failures of each topic (prompt, marked
answer, reason), and `independent checks cover X of Y topics` with the uncovered keys. It exits 1 on any failure.

If a check fails, first make sure the check is right (print the prompt and work it by hand). If the generator is
wrong, fix the generator, not the check.
