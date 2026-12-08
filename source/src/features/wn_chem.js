// "On your test" notes for chem topics that had none: LXA('<cid>_<nodeId>', { exam: [...] }). Owned by the chem squad writer.
// CHEM_DATA (the test format and data-sheet summary) is defined in lessons/lxexam.js, which loads earlier.
{
  const CHEMN = {
    debroglie: [
      'Convert before you substitute: mass to kg (a 124 g ball is 0.124 kg) and any energy to J, then use λ = h/(mv), or λ = h/√(2mE) when you are given kinetic energy. h and mₑ are on the data sheet, and the Δx·Δp uncertainty relation is a likely follow-up.'
    ]
  };
  for (const [k, v] of Object.entries(CHEMN)) LXA('chem_' + k, { exam: [...v, CHEM_DATA] });
}
