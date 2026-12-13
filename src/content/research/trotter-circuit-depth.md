---
title: "Choosing the Right Circuit Depth: Trotter Simulation on Noisy Quantum Hardware"
date: 2026-12-13
status: "In Progress"
abstract: "More Trotter steps make a quantum simulation more accurate, but every added gate adds noise. This project asks where the optimal number of steps is, how reliably we can find it, and whether error mitigation changes the answer."
tags: [quantum computing, Trotterization, error mitigation, Ising model]
---

*Mentored by Noam Borgnia · Ongoing*

Quantum computers are a natural tool for simulating quantum systems, but today's hardware is noisy, and that creates a trade-off. To simulate how a system evolves, you break the evolution into small steps, a method called Trotterization. More steps make the approximation more accurate, but each step adds gates, and every gate adds noise. Somewhere in between is an optimal number of steps.

## Finding the optimum

My project asks where that optimum is and how reliably we can find it. I simulate a four-qubit transverse-field Ising chain using second-order Trotter steps and compare the results against exact calculations. I model the total error as the sum of two terms: an algorithmic error that shrinks with more steps, and a hardware error that grows with them. Fitting that model to the data gives the error-minimizing depth.

## Does error mitigation change the answer?

I then test two error-mitigation techniques, Pauli twirling and zero-noise extrapolation, to see whether they change the answer. In noisy simulations so far, mitigation roughly halves the error, but it also shifts the optimal depth upward, from about 3.3 steps without mitigation to about 4.6 with both techniques combined, and it makes that optimum less stable from run to run. Spending the same budget on extra measurements instead doesn't help, because the remaining error is systematic rather than random.

## What's next

The next step is running the full experiment on IBM Quantum hardware to see whether these patterns hold on a real device.
