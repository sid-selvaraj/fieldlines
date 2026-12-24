---
title: "QUANTA: Can Counting Ionization Clusters Beat Measuring Total Charge?"
date: 2026-12-13
status: "In Progress"
category: "Project"
abstract: "Our team's proposal for CERN's Beamline for Schools 2027. Counting the clusters a particle leaves in gas should identify it more precisely than summing the charge, but only if the detector can tell the clusters apart. We simulated how that ability fades with drift distance and designed a beam test to measure it."
tags: [particle identification, cluster counting, GridPix, Garfield++, CERN BL4S]
---

QUANTA is a proposal by a team of five students at The Wardlaw+Hartridge School for CERN's Beamline for Schools competition. Everything below comes from simulation. The beam test is what we are asking to do.

## The problem

When a charged particle crosses a gas, it knocks electrons loose along its path. How much it ionizes the gas depends on its speed, so combining that with its momentum tells you what kind of particle it was. This is called particle identification, and it is a central design problem for FCC-ee, the collider proposed to follow the LHC.

The traditional method adds up all the charge the particle leaves behind. The trouble is that ionization happens in separate collisions, and each one frees a cluster of \\(n_i\\) electrons:

<div style="overflow-x:auto;overflow-y:hidden">
$$Q = \sum_{i=1}^{N} n_i$$
</div>

Most clusters hold a single electron, but a rare few hold hundreds. One of those can dominate the total, so two identical particles can give very different values of \\(Q\\). These are Landau fluctuations, and they come from statistics, so better engineering can't remove them.

## Count, don't sum

The alternative is to ignore cluster size and count the clusters. A 200-electron cluster counts once, and so does a single electron. Only the number \\(N\\) is left, and it follows a Poisson distribution. For cluster density \\(\lambda\\) and path length \\(L\\):

<div style="overflow-x:auto;overflow-y:hidden">
$$\frac{\sigma_N}{\langle N \rangle} = \frac{1}{\sqrt{\lambda L}}$$
</div>

We simulated 10,000 electron tracks and analyzed each one both ways. In a helium/CO₂ 70/30 mixture, counting gives a spread of 19.5%, while the charge sum gives 33% and a long tail.

The \\(1/\sqrt{N}\\) law held across all seven gas mixtures and six tilt angles we simulated, with a fitted slope of 0.999.

## The catch

Counting only works if you can tell the clusters apart. After the particle passes, the electrons drift to the readout and spread out on the way. Two clusters that started close together can arrive as one blob and get counted once.

<figure style="margin:1.75rem 0">
<svg viewBox="0 0 640 210" width="100%" role="img" aria-label="A track with six clusters drifts down to a row of pixels. Two neighboring clusters merge into one blob, so only five are counted." font-family="Inter, sans-serif" font-size="12" fill="currentColor">
<line x1="40" y1="50" x2="600" y2="50" stroke="#AFA9EC" stroke-width="2"/>
<text x="40" y="28">particle track, 6 clusters</text>
<circle cx="90" cy="50" r="5" fill="#7F77DD"/><line x1="90" y1="62" x2="90" y2="138" stroke="#999999" stroke-dasharray="4 4"/>
<circle cx="180" cy="50" r="5" fill="#7F77DD"/><line x1="180" y1="62" x2="180" y2="138" stroke="#999999" stroke-dasharray="4 4"/>
<circle cx="312" cy="50" r="5" fill="#7F77DD"/><line x1="312" y1="62" x2="312" y2="138" stroke="#999999" stroke-dasharray="4 4"/>
<circle cx="336" cy="50" r="5" fill="#7F77DD"/><line x1="336" y1="62" x2="336" y2="138" stroke="#999999" stroke-dasharray="4 4"/>
<circle cx="430" cy="50" r="5" fill="#7F77DD"/><line x1="430" y1="62" x2="430" y2="138" stroke="#999999" stroke-dasharray="4 4"/>
<circle cx="540" cy="50" r="5" fill="#7F77DD"/><line x1="540" y1="62" x2="540" y2="138" stroke="#999999" stroke-dasharray="4 4"/>
<text x="246" y="104" text-anchor="middle">drift and diffusion</text>
<rect x="40" y="145" width="560" height="14" fill="none" stroke="#999999"/>
<rect x="82" y="145" width="16" height="14" fill="#7F77DD"/>
<rect x="172" y="145" width="16" height="14" fill="#7F77DD"/>
<rect x="302" y="145" width="44" height="14" fill="#7F77DD"/>
<rect x="422" y="145" width="16" height="14" fill="#7F77DD"/>
<rect x="532" y="145" width="16" height="14" fill="#7F77DD"/>
<text x="324" y="180" text-anchor="middle">merged: counted once</text>
<text x="40" y="200">pixels, 5 counted</text>
</svg>
<figcaption style="font-size:12px;line-height:1.6;color:var(--text-secondary);margin-top:8px">How clusters get lost. Two that start close together spread into each other during drift, so six true clusters are counted as five. Schematic, not to scale.</figcaption>
</figure>

We describe this loss with an effective counting efficiency:

<div style="overflow-x:auto;overflow-y:hidden">
$$\varepsilon = \left(\frac{\sigma_{\text{ideal}}}{\sigma_{\text{achieved}}}\right)^2$$
</div>

Published cluster-counting studies assume a flat 80%. Our simulation says it isn't flat. In the helium mixture it starts at about 78% and falls to 69% after 1 cm of drift. In argon/CO₂ 70/30, where clusters sit about twice as close together, it is only 35% at 1 cm.

With these effects included, counting's advantage over the charge sum drops to about 1.4×. It still wins, but by less than the ideal case suggests. As far as we know, nobody has measured this efficiency for detectors that separate clusters by position on a pixel chip. If it sits well below 80%, projections that assume 80% are too optimistic.

## The experiment

We propose using the GridPix detector at the ELSA accelerator in Bonn. It pairs a chip of 55 µm pixels with a built-in amplification grid, which lets it register single electrons. The plan is:

- **Beam:** electrons at a fixed 2.9 or 3.2 GeV. Our simulated cluster density is the same at 0.8, 2.9 and 3.2 GeV to within 0.01%, so there is no need to change energy.
- **Two gases:** He/CO₂ and Ar/CO₂, both 70/30, to vary the cluster density \\(\lambda\\).
- **Four tilts:** 0°, 30°, 45° and 60°, to vary the path length \\(L\\).
- **Three drift distances:** to vary how much the clusters merge.

Each event is analyzed both ways, by counting and by summing. Since both numbers come from the same tracks, differences in gas conditions, geometry and triggering cancel out.

## What we don't know yet

Our simulation leaves out gain fluctuations, pixel thresholds, noise hits, electron attachment and time-walk. The cluster finder has only ever seen simulated hits. If real single-electron detection were 80% instead of perfect, the helium figure would drop from 69% to 61%.

There is also an open disagreement about the input physics. The Heed simulation and a 1991 measurement by Fischle, Heintze and Schmidt give different cluster sizes in argon, which puts the ideal advantage anywhere from 1.8× to 2.9×. Beam data could help settle which is right.

## Main references

- W. Elmetenawee et al., *Enhancing particle identification in helium-based drift chambers using cluster counting*, JINST 20 (2025) P11019.
- H. Fischle, J. Heintze, B. Schmidt, *Experimental determination of ionization cluster size distributions in counting gases*, Nucl. Instrum. Meth. A 301 (1991) 202.
- I. B. Smirnov, *Modeling of ionization produced by fast charged particles in gases*, Nucl. Instrum. Meth. A 554 (2005) 474.
- [Garfield++](https://garfieldpp.web.cern.ch/garfieldpp/)
