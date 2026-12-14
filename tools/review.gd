extends SceneTree
# Run from the project root. Headless validates poses only.
const STOPS = [0.0, 0.09, 0.22, 0.38, 0.55, 0.72, 0.88, 0.975]
func _initialize():
 call_deferred("capture")

func capture():
 var dry := DisplayServer.get_name()=="headless"
 var folder := ProjectSettings.globalize_path("res://.review/")
 var args := OS.get_cmdline_user_args()
 var tag := "current" if args.is_empty() else args[0].validate_filename()
 if tag.is_empty() or tag in [".",".."]:
  quit(1)
  return
 folder=folder.path_join(tag)
 if not dry and DirAccess.make_dir_recursive_absolute(folder)!=OK:
  quit(2)
  return
 var race=load("res://race.tscn").instantiate()
 race.persist_results=false
 root.add_child(race)
 race.set_process(false)
 race.state="run"
 race.speed=26.
 race.hud.visible=false
 for n in STOPS.size():
  race.d=STOPS[n]*race.track.length
  race.update_view(0.)
  if not race.camera.global_transform.is_finite():
   quit(3)
   return
  if not dry:
   await process_frame
   await RenderingServer.frame_post_draw
   var shot=root.get_texture().get_image()
   if shot==null or shot.is_empty() or shot.save_png(folder.path_join("%02d.png"%n))!=OK:
    quit(4)
    return
  print("POSE %02d  %.1f m"%[n,race.d])
 print("HEADLESS: poses only" if dry else "CAPTURED: "+folder)
 quit(0)
