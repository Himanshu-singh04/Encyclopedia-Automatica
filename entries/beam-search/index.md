A translation system writes its output one word at a time, and at every step it has thousands of words to choose from. Taking the single most likely word each time is fast but short-sighted. Checking every possible sentence is hopeless: with $V$ words to choose from at each of $T$ positions there are $V^T$ of them. **Beam search** is the compromise: at each step it keeps a short list of the best partial answers, the "beam", extends each of them by one word, and throws away everything except the best few. It is the standard way to decode [machine translation](entry:machine-translation) models, and it grew out of early [speech recognition](entry:speech-recognition) research.

## How it works

A model such as a neural translator or a [large language model](entry:large-language-model) gives, for any words written so far, a probability for each possible next word, usually through a [softmax](entry:softmax). The probability of a whole sentence is the product of the probabilities of its words. In practice systems add up logarithms of those probabilities instead, which gives the same ranking without numbers shrinking towards zero.

With a **beam width** $k$, the search runs like this:

1. Start with one empty hypothesis (a partial output).
2. Extend every hypothesis in the beam by every word in the vocabulary. With a vocabulary of $V$ words this gives $k \times V$ candidates.
3. Score each candidate and keep only the $k$ best. The rest are pruned and never revisited.
4. When a candidate ends with the end-of-sentence symbol, move it to a list of finished outputs.
5. Repeat until the beam is empty or a length limit is reached, then return the finished output with the best score.

```
beam ← [empty]
repeat until beam is empty or the length limit is reached:
    candidates ← every hypothesis in beam, extended by every word
    beam ← the k highest-scoring candidates
    move finished candidates from beam to results
return best of results
```

With $k = 1$ this is **greedy decoding**, which takes the single most likely word every time. A beam wide enough to hold every partial output would check every sentence.

## A worked example

The demo above uses a toy model that completes "I'd like a …" with three words. Its first word is "cup" with probability 0.45, "large" with 0.35 or "hot" with 0.20.

- **Greedy ($k = 1$)** takes "cup", then "of", then "tea". The whole reply has probability $0.45 \times 0.4 \times 0.4 = 0.072$.
- **$k = 2$** keeps "cup" and "large". After the second word, "cup of" (0.180) and "large coffee" (0.175) survive, and the search ends on "large coffee please" with 0.105. Along the way it pruned "cup to" (0.1125), so it never saw "cup to go" (0.101).
- **$k = 3$** keeps "hot" too. "hot chocolate" scores 0.190, higher than any other two-word start, and the search ends on "hot chocolate please" with 0.171. That is the most likely of all 27 possible replies.

The best reply began with the least likely first word, so only a beam wide enough to keep that word alive could find it.

## Choosing the beam width

A wider beam finds higher-scoring outputs more often but costs more: each step scores $k \times V$ candidates, so the work grows in proportion to the beam width, the vocabulary and the output length. For translation, beam widths between 5 and 10 are typical.

The gain from a wider beam is often small. In their 2014 paper on sequence-to-sequence learning with neural networks, Ilya Sutskever, Oriol Vinyals and Quoc Le reported that a beam of 2 gave most of the benefit. On English-to-French translation, an ensemble of five of their networks scored 33.0 BLEU (a standard translation-quality score) with greedy decoding, 34.5 with $k = 2$ and 34.8 with $k = 12$.

Past a point, wider beams make translations worse. Philipp Koehn and Rebecca Knowles found in 2017 that, without any correction, quality peaked at a beam width between 4 and about 30, depending on the language pair, and then fell. The main cause was that wider beams found shorter translations. Because every extra word multiplies in another probability below 1, short outputs score well by default. A common fix is **length normalisation**: dividing the log-probability score by the output's length. It gave better best-case quality for five of their eight language pairs, with the best widths moving to about 30 to 50, but quality still fell for wider beams.

## Guarantees and weaknesses

Beam search guarantees nothing about optimality. It can prune the start of the best sequence early, as in the example. In 2019 Felix Stahlberg and Bill Byrne used an exact search to find the true highest-scoring translations of a neural translation model. Beam search usually missed them even at a beam width of 100, and for more than half of the test sentences the true best output was the empty translation. They concluded that such systems work only because beam search makes the right amount of search errors, which hide a bias towards short outputs in the model itself.

Beam search is also a poor fit for open-ended writing. Ari Holtzman and colleagues showed in 2019 that choosing the most probable text with beam search produces bland, repetitive prose that often loops, and that human writing is less probable, word by word, than what beam search picks. For open-ended text they argued for drawing words at random from the model's probabilities instead, and proposed a method called nucleus sampling; [temperature sampling](entry:temperature-sampling) is a related approach.

## History

The method comes from the Harpy speech recognition system, described in Bruce Lowerre's 1976 PhD thesis at Carnegie Mellon University, supervised by Raj Reddy. Harpy followed only a few of the best acoustic and grammatical paths in parallel instead of all of them, which is the idea of a beam. Beam search later became the usual decoder for neural machine translation, including translation models built on the [transformer](entry:transformer).
