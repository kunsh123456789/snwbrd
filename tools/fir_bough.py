"""Draws the fir branches the trees are made of (src/render/Trees.js): two of them, each from above with snow on it and from
below without. Every needle is modelled. Run: python tools/fir_bough.py [size]   (needs: pip install bpy pillow)
Writes assets/textures/fir.webp: top row snowy tops, bottom row bare undersides; the stem starts at the left edge of each quarter."""
import bpy, math, os, sys
import numpy as np
from PIL import Image
CELL = int(sys.argv[1]) if len(sys.argv) > 1 else 512
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'assets', 'textures', 'fir.webp'); TMP = os.environ.get('TMPDIR', '/tmp')

def mesh(name, verts, faces, mat, smooth=False):
    m = bpy.data.meshes.new(name); m.from_pydata(verts, [], faces); m.update(); o = bpy.data.objects.new(name, m); o.data.materials.append(mat)
    if smooth: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    bpy.context.scene.collection.objects.link(o); return o
def paint(name, color, vary=None, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Specular IOR Level'].default_value = 0.1
    if vary:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 26; r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.35; r.color_ramp.elements[1].position = 0.68
        r.color_ramp.elements[0].color = (*color, 1); r.color_ramp.elements[1].color = (*vary, 1); n.links.new(t.outputs['Fac'], r.inputs['Fac']); n.links.new(r.outputs['Color'], b.inputs['Base Color'])
    return m

def twigs(rng):
    """Stem along x from 0 to 1; side twigs in a flat fan, each with twigs of its own. Returns (start, end, thickness)."""
    out = []; stem = lambda u: np.array([u, 0.018 * math.sin(u * 5 + rng.sx), 0.0]); rng
    for i in range(24): out.append((stem(i / 24), stem((i + 1) / 24), 0.0085 * (1 - i / 26)))
    for i in range(27):
        u = 0.05 + 0.9 * (i / 26) ** 0.92; side = 1 if i % 2 else -1; long = (0.36 * math.sin(math.pi * min(1, u * 0.86 + 0.13)) ** 0.8 + 0.05) * (1 - 0.35 * u) * rng.uniform(0.82, 1.12); a = math.radians(rng.uniform(46, 58) - 14 * u)
        d = np.array([math.cos(a), side * math.sin(a), rng.uniform(-0.12, 0.08)]); at = stem(u); bits = 7
        path = [at + d * long * (k / bits) + np.array([0.05 * long * (k / bits) ** 2, 0, -0.10 * long * (k / bits) ** 2]) for k in range(bits + 1)]
        for k in range(bits): out.append((path[k], path[k + 1], 0.003 * (1 - k / (bits + 1))))
        for k in range(1, bits + 1):
            for s in (-1, 1):
                l = long * 0.27 * (1 - 0.55 * k / bits) * rng.uniform(0.7, 1.2)
                if l < 0.016: continue
                b = a + s * math.radians(rng.uniform(34, 52)); e = np.array([math.cos(b), side * math.sin(b), rng.uniform(-0.2, 0.1)]); out.append((path[k], path[k] + e * l, 0.0014))
    out.append((stem(1), stem(1) + np.array([0.035, 0, 0]), 0.004)); return out

def build(seed):
    rng = np.random.default_rng(seed); 
    class R: pass
    r = R(); r.uniform = rng.uniform; r.sx = rng.uniform(0, 6); all_ = twigs(r); v, f = [], []; wood_v, wood_f = [], []
    for p, q, w in all_:
        d = q - p; l = np.linalg.norm(d); d = d / l; side = np.cross(d, [0, 0, 1]); side /= np.linalg.norm(side); up = np.cross(side, d)
        i = len(wood_v)
        for at in (p, q): wood_v += [at + side * w, at + up * w, at - side * w, at - up * w]
        wood_f += [(i + k, i + (k + 1) % 4, i + 4 + (k + 1) % 4, i + 4 + k) for k in range(4)]
        for k in range(max(3, int(l / 0.00115))): # needles all round, combed forward, fewer beneath
            at = p + d * l * rng.uniform(0, 1); a = rng.uniform(-0.5, math.pi + 0.5); out = side * math.cos(a) + up * math.sin(a) * 0.7; n = d * rng.uniform(0.5, 0.95) + out; n /= np.linalg.norm(n); long = rng.uniform(0.017, 0.03); wide = np.cross(n, rng.normal(size=3)); wide *= 0.0019 / np.linalg.norm(wide)
            i = len(v); v += [at - wide, at + wide, at + n * long * 0.7 + wide * 0.8, at + n * long, at + n * long * 0.7 - wide * 0.8]; f.append((i, i + 1, i + 2, i + 3, i + 4))
    needles = mesh('needles', v, f, NEEDLE); wood = mesh('wood', wood_v, wood_f, WOOD)
    # snow: lumps caught where twigs meet and along their tops, melted into one another
    sv, sf = [], []; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); ball = bpy.context.object; bv = np.array([x.co[:] for x in ball.data.vertices]); bf = [tuple(x.vertices) for x in ball.data.polygons]; bpy.data.objects.remove(ball)
    ph = rng.uniform(0, 6, 4); lay = lambda x, y: 0.5 + 0.5 * math.sin(x * 9 + ph[0] + 2 * math.sin(y * 7 + ph[1])) * math.sin(y * 13 + ph[2] + 1.5 * math.sin(x * 6 + ph[3]))
    for p, q, w in all_:
        l = np.linalg.norm(q - p)
        for k in range(max(1, int(l / 0.011))):
            at = p + (q - p) * rng.uniform(0, 1); edge = abs(at[1]) / 0.34; much = lay(at[0], at[1]) + (0.34 if w > 0.004 else 0.24 if w > 0.0015 else -0.12) - 0.25 * edge
            if much < 0.40: continue
            s = rng.uniform(0.0105, 0.018) * (0.5 + 0.8 * min(much, 1.1)); i = len(sv); sv += list(bv * np.array([s * 1.25, s * 1.05, s * 0.72]) + at + np.array([0, 0, 0.012 + 0.2 * s])); sf += [tuple(i + n for n in t) for t in bf]
    snow = mesh('snow', sv, sf, SNOW, True); m = snow.modifiers.new('melt', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = 0.0042; m.use_smooth_shade = True; m = snow.modifiers.new('soft', 'SMOOTH'); m.iterations = 6; m.factor = 0.6
    return needles, wood, snow

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
NEEDLE = paint('needle', (0.024, 0.066, 0.036), (0.070, 0.125, 0.052)); WOOD = paint('wood', (0.09, 0.05, 0.03)); SNOW = paint('snow', (0.86, 0.885, 0.93))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.8
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 1.0; sun.data.angle = 0.9; sun.rotation_euler = (0.5, 0.35, 0); sc.collection.objects.link(sun)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.08; sc.collection.objects.link(cam); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 4; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = sc.render.resolution_y = CELL; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.file_format = 'PNG'
sheet = np.zeros((CELL * 2, CELL * 2, 4), np.float32)
for i, seed in enumerate((4, 11)):
    parts = build(seed)
    for under in (0, 1):
        parts[2].hide_render = bool(under); cam.location = (0.52, 0, -3 if under else 3); cam.rotation_euler = (math.pi, 0, 0) if under else (0, 0, 0); sun.data.energy = 0 if under else 1.0
        sc.render.filepath = os.path.join(TMP, f'fir{i}{under}.png'); bpy.ops.render.render(write_still=True); a = np.asarray(Image.open(sc.render.filepath)).astype(np.float32) / 255
        if under: a = a[::-1] # so that both sides have the same outline
        sheet[under * CELL:(under + 1) * CELL, i * CELL:(i + 1) * CELL] = a
    for o in parts: bpy.data.objects.remove(o)
# colour spreads out under the transparent parts, or the edges go dark from afar
rgb, al = sheet[..., :3] * sheet[..., 3:], sheet[..., 3:]; full, got = rgb.copy(), al.copy()
for k in range(1, 7):
    r = 2 ** k
    for ax in (0, 1):
        rgb = sum(np.roll(rgb, s, ax) for s in (-r // 2, 0, r // 2)) / 3; al = sum(np.roll(al, s, ax) for s in (-r // 2, 0, r // 2)) / 3
    full += rgb * (1 - got).clip(0) * 1.0; got += al * (1 - got).clip(0)
sheet[..., :3] = np.where(sheet[..., 3:] > 0.98, sheet[..., :3], full / np.maximum(got, 1e-4))
Image.fromarray((sheet.clip(0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT, quality=88, alpha_quality=92, method=6, exact=True); print('wrote', OUT, os.path.getsize(OUT))
