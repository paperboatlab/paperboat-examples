---
id: n_myhub000004
created: 2026-11-22T14:00:00Z
author: me
kind: homework
course: stats
status: done
due: 2026-11-27
tags: [uni, stats, python]
---

# Does sleep predict coffee?

Homework 2 for Stats. Twenty-four of us answered two questions: how many hours did you sleep, and how many cups of coffee did you drink the next day? The answers are in a [CSV](https://en.wikipedia.org/wiki/Comma-separated_values) file, [[survey.csv]]: one row per student (hours of sleep, cups of coffee), with a header row naming the columns. Click the link to see its numbers drawn, and the file itself under the drawing.

The question is whether the two go together, and how strongly. [Pearson's r](https://en.wikipedia.org/wiki/Pearson_correlation_coefficient) measures that: -1 is a perfect line going down, 0 is no relation, +1 a perfect line going up. A [least-squares line](https://en.wikipedia.org/wiki/Simple_linear_regression) then says how many cups one more hour of sleep is worth.

![[summary.py]]

This is a run card again, this time for Python. It runs in the file's own folder, so `summary.py` opens `survey.csv` by its plain name, exactly as it would on your own computer. It only uses Python's standard library (`csv` and `statistics`), so there is nothing to install.

An embed of a CSV draws its numbers, so you can see the survey before reading any statistics: one line per column, student by student. Where the `sleep` line goes up, the `coffee` line tends to go down.

![[uni/stats-hw2/survey.csv]]

## The answer

| | Sleep (h) | Coffee (cups) |
| --- | ---: | ---: |
| Mean | 6.75 | 1.68 |
| Pearson's r | -0.744 | |
| Slope | | -0.416 per hour |

> [!success] Handed in
> A clear negative relation: about $\text{cups} \approx 4.49 - 0.42 \cdot \text{sleep}$. That says the two go together, not that sleep *causes* less coffee.

**Try next.** Add a row for yourself to `survey.csv` (in your copy) and run the card again.
