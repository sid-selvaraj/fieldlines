---
title: "Trotterization: Splitting the Exponential of Non-Commuting Operators"
date: 2026-09-13
status: "Published"
category: "Paper notes"
abstract: "Notes on arXiv:2310.13296, a mathematical introduction to the Trotter product formula. Why the exponential of a sum stops factoring when operators don't commute, and how splitting time into small steps fixes it."
tags: [Trotterization, quantum simulation, operators, linear algebra]
---

Source: [arXiv:2310.13296](https://arxiv.org/abs/2310.13296). The paper started as a report for the University of Texas at Austin's Directed Reading Program in 2020 and was later revised because Trotterization has become important for reducing quantum circuit complexity.

## The problem

A central job in quantum mechanics is solving the time-independent Schrödinger equation,

<div style="overflow-x:auto;overflow-y:hidden">
$$H\psi = E\psi$$
</div>

This gives the energies and stationary states. To get how a state actually changes in time, you need the time-evolution operator

<div style="overflow-x:auto;overflow-y:hidden">
$$U(t) = e^{-iHt/\hbar}$$
</div>

If \\(H\\) is diagonal, this is easy: exponentiate each diagonal entry. It is also easy when \\(H\\) is a sum of two operators that commute. If \\([S, T] = 0\\), the binomial theorem works the same way it does for numbers, and

<div style="overflow-x:auto;overflow-y:hidden">
$$e^{S+T} = e^S e^T$$
</div>

## When it breaks

If \\([S, T] \neq 0\\), the binomial expansion fails. Expanding \\((S+T)^2\\) gives \\(S^2 + ST + TS + T^2\\), and \\(ST\\) can't be combined with \\(TS\\). Higher powers make terms like \\(STS\\) that can't be rearranged into \\(S^2T\\). So \\(e^{S+T} \neq e^S e^T\\) in general.

This matters because most real Hamiltonians are sums of pieces that don't commute, such as an interaction term plus a field term.

## The Trotter product formula

The fix is to take many small steps instead of one big one:

<div style="overflow-x:auto;overflow-y:hidden">
$$e^{S+T} = \lim_{n\to\infty} \left(e^{S/n}\, e^{T/n}\right)^n$$
</div>

For large \\(n\\), each step is so small that the commutator error in it is tiny, and the product of steps approaches the true evolution. On a quantum computer each factor \\(e^{S/n}\\) and \\(e^{T/n}\\) can be built from gates, so the formula turns one evolution we can't build into a sequence of pieces we can.

## The mathematical foundation

The proof relies on Stone's theorem, which links self-adjoint operators to continuous time evolution. Every strongly continuous one-parameter group of unitary operators \\(U(t)\\) can be written as \\(U(t) = e^{-itT}\\) for a unique self-adjoint generator \\(T\\), where

<div style="overflow-x:auto;overflow-y:hidden">
$$T\xi = i\lim_{h\to 0}\frac{U(h) - I}{h}\,\xi$$
</div>

In words, the Hamiltonian is the rate at which the evolution changes a state.

## Takeaway

Trotterization replaces the exponential of a sum with a product of simpler exponentials, applied over many small steps. That is what makes time evolution something a quantum computer can run. The cost is that more steps means a longer circuit, which is the trade-off in my [circuit depth project](/research/trotter-circuit-depth).
