# One Line, Many Worlds

An artistic mathematics series for the Cantor set study group. First draft: 24 December 2026.

**Implementation status in Leaving Flatland v0.1.0:** Study 01 is implemented as a three-dimensional strand/bead atelier. The separate Capillary lab calculates a supported liquid drop. Studies 02–06, the square-dust view, and analogy-testing tools below are a roadmap. The laboratory's interface number 02 is a mode number, not a claim that the address lesson is implemented.

## The premise

A small rule, repeatedly applied, can produce a structure whose properties are surprising. Each study has a mathematical construction, an artistic material, and an optional analogy experiment. Changing a material must not silently change the mathematical rule.

The opening phrase is **“One line, a repeated rule, an unexpected world.”** It does not claim that all advanced mathematics comes from cutting a line in half. Bisection with both halves retained leaves the original interval intact. Removing a middle interval at every stage produces a different construction.

## Proposed series

| Study | Mathematical core | Artistic direction | Interaction or question |
| --- | --- | --- | --- |
| 01 · The First Absence | Middle-thirds Cantor construction; bisection and middle-half comparisons | Molten gold and silver strands, translucent jelly, glass droplets | Change the removal rule, stage, material and palette. What actually changes? |
| 02 · An Address Made of Choices | Left/right addresses and ternary digits 0 and 2 | Two-colour filaments; branching silver threads with cherry-coloured beads | Choose a finite address and see its interval. Compare a finite address with an infinite one. |
| 03 · A World Inside a World | Self-similarity: two scaled, translated copies | Nested jelly chambers; reflective liquid-metal portals | Zoom into a retained copy; distinguish a rescaling from a new rule. |
| 04 · Measuring the Dust | Box-counting dimension; middle-thirds and quarter-sized children | Gold grains on ink; opalescent droplets on deep moss | Compare the number of boxes needed at successive scales. |
| 05 · The Stair That Climbs | Cantor function, as a proposed next topic | A mercury ribbon rising between wide horizontal terraces | Compare finite approximations with the limiting continuous function. |
| 06 · Creation Grammars | A separately defined fictional cosmogony tested against a mathematical model | A divided cosmic filament, nested chambers, negative space as a design element | Does the story preserve the operation, repetition and scale rule—or only the appearance? |

Studies 02–04 connect to the recent lessons on ternary addresses, self-similarity, and dimension. Study 05 is a proposed extension, not a claim about a lesson already completed.

An earlier interactive concept included recursive strands and the Cartesian product of two copies (“square dust”). This repository begins with the strand construction; square dust is planned. All these displays use finite approximations. They do not render an infinite set in full.

## Mathematical specification for Study 01

Start with the closed interval C₀ = [0,1]. For a fixed retained-child ratio r with 0 < r < 1/2, replace each retained interval [a,b] by

- [a, a + r(b−a)], and
- [b − r(b−a), b].

The open middle interval is removed; its endpoints remain. Repeat the same operation on every retained interval.

At finite stage n:

- There are 2ⁿ disjoint closed intervals.
- Each has length rⁿ.
- Their total length is (2r)ⁿ.
- Each finite-stage union has dimension 1, despite the smaller dimension of the limiting set.

The limiting set is the intersection of all finite-stage unions. Its Hausdorff and box-counting dimensions both equal log(2)/log(1/r). This formula applies to this equal-ratio, separated two-copy construction; it is not a formula for every branching picture.

| Rule | Retained child ratio | Retained length at stage n | Limiting dimension |
| --- | --- | --- | --- |
| Remove the middle third | 1/3 | (2/3)ⁿ | log(2)/log(3) ≈ 0.630930 |
| Remove the middle half | 1/4 | (1/2)ⁿ | 1/2 |
| Bisect; remove nothing | 1/2 | 1 | 1 |

The bisection row is a comparison at the boundary r = 1/2. Adjacent subintervals share endpoints and their union is always [0,1]. The interval count here counts pieces in a partition, not separated connected components.

For r < 1/2, total length tends to zero, but the limiting set remains uncountable, has no isolated points, and contains no nontrivial interval. “Zero length” does not mean “no points.” A finite drawing cannot demonstrate uncountability by itself.

For the square-dust view, take Cₙ × Cₙ. It has 4ⁿ retained squares, each of area r²ⁿ, with total area (2r)²ⁿ. Its limiting dimension is 2 log(2)/log(1/r). The finite-stage squares have dimension 2. Bisection without removal leaves the entire unit square.

### Addresses and endpoints

For the middle-thirds construction, an infinite sequence b₁,b₂,… with each bₖ ∈ {0,1} gives

    x = Σₖ≥₁ 2bₖ / 3ᵏ.

Left means ternary digit 0; right means ternary digit 2. A finite address identifies an interval, not a unique point. An infinite address identifies a point because the nested interval lengths tend to zero.

Some endpoints have two ordinary ternary expansions. Membership requires that there exists an expansion using only 0 and 2. For example, 1/3 = 0.1₃ = 0.02222…₃. Removing the open middle third keeps 1/3.

## Rendering contract

The mathematical representation and its decoration must be identifiable.

- In the strand view, the horizontal extents of the retained intervals follow the construction. Tube thickness, rounded cross-sections, transparency and highlights are artistic.
- In the droplet view, beads mark interval or square centres. Underlying spans or squares show the retained regions. Bead counts never stand for the cardinality of the limiting set.
- In the dust view, a rectangular base layer shows retained squares; material shading occupies those squares.
- “Liquid metal” and “jelly” are stylized shading, not fluid mechanics or physically calibrated optical simulations.
- Do not infer topology from glow, halos, decorative connective filaments, or apparent contact between thick objects.
- Generated concept artwork is a material and mood study. It is not a mathematical diagram or evidence of a property.
- Always distinguish the dimension of a finite approximation from that of its infinite limit.
- Use finite stage counts. An infinity symbol must never pretend to be an achievable rendering resolution.

## Palette seeds

All colours are editable. These are starting points, not required meanings.

| Palette | First colour | Second colour | Ground |
| --- | --- | --- | --- |
| Gold & silver | #E9B65F | #C7D9EE | #10121B |
| Iridescent tide | #6BE8D5 | #C29AFF | #10182B |
| Cherry & moonlight | #F67CA7 | #B9C9FF | #201126 |
| Gold & deep moss | #E9C16B | #A8C6A0 | #0B1C19 |

Later material experiments: thin-film interference, viscous-looking ribbons, frosted glass, suspended pigment, ink diffusion, ceramic glaze, and luminous embroidery. Each should retain an inspectable mathematical representation. These are artistic directions rather than claims about simulated physical processes.

## EXPERIMENTAL / QUARANTINE — a fictional cosmogony

**Working title: The World Between Two Shores.** This is an invented narrative, not a description of a historical tradition or a claim about the physical universe.

> A first world is a single luminous span. At each creation step, its open middle third becomes inaccessible. Two boundary realms remain. Every realm follows the same law, keeping its boundary points. A realm can be named by the sequence of left and right choices that leads to it.

### Source mechanism → intermediate structure → target

1. Mathematics: start with an interval and remove an open middle third.
2. Preserved structure: two separated child regions, each one-third the parent length.
3. Repetition: the same operation applies to every child, at every depth.
4. Fictional mapping: an ancestral realm becomes two daughter realms separated by an inaccessible region; its descent determines its address.
5. Narrow conclusion: the explicitly defined spatial model of this fictional world follows the Cantor construction. The narrative adds interpretation but does not establish a fact about nature or history.

| Source feature | Fictional counterpart | What must be preserved |
| --- | --- | --- |
| Initial interval | The first span | A continuous ordered spatial domain |
| Removed open middle third | An inaccessible central region | Position, extent, and retained boundary points |
| Two surviving children | Two daughter realms | The same relative sizes and separation |
| Iteration on every interval | The same creation law for every realm | No privileged branch, stopping depth, or changed rule |
| Finite L/R word | A realm’s lineage name | A finite name refers to a region |
| Infinite L/R sequence | A limiting location | Infinite continuation and shrinking nested regions |

**Verdict: Very much**, for the formally specified fictional spatial model. It matches by construction. That is a useful design method, but not independent evidence that a pre-existing story secretly contained Cantor mathematics.

**Verdict: Point seen, but X/Y/Z complicate**, for a story that repeatedly divides into pairs while leaving sizes, gaps, boundaries, or stopping conditions unspecified. Binary ancestry alone supports a branching-tree analogy; it does not determine Cantor geometry or dimension.

**Verdict: Feathers ruffled**, for “any creation story involving division is a Cantor set,” or “a picture of many droplets proves that empty space contains an uncountable universe.” The required operations and mathematical objects have not been established.

### Discriminating tests

- Keep both halves with no removal. The line remains intact. A story unchanged by this intervention supports division imagery but does not specifically encode Cantor separation.
- Keep quarters instead of thirds. The binary address structure remains, while the limiting dimension changes from about 0.631 to 0.5. This separates branching structure from geometry.
- Stop after six steps. You have 64 positive-length intervals, not a zero-length, uncountable limiting set.
- Add physical bridges across every gap. The connectivity of the resulting object changes. Decorative story links and spatial bridges must be distinguished.
- Change the rule in one branch. Exact self-similarity can fail; identify what, if anything, survives.

For a named myth or an existing magical system, first choose the exact text or version, cite it, and extract its stated operations. Compare the smallest shared mechanism, list the changed assumptions, and look for a counterexample. A generic “cosmic egg splits” motif warrants a division analogy; recursive third-removal requires additional evidence.

## Reusable template for each future study

1. State the source mechanism and what is established mathematically.
2. Show one inspectable construction or parameter experiment.
3. Choose materials and a palette without changing the source rule.
4. Define the target story or system independently where possible.
5. Map the smallest shared behaviour and expose the intermediate steps.
6. List changed assumptions, unpreserved quantities, and failure points.
7. Give one discriminating intervention and one of the three verdicts.
8. Keep conjectures and invented narratives in EXPERIMENTAL / QUARANTINE.
