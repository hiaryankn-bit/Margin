// "On your test" notes for phys topics that had none: LXA('<cid>_<nodeId>', { exam: [...] }). Owned by the phys squad writer.
// PHYS_SHEET (the test format and formula-sheet summary) is defined in lessons/lxexam.js, which loads earlier.
{
  const PHYSN = {
    vec: [
      'Nearly every long answer starts by resolving vectors. Say which axis θ is measured from, write each component with its sign, and fix the quadrant of tan⁻¹ from those signs. A clear component table earns method marks even if the arithmetic slips.'
    ],
    units: [
      'Long answers are solved in symbols first, so check the dimensions of your final expression before you substitute. Convert km/h, cm and ms to SI, and give the final answer with units and sensible significant figures.'
    ],
    kin: [
      'The constant-acceleration equations are on the sheet. Marks come from choosing a positive direction, listing the knowns, and picking the equation that leaves out the quantity you neither know nor need.',
      'Two-stage problems (a rocket burn then free fall, a car chasing another) are common: the end of stage one is the start of stage two.'
    ],
    graph: [
      'Expect multiple-choice concept questions on x–t and v–t graphs: slope versus area, and speeding up versus slowing down from the signs of v and a. Read the axis labels before anything else.'
    ],
    circ: [
      'Circular kinematics is on the sheet. Concept questions check that the acceleration points to the centre even at constant speed. On a free-body diagram, never draw a separate "centripetal force": it is the net inward force.'
    ],
    newton: [
      'Concept questions target third-law pairs (they act on different objects, so they never cancel) and the misconception that motion needs a force (constant velocity needs zero net force). On long answers, a correct free-body diagram with labelled forces and chosen axes earns marks before any algebra.'
    ],
    lab: [
      'Uncertainty rules and t′ come from the lab manual, not the formula sheet. Combine uncertainties in quadrature, round the uncertainty to one or two significant figures and the value to the same decimal place, and state what t′ means in words.'
    ]
  };
  for (const [k, v] of Object.entries(PHYSN)) LXA('phys_' + k, { exam: [...v, PHYS_SHEET] });
}
