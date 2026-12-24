---
title: "Neural Networks: Structure and Gradient Descent"
date: 2026-08-08
status: "Published"
category: "Study notes"
abstract: "Notes on the first two chapters of 3Blue1Brown's neural network series: how a network that reads handwritten digits is organized, and how it learns by gradient descent."
tags: [neural networks, machine learning, gradient descent, linear algebra]
---

Source: 3Blue1Brown, [*Neural Networks*](https://www.3blue1brown.com/topics/neural-networks), chapters 1 and 2. These notes led into my [LSTM stock price model](/research/pytorch-time-series-forecasting).

## Chapter 1: What is a neural network?

The example is a network that recognizes handwritten digits in a 28 × 28 pixel image.

### Neurons and layers

- A **neuron** holds a number between 0 and 1, called its activation.
- The **first layer** has one neuron per pixel, 784 in total. Each holds that pixel's grayscale value.
- The **last layer** has 10 neurons, one for each digit from 0 to 9. Each activation is how strongly the network thinks the image shows that digit.
- Two **hidden layers** of 16 neurons each sit in between.

The activations in one layer determine the activations in the next.

### Why layers?

The hope is that each layer finds bigger features than the one before. The second layer might detect small edges, the third might combine edges into loops and lines, and the output combines those into digits.

### Weights, biases and the sigmoid

To make a neuron detect an edge in one region, give each connection from the previous layer a **weight**. The neuron takes a weighted sum: positive weights on the pixels in the region you care about, negative weights on the surrounding pixels.

The sum can be any number, but activations should be between 0 and 1. The **sigmoid** function squeezes it into that range:

<div style="overflow-x:auto;overflow-y:hidden">
$$\sigma(x) = \frac{1}{1 + e^{-x}}$$
</div>

A **bias** sets how high the sum must be before the neuron becomes active. For example, if it should only fire when the sum is above 10, subtract 10 before applying the sigmoid.

Counting weights and biases, the network has \\(784 \cdot 16 + 16 \cdot 16 + 16 \cdot 10 = 12{,}960\\) weights and \\(16 + 16 + 10 = 42\\) biases, about 13,000 parameters in total.

### Compact notation

Put a layer's activations in a column vector \\(\mathbf{a}\\), the weights in a matrix \\(W\\), and the biases in a vector \\(\mathbf{b}\\). The whole transition from one layer to the next is

<div style="overflow-x:auto;overflow-y:hidden">
$$\mathbf{a}^{(1)} = \sigma\!\left(W\mathbf{a}^{(0)} + \mathbf{b}\right)$$
</div>

Each row of \\(W\mathbf{a}\\) is one neuron's weighted sum. So the network as a whole is a function, built from repeated matrix-vector products, that maps 784 numbers to 10.

## Chapter 2: Gradient descent

### Training

The weights and biases start out random, so at first the network performs terribly. To measure how badly, define a **cost** for one example: add up the squares of the differences between the network's output and the correct output. The cost is small when the network is right and large when it is wrong.

Averaging the cost over all the training data gives one number that measures how good the network is. The cost function takes in all ~13,000 parameters and outputs that single number.

### Finding a minimum

Learning means finding the parameters where the cost is lowest. Picture a function of two inputs as a surface. To go downhill, step in the direction of the negative **gradient**, the direction of steepest descent. Repeating this converges to a **local** minimum, which may not be the lowest point overall.

With 13,000 parameters, the negative gradient is a vector of 13,000 nudges. The sign of each component says whether to raise or lower that parameter, and its size says how much it matters. Large components point to the weights and biases that affect the cost most.

This only works if the cost changes smoothly, which is one reason neurons have continuous activations instead of being simply on or off. (Modern networks often use ReLU instead of the sigmoid.)

**Backpropagation** is the algorithm that calculates this gradient efficiently. It is the subject of the next chapter.
