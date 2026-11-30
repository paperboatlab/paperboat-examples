# plot.jl: the figure for homework 4: Euler's steps against the exact cooling curve.
# JulixPlot is in the hub's environment (Project.toml and Manifest.toml at the hub's top, pinned).
using JulixPlot
include("cooling.jl")
fig = Figure(; size = (640, 360))
ax = Axis(fig[1, 1]; title = "My coffee cooling down", xlabel = "minutes", ylabel = "°C")
lines!(ax, 0:0.5:60, exact.(0:0.5:60); label = "exact")
scatter!(ax, ts, Ts; label = "Euler, dt = $dt min", markersize = 6)
lines!(ax, [0, 60], [drinkable, drinkable]; label = "drinkable")
axislegend(ax)
fig
