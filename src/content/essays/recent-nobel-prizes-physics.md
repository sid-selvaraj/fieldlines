---
title: "Ice, Circuits, and Neural Networks: The Last Three Nobel Prizes in Physics"
date: 2026-12-13
readTime: 5
tags: [Nobel Prize, neutrinos, IceCube, quantum tunneling, machine learning]
---

The last three Nobel Prizes in Physics went to a telescope buried in Antarctic ice, an electrical circuit that behaves like a single quantum particle, and the physics behind neural networks. They have little in common on the surface, which makes them a good picture of how wide physics is.

## 2026: Francis Halzen and the neutrino telescope

*"For decisive contributions to the IceCube Neutrino Observatory and the discovery of high-energy neutrinos of astrophysical origin."*

Francis Halzen of the University of Wisconsin–Madison won the 2026 prize alone.

Neutrinos have no electric charge and barely interact with matter, so almost all of them pass straight through the Earth. That makes them very hard to detect, and also very valuable. Light gets absorbed on its way to us, and charged particles get bent by magnetic fields. A neutrino travels in a straight line from wherever it was made, even from places light can't escape.

To catch something that almost never interacts, you need an enormous detector. Halzen's approach was to use one that already existed: the ice at the South Pole. A smaller array called AMANDA showed in the 1990s that deep Antarctic ice is clear enough. IceCube followed, finished in December 2010, with 5,160 light sensors on 86 strings, frozen between 1,450 and 2,450 meters down. Together they watch about a cubic kilometer of ice.

When a neutrino does hit an atom in the ice, it produces charged particles that move faster than light travels *in ice*. They give off a cone of blue light called Cherenkov radiation, a bit like a sonic boom. The timing and brightness at each sensor show where the neutrino came from and how much energy it carried.

The main results came over the next decade:

- **2013:** the first evidence of high-energy neutrinos from beyond the solar system, far more energetic than the ones made by the Sun.
- **2018:** a neutrino detected in September 2017 was traced to a flaring blazar, TXS 0506+056. A blazar is a galaxy whose black hole fires a jet toward us.
- **2022:** about 80 neutrinos in excess of background from the active galaxy NGC 1068.
- **2023:** neutrinos from the plane of our own Milky Way.

For most of history, astronomy meant collecting light. IceCube gives us another way to look.

## 2025: Quantum mechanics you can hold

*"For the discovery of macroscopic quantum mechanical tunnelling and energy quantisation in an electric circuit."*

John Clarke, Michel Devoret and John Martinis shared the 2025 prize for experiments done at Berkeley in 1984 and 1985.

Quantum effects are usually associated with single atoms and particles. A particle can tunnel through a barrier it doesn't have the energy to climb, but a tennis ball never tunnels through a wall. The question was how big something can get and still act quantum.

Their system was a Josephson junction, two superconductors separated by a thin insulating layer. In a superconductor, electrons form pairs that all share one wavefunction, so the whole circuit can be described by a single quantum variable. It starts out trapped in a state with zero voltage, like a ball in a dip. If it escapes, a voltage appears.

Heat can shake the ball out of the dip, so a warmer circuit escapes more often. As they cooled it, though, the escape rate stopped falling and leveled off. Heat could no longer explain the escapes, but tunneling could. They also sent microwaves into the circuit and found that it absorbed only certain energies, the way an atom does.

A circuit with separate energy levels can be used as a qubit. Superconducting quantum computers, including the IBM machines I hope to run [my Trotter project](/research/trotter-circuit-depth) on, are descended from this work.

## 2024: Physics that learned to learn

*"For foundational discoveries and inventions that enable machine learning with artificial neural networks."*

John Hopfield and Geoffrey Hinton shared the 2024 prize, and it started an argument about whether this was really physics. I think the math makes a good case. Hopfield's 1982 network stores memories using an energy function:

<div style="overflow-x:auto;overflow-y:hidden">
$$E = -\frac{1}{2}\sum_{i \neq j} w_{ij}\, s_i s_j$$
</div>

Each neuron \\(s_i\\) is \\(+1\\) or \\(-1\\), and the weights \\(w_{ij}\\) set how strongly pairs of neurons influence each other. A physicist would recognize this immediately. It has the same form as the Ising model of magnetism, with neurons in place of atomic spins.

Saved patterns sit at the low points of the energy. Give the network a damaged version of one and it rolls downhill to the closest memory. Hinton and his colleagues then added randomness from statistical physics to make the Boltzmann machine, which can learn the patterns in its data instead of having them put in by hand. That work helped lead to modern deep learning.

## What connects them

Two of these prizes honor ideas from the 1980s, and IceCube took a decade to go from proposal to finished detector, with AMANDA before that. None of this paid off quickly.

All three also borrowed something familiar and used it in an unexpected way. Halzen used an ice sheet as a detector. Clarke, Devoret and Martinis used a circuit as an atom. Hopfield and Hinton used the physics of magnets as a model of memory. I find that encouraging, because it means a new discovery doesn't always need a new object. Sometimes it needs a new question about an old one.

## Sources

- [Nobel Prize in Physics 2026](https://www.nobelprize.org/prizes/physics/2026/summary/), [2025](https://www.nobelprize.org/prizes/physics/2025/summary/) and [2024](https://www.nobelprize.org/prizes/physics/2024/summary/), NobelPrize.org
- [Francis Halzen wins 2026 Nobel Prize in Physics](https://research-and-innovation.ec.europa.eu/news/all-research-and-innovation-news/francis-halzen-wins-2026-nobel-prize-physics-2026-10-06_en), European Commission
- [IceCube detector overview](https://icecube.wisc.edu/science/icecube/), IceCube Neutrino Observatory
