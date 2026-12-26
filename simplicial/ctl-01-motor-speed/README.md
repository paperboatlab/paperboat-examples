# Motor speed

> **Needs**: Simplicial 0.16.0 or later, and the control package (`paperboat package install control`).

The speed of a DC motor under a PI, with the load fed forward.

- **The PI** has the gains Simplicial's Tune gives this loop: `kp` 32.4 and `ki` 66.7, for a phase margin of 60°.
- **The load** comes on at 3 s, 0.02 N·m. The block Lead-lag feeds it forward: it adds the voltage the load costs before
  the speed has dropped far.

The speed gets to 1 rad/s with 9 % overshoot and is within 2 % after 0.75 s. The load takes it to 0.953 and it is back
within 2 % after 0.4 s. In Julia, `loopshapingPID` of ControlSystemsBase shapes a PID by another rule.

Try: take the wire from Lead-lag to the sum away, and see what the PI does alone.
