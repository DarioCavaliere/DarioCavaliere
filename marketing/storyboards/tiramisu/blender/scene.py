# Tiramisù test shot: a slice pops onto a plate, then cocoa snows down on it. Watercolour look via Shader to RGB.
import bpy, math, sys
from mathutils import Vector
OUT=sys.argv[sys.argv.index('--')+1]; RES=int(sys.argv[sys.argv.index('--')+2])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='BLENDER_EEVEE'; S.eevee.taa_render_samples=12
S.render.resolution_x=RES; S.render.resolution_y=RES*16//9; S.render.fps=24; S.frame_start=1; S.frame_end=48
S.view_settings.view_transform='Standard'; S.view_settings.look='None'
def hexc(h,a=1):
    h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255)**2.2) for i in (0,2,4))+(a,)
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=hexc('faf5f1'); W.node_tree.nodes['Background'].inputs[1].default_value=.12
def wc(name, base, shade, light=None, noise=0.12, edge=0.18, nscale=4):
    """watercolour-ish: light -> bands -> colour, plus pigment noise and darker edges"""
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; N.clear()
    o=N.new('ShaderNodeOutputMaterial'); d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(1,1,1,1)
    rgb=N.new('ShaderNodeShaderToRGB'); L.new(d.outputs[0],rgb.inputs[0])
    bw=N.new('ShaderNodeRGBToBW'); L.new(rgb.outputs[0],bw.inputs[0])
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=nscale; nz.inputs['Detail'].default_value=8; nz.inputs['Roughness'].default_value=.65
    tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],nz.inputs['Vector'])
    # wobble the light value with noise so the shading bands have ragged, painted edges
    mx=N.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; L.new(nz.outputs['Fac'],mx.inputs[0]); mx.inputs[1].default_value=.12; L.new(bw.outputs[0],mx.inputs[2])
    sub=N.new('ShaderNodeMath'); sub.operation='SUBTRACT'; L.new(mx.outputs[0],sub.inputs[0]); sub.inputs[1].default_value=.17
    cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation='EASE'; e=cr.color_ramp.elements
    e[0].position=.12; e[0].color=hexc(shade); e[1].position=.42; e[1].color=hexc(base)
    if light: x=e.new(.75); x.color=hexc(light)
    L.new(sub.outputs[0],cr.inputs[0])
    # pigment variation
    nz2=N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value=nscale*2.5; nz2.inputs['Detail'].default_value=10; L.new(tc.outputs['Object'],nz2.inputs['Vector'])
    mc=N.new('ShaderNodeMix'); mc.data_type='RGBA'; mc.blend_type='OVERLAY'; mc.inputs['Factor'].default_value=noise
    L.new(cr.outputs[0],mc.inputs[6]); L.new(nz2.outputs['Color'],mc.inputs[7])
    # darker pigment at the silhouette, like paint pooling at a wash's edge
    lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.25
    me=N.new('ShaderNodeMix'); me.data_type='RGBA'; me.blend_type='MULTIPLY'
    fm=N.new('ShaderNodeMath'); fm.operation='MULTIPLY'; L.new(lw.outputs['Facing'],fm.inputs[0]); fm.inputs[1].default_value=edge
    L.new(fm.outputs[0],me.inputs['Factor']); L.new(mc.outputs[2],me.inputs[6]); me.inputs[7].default_value=hexc(shade)
    em=N.new('ShaderNodeEmission'); L.new(me.outputs[2],em.inputs[0]); L.new(em.outputs[0],o.inputs[0]); return m
M=dict(
 floor=wc('floor','faf5f1','d9ccf3',noise=.05,edge=0,nscale=1.5),
 plate=wc('plate','fffdf8','cfc2f2',noise=.06,edge=.25),
 biscuit=wc('biscuit','c98a4b','7d4f2c','e2b07a',noise=.16),
 cream=wc('cream','f7ecd6','d8c0a0','fffaf0',noise=.1,edge=.12),
 cocoa=wc('cocoa','6b4028','3b2214',noise=.22,edge=.1,nscale=9),
 dust=wc('dust','7a4b2c','4a2a18',noise=0,edge=0),
 sieve=wc('sieve','b9b3c9','6f6787','e9e5f3',noise=.1,edge=.3),
 spoon=wc('spoon','c9b8f7','8f78d8','ece4ff',noise=.08),
)
def obj(o,mat):
    o.data.materials.append(M[mat]); return o
# floor (catches the soft lilac shadow)
bpy.ops.mesh.primitive_plane_add(size=40); obj(bpy.context.object,'floor')
# plate: a flattened, bevelled cylinder with a raised rim
bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=2.0,depth=.12,location=(0,0,.06)); p=obj(bpy.context.object,'plate')
b=p.modifiers.new('b','BEVEL'); b.width=.05; b.segments=4
bpy.ops.mesh.primitive_torus_add(major_radius=1.95,minor_radius=.09,major_segments=96,location=(0,0,.14)); obj(bpy.context.object,'plate'); bpy.context.object.scale.z=.6
# the slice: biscuit / cream / biscuit / cream / cocoa, parented to one empty so it can pop in
bpy.ops.object.empty_add(location=(0,0,.12)); root=bpy.context.object
layers=[('biscuit',.32),('cream',.30),('biscuit',.32),('cream',.34),('cocoa',.06)]
z=0
for mat,h in layers:
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,z+h/2)); c=bpy.context.object; c.scale=(1.55,1.15,h)
    bpy.ops.object.transform_apply(scale=True); obj(c,mat)
    bv=c.modifiers.new('b','BEVEL'); bv.width=.05 if mat!='cocoa' else .03; bv.segments=3
    # a little lumpiness so it doesn't look like a box
    c.modifiers.new('s','SUBSURF').levels=2; d=c.modifiers.new('d','DISPLACE'); t=bpy.data.textures.new('t'+mat,'CLOUDS'); t.noise_scale=.35; d.texture=t; d.strength=.035 if mat!='cocoa' else .05
    c.parent=root; c.location.z+=0; z+=h
# pop-in with a little overshoot (frames 1-12)
root.scale=(0.001,)*3; root.keyframe_insert('scale',frame=1)
root.scale=(1.12,)*3; root.keyframe_insert('scale',frame=8)
root.scale=(0.97,)*3; root.keyframe_insert('scale',frame=11)
root.scale=(1,)*3; root.keyframe_insert('scale',frame=14)
root.rotation_euler.z=math.radians(-16)
# spoon: a bowl (squashed sphere) and a handle
bpy.ops.mesh.primitive_uv_sphere_add(radius=.32,location=(1.05,-1.25,.2)); s=obj(bpy.context.object,'spoon'); s.scale=(1,.72,.28)
bpy.ops.mesh.primitive_cylinder_add(radius=.06,depth=1.7,location=(1.75,-1.75,.24),rotation=(0,math.radians(90),math.radians(-35))); obj(bpy.context.object,'spoon')
# cocoa dust: a particle emitter above the slice, falling from frame 14
bpy.ops.mesh.primitive_uv_sphere_add(radius=.011,segments=6,ring_count=4,location=(0,0,-5)); dust=obj(bpy.context.object,'dust')
bpy.ops.mesh.primitive_circle_add(radius=.5,fill_type='NGON',location=(0,-.05,2.75)); em=bpy.context.object; em.show_instancer_for_render=False
ps=em.modifiers.new('p','PARTICLE_SYSTEM').particle_system.settings
ps.count=4200; ps.frame_start=10; ps.frame_end=40; ps.lifetime=60; ps.normal_factor=0; ps.render_type='OBJECT'; ps.instance_object=dust
ps.particle_size=1; ps.size_random=.8; ps.factor_random=.05; ps.effector_weights.gravity=.45; ps.use_rotations=True
for o in list(root.children):
    o.modifiers.new('c','COLLISION')
p.modifiers.new('c','COLLISION')
# sieve: a mesh bowl on a rim with a handle, shaking gently above the slice
bpy.ops.object.empty_add(location=(0,-.05,3.0)); sv=bpy.context.object
bpy.ops.mesh.primitive_uv_sphere_add(radius=.62,segments=40,ring_count=20,location=(0,0,0)); bowl=obj(bpy.context.object,'sieve'); bowl.scale.z=.6
bpy.ops.object.mode_set(mode='EDIT'); import bmesh
bm=bmesh.from_edit_mesh(bowl.data); [bm.verts.remove(v) for v in [v for v in bm.verts if v.co.z>0.02]]; bmesh.update_edit_mesh(bowl.data); bpy.ops.object.mode_set(mode='OBJECT')
wf=bowl.modifiers.new('w','WIREFRAME'); wf.thickness=.012; bowl.parent=sv
bpy.ops.mesh.primitive_uv_sphere_add(radius=.6,segments=40,ring_count=20); fill=obj(bpy.context.object,'sieve'); fill.scale=(1,1,.6)
bpy.ops.object.mode_set(mode='EDIT'); bm=bmesh.from_edit_mesh(fill.data); [bm.verts.remove(v) for v in [v for v in bm.verts if v.co.z>0.02]]; bmesh.update_edit_mesh(fill.data); bpy.ops.object.mode_set(mode='OBJECT')
fill.data.materials.clear(); fm=wc('mesh','d9d3e6','9a92b3',noise=.25,edge=0,nscale=40); fm.blend_method='BLEND' if hasattr(fm,'blend_method') else None; fill.data.materials.append(fm); fill.parent=sv; fill.hide_render=True
bpy.ops.mesh.primitive_torus_add(major_radius=.63,minor_radius=.035,location=(0,0,0)); obj(bpy.context.object,'sieve').parent=sv
bpy.ops.mesh.primitive_cylinder_add(radius=.04,depth=1.3,location=(-1.25,0,.05),rotation=(0,math.radians(90),0)); obj(bpy.context.object,'sieve').parent=sv
sv.rotation_euler=(math.radians(8),math.radians(-6),math.radians(20))
for f,dx in [(1,0),(12,0),(16,.06),(20,-.06),(24,.06),(28,-.06),(32,.06),(36,-.06),(40,0),(48,0)]:
    sv.location.x=dx; sv.keyframe_insert('location',index=0,frame=f)
# pop-in for the sieve too, a little later than the slice
sv.scale=(0.001,)*3; sv.keyframe_insert('scale',frame=4); sv.scale=(1.1,)*3; sv.keyframe_insert('scale',frame=10); sv.scale=(1,)*3; sv.keyframe_insert('scale',frame=13)
# lighting: one soft sun from the upper left
bpy.ops.object.light_add(type='SUN',rotation=(math.radians(38),math.radians(-28),math.radians(-20))); sun=bpy.context.object; sun.data.energy=2.6; sun.data.angle=math.radians(12)
# camera: looking down at ~35°, slow push-in
bpy.ops.object.camera_add(location=(0,-10.5,8.4)); cam=bpy.context.object; S.camera=cam; cam.data.lens=60
tgt=Vector((0,-.2,.9)); cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler()
cam.keyframe_insert('location',frame=1); cam.location=cam.location+(tgt-cam.location).normalized()*1.1; cam.keyframe_insert('location',frame=48)
S.render.filepath=OUT; S.render.image_settings.file_format='PNG'
import time; t=time.time()
for f in range(S.frame_start,S.frame_end+1):
    S.frame_set(f)
s0=sys.argv[sys.argv.index('--')+3] if len(sys.argv)>sys.argv.index('--')+3 else 'all'
if s0=='still':
    S.frame_set(40); S.render.filepath=OUT+'still.png'; bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
print('DONE',round(time.time()-t))
