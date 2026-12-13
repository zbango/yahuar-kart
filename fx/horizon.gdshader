shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled;
uniform sampler2D mountains:filter_linear_mipmap,repeat_enable;
uniform sampler2D cloud:filter_linear_mipmap,repeat_enable;
uniform bool water=false;
varying vec3 world;
void vertex(){world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec3 v=normalize(world-CAMERA_POSITION_WORLD);
 vec3 sun=normalize(vec3(.39,.32,-1.));
 if(water){
  vec2 q=world.xz*vec2(.013,.105);
  float n=texture(cloud,q+TIME*.009).x+texture(cloud,q*2.7-TIME*.005).x-1.;
  v=normalize(vec3(v.x,-v.y+.125*n,v.z+.055*n));
 }
 float u=atan(v.x,-v.z)/6.2831853+1.;
 float h=max(v.y,0.);
 vec4 ridge=textureLod(mountains,vec2(u,max(.002,.993-h*1.86)),0.35);
 float d=length(v-sun);
 float banks=textureLod(cloud,vec2(u*4.,h*2.7),0.35).r;
 vec3 col=mix(vec3(1.,.78,.57),vec3(.16,.355,.565),smoothstep(.025,.69,h));
 col=mix(col,vec3(1.,.91,.809),smoothstep(.53,.78,banks)*.74);
 col=mix(col,ridge.rgb*(.82+vec3(.27,.12,.035)*max(dot(sun,v),0.)),ridge.a);
 col=mix(col,vec3(.93,.76,.61),.32*exp(-h*7.));
 col+=vec3(1.,.625,.313)*(.27*exp(-3.9*d)+.67*exp(-16.*d)+2.*exp(-55.*d)+1.-smoothstep(.016,.018,d));
 if(water){col=mix(col,vec3(.052,.218,.249),.31+.32*h);col+=vec3(1.,.73,.38)*exp(-25.*abs(v.x-sun.x))*smoothstep(.53,.72,texture(cloud,world.xz*vec2(.04,.68)+TIME*.02).r);}
 ALBEDO=col;
}
