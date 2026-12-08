// "On your test" notes for m135 topics that had none: LXA('<cid>_<nodeId>', { exam: [...] }). Owned by the m135 squad writer.
// M135_SHEET (lessons/lxexam) is appended to each note, as for the other MATH 135 topics.
{
  const M135W = {
    warm: [
      'Nothing about ℤ<sub>m</sub> arithmetic is on the reference sheet. Reduce as you go and write every answer as a class [r] with 0 ≤ r &lt; m; the classic slip is dividing in ℤ<sub>m</sub> as if it were ℝ.'
    ],
    inv: [
      'Quote the inverse result by name (an inverse of [a] exists iff gcd(a, m) = 1); the EEA table method is yours to practise. Markers want the Bézout line a·x + m·y = 1 written out and a check that a·x ≡ 1 (mod m).'
    ],
    mat: [
      'Multi-step ℤ<sub>m</sub> equations are marked line by line: write each step as an equation of classes and say where you multiply by an inverse. The trap: a non-zero class is not automatically invertible unless m is prime, so check gcd(a, m) = 1 first.'
    ],
    sys: [
      'Solve a 2×2 system in ℤ<sub>m</sub> by elimination and multiply by an inverse, never divide. State why the inverse exists (gcd = 1, or m prime) and substitute your answer back into both equations.'
    ],
    poly: [
      'Expect a polynomial congruence mod a prime: reduce the exponents with FℓT (x<sup>p</sup> ≡ x for every x), then test every class from 0 to p − 1. Show the reduction and the table of values; quoting FℓT for a composite modulus loses the marks.'
    ],
    trap: [
      'The classic traps: cancelling a factor that shares a divisor with m, using FℓT with a composite modulus, and forgetting the case p ∣ a. Before each step, name the result and check its hypotheses.'
    ],
    cpoly: [
      'Name the Conjugate Roots Theorem and the Factor Theorem when you use them. Say the coefficients are real before using CJRT, and give the factorization over the field the question asks for (ℝ or ℂ).'
    ]
  };
  for (const [k, v] of Object.entries(M135W)) LXA('m135_' + k, { exam: [...v, M135_SHEET] });
}
