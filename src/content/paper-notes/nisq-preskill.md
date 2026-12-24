---
title: "Preskill on Quantum Computing in the NISQ Era"
date: 2026-08-08
status: "Published"
category: "Paper notes"
abstract: "Notes on John Preskill's 2018 paper that named the NISQ era. What noisy intermediate-scale devices can and can't do, and why simulating quantum systems is the most promising near-term use."
tags: [NISQ, quantum computing, entanglement, error correction]
---

Source: J. Preskill, *Quantum Computing in the NISQ era and beyond*, Quantum 2, 79 (2018), [arXiv:1801.00862](https://arxiv.org/abs/1801.00862).

## Core ideas

**The entanglement frontier.** Preskill argues that we have entered an era where we can build and control highly entangled quantum states, ones too complex for classical computers to simulate. He calls this the entanglement frontier, or the complexity frontier.

**NISQ devices.** He coined the term Noisy Intermediate-Scale Quantum for computers with roughly 50 to 100 qubits. They are noisy and have no error correction, but they may still do things classical computers can't, which makes them an important step.

**Why quantum computers are more powerful.** He gives three arguments:

1. **Quantum algorithms** solve some problems, like factoring integers, that are believed to be intractable for classical computers.
2. **Complexity theory** gives evidence that the states these devices prepare can't be sampled efficiently by classical means.
3. **No known classical simulation:** nobody knows how to simulate a quantum computer efficiently on a classical one.

**Entanglement as a 100-page book.** In a classical book, you can learn the content one page at a time. In a highly entangled quantum book, the information sits in the correlations between pages. Reading pages one at a time shows only random noise, and the content only appears when you look at many pages together.

**Error correction.** Quantum systems are very sensitive to their environment. The long-term goal is fault-tolerant computing, which protects information by encoding it in highly entangled states. The overhead is large, since many physical qubits are needed for each logical qubit, so this is still far off.

## Preskill's outlook

He is optimistic but cautious. He expects the most useful near-term applications to be simulating quantum systems, such as exotic materials, molecules and fundamental physics like black holes or the early universe, and he warns against expecting NISQ devices to solve hard problems in general or to have quick commercial impact.

That recommendation is why both my projects simulate quantum systems instead of running general-purpose algorithms.
