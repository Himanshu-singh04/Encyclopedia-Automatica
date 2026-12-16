Take a sheet of squared paper and shade a few squares. Each shaded square is a living cell; each blank square is dead. Apply four rules about counting neighbours to every square at once, draw the result on a fresh sheet, and repeat. That is Conway's Game of Life, a "game" with no players and no choices, devised by the British mathematician John Horton Conway and introduced to the public by Martin Gardner in *Scientific American* in October 1970. From those rules come shapes that sit still, blink, crawl across the grid and even fire off streams of new shapes.

## The rules

Every square has eight neighbours: the squares that touch it along a side or at a corner. To work out the next generation, count the live neighbours of each square:

1. **Survival.** A live cell with two or three live neighbours stays alive.
2. **Overcrowding.** A live cell with four or more live neighbours dies.
3. **Isolation.** A live cell with one or no live neighbours dies.
4. **Birth.** A dead cell with exactly three live neighbours comes to life.

All births and deaths happen at the same moment, based only on the old sheet.

Life is a [cellular automaton](entry:cellular-automaton): a grid of cells, each in one of a few states, that all update in lockstep by a rule that only looks at nearby cells.

## A worked example: the blinker and the glider

Start with three live cells in a horizontal row. The middle cell has two live neighbours, so it survives. The two end cells have only one each, so they die. The empty squares directly above and below the middle cell each touch all three live cells, so both are born. The result is a vertical row of three. The same counting turns it back into a horizontal row, and it flips between the two forever. Gardner called this **blinker** the simplest oscillator: a pattern that returns to its starting shape after a fixed number of steps, here two.

Now take five cells: a row of three, one cell above the right-hand end of that row, and one more cell a further row up, above the middle. After two generations the shape has turned into its own mirror image. After four it is back to its original shape, but every cell has moved one square diagonally, down and to the right. This is the **glider**, and it keeps walking across the grid indefinitely. Since a cell only affects its neighbours, nothing can travel faster than one square per generation, which Gardner called the "speed of light"; the glider moves at a quarter of it. To follow it, pick "Glider" in the demo above and step one generation at a time.

## What running it shows

These first findings were observations from running many patterns, not theorems. Gardner's column reported that most starting patterns soon settle down, usually ending as **still lifes**, shapes that never change, such as the four-cell **block** and the six-cell **beehive**; as oscillators like the blinker; or as nothing at all. Some take far longer. A five-cell shape Conway called the R-pentomino was still changing after he had followed it for 460 generations, and by then it had thrown off several gliders.

## What's proved

Conway conjectured that no starting pattern could grow forever, and offered $50 to the first person to prove or disprove this before the end of 1970. A group at MIT led by Bill Gosper won the prize with a **glider gun**: a pattern that fires a new glider every 30 generations, so its population grows without limit. Robert Wainwright, an early Life enthusiast, ran Gosper's pattern and confirmed it in mid-November 1970.

Gliders, guns and **eaters** (still lifes that swallow gliders that crash into them) became the building blocks of computing machinery inside Life. In 1982 Elwyn Berlekamp, Conway and Richard Guy showed in their book *Winning Ways for Your Mathematical Plays* that Life can compute anything a universal [Turing machine](entry:turing-machine) can. Paul Rendell later built an actual working Turing machine inside Life, and described it in a book. A striking consequence follows from the [halting problem](entry:halting-problem): there is no general method that can decide, for every starting pattern, whether it will eventually die out. In that precise sense Life is unpredictable: in general, the surest way to learn what a pattern does is to run it.

## Why it mattered

Conway chose the rules carefully. According to Gardner, he wanted no pattern whose unlimited growth could be proved simply, some patterns that seemed to grow without limit, and simple patterns that would change for a long time before settling down. Conway was also looking for a very simple system able to carry out any computation, far simpler than the 29-state system designed earlier by [John von Neumann](entry:john-von-neumann).

Life became a standard example of [emergence](entry:emergence): rules that fit in one breath, producing behaviour nobody predicted. As the *Stanford Encyclopedia of Philosophy* entry on cellular automata puts it, from the bare rule alone "one could hardly imagine the complexity it can generate". [Langton's ant](entry:langtons-ant) is a later toy universe in the same spirit, and how long a simple machine can run before stopping is the subject of the [busy beaver](entry:busy-beaver) problem. Conway himself, interviewed in 2002, called Life "a sort of pleasant failure", because it was less simple than he had hoped.
