---
title: "Error Mitigation on IBM Quantum Hardware"
date: 2026-09-21
status: "Published"
category: "Study notes"
abstract: "Notes from IBM's documentation on the error mitigation built into the Estimator primitive: TREX, ZNE, PEC, PEA and dynamical decoupling, with an analogy for each."
tags: [error mitigation, IBM Quantum, Qiskit, ZNE, PEC]
---

Sources: IBM Quantum documentation, [Overview of noise management techniques](https://quantum.cloud.ibm.com/docs/en/guides/error-mitigation-overview) and [Error mitigation and suppression techniques](https://quantum.cloud.ibm.com/docs/en/guides/error-mitigation-and-suppression-techniques).

IBM lets you turn on error mitigation through the **Estimator** primitive, which returns expectation values of observables. These are my notes on each technique it supports, from IBM's documentation.

## TREX (twirled readout error extinction)

**Fixes:** readout errors, the mistakes made when the qubits are measured at the end.

**How:** random operations are applied just before measurement ("twirling"). This turns complicated, unpredictable measurement errors into a simple, predictable one, which can then be divided out of the result.

**Analogy:** a scale that always adds 5 grams. Weigh a known object, see how far off it is, and correct every later reading.

## ZNE (zero-noise extrapolation)

**Fixes:** gate errors made while the circuit runs.

**How:** you can't push noise below the hardware's limit, but you can raise it on purpose. ZNE runs the circuit at amplified noise levels, such as 2× and 3×, plots the results, and extrapolates back to zero noise.

**Analogy:** making a blurry photo blurrier to learn how the blur behaves, then using that to sharpen the original.

## PEC (probabilistic error cancellation)

**Fixes:** gate errors, using a detailed model of the device's noise.

**How:** first learn exactly what errors the hardware makes. The ideal inverse of that noise can't be applied directly, so PEC randomly runs many modified circuits whose average cancels the noise. The result is unbiased, but it needs many more samples.

**Analogy:** noise-canceling headphones playing an inverted sound wave.

## PEA (probabilistic error amplification)

**Fixes:** gate errors. It is a way of amplifying noise for ZNE.

**How:** instead of stretching pulses, PEA learns the device's Pauli noise and inserts extra Pauli gates to amplify it by a precise, known factor. Because the amplified noise is predictable, the extrapolation is more accurate.

**Analogy:** turning radio static up to a precise volume so software can pick out and remove exactly that sound.

## Dynamical decoupling

Unwanted interactions cause coherent errors on qubits sitting idle. Dynamical decoupling fills idle time with pulse sequences that multiply to the identity but approximately cancel those errors. Which sequence works best is still an open research question. It is one of the techniques behind the [26-qubit Ising experiment](/paper-notes/scalable-error-mitigation).

## Resilience levels

Instead of choosing techniques one by one, you can set a single resilience level on the Estimator:

- **Level 1:** readout error mitigation (TREX).
- **Level 2:** adds ZNE and gate twirling, at roughly 3× the runtime.

For anything more specific, such as PEC, you can turn techniques on and off individually.
