# Motor position

> **Needs**: Simplicial 0.16.0 or later, and the control package (`paperboat package install control`).

The position of the same motor, controlled in two ways. Both have 24 V at most, and a load of 0.02 N·m from 8 s on.

| Flow | Overshoot | Within 2 % after | The load moves it | Back after |
| --- | --- | --- | --- | --- |
| `1-pid`: one PID on the position | 23 % | 6 s | 0.11 rad | 3.9 s |
| `2-cascade`: a gain on the position, around a PI on the speed | none | 2.2 s | 0.03 rad | 0.6 s |

The inner loop sees the load in the speed, long before it shows in the position. The PID and the inner PI both have
the gains Simplicial's Tune gives their loop; the outer gain is 2: a rad off asks for 2 rad/s.

Try: raise the outer gain until the position overshoots.
