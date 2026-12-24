---
title: "Essence of Linear Algebra"
date: 2026-08-08
status: "Published"
category: "Study notes"
abstract: "Notes on 3Blue1Brown's Essence of Linear Algebra series, which treats matrices as transformations of space. Vectors, span, matrix multiplication, determinants, inverses, eigenvectors, and dot and cross products."
tags: [linear algebra, matrices, eigenvectors, 3Blue1Brown]
---

Source: 3Blue1Brown, [*Essence of Linear Algebra*](https://www.3blue1brown.com/topics/linear-algebra). I wrote a longer essay about how these ideas show up in quantum mechanics: [Linear Algebra Is the Language of Quantum Mechanics](/essays/linear-algebra-quantum-mechanics).

## Vectors, span and basis

Vectors are arrows in space, or ordered lists of numbers. A **linear combination** scales vectors and adds them. The **span** of a set of vectors is every point you can reach with their linear combinations.

A set of vectors is **linearly independent** if none of them can be written as a combination of the others, so each one adds a new dimension to the span. A **basis** is a linearly independent set that spans the whole space.

## Linear transformations and matrices

A linear transformation takes in vectors and outputs new vectors while keeping the origin fixed and the grid lines parallel and evenly spaced. A matrix describes one: its **columns are where the basis vectors land**.

## Matrix multiplication

Matrix multiplication isn't just a rule about rows and columns. It is **composition**. Multiplying two matrices means applying one transformation and then the other, so \\(AB\\) means "do \\(B\\) first, then \\(A\\)".

## Determinants

The determinant is the factor by which a transformation scales area (in 2D) or volume (in 3D).

- A **negative** determinant means orientation has been flipped.
- A **zero** determinant means space has been squashed into a lower dimension.

## Systems of equations and inverses

Solving \\(A\mathbf{x} = \mathbf{v}\\) means finding the vector \\(\mathbf{x}\\) that lands on \\(\mathbf{v}\\) after the transformation \\(A\\). The inverse \\(A^{-1}\\) undoes the transformation, so \\(\mathbf{x} = A^{-1}\mathbf{v}\\).

If \\(\det A = 0\\), there is no inverse. The transformation squashed space into a lower dimension, and you can't recover the original from the squashed version.

## Eigenvectors and eigenvalues

An eigenvector stays on its own span during a transformation. It gets stretched or shrunk, but not knocked off its line:

<div style="overflow-x:auto;overflow-y:hidden">
$$A\mathbf{v} = \lambda\mathbf{v}$$
</div>

The **eigenvalue** \\(\lambda\\) is the factor it is scaled by.

## Dot and cross products

- The **dot product** is related to projecting one vector onto another. It measures how much two vectors point in the same direction.
- The **cross product** of two 3D vectors is a vector perpendicular to both, whose length is the area of the parallelogram they span.
