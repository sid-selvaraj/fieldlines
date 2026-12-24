---
title: "A Quantum Engineer's Guide to Superconducting Qubits"
date: 2026-09-02
status: "Published"
category: "Paper notes"
abstract: "Notes on Krantz et al. (2019), a review of how superconducting qubits are designed, why they lose coherence, and how they are controlled and read out."
tags: [superconducting qubits, transmon, Josephson junction, decoherence]
---

Source: P. Krantz, M. Kjaergaard, F. Yan, T. P. Orlando, S. Gustavsson, W. D. Oliver, *A Quantum Engineer's Guide to Superconducting Qubits*, Applied Physics Reviews 6, 021318 (2019), [arXiv:1904.06560](https://arxiv.org/abs/1904.06560).

## Why superconducting qubits

Superconducting qubits are "artificial atoms" built from circuits instead of real atoms. That means their properties, such as frequency, anharmonicity and sensitivity to noise, can be engineered by design instead of being fixed by nature. The review is written for engineers who already know quantum mechanics, the Bloch sphere, circuits and signal processing. It covers circuit design, noise and decoherence, control, and readout.

## Building the qubit

A simple circuit of an inductor and a capacitor is a harmonic oscillator, and its energy levels are evenly spaced. That is bad for a qubit: a pulse meant to drive the 0 → 1 transition would also drive 1 → 2.

Replacing the inductor with a Josephson junction, two superconductors separated by a thin insulator, makes the levels unevenly spaced. Now the lowest two can be isolated and used as a clean qubit. In the **transmon** design, a large capacitor across the junction also protects the qubit from charge noise. The review covers variants like tunable transmons and fluxonium, and two ways to link qubits: capacitive and inductive coupling.

## Noise and decoherence

Two numbers grade every qubit:

- **\\(T_1\\):** how quickly it decays from the excited state to the ground state.
- **\\(T_2\\):** how quickly a superposition loses its phase coherence.

The main noise sources are charge noise, flux noise, stray photons in the readout circuit, and quasiparticles (unpaired electrons). Dynamical decoupling uses sequences of pulses that cancel slow, random noise and stretch the coherence time.

## Control

Single-qubit gates are microwave pulses at the qubit's frequency, and the pulse length and shape set the rotation. DRAG pulse shaping keeps pulses from leaking into higher energy levels.

Two-qubit gates such as iSWAP and CPHASE briefly tune two qubits into resonance so they exchange energy. The cross-resonance gate, used on IBM hardware, does the same job with microwaves alone and no frequency tuning.

## Readout

Each qubit is coupled to a small on-chip microwave resonator whose frequency shifts slightly depending on whether the qubit is in 0 or 1. Probing the resonator tells you the qubit's state without measuring it directly. Because the signal is faint, Purcell filters stop the qubit from decaying through the readout line, and parametric amplifiers boost the signal while adding very little noise.

The review ends with where the field is heading: longer coherence, higher gate fidelity and more qubits, on the way to a fault-tolerant superconducting quantum computer.
