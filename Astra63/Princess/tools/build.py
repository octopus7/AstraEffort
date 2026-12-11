"""Run with Python 3, NumPy and Pillow. The reference PNG is never loaded."""
from mesh import export
from portrait import make_face
from silk import make_hair
from shading import bake

make_face()
make_hair()
bake()
export('PrincessHead.glb')
