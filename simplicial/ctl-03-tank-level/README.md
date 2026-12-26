# Tank level

> **Needs**: Simplicial 0.16.0 or later, and the control package (`paperboat package install control`).

The level of a tank that runs out through a pipe, `(0.05 u − 0.02 √level) / 2`, held at 1 m by its valve. At 200 s
someone opens a tap: 0.01 m³/s more goes out.

- `1-on-off`: the valve is only open or shut, by a Relay with ±0.1 m between on and off. The level goes up and down
  between 0.9 and 1.1 m for as long as it runs.
- `2-pi`: the valve opens as far as a PI says, 0 to 1. The level is within 2 % after 133 s with 3 % overshoot. The tap
  takes it to 0.94 m, and it is back within 2 % after 86 s.

The tank is the block ODE RHS: its equation is one line of text, square root and all.

Try: bring the Relay's two levels closer together. The level swings less and the valve switches more often.
