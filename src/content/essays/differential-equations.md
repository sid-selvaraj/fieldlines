---
title: "Differential Equations: How Physics Predicts the Future"
date: 2026-12-13
readTime: 5
tags: [differential equations, calculus, muons, mathematics]
---

An ordinary equation asks for a number. A differential equation asks for a whole function, and the clue it gives you is how that function changes.

This is how most laws of physics are written. Newton's second law doesn't tell you where a ball will be. It tells you how the ball's velocity is changing right now. Finding out where it ends up means solving

<div style="overflow-x:auto;overflow-y:hidden">
$$m\frac{d^2x}{dt^2} = F(x, t)$$
</div>

The law is local and covers a single instant. The solution covers all of time.

## The simplest one: decay

Suppose the rate at which something disappears is proportional to how much is left:

<div style="overflow-x:auto;overflow-y:hidden">
$$\frac{dN}{dt} = -\frac{N}{\tau}$$
</div>

Move everything with \\(N\\) to one side and everything with \\(t\\) to the other, then integrate:

<div style="overflow-x:auto;overflow-y:hidden">
$$\int \frac{dN}{N} = -\int \frac{dt}{\tau}
\quad\Longrightarrow\quad
N(t) = N_0\, e^{-t/\tau}$$
</div>

That technique is separation of variables. The constant \\(N_0\\) comes from the integration, and its physical meaning is how many you started with. The equation gives the rule, and the initial condition picks out one solution.

Muons follow this equation, with \\(\tau = 2.2\\) microseconds. In [my muon project](/journal/tnjsf-2026-muon-paradox) I looked at why so many of them reach the ground from about 15 km up. At \\(0.998c\\) that trip takes about 50 microseconds. Without relativity, the fraction that survives would be

<div style="overflow-x:auto;overflow-y:hidden">
$$e^{-50/2.2} \approx 10^{-10}$$
</div>

which is almost none. Time dilation stretches the lifetime by \\(\gamma \approx 15.8\\), to about 35 microseconds, and the fraction becomes

<div style="overflow-x:auto;overflow-y:hidden">
$$e^{-50/35} \approx 0.24$$
</div>

It is the same equation with one number changed, and the answer goes from one in ten billion to about one in four.

## The most useful one: oscillation

A mass on a spring with some friction obeys

<div style="overflow-x:auto;overflow-y:hidden">
$$m\frac{d^2x}{dt^2} + b\frac{dx}{dt} + kx = 0$$
</div>

You can't separate the variables here. Instead, you guess. The equation needs a function whose derivatives look like itself, so try \\(x = e^{rt}\\). Every derivative brings down a factor of \\(r\\), and the calculus problem becomes algebra:

<div style="overflow-x:auto;overflow-y:hidden">
$$mr^2 + br + k = 0
\quad\Longrightarrow\quad
r = \frac{-b \pm \sqrt{b^2 - 4mk}}{2m}$$
</div>

The quadratic formula now tells you how the system behaves:

- **\\(b^2 < 4mk\\), underdamped:** \\(r\\) is complex, and the mass oscillates while the motion dies away.
- **\\(b^2 = 4mk\\), critically damped:** it returns to rest as fast as possible without oscillating.
- **\\(b^2 > 4mk\\), overdamped:** it creeps back slowly.

This equation turns up far beyond springs. A circuit with a resistor, inductor and capacitor obeys the same one with different letters, and almost anything nudged slightly from a stable equilibrium behaves this way.

## When you can't solve it

Most differential equations have no neat formula for a solution. Three bodies orbiting each other under gravity is the famous example. What you can always do is take small steps. Euler's method uses the slope where you are to estimate where you will be a moment later:

<div style="overflow-x:auto;overflow-y:hidden">
$$y_{n+1} = y_n + h\, f(t_n, y_n)$$
</div>

Take \\(dy/dt = -y\\) with \\(y(0) = 1\\). The exact value at \\(t = 1\\) is \\(e^{-1} \approx 0.3679\\).

- With 10 steps, Euler gives 0.3487, about 5% too low.
- With 100 steps, it gives 0.3660, about 0.5% too low.

Ten times the work gives ten times less error. Better methods, such as Runge-Kutta, improve much faster than that, but the basic trade stays the same: accuracy costs steps.

## The quantum version

The Schrödinger equation is a differential equation as well:

<div style="overflow-x:auto;overflow-y:hidden">
$$i\hbar\frac{d}{dt}|\psi\rangle = H|\psi\rangle
\quad\Longrightarrow\quad
|\psi(t)\rangle = e^{-iHt/\hbar}|\psi(0)\rangle$$
</div>

for a Hamiltonian \\(H\\) that doesn't change in time. It has the same shape as the decay equation, with a matrix in place of a number and a factor of \\(i\\) that turns decay into rotation.

On a quantum computer you approximate that exponential with small steps too. There is a twist, though: every step adds noise, so taking more of them eventually makes the answer worse. Finding the best number is the question behind my [circuit depth project](/research/trotter-circuit-depth).

## Why it matters

Decay, springs, circuits, orbits and quantum states are very different things, but they are all described by a rule for change plus a starting point. Learning differential equations means learning to get from that rule to what actually happens.
