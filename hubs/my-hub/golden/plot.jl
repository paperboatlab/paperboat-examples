# The plot check (../example.toml): tutorial step 4's plot.jl, run headless in the hub's environment
# (Julix and Malachite draw it the same way). Saves the figure as SVG and prints what it holds, as JSON.
using JulixPlot
svg = mktempdir() do dir
    redirect_stdout(devnull) do   # cooling.jl's report, which plot.jl includes
        include(joinpath(@__DIR__, "..", "uni", "numerics-hw4", "plot.jl"))
    end
    save(joinpath(dir, "plot.svg"), fig)
    read(joinpath(dir, "plot.svg"), String)
end
has(s) = occursin(s, svg)
println("{\"svg\": $(startswith(lstrip(svg), "<?xml") || startswith(lstrip(svg), "<svg")), \"title\": $(has("My coffee cooling down")), ",
        "\"legend\": $(has("exact") && has("drinkable")), \"big\": $(length(svg) > 5000)}")
