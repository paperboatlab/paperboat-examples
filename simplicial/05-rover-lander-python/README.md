# Tutorial 05: Lunar Rover Lander

> **Level**: 05 · Intermediate  
> **Domain**: Spacecraft Arcade Simulation  
> **Language**: Python  
> **Port**: 51305  
> **Core Concepts**: a station object with its own flight model, human keyboard play vs an autonomous GNC autopilot on the Flow page.

---

## 1. Overview

A two-dimensional lunar module descends to pad **LZ-1**. The vehicle has dry mass 220 kg,
90 kg of propellant, a 4.2 kN main engine and 520 N RCS thrusters. The moon's gravity is
1.62 m/s². Touchdown is safe when `|vy| ≤ 1.5 m/s`, `|vx| ≤ 0.5 m/s`, and fuel remains.

The Flow page is the guidance computer:

```text
Lander Telemetry → GNC Autopilot ─┐
                                  ├→ Thrusters
Keyboard W/A/D → Manual Keys ─────┘
```

The autopilot follows a descent-speed profile (`0.32·√y + 0.30`), steers the horizontal
drift to the pad, and cuts the engine in the final flare. A board **Switch** (or **P**)
hands control to the pilot; **W** fires the main engine and **A/D** pulse the RCS.

---

## 2. Flying it

```sh
paperboat run 05
# http://localhost:30471/?station=ws://localhost:51305
```

1. **Watch the autopilot** land: the flame grows and shrinks as the GNC law follows the
   profile, and the Console reports `Touchdown at LZ-1`.
2. **Fly it manually**: flip the autopilot switch on the Board (or press **P**), then hold
   **W / A / D**. The switch is a `board/switch` monitor with a keyboard binding.
3. **Move the landing pad** — change **landing_x** in the Variables sheet (`Alt+V`). The GNC law
   steers to it live; LZ-1 and its beacon (the lander's `landing_x` property) move with the next
   run. `descent_rate` and `landing_floor` there change the descent profile; a slower approach
   costs more propellant.
4. **Board** — altitude, vertical speed, fuel and target readouts plus a three-channel Scope.
5. **Station** — the lander and the pad.

---

## 3. Files

```text
05-rover-lander-python/
├── station.toml          # format = 0, port 51305, solver = rk4
├── descriptor.toml       # guidance graph, variables
├── station.py            # the station file: registers the lander and the blocks (paperboat_runtime)
├── domain/
│   ├── __init__.py
│   ├── state.py          # Lander (a station object): 2-D flight, propellant, touchdown, scene
│   └── blocks.py         # LanderProbe, Guidance, ManualThrusters, Thrusters
├── expected.json         # touchdown at LZ-1, 0 m altitude, ~62 kg left
├── example.toml          # how the golden harness runs it (docs/golden.md)
└── README.md
```

The station's code runs out of process, in a Python runtime `paperboatd` leases; `station.py`
registers each type with its definition (Simplicial's docs/stations.rst). The run's clock
(`dt = 1/60`, 50 s, 4×) and the 2-D view are `[run]` and `[view]` in `station.toml`. The lander
is a station object: the engine steps it after each pass, the blocks reach it through
`state.current()`, and after touchdown it stays where it came down. `landing_x` is one of its
properties, so moving it takes effect with the next run; live, mid-run changes wait on
`ctx.variable` for Python stations (paperboatlab/simplicial#60).

---

## 4. Verification

```sh
python3 golden.py simplicial/05-rover-lander-python   # from the repository root: run, compare
paperboat check simplicial/05-rover-lander-python     # manifest, catalog, smoke and golden
```
