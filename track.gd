extends Node3D
const COUNT = 1440
var path := PackedVector3Array()
var sides := PackedVector3Array()
var length := 0.0
var metric := PackedFloat32Array([0.0])
var shadow := Image.create(1024,1024,false,Image.FORMAT_L8)
var rng := RandomNumberGenerator.new()
var sky: MeshInstance3D
var gates := []
func _init():
 rng.seed=112
 for i in COUNT:
  var a:=TAU*i/COUNT
  var r:=182.0+16.0*cos(4*a)+10.0*cos(7*a)+8.0*sin(3*a)-4.0*sin(6*a)
  path.append(Vector3(-r*cos(a),1.1+1.06*cos(3*a)+0.56*sin(6*a),-r*sin(a)))
 for i in COUNT:
  var delta:=path[(i+1)%COUNT]-path[i-1]
  sides.append(Vector3(-delta.z,0,delta.x).normalized())
  length+=path[i].distance_to(path[(i+1)%COUNT])
  metric.append(length)
func index(d:float)->float:
 d=fposmod(d,length)
 var i:=clampi(metric.bsearch(d)-1,0,COUNT-1)
 return i+inverse_lerp(metric[i],metric[i+1],d)
func at(d:float,x:=0.0,y:=0.0)->Vector3:
 var t:=index(d)
 var i:=int(t)%COUNT
 var j:=(i+1)%COUNT
 return path[i].lerp(path[j],t-floor(t))+sides[i].lerp(sides[j],t-floor(t))*x+Vector3.UP*y
func forward(d:float)->Vector3:
 return (at(d+1)-at(d-1)).normalized()
func bend(d:float)->float:
 var f:=forward(d)
 var b:=forward(d+11)
 return f.z*b.x-f.x*b.z
func make(mat:Material,mesh:Mesh,p:Vector3)->MeshInstance3D:
 var obj:=MeshInstance3D.new()
 obj.mesh=mesh
 obj.material_override=mat
 obj.position=p
 obj.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
 add_child(obj)
 return obj
func shader(file:String,opts:Dictionary)->ShaderMaterial:
 var m:=ShaderMaterial.new()
 m.shader=load("res://fx/"+file+".gdshader")
 for k in opts:m.set_shader_parameter(k,opts[k])
 return m
func batch(geometry:Mesh,mat:Material,poses:Array):
 var mm:=MultiMesh.new()
 mm.transform_format=MultiMesh.TRANSFORM_3D
 mm.mesh=geometry
 mm.instance_count=poses.size()
 for i in poses.size():mm.set_instance_transform(i,poses[i])
 var obj:=MultiMeshInstance3D.new()
 obj.multimesh=mm
 obj.material_override=mat
 obj.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
 add_child(obj)
func plain(c:Color)->StandardMaterial3D:
 var m:=StandardMaterial3D.new()
 m.albedo_color=c
 m.roughness=.68
 return m
func pose(d:float,x:float,h:float,scale3:Vector3)->Transform3D:
 var f:=forward(d)
 var b:=Basis.looking_at(f,Vector3.UP)
 return Transform3D(b.scaled_local(scale3),at(d,x,h))
func print_shadow(p:Vector3,size:float):
 var x:=int((p.x/768+.5)*1024)
 var z:=int((p.z/768+.5)*1024)
 var r:=int(size*1.4)
 for i in range(-r,r+1):
  for j in range(-r,r+1):
   var v:float=clampf(1.14-sqrt(i*i+j*j)/maxf(r,1)+rng.randf_range(-.15,.13),0,1)
   if v>shadow.get_pixel(x+i,z+j).r:shadow.set_pixel(x+i,z+j,Color(v,v,v))
func _ready():
 var horizon:={"mountains":preload("res://art/ridge.png"),"cloud":preload("res://art/grain.jpg")}
 var sphere:=SphereMesh.new()
 sphere.radius=610
 sphere.height=1220
 sky=make(shader("horizon",horizon),sphere,Vector3.ZERO)
 var lake:=PlaneMesh.new()
 lake.size=Vector2(880,880)
 horizon.water=true
 make(shader("horizon",horizon),lake,Vector3(0,-1.35,0))
 var verts:=PackedVector3Array()
 var uv:=PackedVector2Array()
 var inds:=PackedInt32Array()
 var offsets:=[-42.,-21.,-6.,0.,5.5,7.,10.,13.]
 var heights:=[11.,3.,0.,0.,0.,-.22,-.8,-4.5]
 for i in COUNT+1:
  for j in offsets.size():
   var k:=verts.size()
   var y:float=heights[j]
   if j<2:y+=sin(i*.044)*1.4+sin(i*.017)*2.1
   verts.append(path[i%COUNT]+sides[i%COUNT]*offsets[j]+Vector3.UP*y)
   uv.append(Vector2(offsets[j],metric[i]))
   if i>0 and j>0:
    var b:=k-offsets.size()
    inds.append_array([b-1,k-1,k,b-1,k,b])
 var arrays:=[]
 arrays.resize(Mesh.ARRAY_MAX)
 arrays[Mesh.ARRAY_VERTEX]=verts
 arrays[Mesh.ARRAY_TEX_UV]=uv
 arrays[Mesh.ARRAY_INDEX]=inds
 var road:=ArrayMesh.new()
 road.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
 var trees:=[[],[]]
 var grass:=[]
 var rail:=[]
 var post:=[]
 var refl:=[]
 for i in int(length/4):
  var d:=i*4.0
  for s in [-1.,1.]:
   if s<0 or abs(bend(d))>.165:
    for y in [.37,.61]:rail.append(pose(d,6.07*s,y,Vector3(.12,.20,4.26)))
    post.append(pose(d,6.19*s,.4,Vector3(.142,.84,.16)))
   if i%3==0:
    post.append(pose(d,5.94*s,.45,Vector3(.105,.92,.106)))
    refl.append(pose(d,5.94*s,.84,Vector3(.12,.145,.13)))
   for j in 7:
    var x:float=s*rng.randf_range(5.88,9.4 if s>0 else 14.5)
    var h:=rng.randf_range(.27,.95)
    var tr:=pose(d+rng.randf_range(-2.,2.),x,h*.36+maxf(0,(-x-6)*.126)-maxf(0,(x-5.5)*.18),Vector3(h*2.3,h,1))
    tr.basis=Basis(Vector3.UP,rng.randf_range(-1.4,1.4))*tr.basis
    grass.append(tr)
  if rng.randf()<.79:
   var x:=rng.randf_range(-18.,-8.)
   var h:=rng.randf_range(7.,18.)
   var center:=at(d,x,h*.5+(-x-6)*.074-.95)
   var k:=rng.randi_range(0,1)
   for a in [0.,PI*.5]:
    trees[k].append(Transform3D(Basis(Vector3.UP,a+d*.322).scaled_local(Vector3(h*.72,h,1)),center))
   print_shadow(center+Vector3(-.45,0,1.2)*h,h*.55)
  if i%19==4:
   var h:=rng.randf_range(4.,9.)
   var center:=at(d,8.1,h*.5-.7)
   for a in [0.,1.57]:trees[0].append(Transform3D(Basis(Vector3.UP,a+d*.34).scaled_local(Vector3(h*.7,h,1)),center))
   print_shadow(center+Vector3(-.62,0,1.6)*h,h*.66)
 for k in 2:batch(QuadMesh.new(),shader("leaf",{"atlas":load("res://art/tree%d.png"%k)}),trees[k])
 batch(QuadMesh.new(),shader("leaf",{"atlas":preload("res://art/grass.png")}),grass)
 batch(BoxMesh.new(),plain(Color("8c8b81")),rail)
 batch(BoxMesh.new(),plain(Color("42464b")),post)
 batch(BoxMesh.new(),plain(Color("ffad30")),refl)
 shadow.generate_mipmaps()
 make(shader("surface",{"grit":preload("res://art/road.jpg"),"noise_map":preload("res://art/grain.jpg"),"shadow":ImageTexture.create_from_image(shadow)}),road,Vector3.ZERO)
 for i in 12:
  var d:=length*(i+.55)/12
  var lane:=3.05 if bend(d)<0 else -3.05
  gates.append(Vector2(d,lane))
  var paint:=plain(Color("ffad32"))
  paint.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
  for j in 3:
   for s in [-1,1]:
    var tr:=pose(d+j*.9,lane+s*.47,.047,Vector3(1.17,.035,.22))
    tr.basis=tr.basis.orthonormalized().rotated(Vector3.UP,s*.48).scaled_local(Vector3(1.17,.035,.22))
    make(paint,BoxMesh.new(),tr.origin).transform=tr
 for i in 16:
  var d:=length*i/16+23.
  var obj:=Label3D.new()
  obj.text=["IBARRA   /   EC","YAHUARCOCHA","LA LAGUNA","IMBABURA"][i%4]
  obj.font_size=58
  obj.pixel_size=.008
  obj.outline_size=0
  obj.modulate=Color("ffe1a8")
  obj.position=at(d,-6.9,1.33)
  var normal:Vector3=(at(d-9)-obj.position).normalized()
  normal.y=0
  obj.basis=Basis.looking_at(-normal.normalized())
  add_child(obj)
  var sign:=BoxMesh.new()
  sign.size=Vector3(4.83,.84,.075)
  make(plain(Color("182930")),sign,obj.position-obj.basis.z*.061).basis=obj.basis
