extends Node3D
const Track=preload("res://track.gd")
const Kart=preload("res://cockpit.gd")
var track:=Track.new()
var camera:=Camera3D.new()
var kart:=Kart.new()
var delta_label:=Label.new()
var trace:=PackedFloat32Array()
var reference:=PackedFloat32Array()
var header:=Label.new()
var detail:=Label.new()
var status:=Label.new()
var speedo:=Label.new()
var help:=Label.new()
var notice:=Label.new()
var timer:=Label.new()
var banner:=Panel.new()
var strip:=Panel.new()
var stepper:=ProgressBar.new()
var state:="grid"
var race_time:=0.
var d:=0.
var lane:=0.
var speed:=0.
var steer:=0.
var lateral:=0.
var charge:=0.
var boost:=0.
var persist_results:=true
var record:=0.
var gates:=0
var lap:=0
var last:=0.
var splits:=[]
var countdown:=0.
var event_time:=0.
var wave:=0.
var record_lap:=0.
var audio:=AudioStreamPlayer.new()
var stream:AudioStreamGeneratorPlayback
var silent:=false
var hood:=true
var hud:=CanvasLayer.new()
func caption(l:Label,anchor:Vector2,x:float,y:float,w:float,h:float,size:int,alignment:int,col:Color):
 hud.add_child(l)
 l.anchor_left=anchor.x
 l.anchor_top=anchor.y
 l.anchor_right=anchor.x
 l.anchor_bottom=anchor.y
 l.offset_left=x
 l.offset_right=x+w
 l.offset_top=y
 l.offset_bottom=y+h
 l.horizontal_alignment=alignment
 l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
 l.add_theme_font_size_override("font_size",size)
 l.add_theme_color_override("font_color",col)
 l.add_theme_color_override("font_shadow_color",Color(0,0,0,.8))
 l.add_theme_constant_override("shadow_offset_y",2)
 l.add_theme_constant_override("shadow_outline_size",4)
func _ready():
 var env:=Environment.new()
 env.background_mode=Environment.BG_COLOR
 env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color=Color("c6dbff")
 env.ambient_light_energy=.89
 camera.environment=env
 camera.near=.04
 camera.far=800
 add_child(camera)
 camera.add_child(kart)
 var sun:=DirectionalLight3D.new()
 sun.light_color=Color("ffdbad")
 sun.light_energy=1.72
 add_child(sun)
 sun.look_at(Vector3(-.39,-.32,1))
 add_child(track)
 add_child(hud)
 var amber:=Color("ffce73")
 for panel in [banner,strip]:
  hud.add_child(panel)
  var bg:=StyleBoxFlat.new()
  bg.bg_color=Color(.025,.045,.07,.82)
  bg.corner_radius_top_left=8
  bg.corner_radius_top_right=8
  bg.corner_radius_bottom_left=8
  bg.corner_radius_bottom_right=8
  panel.add_theme_stylebox_override("panel",bg)
  panel.set_anchors_preset(Control.PRESET_CENTER)
 banner.offset_left=-357
 banner.offset_right=357
 banner.offset_top=-76
 banner.offset_bottom=61
 strip.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
 strip.offset_left=-592
 strip.offset_right=592
 strip.offset_top=-58
 strip.offset_bottom=-10
 caption(header,Vector2.ZERO,34,21,600,33,19,0,amber)
 caption(detail,Vector2.ZERO,33,54,650,56,36,0,Color.WHITE)
 caption(status,Vector2(.5,.5),-540,-75,1080,79,46,1,Color.WHITE)
 caption(notice,Vector2(.5,.5),-550,-3,1100,52,20,1,amber)
 caption(delta_label,Vector2(1,0),-405,103,370,46,21,2,amber)
 caption(timer,Vector2(1,0),-405,22,370,78,23,2,Color.WHITE)
 caption(speedo,Vector2.ONE,-336,-132,298,70,47,2,Color.WHITE)
 caption(help,Vector2(.5,1),-640,-60,1280,54,17,1,Color.WHITE)
 hud.add_child(stepper)
 stepper.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
 stepper.offset_left=-222
 stepper.offset_right=-40
 stepper.offset_top=-56
 stepper.offset_bottom=-48
 stepper.show_percentage=false
 var style:=StyleBoxFlat.new()
 style.bg_color=amber
 stepper.add_theme_stylebox_override("fill",style)
 var background:=StyleBoxFlat.new()
 background.bg_color=Color("253139")
 stepper.add_theme_stylebox_override("background",background)
 var save:=ConfigFile.new()
 if persist_results and save.load("user://result.cfg")==OK:
  record=save.get_value("trial","best",0.)
  record_lap=save.get_value("trial","lap",0.)
  reference=save.get_value("trial","trace",PackedFloat32Array())
 add_child(audio)
 var gen:=AudioStreamGenerator.new()
 gen.mix_rate=22050
 gen.buffer_length=.13
 audio.playback_type=AudioServer.PLAYBACK_TYPE_STREAM
 audio.stream=gen
 audio.volume_db=-15.
 update_view(0.)
 print("YAHUAR_READY length=",track.length)
func _notification(what):
 if what==NOTIFICATION_APPLICATION_FOCUS_OUT and state=="run":state="pause"
func start():
 d=0.
 lap=0
 lane=0.
 steer=0.
 speed=0.
 lateral=0.
 gates=0
 charge=0.
 boost=0.
 last=0.
 event_time=0.
 race_time=0.
 trace.clear()
 splits.clear()
 state="count"
 countdown=3.
 if not audio.playing:
  audio.play()
  if audio.playing:stream=audio.get_stream_playback()
func _input(e):
 if e is InputEventKey and e.pressed and not e.echo:
  match e.keycode:
   KEY_ENTER,KEY_W,KEY_UP:
    if state in ["grid","done"]:start()
   KEY_R:start()
   KEY_M:silent=not silent
   KEY_C:hood=not hood
   KEY_P,KEY_ESCAPE:
    if state=="pause":state="run"
    elif state=="run":state="pause"
func tick(dt:float,gas:bool,brake:bool,dir:float,drift:bool):
 var old:=d
 race_time+=dt
 boost=maxf(0.,boost-dt)
 event_time=maxf(0.,event_time-dt)
 var curve:=track.bend(d)
 steer=lerpf(steer,dir,dt*7.)
 var sliding:=drift and absf(steer)>.25 and speed>14.
 if sliding:
  charge=minf(1.,charge+dt*(.32+absf(curve)))
 elif charge>0:
  if charge>.34:
   boost=maxf(boost,charge*1.74)
   event_time=1.
   notice.text="DERRAPE   +   IMPULSO"
  charge=0.
 var acc:float=-22. if brake else ((11.8 if gas else -3.8)-speed*speed*.006)
 if gas and boost>0. and not brake:acc+=13.
 var top:=44. if boost>0 else 34.
 speed=clampf(speed+acc*dt,0.,maxf(top,speed-9.*dt))
 var force:float=steer*(10.8 if sliding else 8.45)+curve*speed*(.48 if sliding else .87)
 lateral=lerpf(lateral,force*minf(1.,speed*.14),dt*(4.8 if sliding else 7.6))
 lane+=dt*lateral
 if absf(lane)>4.58:speed*=exp(-dt*.79)
 if absf(lane)>5.12:
  lane=signf(lane)*5.1
  lateral=-.32*lateral
  speed*=.67
 var local:=fposmod(d,track.length)
 d+=speed*dt*clampf(1.-lane*curve*.073,.84,1.17)
 for g in track.gates:
  if local<g.x and local+d-old>=g.x and absf(lane-g.y)<1.55:
   gates+=1
   boost=1.72
   event_time=1.
   notice.text="¡DALE, ÑAÑO!    /    TURBO"
 while trace.size()<120 and d-lap*track.length>=track.length*trace.size()/120.:
  trace.append(race_time-last)
 if d>=(lap+1)*track.length:
  splits.append(race_time-last)
  last=race_time
  lap+=1
  if record_lap<=0 or splits.back()<record_lap or reference.is_empty():
   record_lap=splits.back()
   reference=trace.duplicate()
  trace.clear()
  if lap>=3:
   state="done"
   if record==0 or race_time<record:
    record=race_time
   var save:=ConfigFile.new()
   save.set_value("trial","best",record)
   save.set_value("trial","lap",record_lap)
   save.set_value("trial","trace",reference)
   if persist_results:save.save("user://result.cfg")
  else:
   event_time=2.
   notice.text="VUELTA  %d    /    %s"%[lap,stamp(splits.back())]
func stamp(t:float)->String:
 return "%02d:%02d.%03d"%[int(t/60),int(t)%60,int(t*1000)%1000]
func update_view(dt:float):
 var origin:=track.at(d,lane,.89)
 camera.position=origin+Vector3.UP*.008*sin(d*2.8)*speed*.025
 var target:=track.at(d+8,lane+lateral*.14,.68)
 camera.look_at(target)
 camera.rotate_object_local(Vector3.BACK,-steer*.023)
 camera.fov=64.+speed*.205
 track.sky.position=origin
 kart.visible=hood
 kart.update(steer,speed)
 header.text="YAHUAR   /   II      •      IBARRA, EC"
 detail.text="Yahuarcocha" if state=="grid" else "Vuelta  %d / 3"%mini(lap+1,3)
 timer.text=stamp(race_time)+"\n"+("Récord  "+stamp(record) if record>0 else "Contrarreloj")
 if state=="run":
  timer.text=stamp(race_time)+"    /    %d m"%int(track.length-fposmod(d,track.length))+"\n"+("Vuelta rápida  "+stamp(record_lap) if record_lap>0 else "Turbos  %02d"%gates)
 delta_label.text=""
 if state=="run" and trace.size()>1 and reference.size()==120:
  var diff:=trace[-1]-reference[trace.size()-1]
  delta_label.text="%+.2f s   /   MEJOR VUELTA"%diff
  delta_label.add_theme_color_override("font_color",Color("83ffbd") if diff<=0 else Color("ffd285"))
 speedo.text="%03d km/h"%roundi(speed*3.6)
 speedo.visible=state=="run"
 stepper.visible=speedo.visible
 stepper.value=100*maxf(charge,boost/1.74)
 status.text=""
 help.text=""
 if event_time<=0:notice.text=""
 match state:
  "grid":
   status.text="LA VUELTA AL LAGO"
   notice.text="ENTER   /   CORRER TRES VUELTAS"
   help.text="WASD o flechas   •   Espacio  Derrape   •   C  Cámara   •   P  Pausa   •   M  Sonido   •   R  Reiniciar"
  "count":
   status.text=str(ceili(countdown))
   notice.text="Mantén W para acelerar"
  "run":
   if race_time<4:help.text="Busca las flechas doradas en las curvas para ganar turbo"
   if charge>.34:notice.text="SUELTA ESPACIO"
  "pause":
   status.text="EN PAUSA"
   notice.text="P   /   CONTINUAR"
  "done":
   status.text=stamp(race_time)
   notice.text="META    /    %d TURBOS    /    ENTER PARA REPETIR"%gates
   help.text="01   %s          02   %s          03   %s"%[stamp(splits[0]),stamp(splits[1]),stamp(splits[2])]
 banner.visible=state!="run"
 strip.visible=state=="grid" or state=="done"
 notice.offset_top=-197 if state=="run" else -3
 notice.offset_bottom=notice.offset_top+52
 if stream and dt>0:
  var frames:=stream.get_frames_available()
  var buffer:=PackedVector2Array()
  buffer.resize(frames)
  for i in frames:
   wave=fmod(wave+TAU*(48+speed*3.8)/22050.,TAU)
   var a:=.49*sin(wave)+.25*sin(wave*2.)+.17*sin(wave*4)+.08*sin(wave*7)
   if state!="run" or silent:a=0.
   buffer[i]=Vector2(a,a)
  if frames>0:stream.push_buffer(buffer)
func _process(dt):
 if state=="count":
  countdown-=dt
  if countdown<=0:state="run"
 elif state=="run":
  var gas:=Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP)
  var brake:=Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)
  var turn:=float(Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT))-float(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT))
  var budget:=minf(dt,.16)
  while budget>0 and state=="run":
   var slice:=minf(.01,budget)
   tick(slice,gas,brake,turn,Input.is_key_pressed(KEY_SPACE))
   budget-=slice
 update_view(dt)
