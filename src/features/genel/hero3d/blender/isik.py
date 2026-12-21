# Kâğıdın ışığını Blender'da (Cycles) her kare için noktalara pişirir ve tek bir gri resme dizer.
# Kullanım: python3 isik.py <kareler klasörü> <çıktı.npy> [örnek=96] [kare seçimi: a:b:adım]
# Her kare dört değer taşır: ön/arka yüz × ortam ışığı/güneş. Kâğıt yarı saydam: güneş arkadan geçince parlar.
import bpy, json, math, sys, time
import numpy as np
from mathutils import Vector
K, CIKTI = sys.argv[1], sys.argv[2]
ORNEK = int(sys.argv[3]) if len(sys.argv) > 3 else 96
b = json.load(open(f"{K}/bilgi.json")); N, F = b["nokta"], b["kare"]
P = np.fromfile(f"{K}/noktalar.f32", np.float32).reshape(F, N, 3)
I = np.fromfile(f"{K}/indis.u16", np.uint16).reshape(-1, 3).astype(np.int32)
SEC = range(F) if len(sys.argv) < 5 else range(F)[slice(*[int(x) if x else None for x in sys.argv[4].split(":")])]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = ORNEK
sc.cycles.use_denoising = False; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 4; sc.cycles.transmission_bounces = 4
sc.render.bake.target = "VERTEX_COLORS"; sc.render.use_persistent_data = False

# kâğıt: yansıtan + ışığı geçiren
m = bpy.data.materials.new("kagit"); m.use_nodes = True
n, L = m.node_tree.nodes, m.node_tree.links; n.clear()
d, t = n.new("ShaderNodeBsdfDiffuse"), n.new("ShaderNodeBsdfTranslucent")
d.inputs[0].default_value = t.inputs[0].default_value = (0.96, 0.96, 0.96, 1)
mix = n.new("ShaderNodeMixShader"); mix.inputs[0].default_value = 0.36
o = n.new("ShaderNodeOutputMaterial")
L.new(d.outputs[0], mix.inputs[1]); L.new(t.outputs[0], mix.inputs[2]); L.new(mix.outputs[0], o.inputs[0])

# ortam: yukarıdan ve kameradan yana aydınlık, aşağıda bulutlardan dönen ışık
w = bpy.data.worlds.new("gok"); sc.world = w; w.use_nodes = True
wn, wl = w.node_tree.nodes, w.node_tree.links
geo = wn.new("ShaderNodeTexCoord"); sep = wn.new("ShaderNodeSeparateXYZ"); wl.new(geo.outputs["Generated"], sep.inputs[0])
def M(op, a, c):
    x = wn.new("ShaderNodeMath"); x.operation = op
    for i, v in enumerate((a, c)):
        if isinstance(v, (int, float)): x.inputs[i].default_value = v
        else: wl.new(v, x.inputs[i])
    return x.outputs[0]
X, Y, Z = sep.outputs
yukari = M("MULTIPLY", M("ADD", M("MULTIPLY", Y, 0.5), 0.5), 0.62)
yan = M("MULTIPLY", M("MAXIMUM", M("ADD", M("MULTIPLY", Z, 0.8), M("MULTIPLY", X, -0.6)), 0.0), 0.55)
bg = wn["Background"]; wl.new(M("ADD", M("ADD", yukari, yan), 0.10), bg.inputs[0])

gl = bpy.data.lights.new("gunes", "SUN"); gl.angle = math.radians(7); go = bpy.data.objects.new("gunes", gl); sc.collection.objects.link(go)
go.rotation_euler = (-Vector((0.34, 0.30, -1)).normalized()).to_track_quat("-Z", "Y").to_euler()

nesneler = []
for ters in (False, True):
    me = bpy.data.meshes.new("k"); me.from_pydata(P[0].tolist(), [], (I[:, ::-1] if ters else I).tolist()); me.update()
    me.materials.append(m)
    a = me.color_attributes.new("isik", "FLOAT_COLOR", "POINT"); me.color_attributes.active_color = a
    ob = bpy.data.objects.new("k", me); sc.collection.objects.link(ob); nesneler.append(ob)

EN, BOY, YAN = N // 29, 29, 14
sonuc = np.zeros((F * 4, N), np.float32)
t0 = time.time()
for kare in SEC:
    for yuz, ob in enumerate(nesneler):
        diger = nesneler[1 - yuz]; diger.hide_render = True; ob.hide_render = False
        ob.data.vertices.foreach_set("co", P[kare].ravel()); ob.data.update()
        bpy.context.view_layer.objects.active = ob; ob.select_set(True); diger.select_set(False)
        for isik in (0, 1):
            bg.inputs[1].default_value = 1.0 if isik == 0 else 0.0; gl.energy = 0.0 if isik == 0 else math.pi
            bpy.ops.object.bake(type="COMBINED")
            c = np.empty(N * 4, np.float32); ob.data.color_attributes["isik"].data.foreach_get("color", c)
            sonuc[kare * 4 + yuz * 2 + isik] = c[::4]
print("sure", round(time.time() - t0, 1), "aralik", [round(float(x), 3) for x in np.percentile(sonuc[[k * 4 + j for k in SEC for j in range(4)]], [0, 1, 50, 99, 100])], flush=True)
np.save(CIKTI.replace(".png", ".npy"), sonuc)
