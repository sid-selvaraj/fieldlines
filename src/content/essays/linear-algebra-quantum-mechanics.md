---
title: "Linear Algebra Is the Language of Quantum Mechanics"
date: 2026-12-13
readTime: 5
tags: [linear algebra, quantum mechanics, eigenvalues, mathematics]
---

Linear algebra is often introduced as a set of procedures: multiply these matrices, row-reduce that one, find the determinant. It is easy to get good at the procedures without seeing what they are for. Quantum mechanics is a great place to find out, because nearly every object in the theory is a vector or a matrix.

## A matrix is something that happens to space

A matrix takes a vector in and gives a vector out. To know everything it does, you only need to know where it sends the basis vectors, because those are its columns:

<div style="overflow-x:auto;overflow-y:hidden">
$$A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}, \qquad
A\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}, \qquad
A\begin{pmatrix} 0 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}$$
</div>

Every other vector is a combination of those two, and the matrix respects combinations. That is all "linear" means. It also explains the strange rule for matrix multiplication: \\(AB\\) is the single transformation you get by doing \\(B\\) first and then \\(A\\).

## Eigenvectors: the directions that survive

Most vectors get knocked off their original direction by \\(A\\). A few special ones only get stretched:

<div style="overflow-x:auto;overflow-y:hidden">
$$A\mathbf{v} = \lambda \mathbf{v}$$
</div>

These are the eigenvectors, and the stretch factor \\(\lambda\\) is the eigenvalue. For the matrix above you can check them by hand:

<div style="overflow-x:auto;overflow-y:hidden">
$$A\begin{pmatrix} 1 \\ 1 \end{pmatrix} = 3\begin{pmatrix} 1 \\ 1 \end{pmatrix}, \qquad
A\begin{pmatrix} 1 \\ -1 \end{pmatrix} = 1\begin{pmatrix} 1 \\ -1 \end{pmatrix}$$
</div>

So \\(A\\) looks complicated in the usual coordinates, but along the two diagonals it just stretches by 3 and by 1. Choosing the eigenvectors as your axes turns a tangled problem into separate simple ones.

## Where quantum mechanics comes in

The state of a qubit is a vector with two complex components:

<div style="overflow-x:auto;overflow-y:hidden">
$$|\psi\rangle = \alpha|0\rangle + \beta|1\rangle = \begin{pmatrix} \alpha \\ \beta \end{pmatrix}, \qquad |\alpha|^2 + |\beta|^2 = 1$$
</div>

Superposition sounds mysterious in words. Here it is just adding vectors.

Quantities you can measure are represented by Hermitian matrices, which equal their own conjugate transpose. The possible results of the measurement are the **eigenvalues**. Hermitian matrices always have real eigenvalues, which is what you need if they are going to be readings on an instrument.

Two examples are the Pauli matrices

<div style="overflow-x:auto;overflow-y:hidden">
$$Z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}, \qquad
X = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$$
</div>

Both have eigenvalues \\(+1\\) and \\(-1\\), so measuring either one can only give those two answers. This is where the "quantum" in quantum mechanics shows up: the allowed results are a discrete list because they are eigenvalues.

## Order matters

With ordinary numbers, \\(ab = ba\\). With matrices it usually isn't true:

<div style="overflow-x:auto;overflow-y:hidden">
$$XZ = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}, \qquad
ZX = \begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$$
</div>

The two differ by a sign. Because \\(X\\) and \\(Z\\) don't commute, they don't share eigenvectors, so no state has a definite value of both. The uncertainty principle comes from the same fact, applied to position and momentum.

It has practical consequences too. For numbers, \\(e^{a+b} = e^a e^b\\). For matrices that don't commute, \\(e^{A+B} \neq e^A e^B\\). Splitting the exponential anyway, in many small steps, is called Trotterization, and the error it causes is half of the trade-off in my [quantum circuit depth project](/research/trotter-circuit-depth).

## Why quantum computers are hard to imitate

Combining quantum systems multiplies their dimensions. Two qubits need a vector with 4 components, three need 8, and \\(n\\) qubits need \\(2^n\\).

For the four-qubit chain in my project, the state has 16 components and the Hamiltonian is a \\(16 \times 16\\) matrix, which a laptop handles instantly. That is how I can compare against exact answers. At 50 qubits, the state has about \\(10^{15}\\) components, and storing it at standard precision would take roughly 18 petabytes. The math is the same at both sizes, but the vector no longer fits in a computer.

## The payoff

States are vectors, measurements are matrices, results are eigenvalues, and incompatibility is a failure to commute. Once those four translations click, a lot of quantum mechanics stops being a list of strange rules and becomes linear algebra with a physical meaning attached.
