Stand at a level crossing while a train sounds its horn and runs past. As it approaches, the horn holds one high note; the moment the engine passes, the note falls to a lower one and stays there. The driver, sitting next to the horn, hears no change at all. This shift in pitch caused by motion is the **Doppler effect**, and the same physics lets police radar time a car and lets astronomers measure how fast a star moves.

## Why the pitch changes

A horn sends out [sound waves](entry:sound-wave): crests of higher air pressure that spread outwards at the [speed of sound](entry:speed-of-sound), about 340 metres per second in air. The pitch a listener hears is the [frequency](entry:frequency) of the wave, the number of crests that reach the ear each second.

If the horn stands still, its crests spread out as evenly spaced circles. If it moves, each crest leaves from a point a little further along the track than the one before. Ahead of the train the crests are squeezed together, so more of them arrive each second and the note sounds higher. Behind the train they are spread apart, so fewer arrive each second and the note sounds lower. The horn's own note never changes, so the driver hears the true pitch.

Try it in the demo above: the rings are crests, and the graph shows the pitch heard at the crossing as the train passes.

## The formula for sound

For a source moving straight towards or away from a listener who is standing still, the frequency heard is

$$
f_\text{o} = f_\text{s}\,\frac{v}{v \mp v_\text{s}}
$$

Here $f_\text{s}$ is the frequency the source emits, $f_\text{o}$ is the frequency the listener observes, $v$ is the speed of sound in the air, and $v_\text{s}$ is the speed of the source. Use the minus sign while the source approaches (the fraction is larger than one, so the pitch rises) and the plus sign while it moves away (the pitch falls).

## A worked example

Take a horn that sounds at 150 Hz on a train travelling at 35.0 m/s (126 km/h), with sound moving at 340 m/s.

- While the train approaches: $f_\text{o} = 150 \times 340 / (340 - 35) \approx 167$ Hz.
- After it has passed: $f_\text{o} = 150 \times 340 / (340 + 35) = 136$ Hz.

The note rises by 17 Hz on the way in but falls by only 14 Hz on the way out, so the shift is not symmetric. The drop from 167 Hz to 136 Hz is roughly three and a half semitones. Right beside the rails the drop is abrupt; further back it is spread out, because the train then moves partly sideways to the listener.

## A short history

**Christian Doppler**, a physicist then teaching in Prague, presented the idea to the Royal Bohemian Society of Sciences in Prague on 25 May 1842, in a paper on the coloured light of double stars. His formula for the shift was right; his idea that it explains the colours of stars was not.

The first test used sound. In 1845 the Dutch scientist **Buys Ballot** placed horn players on an open railway car on the line between Utrecht and Maarssen. Listeners by the track heard the steady note about a semitone higher as the train approached and about a semitone lower as it left.

## Radar and the light from stars

Light is also a wave, as the [double-slit experiment](entry:double-slit-experiment) shows, so it is Doppler-shifted too. A police [radar](entry:radar) gun bounces microwaves off a car. The wave is shifted once when the car receives it and again when the car reflects it, so the change in frequency is about $2vf/c$ ($v$ the car's speed, $f$ the radar frequency, $c$ the speed of light). For a car at 27 m/s (about 60 mph) and a common X-band radar frequency of 10.6 GHz, the echo comes back about 1.9 kHz higher. Doppler ultrasound measures blood flow the same way.

In astronomy, a star moving away from Earth has its spectral lines (sharp features at fixed wavelengths, set by the atoms that emit or absorb the light) shifted towards longer, redder wavelengths, a [redshift](entry:redshift); one approaching shows a blueshift. At low speed the fractional change in wavelength equals $v/c$. At these speeds only motion along the line of sight counts.

## Why light needs a different formula

For sound it matters whether the source or the listener is moving relative to the air. Light needs no medium, and by [special relativity](entry:special-relativity) its speed is the same for every observer. Its Doppler shift therefore depends only on the relative speed $v$ of source and observer:

$$
f_\text{o} = f_\text{s}\sqrt{\frac{1 - v/c}{1 + v/c}}
$$

with $v$ positive when they move apart. At everyday speeds this agrees with the simple $v/c$ rule; near the speed of light it does not.

## Limits and misconceptions

- **The pitch does not rise as the train gets closer.** For a train coming straight at a listener, the pitch is steady and high; it is the loudness that grows. The fall happens as the train passes.
- **The formula for sound breaks down** when the source reaches the speed of sound, because the denominator $v - v_\text{s}$ becomes zero. At and above that speed the crests overlap and build a shock wave, heard on the ground as a [sonic boom](entry:sonic-boom).
- **The redshift of distant galaxies** is usually described by cosmologists as light being stretched by the [expansion of the universe](entry:expansion-of-the-universe) rather than as a Doppler shift from motion through space. Others, such as Bunn and Hogg, argue it is just as well read as many small Doppler shifts added up; the difference is one of interpretation, not of measurement.
