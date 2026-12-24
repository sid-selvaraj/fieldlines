---
title: "Choosing the Right Circuit Depth: Trotter Simulation on Noisy Quantum Hardware"
date: 2026-12-13
status: "In Progress"
category: "Project"
abstract: "More Trotter steps make a quantum simulation more accurate, but every added gate adds noise. This project asks where the optimal number of steps is, how reliably we can find it, and whether error mitigation changes the answer."
tags: [quantum computing, Trotterization, error mitigation, Ising model]
---

*Mentored by Noam Borgnia · Ongoing*

Quantum computers are a natural tool for simulating quantum systems, but today's hardware is noisy, and that creates a trade-off. To simulate how a system evolves, you break the evolution into small steps, a method called Trotterization. More steps make the approximation more accurate, but each step adds gates, and every gate adds noise. Somewhere in between is an optimal number of steps.

## The model

The system is a chain of spins (qubits) with the transverse-field Ising Hamiltonian:

<div style="overflow-x:auto;overflow-y:hidden">
$$H = -J\sum_{i} Z_i Z_{i+1} \;-\; h\sum_i X_i$$
</div>

The first term couples neighbors. \\(Z_i Z_{i+1}\\) gives \\(+1\\) when two neighboring spins point the same way and \\(-1\\) when they point opposite ways, so with \\(J > 0\\) aligned neighbors lower the energy by \\(J\\) and anti-aligned ones raise it by \\(J\\). The second term is a magnetic field along \\(x\\) that tries to tip every spin sideways. Changing the ratio of \\(J\\) to \\(h\\) changes how the chain behaves.

The trouble is that the two terms don't commute, so the evolution \\(e^{-iHt}\\) can't be split into a ZZ part times an X part. Trotterization splits it anyway, in \\(N\\) small steps of size \\(\delta t = t/N\\). The second-order version I use is symmetric:

<div style="overflow-x:auto;overflow-y:hidden">
$$e^{-iH\delta t} \approx e^{-iA\,\delta t/2}\, e^{-iB\,\delta t}\, e^{-iA\,\delta t/2}$$
</div>

with \\(A\\) and \\(B\\) the two terms of \\(H\\). Each step is exact for the pieces, and the error comes only from the commutator \\([A, B]\\).

## Finding the optimum

My project asks where that optimum is and how reliably we can find it. I simulate a four-qubit transverse-field Ising chain using second-order Trotter steps and compare the results against exact calculations. I model the total error as the sum of two terms: an algorithmic error that shrinks with more steps, and a hardware error that grows with them. Fitting that model to the data gives the error-minimizing depth.

## Does error mitigation change the answer?

I then test two error-mitigation techniques, Pauli twirling and zero-noise extrapolation, to see whether they change the answer. In noisy simulations so far, mitigation roughly halves the error, but it also shifts the optimal depth upward, from about 3.3 steps without mitigation to about 4.6 with both techniques combined, and it makes that optimum less stable from run to run. Spending the same budget on extra measurements instead doesn't help, because the remaining error is systematic rather than random.

## What's next

The next step is running the full experiment on IBM Quantum hardware to see whether these patterns hold on a real device.

I'm also reading a newer extrapolation method (arXiv:2609.11508) to see whether it makes the choice of depth more reliable, and looking at how probe circuits are generated to benchmark the device's noise.

## Background notes

These are the notes I wrote while building up to the project:

- [Trotterization and the Trotter product formula](/research/trotter-product-formula)
- [Coherent noise, twirling and the Pauli-Lindblad model](/research/noise-models-pauli-lindblad), which is where the optimal-depth formula comes from
- [Error mitigation on IBM hardware](/research/ibm-error-mitigation)
- [Scalable error mitigation on a 26-qubit processor](/research/scalable-error-mitigation)
- [Digital quantum simulation: state of the art](/research/digital-quantum-simulation)
- [Preskill on the NISQ era](/research/nisq-preskill)
