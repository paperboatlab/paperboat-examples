# A controller for the pendulum on a cart, designed here and tried in Simplicial.
# Run it cell by cell (Ctrl Enter). The first lqr of a session takes up to half a minute; after that it answers at once.
using ControlSystemsBase, JulixBase, LinearAlgebra

## The linear model: the same station the flows run, around upright and at rest
st = Station("pendulum.pst")
A, B, C, D = linearize(st; x = zeros(4), u = [0.0])   # states: position, speed, angle, rate; input: the force
poles_open = eigvals(A)                               # one is positive: left alone, it falls

## A gain by where the poles should go
K_place = place(A, B, [-2, -2.5, -3, -3.5])

## A gain by what an error costs: the position 10 per m², the angle 100 per rad², the force 0.1 per N²
K = lqr(Continuous, A, B, diagm([10.0, 1, 100, 1]), 0.1I(1))
poles_closed = eigvals(A - B * K)                     # all on the left: it stands

## Into the flow: its variable K, which the block State feedback reads as text, a row after the other: "1 2; 3 4".
## Four digits are enough here, and the block's card, which shows the text, stays narrow.
as_text(M) = join((join(round.(row; sigdigits = 4), " ") for row in eachrow(M)), "; ")
set_variable!("1-state-feedback.psf", "K", as_text(K))

## Only the position and the angle are measured, with noise: a Kalman filter finds the two speeds
Ts = 0.01
sys = c2d(ss(A, B, C[[1, 3], :], 0), Ts)
for (name, M) in ("Ad" => sys.A, "Bd" => sys.B, "Cd" => sys.C, "K" => K)
    set_variable!("2-kalman-filter.psf", name, as_text(M))
end
