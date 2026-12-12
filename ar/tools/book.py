# Blender script: models the storybook and exports ar/assets/book.glb
# Run:  /Applications/Blender.app/Contents/MacOS/Blender -b -P ar/tools/book.py -- ar/assets/book.glb
# Blender is Z-up; glTF/three is Y-up (blender x, y, z -> three x, z, -y). "Front" (toward the viewer) is blender -y.
# Parts:  base = cover_left + block_left + spine (stay still);  leaf = block_right + cover_right, origin on the spine
# hinge, so three can swing it closed (rotation.z = PI) or open (0).
import bpy, bmesh, math, sys

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "book.glb"
W, D = 0.45, 0.54          # one page: width (spine to fore-edge) and depth
C, P = 0.010, 0.018        # board thickness, page-block thickness
OV = 0.012                 # boards overhang the pages
BULGE = 0.004
PIVOT = C + P + BULGE      # hinge height

bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1)
    return m
M_LEATHER = mat("leather", (0.06, 0.12, 0.09))
M_COVER = mat("cover_front", (0.06, 0.12, 0.09))
M_TOP = mat("paper_top", (0.95, 0.92, 0.85))
M_EDGE = mat("paper_edge", (0.9, 0.86, 0.76))

def top_h(x):
    """height of an open page block's top at distance x from the spine: it dips into the gutter and swells gently"""
    return C + P * (0.4 + 0.6 * (1 - math.exp(-x / 0.045))) + BULGE * math.sin(math.pi * min(x / W, 1))

def page_block(name, side):
    """side = -1 left page, +1 right page; built in the open pose, spine at x = 0"""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    NX, NY = 48, 2
    xs = [W * (i / NX) ** 1.6 for i in range(NX + 1)]   # denser near the gutter where it curves
    ys = [-D / 2 + D * j / NY for j in range(NY + 1)]
    top = [[bm.verts.new((side * x, y, top_h(x))) for y in ys] for x in xs]
    bot = [[bm.verts.new((side * x, y, C)) for y in ys] for x in xs]
    faces = []
    def f(vs, m, smooth):
        if side < 0: vs = vs[::-1]
        fc = bm.faces.new(vs); fc.material_index = m; fc.smooth = smooth; faces.append(fc)
    for i in range(NX):
        for j in range(NY):
            f([top[i][j], top[i + 1][j], top[i + 1][j + 1], top[i][j + 1]], 0, True)      # top
            f([bot[i][j + 1], bot[i + 1][j + 1], bot[i + 1][j], bot[i][j]], 1, False)      # bottom
        f([bot[i][0], bot[i + 1][0], top[i + 1][0], top[i][0]], 1, True)                # front edge
        f([top[i][NY], top[i + 1][NY], bot[i + 1][NY], bot[i][NY]], 1, True)            # back edge
    for j in range(NY):
        f([bot[NX][j], bot[NX][j + 1], top[NX][j + 1], top[NX][j]], 1, False)           # fore-edge
        f([top[0][j], top[0][j + 1], bot[0][j + 1], bot[0][j]], 1, False)               # gutter
    uv = bm.loops.layers.uv.new()
    for fc in bm.faces:
        n = fc.normal
        for l in fc.loops:
            x, y, z = l.vert.co
            if fc.material_index == 0:      # the spread: one texture across both pages
                l[uv].uv = ((x + W) / (2 * W), (y + D / 2) / D)
            elif abs(n.z) > 0.5:
                l[uv].uv = ((x + W) / (2 * W), (y + D / 2) / D)
            elif abs(n.y) > 0.5:            # page lines run along x
                l[uv].uv = ((x + W) / (2 * W), (z - C) / P)
            else:
                l[uv].uv = ((y + D / 2) / D, (z - C) / P)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    me.materials.append(M_TOP); me.materials.append(M_EDGE)
    return ob

def board(name, side, title_below=False):
    """a cover board with softened edges and rounded outer corners, lying under its page block"""
    bm = bmesh.new()
    cw, cd, r = W + OV, D + 2 * OV, 0.016
    # rounded-corner outline: square at the spine, rounded at the fore-edge corners
    pts = [(0, -cd / 2), (cw - r, -cd / 2)]
    for k in range(1, 8): a = -math.pi / 2 + (math.pi / 2) * k / 8; pts.append((cw - r + r * math.cos(a), -cd / 2 + r + r * math.sin(a)))
    pts += [(cw, -cd / 2 + r), (cw, cd / 2 - r)]
    for k in range(1, 8): a = (math.pi / 2) * k / 8; pts.append((cw - r + r * math.cos(a), cd / 2 - r + r * math.sin(a)))
    pts += [(cw - r, cd / 2), (0, cd / 2)]
    lo = [bm.verts.new((side * x, y, 0)) for x, y in pts]
    hi = [bm.verts.new((side * x, y, C)) for x, y in pts]
    order = (lambda v: v) if side > 0 else (lambda v: v[::-1])
    ftop = bm.faces.new(order(hi)); fbot = bm.faces.new(order(lo)[::-1])
    for i in range(len(pts) - 1):
        bm.faces.new(order([lo[i], lo[i + 1], hi[i + 1], hi[i]]))
    bm.faces.new(order([lo[-1], lo[0], hi[0], hi[-1]]))
    bm.normal_update()
    for fc in bm.faces: fc.material_index = 0
    if title_below: fbot.material_index = 1
    uv = bm.loops.layers.uv.new()
    for fc in bm.faces:
        for l in fc.loops:
            x, y, z = l.vert.co
            u = abs(x) / cw
            if fc.material_index == 1: u = 1 - u   # the title reads correctly once the leaf is closed over the book
            l[uv].uv = (u, (y + cd / 2) / cd)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    me.materials.append(M_LEATHER); me.materials.append(M_COVER)
    bev = ob.modifiers.new("soft", "BEVEL"); bev.width = 0.0025; bev.segments = 3; bev.limit_method = "ANGLE"
    return ob

def spine():
    """the rounded spine of the closed book, on the hinge side (it slips away as the book opens)"""
    h = 2 * PIVOT + 0.002
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=h / 2, depth=D + 2 * OV, location=(0, 0, h / 2), rotation=(math.pi / 2, 0, 0))
    ob = bpy.context.active_object; ob.name = "spine"
    bm = bmesh.new(); bm.from_mesh(ob.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
    bm.to_mesh(ob.data); bm.free()
    ob.scale.x = 0.55
    ob.data.materials.append(M_LEATHER)
    for p in ob.data.polygons: p.use_smooth = True
    return ob

base = bpy.data.objects.new("base", None); bpy.context.collection.objects.link(base)
for ob in (board("cover_left", -1), page_block("block_left", -1), spine()):
    ob.parent = base

leaf = bpy.data.objects.new("leaf", None); bpy.context.collection.objects.link(leaf)
leaf.location = (0, 0, PIVOT)
for ob in (board("cover_right", 1, title_below=True), page_block("block_right", 1)):
    ob.parent = leaf
    ob.location.z -= PIVOT  # keep world position; the leaf's origin is the hinge

bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True, export_yup=True,
                          export_materials="EXPORT", export_texcoords=True, export_normals=True)
print("WROTE", OUT, "pivot", PIVOT)
