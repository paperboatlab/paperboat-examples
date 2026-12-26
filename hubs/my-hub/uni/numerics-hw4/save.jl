# save.jl: keeps the coffee run in a results file, cooling.pbr, which hw4.md draws as a plot.
# It runs cooling.jl, then JulixBase's save_results writes the numbers down, with the script that made them.
# JulixBase is in the hub's environment (Project.toml and Manifest.toml at the hub's top, pinned).
using JulixBase
include("cooling.jl")

numbers = (t = 60 .* ts,   # a results file counts time in seconds
           minutes = ts, Euler = Ts, exact = exact.(ts))
curves = (name = "Cooling", mode = "xy", signals = ["minutes", "Euler", "exact"])   # xy: minutes along the bottom

cd(dirname(Base.active_project())) do   # the hub's top folder, where Project.toml is: a results file names files from there
    script = "uni/numerics-hw4/cooling.jl"
    try
        save_results("uni/numerics-hw4/cooling.pbr", numbers;
            units = Dict("minutes" => "min", "Euler" => "°C", "exact" => "°C"),
            manifest = (title = "My coffee cooling down", results = (view = [curves],)),
            sources = [(path = script, data = read(script), role = "script")])
        println("Saved cooling.pbr.")
    catch why   # in the read-only example nothing can be written: say so, and let the card finish
        println("Nothing saved. In the read-only example that is expected: in your copy, this writes cooling.pbr.")
        println("(", sprint(showerror, why), ")")
    end
end
