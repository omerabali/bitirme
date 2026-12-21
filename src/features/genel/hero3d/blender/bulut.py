# ProofCV açılış sahnesi: bulut denizi (Blender / Cycles hacim render'i)
# Kullanım: python3 bulut.py <genişlik> <yükseklik> <örnek> <çıktı kökü> [ızgara kalitesi=1]
# İki resim üretir: <kök>-gunes.png (yalnız güneş) ve <kök>-ortam.png (yalnız gökyüzü ışığı).
# Işıklar ayrı olduğu için renkler ve gün doğumu tarayıcıda ProofCV renkleriyle verilir.
import bpy, sys, time, math
from mathutils import Vector
W,H,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); KOK=sys.argv[4]
KAL=float(sys.argv[5]) if len(sys.argv)>5 else 1.0
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine="CYCLES"; sc.cycles.device="CPU"
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100
sc.cycles.samples=SPP; sc.cycles.use_adaptive_sampling=False
sc.cycles.use_denoising=True
sc.cycles.max_bounces=10; sc.cycles.volume_bounces=10
sc.render.film_transparent=True
sc.view_settings.view_transform="Raw"
w=bpy.data.worlds.new("gok"); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes["Background"]
bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=0.0
if 1:
    l=bpy.data.lights.new("gunes","SUN"); l.energy=3.4; l.angle=math.radians(4); l.color=(1,1,1)
    o=bpy.data.objects.new("gunes",l); sc.collection.objects.link(o)
    o.rotation_euler=(-Vector((0.30,1,0.135)).normalized()).to_track_quat("-Z","Y").to_euler()

# --- yoğunluk alanı: Geometry Nodes ile bir kez ızgaraya yazılır (render sırasında yeniden hesaplanmaz)
g=bpy.data.node_groups.new("bulut","GeometryNodeTree"); g.interface.new_socket("Geometry",in_out="OUTPUT",socket_type="NodeSocketGeometry")
n,L=g.nodes,g.links
P=n.new("GeometryNodeInputPosition").outputs[0]
def M(op,a,b=None,clamp=False):
    x=n.new("ShaderNodeMath"); x.operation=op; x.use_clamp=clamp
    for i,v in enumerate((a,b)):
        if v is None: continue
        if isinstance(v,(int,float)): x.inputs[i].default_value=v
        else: L.new(v,x.inputs[i])
    return x.outputs[0]
def gurultu(scale,detail,rough,dim="3D"):
    x=n.new("ShaderNodeTexNoise"); x.noise_dimensions=dim; x.inputs["Scale"].default_value=scale; x.inputs["Detail"].default_value=detail; x.inputs["Roughness"].default_value=rough
    L.new(P,x.inputs["Vector"]); return x.outputs[0]
def kabarcik(scale,detail,rough,yum):
    x=n.new("ShaderNodeTexVoronoi"); x.feature="SMOOTH_F1"; x.inputs["Scale"].default_value=scale; x.inputs["Smoothness"].default_value=yum
    x.inputs["Detail"].default_value=detail; x.inputs["Roughness"].default_value=rough
    L.new(P,x.inputs["Vector"]); return x.outputs["Distance"]
def esik(v,a,b):
    x=n.new("ShaderNodeMapRange"); x.interpolation_type="SMOOTHSTEP"; x.inputs[1].default_value=a; x.inputs[2].default_value=b
    L.new(v,x.inputs[0]); return x.outputs[0]
s=n.new("ShaderNodeSeparateXYZ"); L.new(P,s.inputs[0]); X,Y,Z=s.outputs
def tepe(cx,cy,rx,ry,b):   # elle yerleştirilen kule bulut
    dx=M("DIVIDE",M("SUBTRACT",X,cx),rx); dy=M("DIVIDE",M("SUBTRACT",Y,cy),ry)
    r=M("ADD",M("MULTIPLY",dx,dx),M("MULTIPLY",dy,dy))
    return M("MULTIPLY",M("SUBTRACT",1.0,esik(r,0.0,1.0)),b)
iri=gurultu(0.045,2,0.5,"2D"); orta=gurultu(0.16,2,0.5,"2D")
h=M("ADD",M("MULTIPLY",iri,3.2),M("MULTIPLY",orta,2.4)); h=M("SUBTRACT",h,0.55)
for t in ((56,92,30,24,8.6),(76,104,26,24,11.5),(33,112,16,16,5.2),(-66,112,40,22,6.4),(-38,128,30,20,4.0)): h=M("ADD",h,tepe(*t))
# kabaran kümeler: büyük ve küçük baloncuklar; küçükler yalnız bazı bölgelerde
h=M("ADD",h,M("MULTIPLY",M("SUBTRACT",0.42,kabarcik(0.15,1.5,0.5,0.6)),3.9))
yama=M("ADD",0.35,M("MULTIPLY",esik(gurultu(0.075,1,0.5,"2D"),0.38,0.62),1.0))
h=M("ADD",h,M("MULTIPLY",M("MULTIPLY",M("SUBTRACT",0.40,kabarcik(0.43,1.6,0.55,0.4)),2.3),yama))
h=M("ADD",h,M("MULTIPLY",M("SUBTRACT",gurultu(1.5,5,0.62),0.5),1.7))
d=M("MULTIPLY",M("SUBTRACT",h,Z),2.4,clamp=True)
BOLGE= (((-27,-5,-1.8),(29,30,7.4),0.11),((-52,30,-1.8),(66,72,8.6),0.2),((-110,72,-1.8),(136,152,17.5),0.36))
vc=n.new("GeometryNodeVolumeCube"); L.new(d,vc.inputs["Density"])
vc.name="izgara"
m=bpy.data.materials.new("bulut"); m.use_nodes=True; mn=m.node_tree.nodes; mL=m.node_tree.links; mn.clear()
out=mn.new("ShaderNodeOutputMaterial"); at=mn.new("ShaderNodeAttribute"); at.attribute_name="density"
mu=mn.new("ShaderNodeMath"); mu.operation="MULTIPLY"; mu.inputs[1].default_value=2.4; mL.new(at.outputs["Fac"],mu.inputs[0])
v=mn.new("ShaderNodeVolumeScatter"); v.inputs["Color"].default_value=(1,1,1,1); v.inputs["Anisotropy"].default_value=0.5
mL.new(mu.outputs[0],v.inputs["Density"]); mL.new(v.outputs[0],out.inputs["Volume"])
sm=n.new("GeometryNodeSetMaterial"); sm.inputs["Material"].default_value=m; L.new(vc.outputs[0],sm.inputs[0])
go=n.new("NodeGroupOutput"); L.new(sm.outputs[0],go.inputs[0])
for a,b,v in BOLGE:
    v=v/KAL
    gg=g.copy(); k=gg.nodes["izgara"].inputs
    k["Min"].default_value=a; k["Max"].default_value=b
    for ax,ad in enumerate("XYZ"): k["Resolution "+ad].default_value=max(2,int((b[ax]-a[ax])/v))
    ob=bpy.data.objects.new("bulut",bpy.data.volumes.new("bulut")); sc.collection.objects.link(ob); ob.data.materials.append(m)
    ob.modifiers.new("gn","NODES").node_group=gg

cam=bpy.data.cameras.new("k"); cam.lens=30/1.12; cam.clip_end=600; ko=bpy.data.objects.new("k",cam); sc.collection.objects.link(ko)
ko.location=(0,-4,6.6); ko.rotation_euler=(math.radians(90+4.2),0,0); sc.camera=ko
r=sc.render; r.image_settings.file_format="PNG"; r.image_settings.color_mode="RGBA"; r.image_settings.color_depth="16"
r.use_persistent_data=True   # ikinci resimde bulut ızgarası yeniden hesaplanmaz
for ad,gunes,ortam,oran,ornek in (("gunes",3.4,0.0,100,SPP),("ortam",0.0,0.8,50,max(8,SPP//2))):
    l.energy=gunes; bg.inputs[1].default_value=ortam
    r.resolution_percentage=oran; sc.cycles.samples=ornek; r.filepath=f"{KOK}-{ad}.png"
    t=time.time(); bpy.ops.render.render(write_still=True); print(ad,round(time.time()-t,1),"sn",flush=True)
