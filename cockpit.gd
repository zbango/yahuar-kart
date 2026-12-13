extends Node3D
var wheel:=Node3D.new()
var leds:=[]
var black=finish("33343d",.13,.53)
var leather=finish("242527",.02,.79)
var metal=finish("979eaa",.64,.24)
var lacquer=finish("ae2116",.36,.24)
var white=finish("f0eee3",.17,.45)
func finish(code:String,m:float,r:float)->StandardMaterial3D:
 var mat:=StandardMaterial3D.new()
 mat.albedo_color=Color(code)
 mat.metallic=m
 mat.roughness=r
 return mat
func part(parent:Node3D,mesh:Mesh,mat:Material,p:Vector3,sz:=Vector3.ONE)->MeshInstance3D:
 var obj:=MeshInstance3D.new()
 obj.mesh=mesh
 obj.material_override=mat
 obj.position=p
 obj.scale=sz
 parent.add_child(obj)
 return obj
func tube(parent:Node3D,mat:Material,a:Vector3,b:Vector3,r:float):
 var cylinder:=CylinderMesh.new()
 cylinder.top_radius=r
 cylinder.bottom_radius=r
 cylinder.height=a.distance_to(b)
 cylinder.radial_segments=16
 var o:=part(parent,cylinder,mat,(a+b)*.5)
 o.quaternion=Quaternion(Vector3.UP,(b-a).normalized())
func _ready():
 add_child(wheel)
 wheel.position=Vector3(0,-.347,-.614)
 var rim:=TorusMesh.new()
 rim.inner_radius=.185
 rim.outer_radius=.231
 rim.rings=72
 var o:=part(wheel,rim,leather,Vector3.ZERO)
 o.rotation.x=PI/2
 tube(wheel,lacquer,Vector3(-.014,.208,0),Vector3(.014,.208,0),.024)
 for s in [-1,1]:
  tube(wheel,black,Vector3(0,.015,0),Vector3(.207*s,.044,0),.031)
  var tire:=CylinderMesh.new()
  tire.top_radius=.235
  tire.bottom_radius=.235
  tire.height=.196
  tire.radial_segments=56
  part(self,tire,leather,Vector3(s*.544,-.502,-1.01)).rotation.z=PI/2
  for j in 3:
   var ring:=TorusMesh.new()
   ring.inner_radius=.228
   ring.outer_radius=.236
   part(self,ring,black,Vector3(s*(.477+j*.061),-.502,-1.01)).rotation.z=PI/2
  tube(self,metal,Vector3(s*.435,-.51,-1.01),Vector3(0,-.54,-.78),.014)
  tube(self,lacquer,Vector3(s*.436,-.57,-1.07),Vector3(.118*s,-.58,-.38),.024)
  part(self,BoxMesh.new(),lacquer,Vector3(s*.32,-.493,-1.327),Vector3(.575,.11,.173)).rotation.y=s*.152
  part(self,BoxMesh.new(),white,Vector3(s*.286,-.435,-1.32),Vector3(.061,.009,.181)).rotation.y=s*.152
  var glove:=part(wheel,SphereMesh.new(),black,Vector3(.207*s,.051,.016),Vector3(.118,.165,.126))
  glove.rotation.z=-s*.33
  tube(wheel,leather,Vector3(s*.217,.04,0),Vector3(s*.34,-.14,.31),.058)
  tube(wheel,lacquer,Vector3(s*.24,.005,.062),Vector3(s*.259,-.018,.096),.062)
  tube(wheel,white,Vector3(s*.255,-.015,.097),Vector3(s*.26,-.021,.108),.061)
  part(wheel,SphereMesh.new(),leather,Vector3(.167*s,.054,.04),Vector3(.057,.113,.069)).rotation.z=-s*.39
  for j in 4:part(wheel,SphereMesh.new(),lacquer,Vector3(s*(.22-.006*j),.029+j*.019,.073),Vector3(.042,.017,.014))
 part(self,BoxMesh.new(),lacquer,Vector3(0,-.438,-1.136),Vector3(.298,.108,.612)).rotation.x=-.34
 part(self,BoxMesh.new(),white,Vector3(0,-.381,-1.136),Vector3(.059,.008,.612)).rotation.x=-.34
 part(wheel,BoxMesh.new(),black,Vector3(0,.064,.013),Vector3(.233,.11,.049))
 for i in 13:
  var mat:=StandardMaterial3D.new()
  mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
  leds.append(mat)
  part(wheel,BoxMesh.new(),mat,Vector3((i-6)*.015,.105,.039),Vector3(.011,.007,.004))
 var plate:=Label3D.new()
 plate.text="Y A H U A R    /    0 7"
 plate.pixel_size=.00042
 plate.font_size=37
 plate.outline_size=0
 plate.position=Vector3(0,.067,.039)
 wheel.add_child(plate)
func update(steer:float,speed:float):
 wheel.rotation.z=-steer*.51
 for i in 13:leds[i].albedo_color=(Color("ff4233") if i>9 else Color("ffc76d")) if speed>i*3 else Color("33363a")
