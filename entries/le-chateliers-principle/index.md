Push on a reaction that has settled into balance and it pushes back, though only partway. Add more of an ingredient and some of it gets used up; heat the mixture and the reaction shifts in the direction that soaks up heat. This rule of thumb is **Le Chatelier's principle**, published in 1884 by Henri Louis Le Chatelier (1850–1936). It is the quickest way to predict what a disturbed [chemical equilibrium](entry:chemical-equilibrium) will do, and it is right most of the time, but not always.

## The principle

A system at equilibrium has stopped changing overall: the forward and reverse reactions run at the same rate. Le Chatelier's statement says that when something outside the system changes one of its conditions, the system responds with the internal change that opposes that outside change. In his 1884 paper he presented this as a generalization of a rule [Jacobus van 't Hoff](entry:jacobus-van-t-hoff) had given for temperature alone, extending it to pressure and concentration.

"Opposes" means "partly counteracts". If a gas mixture is squeezed into half the volume, the reaction shifts toward the side with fewer gas molecules, which lowers the pressure a little. It never brings the pressure all the way back to where it started.

## Four kinds of disturbance

- **Concentration.** Adding a reactant or removing a product shifts the reaction toward products. Adding a product or removing a reactant shifts it back toward reactants.
- **Pressure or volume** (for gas reactions). Compressing the mixture favors the side with fewer moles of gas; expanding it favors the side with more. If both sides have the same number of gas moles, as in $\mathrm{H_2 + I_2 \rightleftharpoons 2HI}$, compression causes no shift at all.
- **Temperature.** Heating favors the direction that absorbs heat (the endothermic direction); cooling favors the one that releases it. Dinitrogen tetroxide splits into nitrogen dioxide, $\mathrm{N_2O_4 \rightleftharpoons 2NO_2}$, absorbing 57.20 kJ per mole of $\mathrm{N_2O_4}$, so warming the gas turns more of it into $\mathrm{NO_2}$.
- **A [catalyst](entry:catalyst).** It speeds up the forward and reverse reactions alike, so equilibrium arrives sooner but in the same place. A catalyst causes no shift.

Temperature is special. Changing concentrations or the volume moves the mixture away from equilibrium, and it then returns to the same equilibrium constant. Changing the temperature changes the equilibrium constant itself.

## What is really going on: Q and K

The principle is a summary, not a cause. The cause is the law of mass action. For a reaction $a\mathrm{A} + b\mathrm{B} \rightleftharpoons c\mathrm{C} + d\mathrm{D}$, the reaction quotient is

$$
Q = \frac{[\mathrm{C}]^c\,[\mathrm{D}]^d}{[\mathrm{A}]^a\,[\mathrm{B}]^b}
$$

where the square brackets are the concentrations at that moment and the small letters are the numbers of molecules in the balanced equation. At equilibrium $Q$ equals the equilibrium constant $K$, a fixed number at a given temperature. A disturbance changes $Q$ (or, for temperature, $K$). If now $Q < K$, the reaction runs forward until they match again; if $Q > K$, it runs backward. Every correct prediction of the principle can be checked this way, and the cases where the principle fails are exactly the cases where the $Q$-versus-$K$ calculation gives a different answer.

## An example: making ammonia

The [Haber–Bosch process](entry:haber-bosch-process) makes ammonia from nitrogen and hydrogen:

$$
\mathrm{N_2(g) + 3H_2(g) \rightleftharpoons 2NH_3(g)} \qquad \Delta H = -92.2\ \text{kJ}
$$

Four moles of gas become two, and the forward reaction releases heat. The principle suggests three things a plant can do, and plants do all of them.

1. **Run at high pressure**, around 150 to 250 atmospheres, which favors the side with fewer gas moles: ammonia.
2. **Remove ammonia as it forms**, so the reaction keeps running forward to replace it.
3. **Keep the temperature low**, since the forward reaction gives off heat. Here the principle collides with [reaction rate](entry:reaction-rate): at low temperature the reaction is far too slow. The compromise is around 400 to 500 °C with a catalyst, accepting a smaller equilibrium yield in exchange for reaching it quickly.

## Where the rule of thumb fails

Chemistry-education researchers have collected cases where the principle, applied as usually taught, gives the wrong answer or no answer.

- **Adding an inert gas at constant pressure.** Adding argon to $\mathrm{CO + 2H_2 \rightleftharpoons CH_3OH}$ while the pressure is held constant forces the container to expand, which dilutes every gas, and the equilibrium shifts toward the side with more gas moles. The usual wording of the principle gives no hint of this, since argon takes no part in the reaction.
- **Adding a reactant at constant pressure.** Adding nitrogen to an ammonia mixture at constant temperature and pressure seems sure to make more ammonia. But the added gas also enlarges the volume and dilutes the hydrogen. For a small addition, the mixture actually shifts back toward nitrogen and hydrogen whenever nitrogen already makes up more than half of the gas, as David Corti and Elias Franses showed in 2003. For larger additions, no general rule holds and each case must be calculated. The demo above lets the reader find this threshold.
- **Confusing "shift" with "concentration".** Compressing $\mathrm{N_2O_4 \rightleftharpoons 2NO_2}$ shifts it toward $\mathrm{N_2O_4}$, yet the concentration of $\mathrm{NO_2}$ still ends up higher than before, because the squeeze raised it more than the shift lowered it.

In a 2009 study, Derek Cheung gave problems like these to 33 secondary-school chemistry teachers in Hong Kong. Only two to four of them solved each problem, and Cheung concluded that the principle itself had led them astray. He recommended teaching the reaction quotient, together with a simple form of the van 't Hoff equation for temperature, in place of the principle. He also noted that textbooks in several countries still rely on the principle as their main tool for prediction.
