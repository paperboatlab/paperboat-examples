# cooling.jl: Numerics, homework 4. A cup of coffee at 90 °C in a 20 °C room cools by Newton's law,
# dT/dt = -k (T - 20). Euler's method steps it forward dt minutes at a time; the exact answer is
# T(t) = 20 + 70 exp(-k t). When is it drinkable (60 °C)? Standard library only.
# `julia cooling.jl --toml` prints the results as TOML (the golden check reads them).
k = 0.05        # how fast this mug loses heat [1/min]
dt = 1.0        # Euler's step [min]: try 5
room, start, drinkable = 20.0, 90.0, 60.0

exact(t) = room + (start - room) * exp(-k * t)

function euler(dt; minutes = 60)
    ts, Ts = [0.0], [start]
    while ts[end] < minutes
        push!(Ts, Ts[end] - k * (Ts[end] - room) * dt)   # today's slope, times the step
        push!(ts, ts[end] + dt)
    end
    ts, Ts
end

ts, Ts = euler(dt)
ready = ts[findfirst(<=(drinkable), Ts)]
ready_exact = log((start - room) / (drinkable - room)) / k
worst = maximum(abs.(Ts .- exact.(ts)))

if "--toml" in ARGS
    using TOML
    TOML.print(Dict("dt" => dt, "ready_min" => ready, "ready_exact_min" => ready_exact, "worst_error_C" => worst))
else
    println("Drinkable after $ready min by Euler (dt = $dt), $(round(ready_exact; digits = 1)) min exactly.")
    println("Euler is never more than $(round(worst; digits = 2)) °C off in the first hour.")
end
