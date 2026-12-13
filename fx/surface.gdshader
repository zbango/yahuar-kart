shader_type spatial;
render_mode unshaded,cull_disabled;
uniform sampler2D grit:filter_linear_mipmap_anisotropic,repeat_enable;
uniform sampler2D noise_map:filter_linear_mipmap,repeat_enable;
uniform sampler2D shadow:filter_linear_mipmap,repeat_enable;
varying vec3 world;
void vertex(){world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 p=UV;
 float dist=distance(CAMERA_POSITION_WORLD,world);
 vec3 v=normalize(world-CAMERA_POSITION_WORLD);
 vec3 sun=normalize(vec3(.39,.32,-1.));
 float haze=1.-exp(-dist*.0037);
 float a=abs(p.x);
 float n=texture(noise_map,world.xz*.078).r;
 vec3 t=texture(grit,vec2(p.x/10.+.5,p.y*.052)).rgb;
 float shade=texture(shadow,world.xz/768.+.5).r;
 float shoulder=smoothstep(4.86,5.,a+.09*n);
 vec3 rgb=vec3(.86,.87,.96)*(.05+t.x*.61+.07*n);
 float wet=smoothstep(.56,.82,t.y+.39*n-.185);
 rgb+=vec3(.18,.215,.245)*wet*pow(1.-abs(v.y),5.);
 float line=1.-smoothstep(.063,.071,abs(a-4.58));
 float start=step(p.y,.82)*mod(floor(p.x*2.5)+floor(p.y*2.5),2.);
 rgb=mix(rgb,vec3(.96,.91,.77),max(line,start)*(.51+t.r));
 vec3 grass=mix(vec3(.175,.191,.102),vec3(.744,.65,.285),n)*(.66+t.r*.72);
 rgb=mix(rgb,grass,shoulder);
 if(a>4.88&&a<5.57){rgb=mix(vec3(.65,.115,.056),vec3(.87,.836,.69),step(.5,fract(p.y*.255)))*(.57+t.r);}
 rgb*=mix(vec3(1.16,1.015,.89),vec3(.43,.51,.63),shade);
 float spot=pow(max(0.,dot(reflect(v,vec3(0.,1.,0.)),sun)),32.);
 rgb+=vec3(1.,.686,.36)*spot*(.19+wet*.74)*(1.-shade)*(1.-shoulder);
 ALBEDO=mix(rgb,vec3(.815,.728,.626),haze)+vec3(1.,.579,.286)*pow(max(dot(v,sun),0.),13.)*.14;
}
