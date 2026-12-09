// "On your test" notes for m137 topics that had none: LXA('<cid>_<nodeId>', { exam: [...] }). Owned by the m137 squad writer.
// Same pattern as lessons/lxexam.js: each note is followed by the shared MATH 137 format line, M137_FMT.
(() => {
  const N = {
    abs: [
      'Turn |x − a| &lt; b into −b &lt; x − a &lt; b, and |x − a| &gt; b into two cases joined by "or". With two absolute values, split the line at each zero and solve on every piece. Give the answer as an interval or union, with open ends for strict inequalities.'
    ],
    seqlim: [
      'Divide top and bottom by the highest power of n before using the limit laws, and name the law you use. The laws only apply when every piece converges: ∞/∞ and ∞ − ∞ are not values.'
    ],
    geo: [
      'State the ratio r and check |r| &lt; 1 before writing a/(1 − r). Here a is the first term in the sum, so if the index starts at n = 2 compute that term first. If |r| ≥ 1, say the series diverges.'
    ],
    series: [
      'If aₙ does not tend to 0, write "diverges by the Divergence Test". The converse is false: aₙ → 0 proves nothing (the harmonic series diverges), so never conclude convergence from it.'
    ],
    limalg: [
      'Show the algebra that removes the 0/0 (factor and cancel, or multiply by the conjugate) and keep writing "lim" on every line until you substitute. Cancelling is allowed because x ≠ a inside the limit.'
    ],
    seqchar: [
      'To show a limit does not exist, give two explicit sequences xₙ → a with xₙ ≠ a, compute the limits of f(xₙ) and f(yₙ), and show they differ. Name the Sequential Characterization of Limits in your conclusion.'
    ],
    disc: [
      'Classify with one-sided limits: removable if the limit exists but differs from f(a) (or f(a) does not exist), jump if both one-sided limits are finite and different, infinite if one is ±∞, oscillating if f keeps swinging with no one-sided limit (e.g. sin(1/(x − a))). Compute the one-sided limits; a sketch alone gets part marks.'
    ],
    bisect: [
      'State that f is continuous on [a, b] and check the sign of f at both endpoints. At each step evaluate the midpoint and keep the half with the sign change. After n steps the root is within (b − a)/2ⁿ of the midpoint.'
    ],
    trig: [
      'Apply the chain rule to every inside function and work in radians. Know d/dx arcsin x = 1/√(1 − x²) and d/dx arctan x = 1/(1 + x²). Write sec²x, not sec x², for the derivative of tan x.'
    ],
    ift: [
      'State the hypotheses: f is one-to-one (for example f′ &gt; 0, so strictly increasing) and f′(a) ≠ 0 where f(a) = b. Then (f⁻¹)′(b) = 1/f′(a). Solve f(a) = b first; plugging b into f′ is the classic mistake.'
    ],
    newton: [
      'Write the formula xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ), then show every iterate to the decimals asked. If asked why it fails, name the cause: f′(xₙ) = 0 or close to 0, iterates that cycle or diverge, or convergence to a different root.'
    ],
    mvtc: [
      'Check continuity on [a, b] and differentiability on (a, b) before solving f′(c) = (f(b) − f(a))/(b − a). Keep only the c values strictly inside (a, b).'
    ],
    taylor: [
      'The coefficient of (x − a)ᵏ is f⁽ᵏ⁾(a)/k!. The usual errors are forgetting the k! and expanding about 0 when the centre is a ≠ 0. Leave the answer in powers of (x − a) unless asked to expand.'
    ],
    rem: [
      'Write Rₙ(x) = f⁽ⁿ⁺¹⁾(c)(x − a)ⁿ⁺¹/(n + 1)! for some c between a and x. Bound |f⁽ⁿ⁺¹⁾(c)| by its largest value over that whole interval. Give the bound as a number and say which interval you used.'
    ],
    bigO: [
      'As x → 0, xᵐ = O(xⁿ) needs m ≥ n, because higher powers are smaller near 0. Keep an O-term at the lowest order you dropped. O(x³) − O(x³) is O(x³), not 0.'
    ]
  };
  for (const [k, v] of Object.entries(N)) LXA('m137_' + k, { exam: [...v, M137_FMT] });
})();
