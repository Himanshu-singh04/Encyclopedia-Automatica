Hear the first few notes of a familiar song and the rest comes back on its own. A **Hopfield network** is a simple model of that kind of memory: a set of on-off [artificial neurons](entry:artificial-neuron), all wired to each other, that stores a few patterns and can rebuild a whole one from a damaged or partial copy. The physicist John Hopfield described it in 1982. It links the physics of magnets to [neural networks](entry:neural-network), and was part of the work that won him a share of the 2024 Nobel Prize in Physics.

## The rules

The network has $N$ neurons. Each one is in one of two states, written here as $s_i = +1$ (on) or $s_i = -1$ (off). Hopfield's paper used 1 and 0, which is essentially the same model with different labels.

Every pair of neurons $i$ and $j$ shares a connection of strength $w_{ij}$, the same in both directions; no neuron connects to itself. Because signals loop back through these connections, it is a kind of [recurrent neural network](entry:recurrent-neural-network). To store $P$ patterns $\xi^1, \dots, \xi^P$ (each a list of $N$ values $\pm 1$), the weights are set in one go:

$$ w_{ij} = \frac{1}{N} \sum_{\mu=1}^{P} \xi^\mu_i \, \xi^\mu_j, \qquad w_{ii} = 0 $$

In words: for each stored pattern, two neurons that agree strengthen their connection and two that disagree weaken it. This is a form of [Hebbian learning](entry:hebbian-learning), the idea that connections between neurons active together grow stronger. There is no training loop, [gradient descent](entry:gradient-descent) or [backpropagation](entry:backpropagation): storing a memory is one addition.

To recall, set the neurons to a cue and repeat:

1. Pick one neuron $i$ at random.
2. Add up its input $h_i = \sum_j w_{ij} s_j$.
3. Set $s_i = +1$ if $h_i > 0$ and $s_i = -1$ if $h_i < 0$ (a tie leaves it alone).

Stop when no neuron wants to change. Hopfield called this one-at-a-time updating asynchronous.

## Why it settles: the energy

Hopfield gave the network an "energy" that depends only on its state:

$$ E = -\frac{1}{2} \sum_{i \ne j} w_{ij} \, s_i \, s_j $$

Low energy means the state fits the weights well. Hopfield showed that, because the weights are symmetric, every update lowers $E$ or leaves it unchanged. The energy can't fall forever, so the network always comes to rest in a local minimum.

The Nobel Prize's popular explanation pictures a ball rolling over hills and stopping in the nearest valley. Storing a pattern digs a valley there, and a damaged cue on its slope rolls down to it. Hopfield pointed out that the same mathematics describes the [Ising model](entry:ising-model) of magnetic spins; with random connections it becomes a [spin glass](entry:spin-glass), a magnet with many stable states.

## A worked example

Store one pattern, $\xi = (+1, -1, +1, -1)$, in four neurons. Dropping the factor $\tfrac{1}{N}$, which never changes a sign, each weight is $w_{ij} = \xi_i \xi_j$. So $w_{12} = w_{23} = w_{14} = w_{34} = -1$ and $w_{13} = w_{24} = +1$.

Now start from a damaged cue with neuron 2 flipped: $s = (+1, +1, +1, -1)$. Its energy works out to $E = 0$. Neuron 2 receives

$$ h_2 = w_{21} s_1 + w_{23} s_3 + w_{24} s_4 = (-1)(+1) + (-1)(+1) + (+1)(-1) = -3, $$

so it switches to $-1$. The state is now the stored pattern, with $E = -6$, and no neuron wants to change: the memory is recalled. Because $E$ is unchanged when every sign flips, the inverse pattern $(-1, +1, -1, +1)$ is a valley too. A cue with more than half its neurons wrong rolls into that one instead, since it starts closer to the inverse than to the original.

## What happens when you run it

The demo above stores four drawings in 100 neurons, a size Hopfield also simulated, laid out as a 10 × 10 picture. A cue with a quarter of its pixels flipped is usually cleaned up within a couple of passes, while the energy only falls. Flip more than half and it often lands on the inverse picture. Not every valley is a memory: Hopfield saw runs end in stable states "of no obvious meaning", now called spurious states, and memories too similar to each other tend to merge.

## How much it can remember

A Hopfield network fills up quickly. What is known about its limits comes from three kinds of work.

- **Simulation.** Hopfield found that about $0.15N$ patterns could be stored before recall errors became severe. Storing far more made every memory irretrievable.
- **Statistical physics.** Daniel Amit, Hanoch Gutfreund and Haim Sompolinsky calculated in 1985 that, for large networks storing random patterns, recall states exist only while $P/N$ stays below about 0.138. Even just below that limit, about 1.5% of the recalled bits are wrong.
- **Exact recall.** Robert McEliece and colleagues showed in 1987 that, for patterns chosen at random, requiring every one of them to be recovered with no errors at all limits their number to about $N / (4 \ln N)$ as $N$ grows large. As a rough guide, that is about five for 100 neurons. The bound is about random patterns. Carefully chosen ones can do better: a short calculation from the storage rule shows that up to $N - 1$ mutually orthogonal patterns are all stable.

So 100 neurons hold roughly 14 random patterns, out of $2^{100}$ possible states. Patterns that resemble each other fare worse: in the demo, adding random memories makes the four drawings unreliable from a load $P/N$ of about 0.1.

## Origins and influence

In 1984 Hopfield showed that neurons with a smooth, graded response behave much like on-off ones, and that such networks could be built as analog circuits. With David Tank he then applied them to optimization problems such as the [traveling salesman problem](entry:traveling-salesman-problem), reporting good solutions within a few neural time constants.

Geoffrey Hinton and Terrence Sejnowski started from the Hopfield network to build the [Boltzmann machine](entry:boltzmann-machine) (1985), adding hidden neurons and a probability rule from statistical physics so that it could learn from examples. The 2024 Nobel Prize in Physics went to Hopfield and Hinton "for foundational discoveries and inventions that enable machine learning with artificial neural networks".

The idea has had a second life. In 2016 Dmitry Krotov and Hopfield proposed "dense associative memories", variants that store and reliably retrieve many more patterns than the network has neurons. In 2020 Hubert Ramsauer and colleagues described a version with continuous states that can store exponentially many patterns and retrieves one with a single update. That update rule is the same calculation as the [attention mechanism](entry:attention-mechanism) inside [transformers](entry:transformer), a link between a 1980s model of memory and the architecture behind today's [large language models](entry:large-language-model).
