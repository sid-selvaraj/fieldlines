---
title: "Scalable Error Mitigation on a 26-Qubit Processor"
date: 2026-09-20
status: "Published"
category: "Paper notes"
abstract: "Notes on Kim et al., arXiv:2108.09197. How zero-noise extrapolation, Pauli twirling, dynamical decoupling and faster gates let a noisy 26-qubit device simulate an Ising quench accurately."
tags: [error mitigation, zero-noise extrapolation, Pauli twirling, Ising model, IBM]
---

Source: Y. Kim et al., *Scalable error mitigation for noisy quantum circuits produces competitive expectation values*, [arXiv:2108.09197](https://arxiv.org/abs/2108.09197).

## Suppression, mitigation and correction

On a NISQ transmon device, every gate and every idle period adds noise: decay, imperfect gates, crosstalk. In a spin chain simulation, the noisy output drifts further from the ideal magnetization curve as the circuit gets deeper. There are three ways to fight this:

- **Suppression** avoids errors during execution, for example by tuning pulses. It is cheap, but it only handles systematic (coherent) errors, and it is limited by how precisely the hardware can be controlled.
- **Mitigation** runs after the fact. It uses repeated sampling to estimate what the noise-free result would have been, and it can handle random (incoherent) noise. The cost is runtime, which grows exponentially with the amount of noise.
- **Correction** detects and fixes errors in real time by spreading each logical qubit across many physical ones. It needs far more qubits than today's devices have.

## Zero-noise extrapolation

The paper's main method is zero-noise extrapolation (ZNE). You can't remove noise, but you can make it worse in a controlled way:

1. Run the circuit normally and record the noisy expectation value.
2. Stretch the microwave pulses in time by known factors, so the qubits decohere more.
3. Plot the measured value against the noise level and extrapolate back to zero noise.

ZNE works when the total noise is small. Its accuracy depends on the product of the number of qubits \\(n\\), the circuit duration \\(T\\) and the noise rate \\(\lambda\\). If \\(nT\lambda\\) is small, the extrapolation is reliable. If it is large, it isn't.

## The experiment

The authors simulated a quench of the transverse-field Ising model on a 2D lattice of up to 26 spins:

<div style="overflow-x:auto;overflow-y:hidden">
$$H = -J\sum_{\langle i,j\rangle} Z_i Z_j + h\sum_i X_i$$
</div>

with \\(h = 1\\) and coupling values up to \\(J = 0.5236\\). The spins start in \\(|0\rangle\\), the coupling is switched on, and the system evolves under first-order Trotter steps (20 steps with \\(\delta t = 0.5\\)). They tracked the magnetization along \\(x\\), \\(y\\) and \\(z\\), averaged over all spins, and measured error as the normalized distance between the measured and exact magnetization.

## Why it worked

ZNE alone wasn't enough. Three other techniques made it work:

- **Dynamical decoupling:** filling idle qubit time with X-pulse sequences that cancel dephasing and ZZ crosstalk.
- **Pauli twirling:** randomly wrapping gates in Pauli operations, which turns coherent errors into simple stochastic ones. Without it, extrapolation could give unphysical results. About 8 random twirled versions per circuit were enough.
- **Faster gates:** building the ZZ interaction directly from partial cross-resonance pulses made circuits about 4 times shorter, and a shorter circuit has less noise.

## Key finding

The choice of observable matters. Local, low-weight observables, like \\(Z\\) on a single qubit, mitigate well. High-weight observables spread across the chain are much harder, because errors at many locations affect them.

This paper is the reason I test Pauli twirling and ZNE together in my [circuit depth project](/research/trotter-circuit-depth).
