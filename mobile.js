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
 stage.append(nav,workLinks);
 // Safari recognises manipulation as single-tap activation without double-tap zoom.
 // Keep native pinch-to-zoom for visitors who need larger text.
})();
