import bpy,json,math
from pathlib import Path
from mathutils import Vector
r=Path(__file__).resolve().parent
dest=r
dest.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
groups=[bpy.data.collections.new(name) for name in ('Орбита','Карманные часы')]
for g in groups:scene.collection.children.link(g)
def tuples(values,n):return list(zip(*[iter(values)]*n))
for i,data in enumerate(json.loads((r/'geometry.json').read_text())):
 k=data['index']
 name=('Стекло' if data['glass'] else 'Циферблат' if data['map'] else 'Латунь' if k else 'Окантовка')
 geo=bpy.data.meshes.new(name)
 pts=[(x,-z,y) for x,y,z in tuples(data['position'],3)]
 faces=tuples(data['tri'] or list(range(len(pts))),3)
 geo.from_pydata(pts,[],faces);geo.update()
 ob=bpy.data.objects.new(name,geo);groups[k].objects.link(ob)
 ob.location.x=1.48 if k else -1.32
 if not k:ob.rotation_euler[2]=-.53
 for poly in geo.polygons:poly.use_smooth=True
 mat=bpy.data.materials.new(name);mat.use_nodes=True;mat.diffuse_color=(*data['color'],.32 if data['glass'] else 1)
 geo.materials.append(mat);bs=mat.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*data['color'],1);bs.inputs['Roughness'].default_value=.17
 if data['glass']:
  bs.inputs['Transmission Weight'].default_value=.86;bs.inputs['IOR'].default_value=1.45
 elif data['map']:
  uvs=tuples(data['uv'],2);uv=geo.uv_layers.new()
  for l in geo.loops:uv.data[l.index].uv=uvs[l.vertex_index]
  tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(r/data['map']));tex.image.pack();tex.location=(-440,130)
  for attr in ['Base Color','Emission Color']:mat.node_tree.links.new(tex.outputs['Color'],bs.inputs[attr])
  bs.inputs['Emission Strength'].default_value=.42
 else:bs.inputs['Metallic'].default_value=.87
bpy.ops.object.camera_add(location=(0,-10,1.8))
cam=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=52;scene.camera=cam
for pos,power in [((-4,-5,5),540),((3,-3,4),390),((1,2,3),680)]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='RECTANGLE';o.data.size=4;o.data.size_y=1;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
scene.world=bpy.data.worlds.new('Сумерки');scene.world.color=(.027,.05,.094)
bpy.ops.object.select_all(action='DESELECT')
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.overlay.show_extras=False;v.overlay.show_cursor=False;v.shading.color_type='TEXTURE';v.region_3d.view_rotation=cam.rotation_euler.to_quaternion();v.region_3d.view_distance=7.8;v.region_3d.view_perspective='ORTHO'
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Orbita.blend'),compress=True)
