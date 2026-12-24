---
title: "Perturbation Theory"
date: 2026-11-19
status: "Published"
category: "Study notes"
abstract: "Notes from MIT OpenCourseWare on perturbation theory: solving a hard quantum problem by starting from one you can solve and adding a small change, for both isolated and degenerate energy levels."
tags: [perturbation theory, quantum mechanics, MIT OCW, Hamiltonian]
---

Source: MIT OpenCourseWare, 8.06 Quantum Physics III (Spring 2018), [Chapter 1: Non-degenerate and Degenerate Perturbation theory](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/a0889c5ca8a479c3e56c544d646fb770_MIT8_06S18ch1.pdf).

## The idea

Most quantum systems can't be solved exactly. Perturbation theory gets around this by starting with a simple problem you can solve and adding a small tweak.

You start from the Hamiltonian, the operator for the system's total energy, and split it in two:

<div style="overflow-x:auto;overflow-y:hidden">
$$H = H_0 + \lambda\,\delta H$$
</div>

- \\(H_0\\) is the unperturbed system, which we already understand completely.
- \\(\delta H\\) is the perturbation, the small extra interaction.
- \\(\lambda\\) is a dial that controls how strong the tweak is.

The new energies and states are then written as power series in \\(\lambda\\):

<div style="overflow-x:auto;overflow-y:hidden">
$$E_n = E_n^{(0)} + \lambda E_n^{(1)} + \lambda^2 E_n^{(2)} + \cdots$$
</div>

The \\(\lambda^1\\) term is the first-order correction, the \\(\lambda^2\\) term is a more precise second-order correction, and so on. Solving order by order turns one hard problem into a sequence of easier ones.

## Non-degenerate perturbation theory

A non-degenerate state has an energy level all to itself, separated by a gap from the levels above and below. A small perturbation shifts its energy slightly. The first-order shift is the average of the perturbation in the original, unperturbed state:

<div style="overflow-x:auto;overflow-y:hidden">
$$E_n^{(1)} = \langle n^{(0)}|\,\delta H\,|n^{(0)}\rangle$$
</div>

The second-order correction adds up contributions from every other level, each weighted by one over the energy gap:

<div style="overflow-x:auto;overflow-y:hidden">
$$E_n^{(2)} = \sum_{m \neq n} \frac{\left|\langle m^{(0)}|\,\delta H\,|n^{(0)}\rangle\right|^2}{E_n^{(0)} - E_m^{(0)}}$$
</div>

This is why the method needs a gap. If two levels had the same energy, the denominator would be zero.

## Degenerate perturbation theory

Sometimes two or more different states share exactly the same energy. A small perturbation can break the symmetry that made them equal and split the shared level into several distinct ones.

The fix for the zero denominators is to choose the right basis first. Within the degenerate states, you find the combinations that diagonalize \\(\delta H\\). The eigenvalues of \\(\delta H\\) in that subspace are the first-order energy shifts.

## Example: the van der Waals force

Two neutral atoms with no permanent dipole still attract each other weakly. The first-order correction to their energy is zero. The second-order correction, from each atom briefly inducing a dipole in the other, gives an attraction that falls off as \\(1/r^6\\).
