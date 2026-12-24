---
title: "Landau Fluctuations and Poisson Statistics"
date: 2026-11-10
status: "Published"
category: "Study notes"
abstract: "Background for QUANTA. Why the total charge a particle leaves in a thin gas layer follows a lopsided Landau distribution, and why counting ionization clusters follows Poisson statistics instead."
tags: [Landau distribution, Poisson statistics, particle identification, gas detectors]
---

These notes cover the two distributions behind my [QUANTA proposal](/research/quanta-cluster-counting): the Landau distribution, which limits measuring total charge, and the Poisson distribution, which governs counting clusters.

## Landau fluctuations

When a fast charged particle crosses a thin layer of gas, the total number of electron-ion pairs it frees fluctuates from one particle to the next. The distribution isn't a symmetric Gaussian. It is the asymmetric, heavily skewed Landau distribution. These Landau fluctuations limit how precisely gas detectors can measure energy loss (\\(dE/dx\\)) and identify particles.

### Rare, large collisions

The total charge is a sum over many separate collisions. Most collisions transfer only a little energy, about enough to free one electron. A small fraction transfer a lot, knocking out fast electrons called **delta rays** (\\(\delta\\)-electrons) that ionize densely along their own tracks.

These big events are rare and random, but each one adds a lot of charge. They give the distribution a long tail toward high values.

### Consequences

- **The mean is a poor guide.** In the idealized Landau distribution, the mean and variance are undefined. In a real detector the average is bounded by the particle's energy, but because of the asymmetry the most probable value sits well below the average.
- **Worse resolution.** A single track might happen to include one or two delta rays. Two identical particles at the same speed through the same gas can then give very different totals, which makes particle identification from total charge difficult.
- **Saturation.** The charge spikes from delta rays can cause local space-charge effects or saturate the readout, distorting the measured signal further.

### Thin vs. thick layers

The Landau distribution applies to thin layers, where the number of collisions is fairly small. As the layer gets thicker or the pressure rises, it becomes the **Vavilov distribution**, which accounts for the maximum energy one collision can transfer. For very thick layers it approaches a Gaussian.

## Poisson statistics

Poisson statistics describe how many times a random, independent event happens in a fixed interval of time, distance, area or volume. Ionization clusters along a track are such events.

The probability of exactly \\(x\\) events is

<div style="overflow-x:auto;overflow-y:hidden">
$$P(X = x) = \frac{e^{-\lambda}\,\lambda^x}{x!}$$
</div>

where \\(\lambda\\) is the expected number of events in the interval and \\(x\\) is the number you want the probability for.

### Key properties

- The mean and the variance are both \\(\lambda\\).
- The standard deviation is therefore \\(\sqrt{\lambda}\\), so the relative spread is \\(1/\sqrt{\lambda}\\). Counting more events makes the measurement relatively more precise.
- It is the limit of the binomial distribution when there are many trials, each with a small chance of success.

## Why this matters for QUANTA

Measuring total charge inherits the Landau tail. Counting clusters ignores how much charge each one holds, so a delta ray counts once, like any other cluster. What remains follows Poisson statistics, with a relative spread of \\(1/\sqrt{\lambda L}\\) for cluster density \\(\lambda\\) and path length \\(L\\). That is the law QUANTA is designed to test.
