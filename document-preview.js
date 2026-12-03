(() => {
  const documents=window.portfolioDocuments;
  if(!documents)return;
  const dialog=document.createElement('dialog');
  dialog.className='document-preview';dialog.id='documentPreview';
  dialog.setAttribute('aria-labelledby','documentPreviewTitle');
  dialog.innerHTML='<div class="document-shell"><header class="document-toolbar"><div><h2 id="documentPreviewTitle"></h2><output aria-live="polite"></output></div><nav aria-label="文档操作"><a class="document-download" download>下载 ↓</a><button type="button" aria-label="关闭预览">×</button></nav></header><div class="document-pages" tabindex="0" aria-label="文档页面"></div></div>';
  document.body.append(dialog);
  const pages=dialog.querySelector('.document-pages');
  const output=dialog.querySelector('output');
  const download=dialog.querySelector('.document-download');
  let observer=null,trigger=null,resumePlayback=false;
  const portrait=()=>document.querySelector('.resume-scene video');
  function open(key,button){
    const doc=documents[key];if(!doc)return;
    trigger=button;resumePlayback=portrait()&&!portrait().paused;
    portrait()?.pause();
    observer?.disconnect();
    dialog.querySelector('h2').textContent=doc.title;
    dialog.dataset.document=key;
    download.href=doc.pdf;download.download='雷倩雯-'+doc.title+'.pdf';
    output.textContent='1 / '+doc.pages.length+' 页';
    const fragment=document.createDocumentFragment();
    doc.pages.forEach((page,index)=>{
      const figure=document.createElement('figure');figure.className='document-page';
      figure.dataset.page=index+1;
      const image=new Image();image.src=page.src;image.width=page.width;image.height=page.height;
      image.alt=doc.title+' · 第 '+(index+1)+' 页';image.loading=index===0?'eager':'lazy';image.decoding='async';
      const caption=document.createElement('figcaption');caption.textContent=(index+1)+' / '+doc.pages.length;
      figure.append(image,caption);fragment.append(figure);
    });
    pages.replaceChildren(fragment);
    dialog.showModal();pages.scrollTop=0;
    observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
      if(visible[0])output.textContent=visible[0].target.dataset.page+' / '+doc.pages.length+' 页';
    },{root:pages,threshold:[.15,.4,.7]});
    pages.querySelectorAll('figure').forEach(page=>observer.observe(page));
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-document]');
    if(!button||button===dialog)return;
    event.preventDefault();open(button.dataset.document,button);
  });
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    observer?.disconnect();pages.replaceChildren();
    if(resumePlayback)portrait()?.play().catch(()=>{});
    trigger?.focus({preventScroll:true});
  });
})();
