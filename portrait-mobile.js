// H.264 carries colour and opacity side by side. Unlike VP9 alpha, this
// decodes on iPhone Safari; the GPU restores transparency without green spill.
window.prepareMobilePortrait = video => {
  if (!matchMedia('(max-width:700px)').matches) return;
  const canvas=document.createElement('canvas');
  canvas.className='orbit-video portrait-canvas';canvas.width=432;canvas.height=768;
  canvas.setAttribute('aria-label',video.getAttribute('aria-label'));
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
  if(!gl)return;
  const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);return s;};
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D frame;varying vec2 uv;void main(){vec3 c=texture2D(frame,vec2(uv.x*.5,uv.y)).rgb;float a=texture2D(frame,vec2(.5+uv.x*.5,uv.y)).r;gl_FragColor=vec4(c,smoothstep(.02,.98,a));}'));
  gl.linkProgram(program);gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  video.after(canvas);video.classList.add('packed-video');
  video.src='assets/girl-standing-packed.mp4';video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='auto';
  let running=false;
  const draw=()=>{
    if(video.readyState>=2){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    if(video.paused){running=false;return;}
    if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(draw);else requestAnimationFrame(draw);
  };
  video.addEventListener('play',()=>{if(!running){running=true;draw();}});
  video.addEventListener('loadeddata',()=>{if(!running)draw();});
};
