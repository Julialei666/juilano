/* The same source coordinates follow the existing live laptop homography. */
(() => {
  'use strict';
  const panel = document.querySelector('[data-panel="world"]');
  const root = 'assets/musicbox-layers/';
  const ns = 'http://www.w3.org/2000/svg';
  const projects = {
    ferris: {work:'book', label:'摩天轮 · 查看《灯彩千年》书籍装帧'},
    swing: {work:'app', label:'飞椅 · 查看豆叮专注 App 设计'},
    teacup: {work:'museum', label:'茶杯 · 查看攀枝花博物馆彩钛文创'}
  };
  const element = (tag, attributes={}) => {
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
    return node;
  };
  // Embedded geometry also works when the portfolio is opened through file://.
  const manifest = window.musicboxLayerManifest;
  if(!manifest || !panel)return;
  const svg=element('svg',{
    class:'world-art-layers', viewBox:`0 0 ${manifest.width} ${manifest.height}`,
    preserveAspectRatio:'none', 'aria-label':'粉彩八音盒作品入口'
  });
  const image = name => element('image',{
    href:root+name+'.png', width:manifest.width, height:manifest.height,
    class:'world-art-piece', 'aria-hidden':'true', 'pointer-events':'none'
  });
  svg.append(image('base'));
  const pending=[];
  for(const id of ['swing','ferris','teacup','horse']){
    const layer=manifest.layers.find(layer=>layer.id===id);
    const project=projects[id];
    const group=element('g',project ? {
      class:'world-art-link world-art-link--'+id, role:'button', tabindex:'0',
      'aria-label':project.label, 'data-project':project.work
    } : {'aria-hidden':'true'});
    group.append(image(id));
    if(project){
      const title=element('title');title.textContent=project.label;group.append(title);
      group.append(element('path',{d:layer.outline,fill:'transparent','fill-rule':'evenodd',class:'world-art-hit'}));
      const open = () => window.nestedWorld?.openDetail(project.work);
      group.addEventListener('click',open);
      group.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}
      });
    }
    svg.append(group);
  }
  for(const name of ['base',...manifest.layers.map(layer=>layer.id)]){
    pending.push(new Promise((resolve,reject)=>{
      const im=new Image();im.onload=resolve;im.onerror=reject;im.src=root+name+'.png';
    }));
  }
  Promise.all(pending).then(()=>{
    panel.prepend(svg);
    const register=()=>{
      const scale=Math.max(panel.clientWidth/manifest.width,panel.clientHeight/manifest.height);
      const width=panel.clientWidth/scale,height=panel.clientHeight/scale;
      svg.setAttribute('viewBox',`${(manifest.width-width)*.5} ${(manifest.height-height)*.52} ${width} ${height}`);
    };
    new ResizeObserver(register).observe(panel);register();
    panel.classList.add('layers-ready');
    panel.querySelectorAll(':scope > .ride').forEach(button=>{
      button.hidden=true;button.tabIndex=-1;
    });
  }).catch(()=>{ /* Original artwork and its links remain usable on load failure. */ });
})();
