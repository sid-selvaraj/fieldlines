---
title: "The Building Blocks of a Quantum Computer"
date: 2026-09-07
status: "Published"
category: "Study notes"
abstract: "Notes from a lecture series on how a full quantum computer fits together: qubit hardware, the cryogenic control layer, circuits and algorithms, error correction, and the quantum internet."
tags: [quantum computing, qubits, surface code, quantum hardware, quantum internet]
---

Source: TU Delft, [The Building Blocks of a Quantum Computer](https://ocw.tudelft.nl/course-lectures/1-2-1-introducing-the-building-blocks-of-a-quantum-computer/) (OpenCourseWare lecture series).

The series frames a quantum computer as a **quantum accelerator**: one part of a larger system that also includes CPUs, GPUs and FPGAs. Building one at scale means connecting every layer, from algorithms and programming languages (like OpenQL) down to the physical qubits.

## Qubit hardware

**Spin qubits in quantum dots.** A quantum dot is a tiny, electrically defined pocket in a semiconductor that can trap a single electron. The qubit is that electron's spin, up or down, and microwave pulses rotate it.

The **Coulomb blockade** makes this controllable. Once one extra electron sits in the dot, adding another costs more energy (from electrical repulsion) than the surrounding heat can supply. Electrons can then be added one at a time, so researchers know exactly how many are present.

**NV centers.** A nitrogen-vacancy center is a defect in diamond: a nitrogen atom next to a missing carbon atom. It traps an electron whose spin can be controlled and read out with light, which makes NV centers good at talking to photons and useful for quantum networks.

**Transmons.** These are superconducting circuits on a chip, artificial atoms made of wires and capacitors. The key part is the Josephson junction, a thin insulating barrier between two superconductors. It makes the energy levels unevenly spaced, so the lowest two can be used as \\(|0\rangle\\) and \\(|1\rangle\\) without exciting higher levels by accident. (More in my notes on the [engineer's guide to superconducting qubits](/paper-notes/superconducting-qubits-guide).)

**Circuit QED.** Superconducting qubits are controlled and read out by coupling them to microwave resonators, much as atoms are controlled with light in cavity QED. The resonator's frequency shifts slightly depending on the qubit's state, and that shift is how the qubit is read.

**Topological qubits.** A more speculative approach stores information in the collective, non-local state of exotic quasiparticles called Majorana bound states, which act as their own antiparticles. Computation is done by **braiding**: moving these quasiparticles around each other. The result depends only on the topology of the paths, not their exact shape or timing, so local noise has a hard time disturbing it. In theory this gives very low error rates, though these qubits haven't been demonstrated at scale yet.

## The quantum-classical interface

Superconducting qubits work only at about 20 millikelvin, colder than deep space, inside a dilution refrigerator. Today, control signals come from room-temperature electronics through wires into the fridge. With millions of qubits, that wiring becomes physically and thermally unmanageable.

The proposed fix is to put some control electronics inside the fridge. Those chips must work at 20 mK with very little cooling power (under a milliwatt) and with voltages stable to about one part per million.

Quantum processors also need a **micro-architecture**, like a classical CPU's ALU, registers and instruction set. It takes a sequence of quantum instructions and times and routes the microwave pulses to the right qubits. Timing mistakes become computational errors.

## Circuits and algorithms

In a **circuit diagram**, horizontal lines are qubits over time and boxes on the lines are gates, read left to right.

- Gates acting on different qubits **at the same time** combine by **tensor product**.
- Gates acting **one after another** combine by **matrix product**, written in reverse order from the diagram, since the last gate applied goes on the left.

The standard gates:

- **Hadamard (H)** turns \\(|0\rangle\\) into an equal superposition of \\(|0\rangle\\) and \\(|1\rangle\\).
- **Pauli X, Y, Z** are 180° rotations about the three axes of the Bloch sphere. X is the quantum NOT gate.
- **CNOT** flips a target qubit only if the control qubit is \\(|1\rangle\\), and is the standard way to entangle two qubits.

**Phase kickback** happens when a gate meant for the target qubit leaves the target unchanged and instead puts a phase on the control qubit. It sounds backwards, but it drives the **quantum Fourier transform** and **quantum phase estimation**. The QFT converts information stored in a state's period into frequency, and phase estimation uses it to find an unknown rotation angle. These are the core of Shor's factoring algorithm, which threatens RSA encryption. Grover's search algorithm belongs to the same toolkit.

## Error correction

Physical qubits suffer bit flips and phase flips from stray photons and heat. The fix, borrowed from classical computing, is redundancy: encode one **logical qubit** across many physical qubits (7, 49 or more). Errors on a few of them can then be found and fixed without measuring, and destroying, the encoded state.

The **surface code** is the leading practical code. It places data qubits and measurement qubits in alternating positions on a 2D grid, and regularly measures **stabilizers**, products of X or Z on small groups of neighbors. The results show whether and roughly where an error happened, without revealing the encoded information.

The **code distance** \\(d\\) is the smallest number of physical errors that can cause an undetected logical error. A larger \\(d\\) gives better protection but needs more physical qubits. That trade-off is the central one in error-corrected computing.

## The quantum internet

**Quantum key distribution** uses quantum states, often photon polarizations, to let two people share a secret key. Measuring a quantum state disturbs it, so an eavesdropper leaves a detectable trace. The key can then be used for a one-time pad, which is unbreakable as long as the key is truly random, used once and kept secret.

**Entanglement distillation** deals with entangled photons losing quality as they travel through optical fiber. It takes several noisy entangled pairs and extracts one that is closer to perfect, trading quantity for quality. This is essential for long-distance quantum networks.
