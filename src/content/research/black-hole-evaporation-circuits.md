---
title: "Simulating Black Hole Evaporation with Random Quantum Circuits"
date: 2026-07-26
status: "Published"
category: "Project"
abstract: "My summer 2026 project in quantum information. I built up the linear algebra and circuit tools, then simulated black hole evaporation in Qiskit and compared how random unitary and random Clifford gates shape the Page curve."
tags: [quantum information, black holes, Page curve, Qiskit, entanglement entropy]
---

This was my first quantum information project, done in summer 2026 with my mentor. It started with the math and ended with a simulation of a black hole evaporating.

## Foundations

Before any simulation I needed the tools:

- **Linear algebra:** tensor products, density matrices, eigenvectors, and the trigonometry behind measurement probabilities.
- **IBM's Basics of Quantum Information course.** As a check on local realism, I calculated the winning rate of the CHSH game with an entangled strategy, about 85% (\\(\cos^2(\pi/8) \approx 0.854\\)), against a 75% ceiling for any classical strategy.
- **Gates:** building entangled states from Hadamard and CNOT gates.

## Simulating entanglement

Next I measured entanglement in code. For a system split into parts \\(A\\) and \\(B\\), the Rényi-2 entropy of \\(A\\) is

<div style="overflow-x:auto;overflow-y:hidden">
$$S_2 = -\log \operatorname{Tr}\left(\rho_A^2\right)$$
</div>

where \\(\rho_A\\) is the density matrix of \\(A\\) alone. I programmed this in Qiskit for Bell states and for partially entangled states.

Then I scaled up:

- **Thermalization:** 10-qubit systems with nearest-neighbor and with all-to-all interactions, run for 150 time steps to watch them thermalize.
- **Measurement-induced phase transitions:** random circuits with measurements mixed in, which move between volume-law, critical and area-law entanglement as the measurement rate changes.

## Black hole evaporation

The main question was how the choice of random gates affects the Page curve. A black hole that forms from a pure state and then evaporates should keep its information. If it does, the entanglement entropy of the emitted radiation rises at first, peaks about halfway through, and falls back to zero as the last of the black hole leaves. That rise and fall is the Page curve.

I modeled the black hole as a block of qubits scrambled by random gates, moving qubits out one at a time as "radiation". I compared two ways of choosing the gates:

- **Random unitaries:** any gate at all.
- **Random Clifford gates:** a restricted set that classical computers can simulate efficiently.

I also compared local scrambling with unconstrained evolution. The simulation reproduced the Page curve's characteristic rise and fall.

## Where it led

Clifford circuits make stabilizer states, which are entangled but classically simulable and have a flat entanglement spectrum. Adding T gates breaks this and gives the state non-stabilizerness, or "magic". Comparing Clifford and unitary scrambling led me to the question of whether magic shows up as a non-flat entanglement spectrum, and to two sets of paper notes:

- [Probing non-stabilizerness through the entanglement spectrum](/paper-notes/quantum-magic-spacetime)
- [Black hole thermodynamics for evolving spacetimes](/paper-notes/black-hole-thermodynamics)

It also led to my next project. A ferromagnetic spin chain settles into its lowest-energy state, and the balance between the coupling strength and an external field decides how it behaves. That spin chain became the system in my [circuit depth project](/research/trotter-circuit-depth).
