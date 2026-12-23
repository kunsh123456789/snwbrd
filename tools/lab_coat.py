"""Lily's lab coat: sewn as a real one is, slipped off her shoulders, and let fall over her and her stool by Blender's cloth simulation.

    python tools/lab_coat.py [look.png]     from lily_lab.blend; writes assets/models/lily_coat.json, and pictures of it if asked   (needs: pip install bpy)

The game (src/lab/Coat.js) goes on from there with the same cloth: the same points, sewn the same way, hanging from the same places on her arms.
Everything in the file is in her own space, y up and +z the way she faces, as the game has it.
"""
import bpy, bmesh, json, math, os, sys
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__)); MODELS = os.path.join(HERE, '..', 'assets', 'models')
SEAT = (.28, .19, .58)                                   # the stool, half its sides and its height: SEAT in src/lab/LabGuide.js
FRONT, BACK, YOKE, SKIRT = 7, 20, 8, 27                  # cells across a front, across the back, up the armhole, and from the hem to the armhole
HEM, PIT, WAIST, NECK = .44, 1.235, 1.02, .118                       # m off the floor, when it is worn as it should be
SLIP, CUFF = .150, .215                                  # m down her upper arm from the shoulder that it hangs, and down her forearm that the cuffs are
SLEEVE = 19                                              # rows
mixed = lambda a, b, k: a + (b - a) * k
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))

# ------------------------------------------------------------------ the pattern
COLS = 2 * FRONT + BACK; L, R = FRONT, FRONT + BACK      # columns run from the edge of her left front round the back to the edge of her right front; L and R are the side seams
class Coat:
    def __init__(c):
        c.flat, c.kind, c.faces, c.quads = [], [], [], []             # `flat`: how it is cut, worn in the pose she is modelled in. `kind`: ('body', row, column) or ('sleeve', side, row, i)
        c.at = {}
        for r in range(SKIRT + 1):
            for i in range(COLS + 1): c.point(('body', r, i), c.skirt(r, i))
        for r in range(1, YOKE + 1):                     # above the armholes: two fronts and a back, sewn along the shoulders
            for i in range(COLS + 1):
                for half in ('f', 'b'):
                    if (half == 'f') != (i < L or i > R) and i not in (L, R): continue
                    if r == YOKE and half == 'b' and (i <= 2 * FRONT or i >= COLS - 2 * FRONT): continue  # ... those are the fronts' too
                    c.point((half, r, i), c.yoke(r, i, half))
        def body(r, i, half): 
            if r <= SKIRT: return c.at['body', r, i]
            r -= SKIRT
            if r == YOKE and half == 'b':
                if i <= 2 * FRONT: return c.at['f', r, 2 * FRONT - i]
                if i >= COLS - 2 * FRONT: return c.at['f', r, 2 * (COLS - FRONT) - i]
            return c.at[half, r, i]
        for r in range(SKIRT + YOKE):
            for i in range(COLS):
                half = 'f' if i < L or i >= R else 'b'
                c.quad(body(r, i, half), body(r, i + 1, half), body(r + 1, i + 1, half), body(r + 1, i, half), (r + i) % 2)
        c.body = body; c.loops = {}
        for s, side in ((1, L), (-1, R)):                # round the armhole: from the armpit up the front, over the shoulder, and down the back
            loop = [body(SKIRT, side, 'f')] + [body(SKIRT + r, side, 'f') for r in range(1, YOKE + 1)] + [body(SKIRT + r, side, 'b') for r in range(YOKE - 1, 0, -1)]
            c.loops[s] = rows = [loop]; n = len(loop)
            for j in range(1, SLEEVE + 1):
                rows.append([c.point(('sleeve', s, j, i), c.tube(s, j / SLEEVE, i / n)) for i in range(n)])
            for j in range(SLEEVE):
                for i in range(n):
                    a, b, d, e = rows[j][i], rows[j][(i + 1) % n], rows[j + 1][(i + 1) % n], rows[j + 1][i]
                    c.quad(*((a, b, d, e) if s < 0 else (b, a, e, d)), (i + j) % 2)
    def point(c, key, p): c.at[key] = len(c.flat); c.kind.append(key); c.flat.append(Vector(p)); return len(c.flat) - 1
    def quad(c, a, b, d, e, k): c.quads.append((a, b, d, e)); c.faces += [(a, b, d), (a, d, e)] if k else [(a, b, e), (b, d, e)]
    def way(c, i):                                       # round her: 0 her front, + to her left
        return (mixed(.02, .5, i / FRONT) if i <= L else mixed(.5, 1.5, (i - L) / BACK) if i <= R else mixed(1.5, 1.98, (i - R) / FRONT)) * math.pi
    def skirt(c, r, i):
        z = mixed(HEM, PIT, r / SKIRT); a = c.way(i); k = smooth(WAIST, HEM, z) if z < WAIST else 0; up = smooth(WAIST, PIT, z)
        w, d = .178 + .075 * k + .017 * up, .128 + .080 * k + .012 * up
        return (w * math.sin(a), -d * math.cos(a), z)
    def yoke(c, r, i, half):                             # cut wide and low round the neck: worn like this there is no room for the rest of it
        k = r / YOKE; s = 1 if i <= COLS / 2 else -1; m = i if s > 0 else COLS - i; arm = .188 - .010 * math.sin(math.pi * k); neck = mixed(.004, NECK, k ** .8)
        if half == 'f': x = mixed(neck, arm, m / FRONT)
        else: j = (m - FRONT) / (BACK / 2); x = mixed(arm * (1 - j), mixed(arm, NECK, j / .7) if j < .7 else NECK * (1 - (j - .7) / .3), k)
        top = PIT + .085 + .115 * smooth(.09, .185, x); z = mixed(PIT, top, k); up = min(1, (z - PIT) / .205); out = math.sqrt(max(0, 1 - up ** 2.2))
        return (s * x, (-.128 if half == 'f' else .128) * out * mixed(1, .55 + .45 * (1 - (x / .19) ** 2), .8) + .006, z)
    def tube(c, s, t, u):                                # u from the armpit up the front and down the back
        a = 2 * math.pi * u; x = mixed(.188, .735, t); r = mixed(.098, .064, t ** .7); z = mixed(1.345, 1.385, smooth(0, .3, t))
        return (s * x, -r * math.sin(a), z - r * 1.05 * math.cos(a))

# ------------------------------------------------------------------ on her, sitting
def where(rig, bone): m = rig.matrix_world; b = rig.pose.bones[bone]; return m @ b.head, m @ b.tail
def dress(c, rig):
    """Where each point is when it is let go, and what hangs from her arms."""
    at, pins = [None] * len(c.flat), {}
    chest = rig.matrix_world @ rig.pose.bones['chest'].matrix; rings = {}
    for s, side in ((1, 'L'), (-1, 'R')):
        sh, el = where(rig, f'upper_arm.{side}'); _, wr = where(rig, f'forearm.{side}'); ab = (el - sh).length
        def on(d, sh=sh, el=el, wr=wr, ab=ab): return (sh.lerp(el, d / ab), (el - sh).normalized()) if d < ab else (el.lerp(wr, (d - ab) / (wr - el).length), (wr - el).normalized())
        n = len(c.loops[s][0])
        for j, row in enumerate(c.loops[s]):
            t = j / SLEEVE; mid, axis = on(mixed(SLIP, ab + CUFF, t)); r = mixed(.070, .051, t); wave = 1 + .10 * math.sin(j * 2.4 + s)
            fwd = Vector((0, -1, 0)); fwd = (fwd - axis * fwd.dot(axis)).normalized(); out = Vector((s, 0, 0)); out = (out - axis * out.dot(axis)); out = (out - fwd * out.dot(fwd)).normalized()
            for i, v in enumerate(row):
                a = 2 * math.pi * i / n; at[v] = mid + (fwd * math.sin(a) - out * math.cos(a)) * r * wave + axis * .012 * math.cos(a) * (1 - t)
                if j in (0, 1): # it hangs from the outside of her arm
                    if math.cos(a) < .35 - j: pins[v] = 1
                if j >= SLEEVE - 1: pins[v] = 1
        rings[s] = [at[v] for v in c.loops[s][0]]
    hips = where(rig, 'hips')[0]
    for v, k in enumerate(c.kind):
        if at[v] or k[0] == 'sleeve': continue
        half, r, i = k; row = r if half == 'body' else SKIRT + r
        a = c.way(i); m = i if i <= COLS / 2 else COLS - i; s = 1 if i <= COLS / 2 else -1
        # the back sags from arm to arm; the fronts fall outside her legs
        top = 1.0; z = top - (SKIRT - row) * .0262 if row <= SKIRT else top + (row - SKIRT) * .012
        w = mixed(.185, .235, smooth(1, .7, z)); d = mixed(.150, .215, smooth(1.0, .7, z))
        ang = mixed(1.15, math.pi, m / (COLS / 2)); p = Vector((s * w * math.sin(ang), -d * math.cos(ang) + .03, z))
        if m <= FRONT: p = Vector((s * mixed(.150, w, m / FRONT), mixed(-.165, -.02, m / FRONT), z))
        if z < SEAT[2] + .03:                            # and what is long lies back over the seat, and off it
            left = SEAT[2] + .03 - z; p.z = SEAT[2] + .03; go = Vector((s * .25 * math.sin(ang), 1, 0)).normalized() if m > FRONT else Vector((s * .9, -.35, 0)).normalized()
            room = min((SEAT[1] + .03 - p.y) / go.y if go.y > 0 else 9, (SEAT[0] + .03 - abs(p.x)) / abs(go.x) if go.x else 9); room = max(0, room); p += go * min(left, room); p.z -= max(0, left - room)
        if half != 'body':                               # up to the armholes
            ring = rings[s]; e = ring[r] if half == 'f' else ring[(2 * YOKE - r) % len(ring)]; k_ = 1 - min(1, abs(m - FRONT) / (FRONT if half == 'f' else BACK / 2)); q = Vector((p.x, p.y, p.z)); p = q.lerp(e, smooth(0, 1, k_))
        at[v] = p
    return at, pins

def solid(name, verts, faces, thick=.002, friction=25):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.modifiers.new('Collision', 'COLLISION'); o.collision.thickness_outer = thick; o.collision.thickness_inner = .02; o.collision.cloth_friction = friction; o.collision.damping = .6; return o

def fall(c, start, pins, body, frames=85):
    """Let it go. Returns where it came to rest."""
    sc = bpy.context.scene
    me = bpy.data.meshes.new('CLOTH'); me.from_pydata([tuple(p) for p in start], [], c.faces); o = bpy.data.objects.new('CLOTH', me); sc.collection.objects.link(o)
    o.shape_key_add(name='Basis'); cut = o.shape_key_add(name='cut'); cut.value = 0
    for i, p in enumerate(c.flat): cut.data[i].co = p
    g = o.vertex_groups.new(name='pin')
    for v, w in pins.items(): g.add([v], w, 'REPLACE')
    m = o.modifiers.new('Cloth', 'CLOTH'); q, k = m.settings, m.collision_settings
    q.quality = 10; q.mass = .22; q.air_damping = 1.6; q.tension_stiffness = q.compression_stiffness = 22; q.shear_stiffness = 8; q.bending_stiffness = 5; q.tension_damping = q.compression_damping = q.shear_damping = 8; q.bending_damping = 2
    q.vertex_group_mass = 'pin'; q.pin_stiffness = 1; q.rest_shape_key = cut; q.time_scale = 1
    k.collision_quality = 5; k.distance_min = .007; k.use_self_collision = True; k.self_distance_min = .008; k.self_friction = 8
    m.point_cache.frame_start = 1; m.point_cache.frame_end = frames; sc.frame_start = 1; sc.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); out = [v.co.copy() for v in e.data.vertices]
    bpy.data.objects.remove(o); return out

def pose(rig, action, frame=1):
    a = bpy.data.actions[action]; rig.data.pose_position = 'POSE'; rig.animation_data.action = a; rig.animation_data.action_slot = a.slots[0]; bpy.context.scene.frame_set(frame); bpy.context.view_layer.update()

def body_of(names):
    """Her body as she sits, as something that does not move."""
    dg = bpy.context.evaluated_depsgraph_get(); vs, fs = [], []
    for n in names:
        o = bpy.data.objects[n]; e = o.evaluated_get(dg); me = e.to_mesh(); b = len(vs); vs += [tuple(o.matrix_world @ v.co) for v in me.vertices]; fs += [tuple(b + i for i in p.vertices) for p in me.polygons]; e.to_mesh_clear()
    return vs, fs

def stool():
    x, y, z = SEAT; b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
    for v in b.verts: v.co = Vector((v.co.x * 2 * x, v.co.y * 2 * y, z - .045 + v.co.z * .09))
    bmesh.ops.bevel(b, geom=list(b.edges), offset=.02, segments=3, affect='EDGES'); vs = [tuple(v.co) for v in b.verts]; fs = [tuple(v.index for v in f.verts) for f in b.faces]; b.free(); return vs, fs

def look(path, c, shapes):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.render.resolution_x = sc.render.resolution_y = 520; sc.frame_set(1)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .65, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
    s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 2.5; sc.collection.objects.link(s)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 55
    m = bpy.data.materials.new('white'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.85, .85, .82, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .9
    for n, pts in enumerate(shapes):
        me = bpy.data.meshes.new('X'); me.from_pydata([tuple(p) for p in pts], [], c.faces); me.materials.append(m); o = bpy.data.objects.new('X', me); sc.collection.objects.link(o)
        for i, p in enumerate(((1.7, -2.0, 1.3), (-2.3, 1.1, 1.2), (.3, 2.6, 1.3), (2.4, 1.0, 1.0))):
            s.rotation_euler = (.9, 0, .7 if i < 1 else 2.7); cam.location = p; cam.rotation_euler = (Vector((0, 0, .72)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{path}_{n}_{i}.png'; bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(o)

# ------------------------------------------------------------------ what is sewn on: every point of it is a mix of four of the coat's own, lifted off it
WHITE, SHADE, INK, RED, BLUE, CARD = 'e6e4df', 'c4c3c5', '26303a', 'd9693a', '2f6fb0', 'f6f3ea'
def ease(c, pts, pins, times=8):
    """The sharpest creases out of it, as if it had been worn a while."""
    near = [set() for _ in pts]
    for f in c.faces:
        for i in range(3): near[f[i]].add(f[i - 1]); near[f[i - 1]].add(f[i])
    high = [k[0] in 'fb' and k[0] != 'body' for k in c.kind]                                # most of all round her neck, where there is far more of it than there is room for
    for t in range(times): pts = [p if i in pins or (t > 2 and not high[i]) else p.lerp(sum((pts[j] for j in near[i]), Vector()) / len(near[i]), .45) for i, p in enumerate(pts)]
    return pts
def trims(c):
    out = []; top = SKIRT + YOKE
    def spot(r, i, half, lift):                          # a place on the coat between its rows and columns; off its edge too
        r0, i0 = max(0, min(top - 1, math.floor(r))), max(0, min(COLS - 1, math.floor(i)))
        if half == 'f': i0 = min(i0, L - 1) if i <= COLS / 2 else max(i0, R)
        a, b = r - r0, i - i0; ids = [c.body(r0, i0, half), c.body(r0, i0 + 1, half), c.body(r0 + 1, i0, half), c.body(r0 + 1, i0 + 1, half)]
        return [*ids, round((1 - a) * (1 - b), 3), round((1 - a) * b, 3), round(a * (1 - b), 3), round(a * b, 3), round(lift, 4)]
    def sheet(rows, col, stiff=False):
        n = len(rows[0]); v = [p for row in rows for p in row]; f = []
        for j in range(len(rows) - 1):
            for i in range(n - 1): a = j * n + i; f += [(a, a + 1, a + n + 1), (a, a + n + 1, a + n)]
        out.append(dict(c=col, v=v, f=f, **({'w': n} if stiff else {})))
    def panel(r0, r1, i0, i1, lift, col, half='f', nr=5, ni=5):
        rs = [r0] + [mixed(r0, r1, k / (nr - 1)) for k in range(nr)] + [r1]; is_ = [i0] + [mixed(i0, i1, k / (ni - 1)) for k in range(ni)] + [i1]
        sheet([[spot(r, i, half, -.001 if j in (0, len(rs) - 1) or k in (0, len(is_) - 1) else lift) for k, i in enumerate(is_)] for j, r in enumerate(rs)], col)
    for flip in (0, 1):
        col = (lambda m: COLS - m) if flip else (lambda m: m)
        panel(8, 14.5, col(1.6), col(6.2), .007, WHITE, nr=6); panel(13.4, 15, col(1.5), col(6.3), .011, SHADE, nr=3)       # hip pockets
        for r in (7, 11, 15): panel(r, r + .5, col(.35), col(.72), .010, INK if not flip else SHADE, nr=2, ni=2)
    panel(12.5, 16.6, 2.6, 2.9, .015, RED, nr=3, ni=2); panel(12.5, 16.3, 3.3, 3.6, .015, BLUE, nr=3, ni=2)                  # pens
    panel(17.5, 19, COLS - 5.6, COLS - 2.6, .010, CARD, nr=3, ni=3); panel(18.6, 19.1, COLS - 5.6, COLS - 2.6, .012, RED, nr=2, ni=3)   # her name
    panel(17, 18.4, L + 5, R - 5, .007, SHADE, half='b', nr=3, ni=9)                     # and a belt across the back
    # the collar and the lapels are one long flap, turned over all along the opening: up her left front, round her neck, down her right
    def flap(r, i, half, dr, di, wide):                  # (dr, di): which way it lies, in cells
        return [spot(r, i, half, -.003), spot(r - dr * .25, i - di * .25, half, .008), spot(r + dr * .1, i + di * .1, half, .019), spot(r + dr * wide * .5, i + di * wide * .5, half, .019), spot(r + dr * wide, i + di * wide, half, .014), spot(r + dr * wide * .97, i + di * wide * .97, half, .003)]
    def cells(r): return .029 / max(.008, (c.flat[c.body(r, 1, 'f')] - c.flat[c.body(r, 0, 'f')]).length)
    left = [flap(r, 0, 'f', 0, cells(r), w) for r, w in ((17, .15), (19, .8), (21, 1.5), (23, 2.1), (25, 2.7), (27, 3.1), (28, 2.2), (29, 2.5), (31, 2.4), (33, 2.3))]
    neck = [flap(top, i, 'b', -1, 0, 4.2) for i in range(2 * FRONT, COLS - 2 * FRONT + 1)]
    corner = [flap(top, .0, 'f', -.7, cells(top) * .7, 2.4)]; corner2 = [flap(top, COLS, 'f', -.7, -cells(top) * .7, 2.4)]
    right = [flap(r, COLS, 'f', 0, -cells(r), w) for r, w in ((33, 2.3), (31, 2.4), (29, 2.5), (28, 2.2), (27, 3.1), (25, 2.7), (23, 2.1), (21, 1.5), (19, .8), (17, .15))]
    sheet(left + corner + neck + corner2 + right, SHADE, stiff=True)
    for s in (1, -1):                                    # cuffs turned back
        rows = c.loops[s]; n = len(rows[0])
        def round_(j, lift): a = min(SLEEVE - 1, math.floor(j)); k = j - a; return [[rows[a][i % n], rows[a + 1][i % n], 0, 0, round(1 - k, 3), round(k, 3), 0, 0, lift] for i in range(n + 1)]
        q = [round_(j, l) for j, l in ((SLEEVE, -.012), (SLEEVE + .15, .002), (SLEEVE, .009), (SLEEVE - 1.2, .011), (SLEEVE - 2.6, .010), (SLEEVE - 2.6, .001))]; sheet(q, SHADE)
    return out

def write(c, at, pins, path):
    """In the game's own axes, in tenths of a millimetre."""
    g = lambda ps: [round(n * 1e4) for p in ps for n in (p.x, p.z, -p.y)]
    kind = [k[0] if k[0] != 'sleeve' else ('L' if k[1] > 0 else 'R') for k in c.kind]
    row = [k[1] / (SKIRT + YOKE) if k[0] == 'body' else (SKIRT + k[1]) / (SKIRT + YOKE) if k[0] in 'fb' else k[2] / SLEEVE for k in c.kind]
    json.dump(dict(at=g(at), cut=g(c.flat), kind=''.join({'body': 'b', 'f': 'b', 'b': 'b'}.get(k, k) for k in kind), row=[round(r, 3) for r in row], quads=[q for f in c.quads for q in f], armholes=[c.loops[1][0], c.loops[-1][0]],
                   pins=sorted(pins), trims=trims(c)), open(path, 'w'), separators=(',', ':')); print('wrote', os.path.getsize(path) // 1024, 'KB')

BODY = ['TOP', 'TOP_shoulders', 'TOP_sleeves', 'SHORTS', 'SHORTS_legs', 'LEGS', 'SKIN_chest', 'GLOVES', 'SOCKS']
if __name__ == '__main__':
    import time
    bpy.ops.wm.open_mainfile(filepath=os.path.join(MODELS, 'lily_lab.blend')); rig = bpy.data.objects['CHAR_rider_rig']
    for n in ('COAT', 'COAT_collar', 'COAT_web', 'BOARD_snowboard'):
        if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
    c = Coat(); print('points', len(c.flat), 'faces', len(c.faces))
    pose(rig, 'LabIdle'); start, pins = dress(c, rig); her = body_of(BODY); t = time.time()
    a = solid('HER', *her); b = solid('STOOL', *stool())
    out = ease(c, fall(c, start, pins, None), pins); print('fell in', round(time.time() - t, 1), 's')
    write(c, out, pins, os.path.join(MODELS, 'lily_coat.json')); bpy.data.objects.remove(a)
    if len(sys.argv) > 1:
        if 'COAT_sleeves' in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects['COAT_sleeves'])
        look(sys.argv[1], c, [out])
