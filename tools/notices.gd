extends SceneTree
func _initialize():
 var f:=FileAccess.open("../out/Godot-Licenses.txt",FileAccess.WRITE)
 f.store_line(Engine.get_license_text())
 for item in Engine.get_copyright_info():
  f.store_line(str(item))
 for key in Engine.get_license_info():
  f.store_line(key+"\n"+Engine.get_license_info()[key])
 f.close()
 quit()
