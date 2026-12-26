# Heater with a dead time

> **Needs**: Simplicial 0.16.0 or later, and the control package (`paperboat package install control`).

A heater whose sensor is far down the pipe: what the heater does shows at the sensor 60 s later. The set point is 50 °C,
and at 900 s the air gets 10 °C colder.

- `1-pi`: a PI alone. It keeps heating for a minute after it should have stopped, and never settles: the temperature
  swings between 17 and 77 °C.
- `2-smith-predictor`: the same PI with the same gains, and a model of the heater beside it. The PI works on what the
  model says now, and the sensor corrects the model when its reading comes in. No overshoot, within 2 % after 177 s; the
  cold takes it to 43 °C, and it is back within 2 % after 285 s.

The predictor is no block of its own. It is a Transfer function, a Transport delay and a Sum: the group Smith predictor.

Try: give the model another dead time than the pipe's, 50 s or 75 s. A predictor is as good as its model.
