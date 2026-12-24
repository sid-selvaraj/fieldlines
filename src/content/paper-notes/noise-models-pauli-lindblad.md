---
title: "Coherent Noise, Twirling and the Pauli-Lindblad Model"
date: 2026-11-03
status: "Published"
category: "Study notes"
abstract: "Why coherent errors build up faster than random ones, how that changes the optimal Trotter depth, and how the sparse Pauli-Lindblad model describes noise on twirled circuits."
tags: [noise, Pauli twirling, Pauli-Lindblad, error mitigation, Trotterization]
---

Sources: E. van den Berg, Z. K. Minev, A. Kandala, K. Temme, *Probabilistic error cancellation with sparse Pauli-Lindblad models on noisy quantum processors*, Nature Physics (2023), [arXiv:2201.09866](https://arxiv.org/abs/2201.09866); S. Endo et al., *Mitigating algorithmic errors in Hamiltonian simulation*, [arXiv:1808.03623](https://arxiv.org/abs/1808.03623).

## Coherent vs. stochastic errors

Suppose each of \\(n\\) gates over-rotates by a small angle \\(\varepsilon\\) around the same axis.

**Coherent errors.** The angles add, giving a total error of \\(n\varepsilon\\). The infidelity is

<div style="overflow-x:auto;overflow-y:hidden">
$$1 - F \approx \sin^2\!\left(\frac{n\varepsilon}{2}\right) \approx \frac{n^2\varepsilon^2}{4}$$
</div>

The amplitudes add first and are squared afterward, so the error grows as \\(n^2\\).

**Stochastic errors.** Pauli twirling turns each over-rotation into a random flip that happens with probability \\(p \approx \varepsilon^2/4\\). Now the probabilities add instead of the amplitudes:

<div style="overflow-x:auto;overflow-y:hidden">
$$1 - F \approx \frac{n\varepsilon^2}{4}$$
</div>

The error grows only as \\(n\\). A quick single-qubit numerical test matches both formulas.

## What this means for the optimal Trotter depth

Model the total error after \\(N\\) Trotter steps as an algorithmic part that shrinks plus a hardware part that grows:

<div style="overflow-x:auto;overflow-y:hidden">
$$E(N) = \frac{a}{N^p} + bN^k$$
</div>

Here \\(p\\) is set by the order of the Trotter formula, and \\(k = 1\\) for stochastic noise and \\(k = 2\\) for coherent noise. Setting \\(dE/dN = 0\\) gives

<div style="overflow-x:auto;overflow-y:hidden">
$$N_{\text{opt}} = \left(\frac{p\,a}{k\,b}\right)^{1/(p+k)}$$
</div>

Coherent noise (\\(k = 2\\)) tends to push \\(N_{\text{opt}}\\) lower, because the hardware error climbs faster. Twirling converts coherent noise into stochastic noise, so it should move the optimum. I'm testing whether error mitigation changes the optimal depth in my [circuit depth project](/research/trotter-circuit-depth).

## The Pauli-Lindblad model

The Pauli-Lindblad model treats noise as small random Pauli "kicks" on each layer of gates. Each kind of kick \\(P_k\\) happens at a rate \\(\lambda_k\\), and the noise generator is

<div style="overflow-x:auto;overflow-y:hidden">
$$\mathcal{L}(\rho) = \sum_k \lambda_k \left(P_k \rho P_k^\dagger - \rho\right)$$
</div>

- **Sparse:** it keeps only single-qubit Paulis and Paulis on neighboring pairs that match the chip's connections, so the number of rates grows with the number of qubits instead of exponentially.
- **Learning:** you run the noisy layer repeatedly, measure how fast Pauli observables decay with depth, and fit the rates with non-negative least squares.
- **Twirling:** twirling is what forces the noise into this Pauli form, so the model is only valid for twirled circuits. That is the direct link to my project.
- **Use:** negating the rates gives the inverse noise channel, which is what probabilistic error cancellation (PEC) samples from.

## Probe circuits

To test noise models, you need circuits whose ideal answer you already know.

- **Application-aware benchmarking ([arXiv:2410.01505](https://arxiv.org/abs/2410.01505))** is the closest match to my project. It generates random Clifford circuits that keep the real circuit's layout and rotation structure, with an ideal value of 1 by construction. Testing kicked-Ising Trotter circuits on a 127-qubit IBM device, it found that the noise is not simply depolarizing, and that ZNE with twirling helps but becomes less reliable with depth. That bears directly on how reliably the optimal depth can be found.
- **A thesis on large-scale digital simulation ([arXiv:2602.04719](https://arxiv.org/abs/2602.04719))** learns a sparse Pauli-Lindblad model from the device, fixes biases in earlier noise learning, and uses Clifford kicked-Ising circuits to fine-tune it. I've read the abstract and early chapters so far.

## Sources

- E. van den Berg, Z. K. Minev, A. Kandala, K. Temme, *Probabilistic error cancellation with sparse Pauli-Lindblad models on noisy quantum processors*, Nature Physics (2023), [arXiv:2201.09866](https://arxiv.org/abs/2201.09866).
- S. Endo et al., *Mitigating algorithmic errors in Hamiltonian simulation*, [arXiv:1808.03623](https://arxiv.org/abs/1808.03623).
