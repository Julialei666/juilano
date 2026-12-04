window.openLanternBook = function(host, images) {
  host.innerHTML = '<h2>灯彩千年</h2><div class="book-frame"><div class="paperbook"></div></div><nav class="work-nav"><button class="previous">上一页</button><input type="range" min="0" aria-label="选择书页"><output aria-live="polite"></output><button class="next">下一页</button><a class="enlarge" target="_blank" rel="noopener">放大原稿 ↗</a></nav><a href="assets/originals/lantern-book.pdf" target="_blank" rel="noopener">查看印刷 PDF</a>';
  const panel=host.querySelector(".paperbook"), dialog=host.closest("dialog");
  const seek=host.querySelector("input"), prev=host.querySelector(".previous"), next=host.querySelector(".next");
  // Cover 001 is the black print jacket. Its central spine is omitted from both covers.
  const mobile=matchMedia('(max-width:700px)').matches;
  const root=mobile?"assets/book-leaves-hd/":"assets/book-leaves/";
  const leaves=[root+"cover-right.webp"], pages=[leaves[0]];
  images.slice(2).forEach((url,n)=>{
    const stem=String(n+2).padStart(3,"0");
    for(const side of ["left","right"]){leaves.push(root+stem+"-"+side+".webp");pages.push(url);}
  });
  leaves.push(root+"cover-left.webp");pages.push(leaves[leaves.length-1]);
  const poster=new Image();poster.className="book-loading";poster.src=leaves[0];poster.alt="灯彩千年封面";
  panel.after(poster);
  seek.disabled=prev.disabled=next.disabled=true;
  host.querySelector(".enlarge").href=leaves[0];
  requestAnimationFrame(async ()=>{
    // Decode the paper images before enabling navigation. One persistent canvas
    // draws both the turning leaf and the spread underneath in the same frame.
    const decoded=(mobile?leaves.slice(0,1):leaves).map(url=>{const img=new Image();img.src=url;return img;});
    try {await Promise.all(decoded.map(img=>img.decode()));}
    catch {poster.alt="书页加载失败，请关闭后重新打开";return;}
    if(!dialog.open || !panel.isConnected)return;
    const leafNodes=mobile?leaves.map((url,index)=>{
      const leaf=document.createElement('div');leaf.className='book-hd-leaf';
      const image=new Image();image.alt='灯彩千年 · 第 '+(index+1)+' 页';image.decoding='async';
      leaf.append(image);panel.append(leaf);return leaf;
    }):[];
    function loadNearby(index){
      if(!mobile)return;
      leafNodes.forEach((leaf,n)=>{
        const img=leaf.firstChild;
        if(Math.abs(n-index)<=3){if(!img.hasAttribute('src'))img.src=leaves[n];}
        else if(Math.abs(n-index)>5)img.removeAttribute('src');
      });
    }
    const book=new St.PageFlip(panel,{width:450,height:683,size:"stretch",minWidth:mobile?Math.ceil(panel.clientWidth*.6):140,minHeight:210,maxWidth:500,maxHeight:760,autoSize:false,usePortrait:mobile,showCover:true,flippingTime:650,maxShadowOpacity:.32,mobileScrollSupport:true});    function update(index){
      loadNearby(index);
      seek.value=index;
      host.querySelector("output").textContent=index===0?"封面":index===pages.length-1?"封底":"内页 "+(1+Math.floor((index-1)/2))+" / "+(images.length-2);
      host.querySelector(".enlarge").href=pages[index];
      prev.disabled=index===0;next.disabled=index>=pages.length-1;
    }
    function key(event){
      if(event.target===seek)return;
      if(event.key==="ArrowRight"){event.preventDefault();book.flipNext();}
      if(event.key==="ArrowLeft"){event.preventDefault();book.flipPrev();}
    }
    book.on("flip",e=>update(e.data));
    book.on("init",()=>{poster.hidden=true;seek.disabled=false;update(0);});
    if(mobile){loadNearby(0);book.loadFromHTML(leafNodes);}
    else book.loadFromImages(leaves);
    seek.max=pages.length-1;
    seek.oninput=()=>{book.turnToPage(Number(seek.value));update(book.getCurrentPageIndex());};
    prev.onclick=()=>book.flipPrev();next.onclick=()=>book.flipNext();
    dialog.addEventListener("keydown",key);
    dialog.addEventListener("close",()=>{dialog.removeEventListener("keydown",key);book.destroy();},{once:true});
    update(0);
  });
};
