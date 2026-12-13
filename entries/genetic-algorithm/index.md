A genetic algorithm solves a problem by breeding answers to it. It keeps a population of candidate solutions, usually written as strings of bits. In each round it scores every candidate, lets the better ones become parents, mixes pairs of parents into children and flips a few bits at random. Repeated over many generations, this rough copy of natural selection can find good solutions to problems with no formula to solve and no slope to follow.

## How it works

The method needs two things from the user: a way to write a candidate as a string, called its **encoding**, and a **fitness function** that gives each string a score, with higher meaning better. It needs no derivatives, unlike [gradient descent](entry:gradient-descent), which follows the slope of the function it improves.

1. **Start:** make a population of random strings, for example 50 strings of 20 bits.
2. **Evaluate:** compute the fitness of every string.
3. **Select:** pick parents, favouring fitter strings. In **fitness-proportionate** (or "roulette-wheel") selection, string $i$ is picked with probability $p_i = f_i / \sum_j f_j$, where $f_i$ is its fitness and the sum runs over the whole population; this needs fitness scores that are never negative, so other scores are shifted or rescaled first. In **tournament** selection, a few strings are drawn at random and the best of them wins.
4. **Cross over:** with some probability, cut two parents at the same random point and swap their tails, giving two children.
5. **Mutate:** flip each bit of each child with a small probability.
6. The children form the next generation. Go back to step 2 until the result is good enough or time runs out.

```
population = random strings
repeat for each generation:
    score every string with the fitness function
    parents = select strings, fitter ones more often
    children = cross over pairs of parents
    flip each bit of each child with a small probability
    population = children
```

Selection alone only copies strings already present. Crossover lets good pieces of different parents meet in one child, and mutation can bring back bit values the population has lost.

## A worked example

Take strings of 5 bits, read as a whole number $x$ from 0 to 31, with fitness $f(x) = x^2$. The best possible string is 11111, with fitness 961. A population of four:

| String | $x$ | Fitness | Chance of being picked |
|---|---|---|---|
| 10110 | 22 | 484 | 38% |
| 00111 | 7 | 49 | 4% |
| 11001 | 25 | 625 | 50% |
| 01010 | 10 | 100 | 8% |

The total fitness is 1258, so the average is 314.5. Suppose roulette-wheel selection draws 11001, 10110, 11001 and 01010. The first pair is cut after bit 2: 11|001 and 10|110 become 11110 (30, fitness 900) and 10001 (17, fitness 289). The second pair is cut after bit 3: 110|01 and 010|10 become 11010 (26, fitness 676) and 01001 (9, fitness 81).

The new average fitness is 1946 / 4 = 486.5, and the best fitness has climbed from 625 to 900. With a mutation rate of 1% per bit, the 20 bits in this population see 0.2 flips per generation on average. A lucky flip of the last bit of 11110 would give the optimum, 11111.

## Choosing its parameters

- **Population size.** A small population is cheap but holds little variety and can lock onto a mediocre answer; a large one explores more but costs more fitness evaluations per generation.
- **Selection pressure.** Strong pressure, such as large tournaments, spreads the best strings fast. If it drives every string to the same value at some bit position before a satisfactory solution is found, so that only mutation can explore there, the search has **prematurely converged**. No pressure at all makes the method a random search.
- **Mutation rate.** Typically below 1% per bit (Whitley 1994). With no mutation, a bit value that disappears from the population can never come back; with a high rate, children are close to random and good parents pass on little.
- **Crossover probability.** How often parents are recombined rather than copied unchanged.

Good values depend on the problem, so they are tuned by trial, like any other [hyperparameter](entry:hyperparameter). The demo above lets the mutation rate and the strength of selection be varied.

## Guarantees and cost

There is no general guarantee that a genetic algorithm finds the best solution. Rudolph (1994) proved that the canonical version, with crossover, fitness-proportionate selection and a mutation rate above 0 and below 1, does not converge to the global optimum whatever its starting population: the chance that the best solution is in the population never settles at 1. Variants that always keep a copy of the best solution found so far do converge to the optimum, because mutation can eventually reach any string, but only in the limit of unlimited generations, with no promise about how long that takes.

Each generation costs one fitness evaluation per member of the population, plus a little work per bit, so a run costs about (population size) × (generations) evaluations. The evaluations usually dominate, since each may be a full simulation.

No optimiser can beat all others on every problem. The "no free lunch" theorems of Wolpert and Macready (1997) show that, averaged over all possible problems, every search algorithm performs equally well, so a genetic algorithm only does better than random search on problems whose structure suits it.

## Weaknesses and variants

The method may need thousands of evaluations, its results vary from run to run, it can converge prematurely, and it depends heavily on a good encoding. When the slope of the function is available, gradient-based methods are often the more efficient choice.

Many variants address these problems. **Steady-state** algorithms such as Genitor make one child at a time and let it replace the worst string, so the best strings found stay in the population. CHC restarts a converged population with heavy mutation while keeping the best string intact (Whitley 1994). Encodings with lists of real numbers or with trees replace bit strings when those fit the problem better; the NASA antenna work below used both (Hornby, Lohn and Linden 2011). Genetic algorithms are one member of the wider family of [evolutionary algorithms](entry:evolutionary-algorithm), which also includes evolution strategies and genetic programming.

## History

John Holland set out the genetic algorithm and its theory in his 1975 book *Adaptation in Natural and Artificial Systems*, and his students, among them Ken De Jong, developed it further (Whitley 1994). Holland's analysis was built on **schemata**, patterns of fixed bits shared by many strings, and his schema theorem gives a lower bound on how fast patterns with above-average fitness spread over one generation.

A well-known application came from NASA. For its Space Technology 5 mission, a team used evolutionary algorithms to design an X-band antenna, and the evolved designs outperformed a conventional hand-designed one. The evolved design was approved for the three spacecraft, which launched on 22 March 2006 (Hornby, Lohn and Linden 2011).
