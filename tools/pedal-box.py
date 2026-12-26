#!/usr/bin/env python3
"""python3 tools/pedal-box.py [file]: writes hubs/my-hub/pedal/box.stl, the box of My Hub's fuzz pedal.

A die-cast enclosure of 60 x 112 x 31 mm, open at the bottom, with rounded edges and the holes for two knobs, the
foot switch, a light and two jacks. It is one closed solid, z up, binary STL. Standard library only.
"""

import math
import struct
import sys
from pathlib import Path

W, L, H = 60.0, 112.0, 31.0        # width (x), length (y), height (z)
CORNER, EDGE, WALL = 7.0, 4.0, 2.2  # radius of the upright edges and of the top edges, wall thickness
ARC, BEND, ROUND = 8, 6, 32         # segments: a quarter of a corner, the top edge, a hole
# holes in the top (x, y, radius) and in the long sides (the side's sign, y, z, radius)
TOP = [(-14.0, 32.0, 3.75), (14.0, 32.0, 3.75), (0.0, 8.0, 4.0), (0.0, -32.0, 6.0)]  # two knobs, light, foot switch
JACKS = [(1, 8.0, 14.0, 4.8), (-1, 8.0, 14.0, 4.8)]

triangles = []


def quad(a, b, c, d):
    """Counterclockwise as seen from outside the solid."""
    triangles.extend([(a, b, c), (a, c, d)])


def ring(inset, z):
    """The rounded rectangle `inset` inside the outline, at height z, counterclockwise from above."""
    cx, cy, r = W / 2 - CORNER, L / 2 - CORNER, CORNER - inset
    out = []
    for quarter, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for i in range(ARC + 1):
            a = math.pi / 2 * (quarter + i / ARC)
            out.append((sx * cx + r * math.cos(a), sy * cy + r * math.sin(a), z))
    # the ends of the arcs exactly on the straight sides, not a rounding error beside them
    return [tuple(round(v, 6) for v in p) for p in out]


def band(lower, upper, outward=True, skip=()):
    """The faces between two rings of the same shape."""
    n = len(lower)
    for i in range(n):
        if i in skip:
            continue
        j = (i + 1) % n
        a, b, c, d = lower[i], lower[j], upper[j], upper[i]
        quad(a, b, c, d) if outward else quad(d, c, b, a)


def area(poly):
    return sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(poly, poly[1:] + poly[:1])) / 2


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def inside(p, a, b, c):
    return cross(a, b, p) >= -1e-9 and cross(b, c, p) >= -1e-9 and cross(c, a, p) >= -1e-9


def crosses(a, b, c, d):
    """Whether the segments ab and cd cross or touch anywhere but at a shared end."""
    if a in (c, d) or b in (c, d):
        return False
    s, t, u, v = cross(a, b, c), cross(a, b, d), cross(c, d, a), cross(c, d, b)
    return s * t <= 0 and u * v <= 0


def triangulate(outline, holes):
    """Triangles (as indices into the points, counterclockwise) of a flat polygon with round holes: each hole is joined
    to the outline by a bridge, then ears are cut off."""
    points = outline + [p for h in holes for p in h]
    loop = list(range(len(outline)))
    if area(outline) < 0:
        loop.reverse()
    first = len(outline)
    starts = []
    for h in holes:
        ids = list(range(first, first + len(h)))
        first += len(h)
        if area(h) > 0:  # a hole runs the other way round
            ids.reverse()
        starts.append(ids)
    starts.sort(key=lambda ids: -max(points[i][0] for i in ids))
    waiting = list(starts)
    while waiting:
        hole = waiting.pop(0)
        m = max(hole, key=lambda i: points[i][0])
        k = hole.index(m)
        edges = [(points[a], points[b]) for ids in [loop, hole, *waiting] for a, b in zip(ids, ids[1:] + ids[:1])]
        visible = [i for i in range(len(loop)) if not any(crosses(points[m], points[loop[i]], a, b) for a, b in edges)]
        at = min(visible, key=lambda i: math.dist(points[m], points[loop[i]]))
        loop[at + 1:at + 1] = hole[k:] + hole[:k] + [m, loop[at]]
    out = []
    while len(loop) > 2:
        n = len(loop)
        for i in range(n):
            ia, ib, ic = loop[i - 1], loop[i], loop[(i + 1) % n]
            a, b, c = points[ia], points[ib], points[ic]
            if cross(a, b, c) <= 1e-9:
                continue
            if any(points[j] not in (a, b, c) and inside(points[j], a, b, c) for j in loop):
                continue
            out.append((ia, ib, ic))
            del loop[i]
            break
        else:
            raise RuntimeError("no ear left: the polygon crosses itself")
    return out


def plate(outline, holes, lift, up):
    """A flat face with holes: `outline` and `holes` in the face's own 2D, `lift` to 3D; `up`: counterclockwise there."""
    flat = outline + [p for h in holes for p in h]
    for a, b, c in triangulate(outline, holes):
        face = (lift(flat[a]), lift(flat[b]), lift(flat[c]))
        triangles.append(face if up else face[::-1])


def circle(x, y, r):
    return [(round(x + r * math.cos(2 * math.pi * i / ROUND), 6), round(y + r * math.sin(2 * math.pi * i / ROUND), 6))
            for i in range(ROUND)]


def box():
    triangles.clear()
    straight = H - EDGE                # where the walls end and the top edge begins
    inner = EDGE - WALL                # the top edge's radius inside
    bottom, top = ring(0, 0.0), ring(0, straight)
    in_bottom, in_top = ring(WALL, 0.0), ring(WALL, straight)
    n = len(bottom)
    # the two long sides are the ring's edges from the end of an arc to the start of the next: +x and -x
    sides = {1: n - 1, -1: 2 * ARC + 1}
    band(bottom, top, skip=sides.values())
    band(in_bottom, in_top, outward=False, skip=sides.values())
    band(in_bottom, bottom)            # the rim the lid screws onto, seen from below
    before, in_before = top, in_top
    for k in range(1, BEND + 1):
        a = math.pi / 2 * k / BEND
        now = ring(EDGE * (1 - math.cos(a)), round(straight + EDGE * math.sin(a), 6))
        in_now = ring(WALL + inner * (1 - math.cos(a)), round(straight + inner * math.sin(a), 6))
        band(before, now)
        band(in_before, in_now, outward=False)
        before, in_before = now, in_now
    # the top, outside and inside, and the walls of its holes
    holes = [circle(x, y, r) for x, y, r in TOP]
    for face, z, up in ((before, H, True), (in_before, round(H - WALL, 6), False)):
        plate([(x, y) for x, y, _ in face], holes, lambda p, z=z: (p[0], p[1], z), up)
    for hole in holes:
        band([(x, y, H) for x, y in hole], [(x, y, round(H - WALL, 6)) for x, y in hole])
    # the long sides, with a jack each
    cy = round(L / 2 - CORNER, 6)
    for sign in sides:
        round_holes = [circle(y, z, r) for side, y, z, r in JACKS if side == sign]
        wall = [(-cy, 0.0), (cy, 0.0), (cy, straight), (-cy, straight)]
        x_out, x_in = sign * W / 2, round(sign * (W / 2 - WALL), 6)
        for x, up in ((x_out, sign > 0), (x_in, sign < 0)):
            plate(wall, round_holes, lambda p, x=x: (x, p[0], p[1]), up)
        for hole in round_holes:
            tube = [(x_out, y, z) for y, z in hole], [(x_in, y, z) for y, z in hole]
            band(*tube) if sign > 0 else band(*tube[::-1])
    return triangles


def check(faces):
    """One closed solid with its normals outwards: each edge is met once in each direction, and the volume is positive."""
    edges = {}
    for face in faces:
        for a, b in zip(face, face[1:] + face[:1]):
            edges[a, b] = edges.get((a, b), 0) + 1
    assert all(n == 1 and edges.get((b, a)) == 1 for (a, b), n in edges.items()), "the mesh is not closed"
    volume = sum(a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0])
                 + a[2] * (b[0] * c[1] - b[1] * c[0]) for a, b, c in faces) / 6
    assert volume > 0, "the normals point inwards"
    return volume


def normal(a, b, c):
    u, v = [b[i] - a[i] for i in range(3)], [c[i] - a[i] for i in range(3)]
    n = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
    length = math.sqrt(sum(x * x for x in n))
    return tuple(x / length for x in n)


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / "hubs/my-hub/pedal/box.stl"
    faces = box()
    volume = check(faces)
    data = b"My Hub: the fuzz pedal's box, made by tools/pedal-box.py".ljust(80) + struct.pack("<I", len(faces))
    for face in faces:
        data += struct.pack("<12fH", *normal(*face), *(v for p in face for v in p), 0)
    out.write_bytes(data)
    print(f"{out}: {len(faces)} triangles, {len(data)} bytes, {volume / 1000:.1f} cm³ of metal")


if __name__ == "__main__":
    main()
