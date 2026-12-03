(() => {
 const stage=document.querySelector('#stage');
 const nav=document.createElement('nav');nav.className='mobile-nav';nav.setAttribute('aria-label','作品分类');
 const workLinks=document.createElement('nav');workLinks.className='mobile-work-links';workLinks.setAttribute('aria-label','查看作品');
 const dialog=document.querySelector('#detail'),host=document.querySelector('#detailContent');
 let borrowed=null;
 const restore=()=>{
  if(!borrowed)return;
  borrowed.panel.querySelectorAll('video').forEach(video=>video.pause());
  borrowed.parent.append(borrowed.panel);borrowed=null;
 };
 dialog.addEventListener('close',restore);
 const showFeature=key=>{
  restore();
  const panel=document.querySelector('[data-panel="'+key+'"]');
  borrowed={panel,parent:panel.parentNode};
  host.replaceChildren(panel);dialog.showModal();
 };
 for(const [key,label] of [['world','八音盒'],['aigc','AIGC'],['code','初见']]){
  const button=document.createElement('button');button.type='button';button.textContent=label;
  const tab=document.querySelector('.chrome-tabs [data-tab="'+key+'"]');
  button.onclick=()=>{tab.click();if(key!=='world'&&matchMedia('(max-width:700px)').matches)showFeature(key);};nav.append(button);
  const sync=()=>{button.setAttribute('aria-pressed',tab.getAttribute('aria-selected'));workLinks.hidden=document.querySelector('.chrome-tabs [data-tab="world"]').getAttribute('aria-selected')!=='true';};
  new MutationObserver(sync).observe(tab,{attributes:true,attributeFilter:['aria-selected']});sync();
 }
 for(const [key,label] of [['book','书籍装帧'],['app','豆叮 App'],['museum','彩钛文创']]){
  const button=document.createElement('button');button.type='button';button.textContent=label;
  button.onclick=()=>window.nestedWorld.openDetail(key);workLinks.append(button);
 }
 const tapNote=document.createElement('p');tapNote.className='mobile-tap-note';tapNote.textContent='轻点白圈查看作品 · 下滑继续';workLinks.append(tapNote);
 stage.append(nav,workLinks);
 const mobile=matchMedia('(max-width:700px)'),profile=document.querySelector('.resume-scene');
 const originalOpenCredits=window.openCredits;
 const modalOpen=()=>document.querySelector('dialog[open]');
 const enterProfile=()=>{
  if(!mobile.matches||document.body.classList.contains('is-mobile-profile')||modalOpen())return;
  profile.querySelector('.resume-scroll').scrollTop=0;
  document.body.classList.add('is-mobile-profile');
  window.startPortrait?.();
 };
 const exitProfile=()=>document.body.classList.remove('is-mobile-profile');
 window.openCredits=()=>mobile.matches?enterProfile():originalOpenCredits();
 profile.addEventListener('click',event=>{
  if(event.target.closest('.back,.replay'))exitProfile();
 },{capture:true});
 let portraitSwipe=null;
 profile.addEventListener('touchstart',event=>{
  portraitSwipe=mobile.matches&&event.touches.length===1&&!event.target.closest('.resume-scroll,.resume-actions')?event.touches[0].clientY:null;
 },{passive:true});
 profile.addEventListener('touchmove',event=>{
  if(portraitSwipe===null||event.touches.length!==1)return;
  if(event.cancelable)event.preventDefault();
  const y=event.touches[0].clientY;
  profile.querySelector('.resume-scroll').scrollTop+=portraitSwipe-y;portraitSwipe=y;
 },{passive:false});
 profile.addEventListener('touchend',()=>portraitSwipe=null,{passive:true});
 let startY=null;
 stage.addEventListener('touchstart',event=>{startY=event.touches.length===1?event.touches[0].clientY:null;},{passive:true});
 stage.addEventListener('touchmove',event=>{
  if(!mobile.matches||startY===null||event.touches.length!==1||modalOpen())return;
  if(startY-event.touches[0].clientY>28&&window.nestedWorld.progress>=.78){
   if(event.cancelable)event.preventDefault();startY=null;enterProfile();
  }
 },{passive:false});
 stage.addEventListener('touchend',()=>startY=null,{passive:true});
 stage.addEventListener('wheel',event=>{
  if(mobile.matches&&event.deltaY>15&&window.nestedWorld.progress>=.78&&!modalOpen()){
   event.preventDefault();enterProfile();
  }
 },{passive:false});
 addEventListener('scroll',()=>{
  if(!mobile.matches||document.body.classList.contains('is-mobile-profile')||window.nestedWorld.progress<.9||modalOpen())return;
  if(profile.getBoundingClientRect().top<innerHeight*.8)enterProfile();
 },{passive:true});
 mobile.addEventListener('change',()=>{if(!mobile.matches)exitProfile();});
 // Safari recognises manipulation as single-tap activation without double-tap zoom.
 // Keep native pinch-to-zoom for visitors who need larger text.
})();
