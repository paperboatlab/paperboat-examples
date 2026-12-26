# Pendulum on a cart

> **Needs**: Simplicial 0.16.0 or later, and the control package (`paperboat package install control`), which also brings
> ControlSystemsBase for Julia. The flows run without Julia too.

A pendulum on a cart, held upright while the cart goes half a metre to the side, and pushed at 8 s. The controller is
designed in Julia from the station's own model, and runs in Simplicial.

1. Make a copy of the example first: `design.jl` writes into the flows, and an example is read-only.
2. Open `design.jl` in Julix and run it cell by cell. `linearize` gives the model around upright, `place` and `lqr` of
   ControlSystemsBase each give a gain, and `set_variable!` writes the one from `lqr` into the flows. The first `lqr` of a
   session takes up to half a minute; after that it answers at once.
3. Run `1-state-feedback`. The block State feedback reads the variable `K`. It is given all four states: position, speed,
   angle and rate.
4. Run `2-kalman-filter`. Only the position and the angle are measured, with noise. The Kalman filter block finds the two
   speeds, with the model `design.jl` wrote for it.

| Flow | At the new place, within 2 % | The push moves the cart by | and the pendulum by | Back within 2 % |
| --- | --- | --- | --- | --- |
| `1-state-feedback` | after 2.3 s | 3 cm | 1.4° | after 2.1 s |
| `2-kalman-filter` | after 3.4 s | 12 cm | 4.4° | after 2.7 s |

The pendulum starts 5° off upright. The cart goes the wrong way first, by 3 cm: it has to tip the pendulum forward before
it can go there.

`pendulum.pst` is the station, built: the cart and the pendulum as one block. `station/` is its source, in C++.

Try: make the angle's cost in `lqr` ten times smaller, run the cell and `set_variable!`, and run the flow again.
