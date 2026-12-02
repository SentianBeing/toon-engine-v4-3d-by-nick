# Bake ambient occlusion for a set exported from the engine (tools/export_set.mjs) and write it back as the glTF occlusion map.
#   blender -b -P tools/blender_bake_ao.py -- <in.glb> <out.glb> [atlas_px=2048] [samples=96] [distance=1.2]
# AO only (not full lighting): the same set is shot at night and in the morning, so the scene lights stay live in the engine;
# what Blender adds is the soft, grounded contact shadowing (corners, under furniture, where things meet) the reference has.
import bpy, sys
argv = sys.argv[sys.argv.index('--') + 1:]
src, dst = argv[0], argv[1]; px = int(argv[2]) if len(argv) > 2 else 2048; samples = int(argv[3]) if len(argv) > 3 else 96; dist = float(argv[4]) if len(argv) > 4 else 1.2
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
print('meshes', len(meshes))
bpy.ops.object.select_all(action='DESELECT')
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.make_single_user(object=True, obdata=True, material=True)
for o in meshes:
    lm = o.data.uv_layers.new(name='lm'); o.data.uv_layers.active = lm
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')   # multi-object edit: one shared atlas
bpy.ops.uv.lightmap_pack(PREF_CONTEXT='ALL_FACES', PREF_PACK_IN_ONE=True, PREF_NEW_UVLAYER=False, PREF_MARGIN_DIV=0.25)
bpy.ops.object.mode_set(mode='OBJECT')
img = bpy.data.images.new('ao_atlas', px, px, alpha=False); img.generated_color = (1, 1, 1, 1)
# glTF occlusion hookup: a 'glTF Material Output' group with an Occlusion input, fed by the atlas (on UV 'lm')
grp = bpy.data.node_groups.get('glTF Material Output') or bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
if not any(getattr(i, 'name', '') == 'Occlusion' for i in grp.interface.items_tree): grp.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
mats = {m for o in meshes for m in o.data.materials if m}
for mat in mats:
    if not mat: continue
    mat.use_nodes = True; nt = mat.node_tree
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; tex.name = 'AO_BAKE'
    uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'lm'; nt.links.new(uv.outputs['UV'], tex.inputs['Vector'])
    sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(tex.outputs['Color'], sep.inputs['Color'])
    g = nt.nodes.new('ShaderNodeGroup'); g.node_tree = grp; nt.links.new(sep.outputs[0], g.inputs['Occlusion'])
    for n in nt.nodes: n.select = False
    tex.select = True; nt.nodes.active = tex   # bake target
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.device = 'CPU'
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
    if any(d.type == 'OPTIX' for d in prefs.devices): sc.cycles.device = 'GPU'; [setattr(d, 'use', True) for d in prefs.devices]
except Exception as e: print('gpu?', e)
sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.light_settings.distance = dist
sc.render.bake.margin = 6
bpy.ops.object.bake(type='AO')
import os; img.filepath_raw = os.path.abspath(dst.replace('.glb', '_ao.png')); img.file_format = 'PNG'; img.save()
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', use_selection=False, export_texcoords=True, export_normals=True, export_materials='EXPORT')
print('BAKED', dst)
