shader_type spatial;
render_mode unshaded,cull_disabled;
uniform sampler2D atlas:filter_linear_mipmap;
varying vec3 world;
void vertex(){
 world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 VERTEX.x+=(1.-UV.y)*.018*sin(TIME*1.53+world.z);
}
void fragment(){
 vec4 t=texture(atlas,UV);
 if(t.a<.41){discard;}
 vec3 v=world-CAMERA_POSITION_WORLD;
 float light=max(0.,dot(normalize(v),normalize(vec3(.39,.32,-1.))));
 vec3 c=t.rgb*(1.19-.85*UV.y)*vec3(1.16,1.,.78);
 c+=vec3(.93,.59,.21)*pow(light,14.)*(.26+t.r);
 ALBEDO=mix(c,vec3(.8,.698,.557),1.-exp(-length(v)*.0037));
}
