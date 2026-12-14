extends SceneTree
func _initialize():
 call_deferred("test")
func test():
 var r=load("res://race.tscn").instantiate()
 r.persist_results=false
 root.add_child(r)
 r.set_process(false)
 r.start()
 r.state="run"
 var high=0.
 var fastest=0.
 for i in 24000:
  var aim=clampf(-r.lane*.7-r.lateral*.16-r.track.bend(r.d+3)*r.speed*.1,-1.,1.)
  r.tick(.01,true,false,aim,false)
  high=maxf(high,absf(r.lane))
  fastest=maxf(fastest,r.speed)
  if r.state=="done":break
 print("FINISH ",r.state," ",r.splits," ",r.gates," vmax ",fastest," max offset ",high)
 if r.state!="done" or r.reference.size()!=120 or r.splits.size()!=3 or r.race_time<80:quit(1);return
 r.start()
 r.state="run"
 r.d=r.track.gates[0].x-.1
 r.lane=r.track.gates[0].y
 r.speed=25.
 r.tick(.01,true,false,0.,false)
 if r.gates!=1 or r.boost<=0:quit(2);return
 r.start()
 if r.lane!=0 or r.speed!=0 or r.d!=0 or r.lap!=0 or r.gates!=0:quit(3);return
 r.audio.stop()
 r.stream=null
 r.audio.stream=null
 await create_timer(.25).timeout
 print("PASS: full race, turbo gate, restart")
 quit(0)
