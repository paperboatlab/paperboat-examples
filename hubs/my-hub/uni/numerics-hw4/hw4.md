---
id: n_myhub000003
created: 2026-11-25T18:30:00Z
author: me
kind: homework
course: numerics
status: in progress
due: 2026-12-04
tags: [uni, numerics, julia]
---

# How fast does my coffee cool?

This is homework 4 for Numerics. The question is a real one: a cup at 90 °C sits in a 20 °C room; when is it cool enough to drink (60 °C)? [Newton's law of cooling](https://en.wikipedia.org/wiki/Newton%27s_law_of_cooling) says the coffee loses heat in proportion to how much warmer it is than the room:

$$
\frac{dT}{dt} = -k \, (T - 20)
$$

That equation has an exact answer, $T(t) = 20 + 70 \, e^{-kt}$, which makes it a good place to try a numerical method and see how wrong it is. The method here is [Euler's](https://en.wikipedia.org/wiki/Euler_method): start at 90 °C and take small steps, each time using the current slope to guess the next temperature.

Written as steps, with the names of `cooling.jl`:

```algorithm
Algorithm: Euler's method
Input: k, dt, room, start, minutes
Output: times ts, temperatures Ts
ts, Ts <- [0], [start]
while ts[end] < minutes
  Ts[end+1] <- Ts[end] - k * (Ts[end] - room) * dt
  ts[end+1] <- ts[end] + dt
return ts, Ts
```

![[cooling.jl]]

The box above is a **run card**. It isn't code pasted into the note: it is the file `cooling.jl` itself, shown in place, so the note and the script never drift apart. Press Run and [Julia](https://en.wikipedia.org/wiki/Julia_(programming_language)) steps the coffee forward a minute at a time and prints how far that is from the exact answer. The pill on the card then says *cached*: Malachite keeps the output until the file changes, so next time you open the note it is already there.

A picture says it faster. This card draws the same run with JulixPlot, Julia's plotting package (the hub's `Project.toml` pins it; the first run installs it, which takes a few minutes once):

![[plot.jl]]

A results file keeps a run: its numbers, together with what made them. `save.jl` runs `cooling.jl` and writes them into `cooling.pbr`, which is drawn below. The line over the plot names the script the numbers were made of, and says *stale* once that script has changed.

![[save.jl]]

![[cooling.pbr#Cooling]]

| Step dt | Drinkable after | Exact | Worst error |
| ---: | ---: | ---: | ---: |
| 1 min | 11 min | 11.2 min | 0.66 °C |
| 5 min | ? | 11.2 min | ? |

**Try next.** Change `dt` from 1 to 5 in `cooling.jl` (in your copy) and run the card again. It says *stale* until you do, and then the error grows: fill in the table's second row. The plot says it too, until you run `save.jl`, which writes `cooling.pbr` again.
