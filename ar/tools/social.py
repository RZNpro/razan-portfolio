# Blender script: the four contact objects of the Gateway, exported to ar/assets/social.glb
# Run:  /Applications/Blender.app/Contents/MacOS/Blender -b -P ar/tools/social.py -- ar/assets/social.glb ar/tools/logos
#   (logos/ holds linkedin.svg and github.svg, the brand marks, 24x24 viewBox)
# Each object is an empty named linkedin / github / email / whatsapp, about 1 unit tall, standing on z = 0, facing -y.
# Blender is Z-up; glTF/three is Y-up. Materials are named so three can retune them: gold, stone, portal, rock, moss,
# crystal, paper, paper_shade, wax, glass, mark_dark.
import bpy, bmesh, math, random, sys, os, addon_utils
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else "social.glb"
LOGOS = args[1] if len(args) > 1 else os.path.join(os.path.dirname(__file__), "logos")
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable("io_curve_svg", default_set=True)

def mat(name, rgb, metal=0.0, rough=0.6, emit=None, strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = strength
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    return m
GOLD = mat("gold", (0.83, 0.62, 0.27), 1.0, 0.28)
STONE = mat("stone", (0.62, 0.6, 0.55), 0.0, 0.85)
PORTAL = mat("portal", (0.45, 0.7, 0.95), 0.0, 0.3, (0.35, 0.62, 0.95), 2.0)
ROCK = mat("rock", (0.35, 0.33, 0.3), 0.0, 0.9)
MOSS = mat("moss", (0.22, 0.38, 0.2), 0.0, 0.95)
CRYSTAL = mat("crystal", (0.72, 0.92, 0.86), 0.1, 0.1, (0.25, 0.6, 0.5), 0.6, 0.88)
PAPER = mat("paper", (0.96, 0.93, 0.86), 0.0, 0.85)
SHADE = mat("paper_shade", (0.88, 0.83, 0.72), 0.0, 0.85)
WAX = mat("wax", (0.5, 0.08, 0.12), 0.0, 0.4)
GLASS = mat("glass", (1.0, 0.86, 0.55), 0.0, 0.2, (1.0, 0.72, 0.3), 2.5, 0.9)
DARK = mat("mark_dark", (0.08, 0.17, 0.12), 0.2, 0.5)

def link(obj, parent):
    bpy.context.collection.objects.link(obj) if obj.name not in bpy.context.collection.objects else None
    obj.parent = parent
    return obj

def mesh_obj(name, bm, material, parent, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    me.materials.append(material)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.parent = parent
    return o

def bevel(o, w=0.01, seg=2):
    m = o.modifiers.new("bevel", "BEVEL"); m.width = w; m.segments = seg; m.limit_method = "ANGLE"
    return o

def root(name):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); return e

def curve2d(name, loops, extrude, material, parent, bev=0.0):
    """closed polygon loops (lists of (x, z)) -> a flat shape standing in the xz plane, extruded along y; inner loops are holes"""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = extrude; cu.bevel_depth = bev; cu.bevel_resolution = 2
    for lp in loops:
        sp = cu.splines.new("POLY"); sp.points.add(len(lp) - 1)
        for p, (x, z) in zip(sp.points, lp): p.co = (x, z, 0, 1)
        sp.use_cyclic_u = True
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    o.rotation_euler = (math.pi / 2, 0, 0)           # curve xy -> world xz, extrusion along y
    o.data.materials.append(material); o.parent = parent
    return o

def arch(w, h, n=40):
    """an arch outline: straight sides up to h - w/2, then a half circle; counter-clockwise"""
    r = w / 2; pts = [(r, 0)]
    for i in range(n + 1):
        a = math.pi * i / n; pts.append((r * math.cos(a), h - r + r * math.sin(a)))
    pts.append((-r, 0)); return pts

def logo(file, size, depth, material, parent, at, bev=0.004):
    """import a brand mark, extrude it into a relief 'size' wide, centred at 'at' (x, y, z), facing -y"""
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(LOGOS, file))
    objs = [o for o in bpy.data.objects if o not in before and o.type == "CURVE"]
    xs = [p.co.x for o in objs for sp in o.data.splines for p in (sp.bezier_points or sp.points)]
    ys = [p.co.y for o in objs for sp in o.data.splines for p in (sp.bezier_points or sp.points)]
    k = size / max(max(xs) - min(xs), max(ys) - min(ys))        # svg units -> metres
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    for o in objs:
        o.data.extrude = depth / 2 / k; o.data.bevel_depth = bev / k; o.data.bevel_resolution = 1; o.data.resolution_u = 5
        o.data.materials.clear(); o.data.materials.append(material)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.convert(target="MESH")
    me = o.data
    for v in me.vertices: v.co = Vector(((v.co.x - cx) * k, (v.co.y - cy) * k, v.co.z * k))
    o.location = (0, 0, 0); o.rotation_euler = (0, 0, 0); o.scale = (1, 1, 1)
    for v in me.vertices: v.co = Vector((v.co.x, -v.co.z, v.co.y))     # svg plane -> xz, relief toward -y
    for c in o.users_collection: c.objects.unlink(o)
    bpy.context.collection.objects.link(o)
    o.parent = parent; o.location = at; o.name = parent.name + "_mark"
    for p in me.polygons: p.use_smooth = False
    return o

def to_mesh_all():
    for o in list(bpy.data.objects):
        if o.type in ("CURVE", "FONT"):
            bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.convert(target="MESH")

# ---------------------------------------------------------------- LinkedIn: a stone arch whose doorway glows, the mark inside
L = root("linkedin")
W_OUT, H_OUT, W_IN, H_IN, T = 0.72, 1.0, 0.52, 0.86, 0.14
curve2d("arch_stone", [arch(W_OUT, H_OUT), arch(W_IN, H_IN)[::-1]], T / 2, STONE, L, 0.012)
# gold trim on the doorway and the outer edge
for nm, (w, h), off in (("trim_in", (W_IN, H_IN), -T / 2 - 0.004), ("trim_out", (W_OUT, H_OUT), -T / 2 - 0.004)):
    cu = bpy.data.curves.new(nm, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.012; cu.bevel_resolution = 3
    sp = cu.splines.new("POLY"); pts = arch(w, h, 48)[1:-1]; sp.points.add(len(pts) - 1)
    for p, (x, z) in zip(sp.points, pts): p.co = (x, off, z, 1)
    o = bpy.data.objects.new(nm, cu); bpy.context.collection.objects.link(o); o.parent = L; cu.materials.append(GOLD)
# keystone
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
for v in bm.verts: v.co = Vector((v.co.x * (0.11 if v.co.z < 0 else 0.15), v.co.y * (T + 0.03), v.co.z * 0.13 + H_OUT - 0.02))
bevel(mesh_obj("keystone", bm, GOLD, L), 0.012)
# the glowing doorway, set back a little
cu = bpy.data.curves.new("door", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
sp = cu.splines.new("POLY"); pts = arch(W_IN, H_IN); sp.points.add(len(pts) - 1)
for p, (x, z) in zip(sp.points, pts): p.co = (x, z, 0, 1)
sp.use_cyclic_u = True
o = bpy.data.objects.new("door", cu); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, 0.02, 0)
cu.materials.append(PORTAL); o.parent = L
# steps
for i, (w, d, z) in enumerate(((0.86, 0.34, 0.0), (0.78, 0.26, 0.05))):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * d - 0.02, v.co.z * 0.05 + z - 0.025))
    bevel(mesh_obj(f"step{i}", bm, STONE, L), 0.01)
for v in L.children: v.location.z += 0.0 if v.name.startswith("step") else 0.05
logo("linkedin.svg", 0.26, 0.04, GOLD, L, (0, -0.05, 0.45), 0.003)

# ---------------------------------------------------------------- GitHub: a crystal cluster on a mossy rock, the mark on a medallion
G = root("github")
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.5)
for v in bm.verts:
    n = v.co.normalized(); v.co = Vector((v.co.x * 1.0, v.co.y * 0.8, v.co.z * 0.42)) * (1 + random.uniform(-0.07, 0.07))
    if v.co.z < 0: v.co.z *= 0.35
rock = mesh_obj("rock", bm, ROCK, G, True); rock.data.materials.append(MOSS); rock.location.z = 0.1
for p in rock.data.polygons:
    if p.normal.z > 0.55: p.material_index = 1
def crystal(h, r, at, tilt):
    bm = bmesh.new(); ring = []
    for k in (0, 1):
        ring.append([bm.verts.new((r * math.cos(a * math.pi / 3), r * math.sin(a * math.pi / 3), k * h * 0.72)) for a in range(6)])
    tip = bm.verts.new((0, 0, h)); bot = bm.verts.new((0, 0, -r))
    for a in range(6):
        b = (a + 1) % 6
        bm.faces.new((ring[0][a], ring[0][b], ring[1][b], ring[1][a])); bm.faces.new((ring[1][a], ring[1][b], tip)); bm.faces.new((ring[0][b], ring[0][a], bot))
    o = mesh_obj("crystal", bm, CRYSTAL, G); o.location = at; o.rotation_euler = tilt; return o
crystal(0.95, 0.1, (0.0, 0.08, 0.22), (0.05, -0.08, 0.2))
crystal(0.66, 0.08, (-0.2, 0.1, 0.2), (0.12, -0.38, 0.6))
crystal(0.58, 0.075, (0.21, 0.12, 0.2), (0.1, 0.36, 1.1))
crystal(0.38, 0.06, (-0.33, -0.02, 0.18), (-0.2, -0.6, 0.3))
crystal(0.32, 0.055, (0.34, 0.0, 0.17), (-0.15, 0.62, 0.9))
# medallion in front
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=0.17, radius2=0.17, depth=0.03)
med = mesh_obj("medallion", bm, DARK, G, True); med.rotation_euler = (math.pi / 2, 0, 0); med.location = (0, -0.3, 0.42)
bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.018, major_segments=64, minor_segments=10, location=(0, -0.3, 0.42), rotation=(math.pi / 2, 0, 0))
ring = bpy.context.active_object; ring.name = "medallion_rim"; ring.data.materials.append(GOLD); ring.parent = G
for p in ring.data.polygons: p.use_smooth = True
logo("github.svg", 0.25, 0.03, GOLD, G, (0, -0.32, 0.42), 0.003)

# ---------------------------------------------------------------- Email: a sealed envelope, standing, an @ pressed in the wax
E = root("email")
EW, EH, ED = 0.9, 0.6, 0.04
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
for v in bm.verts: v.co = Vector((v.co.x * EW, v.co.y * ED, v.co.z * EH + EH / 2 + 0.06))
bevel(mesh_obj("envelope", bm, PAPER, E), 0.012)
# the flap: a shallow pyramid folded over the front, and the two side folds
def tri(name, a, b, c, m):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in (a, b, c)]; bm.faces.new(vs)
    o = mesh_obj(name, bm, m, E); s = o.modifiers.new("solid", "SOLIDIFY"); s.thickness = 0.008; return o
y0 = -ED / 2 - 0.004; top, bot = EH + 0.06, 0.06
tri("fold_l", (-EW / 2, y0, bot), (0, y0 - 0.01, bot + EH * 0.46), (-EW / 2, y0, top), SHADE)
tri("fold_r", (EW / 2, y0, top), (0, y0 - 0.01, bot + EH * 0.46), (EW / 2, y0, bot), SHADE)
tri("fold_b", (-EW / 2, y0 - 0.004, bot), (EW / 2, y0 - 0.004, bot), (0, y0 - 0.014, bot + EH * 0.42), PAPER)
tri("flap", (EW / 2, y0 - 0.008, top), (-EW / 2, y0 - 0.008, top), (0, y0 - 0.03, bot + EH * 0.38), PAPER)
# gold edge line on the flap
cu = bpy.data.curves.new("flap_line", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.006
sp = cu.splines.new("POLY"); sp.points.add(2)
for p, c in zip(sp.points, ((-EW / 2 + 0.03, y0 - 0.02, top - 0.02), (0, y0 - 0.04, bot + EH * 0.42), (EW / 2 - 0.03, y0 - 0.02, top - 0.02))): p.co = (*c, 1)
o = bpy.data.objects.new("flap_line", cu); bpy.context.collection.objects.link(o); o.parent = E; cu.materials.append(GOLD)
# wax seal: a soft irregular disc, a gold ring, an @
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=36, radius1=0.12, radius2=0.105, depth=0.04)
for v in bm.verts:
    a = math.atan2(v.co.y, v.co.x); k = 1 + 0.06 * math.sin(a * 7) + 0.03 * math.sin(a * 13)
    v.co.x *= k; v.co.y *= k
seal = mesh_obj("seal", bm, WAX, E, True); seal.rotation_euler = (math.pi / 2, 0, 0); seal.location = (0, y0 - 0.05, bot + EH * 0.4)
bpy.ops.mesh.primitive_torus_add(major_radius=0.085, minor_radius=0.008, major_segments=48, minor_segments=8, location=(0, y0 - 0.072, bot + EH * 0.4), rotation=(math.pi / 2, 0, 0))
r = bpy.context.active_object; r.name = "seal_ring"; r.data.materials.append(GOLD); r.parent = E
cu = bpy.data.curves.new("at", "FONT"); cu.body = "@"; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.size = 0.15; cu.extrude = 0.008
o = bpy.data.objects.new("at", cu); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0)
o.location = (0, y0 - 0.075, bot + EH * 0.4); cu.materials.append(GOLD); o.parent = E

# ---------------------------------------------------------------- WhatsApp: a hexagonal lantern, warm glass, the mark on its front
Wt = root("whatsapp")
R, GH = 0.22, 0.5
def hexprism(name, r, h, z, m, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r2 if r2 is not None else r, depth=h)
    o = mesh_obj(name, bm, m, Wt); o.location.z = z; o.rotation_euler.z = math.pi / 6; return o
hexprism("glass", R * 0.96, GH, 0.1 + GH / 2, GLASS)
bevel(hexprism("base", R * 1.18, 0.07, 0.065, GOLD), 0.01)
bevel(hexprism("foot", R * 0.9, 0.06, 0.0 + 0.03, GOLD), 0.01)
bevel(hexprism("rim", R * 1.12, 0.04, 0.1 + GH + 0.02, GOLD), 0.008)
hexprism("roof", R * 1.12, 0.22, 0.1 + GH + 0.15, GOLD, 0.03)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.04, segments=20, ring_count=12, location=(0, 0, 0.1 + GH + 0.29))
f = bpy.context.active_object; f.name = "finial"; f.data.materials.append(GOLD); f.parent = Wt
bpy.ops.mesh.primitive_torus_add(major_radius=0.07, minor_radius=0.012, major_segments=40, minor_segments=8, location=(0, 0, 0.1 + GH + 0.38), rotation=(math.pi / 2, 0, 0))
h = bpy.context.active_object; h.name = "handle"; h.data.materials.append(GOLD); h.parent = Wt
for o in (f, h):
    for p in o.data.polygons: p.use_smooth = True
for a in range(6):                                   # corner posts
    ang = a * math.pi / 3 + math.pi / 6
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=0.016, radius2=0.016, depth=GH)
    o = mesh_obj(f"post{a}", bm, GOLD, Wt, True); o.location = (R * math.cos(ang), R * math.sin(ang), 0.1 + GH / 2)
# the WhatsApp mark: a speech bubble ring with its tail, and the handset inside, built as 2D shapes on the front pane
def circle(r, n=56, cx=0, cz=0, a0=0, a1=2 * math.pi):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cz + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
ro, ri = 0.115, 0.093
outer = circle(ro, 60, 0, 0, math.radians(-118), math.radians(212))
outer += [(-0.115, -0.122)]                          # the tail at lower left
inner = circle(ri, 60, 0, 0, math.radians(-118), math.radians(212))[::-1] + [(-0.085, -0.09)]
mark = root("wa_mark"); mark.parent = Wt
front_y = -R * 0.96 * math.cos(math.pi / 6) - 0.012
curve2d("wa_bubble", [outer, inner], 0.012, GOLD, mark)
handset = [(-0.055, 0.045), (-0.035, 0.062), (-0.018, 0.05), (-0.03, 0.018), (-0.018, 0.0), (0.0, -0.018), (0.018, -0.03),
           (0.05, -0.018), (0.062, -0.035), (0.045, -0.055), (0.02, -0.062), (-0.02, -0.045), (-0.045, -0.02), (-0.062, 0.02)]
curve2d("wa_phone", [handset], 0.012, GOLD, mark, 0.004)
mark.location = (0, front_y, 0.1 + GH / 2)

# ---------------------------------------------------------------- tidy up and export
to_mesh_all()
for o in bpy.data.objects:
    if o.type == "MESH":
        for p in o.data.polygons:
            if o.name in ("rock",) or o.name.startswith(("medallion", "seal", "finial", "handle", "post")): p.use_smooth = True
# lay the four side by side for a preview render; three repositions them by name
for i, e in enumerate((L, G, E, Wt)): e.location.x = (i - 1.5) * 1.3
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True, export_yup=True, export_extras=False)
print("exported", OUT)
