"""Generate the environment kit with Python 3.10+ and its standard library."""
from io import BytesIO
from pathlib import Path
from struct import pack
from math import isfinite

from mesh import VERTEX, cross, dot, sub, rgb
from flora import tree, bush, flowers
from stone import cliff, rock
from castle import architecture

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "assets" / "environment.mesh"


def assets():
    for name in ("tower", "wall", "gate"):
        yield architecture(name)
    for kind in (1, 2, 3):
        yield tree(kind)
    yield bush()
    for kind in (1, 2):
        yield cliff(kind)
        yield rock(kind)
    yield flowers("yellow", 5, rgb(0xFFE43E))
    yield flowers("white", 9, rgb(0xFFFDF2))
    yield flowers("orange", 5, rgb(0xFF6620))


def validate(m):
    verts = [VERTEX.unpack(b) for b in m.vertices]
    assert all(isfinite(v) for vertex in verts for v in vertex[:6]), m.name
    assert all(abs(dot(v[3:], v[3:])-1)<1e-5 for v in verts), m.name
    assert len(m.indices) % 3 == 0 and len(m.indices), m.name
    for i in range(0, len(m.indices), 3):
        a, b, c = (verts[m.indices[i+j]] for j in range(3))
        n = cross(sub(b, a), sub(c, a))
        assert dot(n, n)>1e-19, (m.name, i)
        assert sum(dot(n, p[3:]) for p in (a, b, c)) >= -1e-8, (m.name, i)
    coords = list(zip(*verts))[:3]
    dims = " ".join(f"{min(xs):6.2f}..{max(xs):5.2f}" for xs in coords)
    print(f"{m.name:<8} {len(verts):6d} verts {len(m.indices)//3:6d} tris   {dims}")


def main():
    parts = list(assets())
    assert len({p.name for p in parts}) == len(parts)
    for part in parts:
        validate(part)
    OUTPUT.parent.mkdir(exist_ok=True)
    with BytesIO() as file:
        file.write(pack("<4sI", b"RMG1", len(parts)))
        for part in parts:
            part.write(file)
        payload = file.getvalue()
    if not OUTPUT.exists() or OUTPUT.read_bytes() != payload:
        OUTPUT.write_bytes(payload)
    print(f"{OUTPUT.name}: {len(parts)} assets, {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
