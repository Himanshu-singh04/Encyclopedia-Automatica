A game-show contestant faces three doors: a car behind one, goats behind the other two. She points at a door, and the host, who knows where the car is, opens another door to show a goat and offers a swap. Most people feel the two closed doors are now fifty-fifty. In fact, under the rules below, swapping wins the car two times out of three. The **Monty Hall problem** (also called the Monty Hall dilemma), named after the host of the American TV show *Let's Make a Deal*, is a small exercise in [conditional probability](entry:conditional-probability) that has fooled students, readers and professional mathematicians alike.

## The statement

The standard version makes four rules explicit:

1. The car is placed behind one of three doors at random, and the other two hide goats.
2. The contestant picks a door.
3. The host knows where the car is. He **must** open one of the two doors the contestant did not pick, and it **must** show a goat. If both of those doors hide goats, he chooses between them at random.
4. The host **must** then offer the contestant the chance to switch to the remaining closed door.

The question: does switching improve the contestant's chance of winning the car? It does. Sticking wins with probability $1/3$; switching wins with probability $2/3$.

## Why switching wins two times in three

Say the contestant picks door 1 (the doors are interchangeable). The car is equally likely to be behind each door, giving three cases of equal weight:

| Car behind | Host opens | Sticking with door 1 | Switching |
|---|---|---|---|
| Door 1 | door 2 or door 3 | wins | loses |
| Door 2 | door 3 (forced) | loses | wins |
| Door 3 | door 2 (forced) | loses | wins |

Switching loses only when the first pick was already right, which happens one time in three. In the other two cases the host is forced: he cannot open the contestant's door and cannot open the car's door, so the one door he leaves shut must hide the car.

Three cups and a coin make a quick check. One person hides the coin; the other points at a cup. The hider, who knows where the coin is, lifts an empty cup that wasn't chosen, and the guesser always switches. Over thirty rounds, switching should win about twenty. When Monty Hall ran the game with cardboard doors during a 1991 interview with the *New York Times*, ten rounds of sticking produced four cars and ten rounds of switching produced eight.

## When the host opens a door at random

The answer depends on rule 3. Suppose instead the host doesn't know where the car is and opens one of the two unpicked doors at random. Sometimes he reveals the car and the game is spoiled. In the games where he happens to show a goat, sticking and switching each win with probability $1/2$.

With the contestant on door 1, there are six equally likely combinations of car position and opened door. In two, the opened door is the car's. Of the four left, two have the car behind door 1 (sticking wins) and two behind the other closed door (switching wins). The goat is now luck, not a forced move, so it says nothing about door 1 versus the other door. The mathematician Jeffrey Rosenthal calls this version "Monty Fall" and explains both versions with a special case of [Bayes' theorem](entry:bayes-theorem): when the possibilities start out equally likely, each one's updated probability after an observation is proportional to how likely that observation was under it. In general, the update also multiplies by each possibility's starting (prior) probability.

The host's motives matter in other ways too. Monty Hall told the *Times* that on the real show he was not obliged to offer a switch and usually didn't. The statistician Persi Diaconis said the question can't be answered without knowing what drives the host, and the puzzle writer Martin Gardner pointed out that with a malevolent host the chance of winning by switching could be as low as zero.

## History and the 1990 controversy

Steve Selvin, a statistician at the University of California, Berkeley, posed the puzzle in a letter to *The American Statistician* in February 1975. Several readers wrote in to dispute his answer. In a second letter, "On the Monty Hall Problem", in August 1975, he worked through it again with three boxes, one of them holding the keys to a car, and spelled out the assumptions about the host: he knows which box holds the keys, and picks at random when either of two boxes could be opened.

The puzzle became famous in September 1990, when a reader sent it to Marilyn vos Savant's "Ask Marilyn" column in *Parade* magazine and she answered that the contestant should switch. According to the *New York Times*, she received around 10,000 letters, most of them saying she was wrong, and close to 1,000 of the critical ones were signed by people with PhDs. Classes at more than 1,000 schools then tested the game. Even the mathematician Paul Erdős did not at first accept the explanation.

## Why it matters

The puzzle teaches that what is observed (a goat behind door 3) is not enough: how it came to be observed (a host who had to show a goat) changes the answer.

It also shows how slowly people learn from experience. In a 2010 experiment, pigeons that played a version of the game every day for a month went from switching on about a third of trials on the first day to about 96% on the thirtieth. Human volunteers given 200 rounds switched on about two-thirds of their last 50 rounds, well short of always switching. Like the [prisoner's dilemma](entry:prisoners-dilemma), it shows that a choice that feels obvious can be the wrong one once the rules are spelled out.
