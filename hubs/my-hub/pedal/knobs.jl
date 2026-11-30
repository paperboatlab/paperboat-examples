# knobs.jl: the pedal's knobs as numbers. Run it in Julix (F5): drive and tone_hz then show in
# Simplicial's Variables › From Julix, ready to pick into a block's setting (tone.psf's Sine).
R = 10e3          # the tone pot, half way [Ω]
C = 22e-9         # the tone cap [F]
tone_hz = 1 / (2π * R * C)
drive = 2.0
println("cut-off ", round(tone_hz; digits = 1), " Hz, drive ", drive)
