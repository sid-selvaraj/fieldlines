---
title: "Nielsen & Chuang, Chapters 2 and 7: Evolution and Physical Qubits"
date: 2026-09-13
status: "Published"
category: "Study notes"
abstract: "Notes on how closed quantum systems evolve (Chapter 2) and on the requirements and early proposals for building a physical quantum computer (Chapter 7): harmonic oscillators, photons, cavity QED and ion traps."
tags: [Nielsen and Chuang, quantum computing, ion traps, quantum optics]
---

Source: M. A. Nielsen and I. L. Chuang, [*Quantum Computation and Quantum Information*](https://doi.org/10.1017/CBO9780511976667), Chapters 2 and 7.

## 2.2.2 Evolution

The evolution of a closed quantum system is described by a unitary transformation. The state \\(|\psi\rangle\\) at time \\(t_1\\) is related to the state \\(|\psi^\prime\rangle\\) at time \\(t_2\\) by a unitary operator \\(U\\):

<div style="overflow-x:auto;overflow-y:hidden">
$$|\psi^\prime\rangle = U|\psi\rangle$$
</div>

The Pauli matrices are the first examples:

- **X** is the quantum NOT gate, or bit flip. It swaps \\(|0\rangle\\) and \\(|1\rangle\\).
- **Z** is the phase flip. It leaves \\(|0\rangle\\) alone and sends \\(|1\rangle\\) to \\(-|1\rangle\\).

The Hadamard gate is its own inverse, \\(H^2 = I\\), so applying it twice does nothing.

In continuous time, evolution is described by the Schrödinger equation:

<div style="overflow-x:auto;overflow-y:hidden">
$$i\hbar\frac{d|\psi\rangle}{dt} = H|\psi\rangle$$
</div>

The Hamiltonian \\(H\\) is the operator for the system's energy, and it determines how the state changes.

A related idea: a **Markov process** is one where the future depends only on the present, not on the past.

## 7: Requirements for a quantum computer

A quantum computer needs four things:

1. **Qubits:** robust two-level systems.
2. **Initialization:** a way to prepare a known starting state. It only needs to be one state with high fidelity, since a unitary can turn it into any other input.
3. **Unitary control:** a universal set of gates.
4. **Measurement:** a way to read out the result.

There is a built-in tension. The qubits must be isolated from the environment to keep their quantum behavior, but they must also be accessible so they can be controlled and read. Noise from the environment, called decoherence, limits how long a prepared state survives.

## Four early proposals

### Harmonic oscillator

- **Qubits:** the energy levels of a single quantum oscillator. \\(n\\) qubits need \\(2^n\\) levels.
- **Gates:** a unitary \\(U\\) is realized by matching its eigenvalue spectrum to the oscillator's Hamiltonian.
- **Initialization and readout:** not considered.
- **Drawbacks:** it isn't a digital representation, and matching eigenvalues is not practical for an arbitrary \\(U\\), whose eigenvalues are usually unknown.

### Optical photons

- **Qubits:** which of two modes a single photon is in (\\(|01\rangle\\) or \\(|10\rangle\\)), or its polarization.
- **Gates:** phase shifters, beam splitters, and nonlinear Kerr media, which let two photons modulate each other's phase.
- **Initialization:** single photons made by attenuating laser light.
- **Readout:** detecting single photons.
- **Drawbacks:** good Kerr media are hard to make, because they need strong cross-phase modulation compared to absorption loss.

### Optical cavity QED

- **Qubits:** same as optical photons.
- **Gates:** phase shifters and beam splitters, plus a cavity containing a few atoms that the light couples to.
- **Initialization:** same as optical photons.
- **Readout:** detecting single photons with a photomultiplier tube.
- **Drawbacks:** two photons interact only through an atom, so you want strong atom-field coupling. But stronger coupling makes it harder to get photons into and out of the cavity.

### Ion traps

- **Qubits:** the hyperfine (nuclear spin) states of trapped ions, plus the lowest vibrational modes (phonons) of the ion chain.
- **Gates:** laser pulses that manipulate the ions from outside. Qubits interact through a shared vibrational mode.
- **Initialization:** cool the ions into their motional ground state and hyperfine ground state.
- **Readout:** measure which hyperfine state each ion is in. A bright (fluorescing) ion reads 1, a dark one reads 0.
- **Drawbacks:** phonon lifetimes are short, and it's hard to prepare the ions in their motional ground state.

**Why hyperfine states last and phonons don't.** Hyperfine states mostly decay by spontaneous emission, and the chance of that drops sharply as the energy gap shrinks. The hyperfine gap is tiny, so these states can last a very long time. A hyperfine flip is only a change in how the electron's spin lines up with the nucleus, and an ion in a vacuum chamber has nothing pushing on it.

Phonons are different. A phonon *is* the vibration of the ions, so it can't be isolated from its surroundings. Its energy is low enough to sit in the same range as background thermal noise, and it is destroyed by scattering instead of waiting to decay on its own.
