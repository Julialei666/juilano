(() => {
  const archive = "project-assets/";
  const originals = "assets/originals/";
  const series = (count, make) => Array.from({length:count}, (_,index) => make(index));
  const works = {
    book: ["灯彩千年", "书籍装帧 · 灯彩之源、江南灯韵、岭南灯俗、宫灯双璧", series(56,index => archive+"book-pages/"+String(index).padStart(3,"0")+".webp")],
    app: ["豆叮专注", "ADHD 专注陪伴设计 · 首页、习惯打卡、AI 对话、社区与个人中心", ["Home","习惯打卡","AI Result Chat","Community News","Profile"].map(name => originals+name+".png").concat([4,7,10,11,18,21,24,28].map(page=>archive+"work-"+page+".webp"))],
    museum: ["攀枝花博物馆彩钛文创", "从城市文化、纹样提炼到彩钛产品与礼盒。", [51,44,46,50].map(page=>"assets/museum/"+page+".jpg").concat([110,120,141,147].map(num=>originals+"museum-"+num+".jpg"),series(22,index=>"assets/museum/"+(index+30)+".jpg"))]
  };
  const film = document.querySelector('[data-panel="aigc"]');
  // Film descriptions, posters and media paths from the Tianma portfolio.
  const films = [{name:'妖言',en:'BEYOND THE RUMOUR',line:'所闻非全貌，何以断善恶。',text:'年轻修录官沈言重修《穷奇录》，在相互矛盾的卷宗、民间传闻与亲眼所见之间，重新审视善恶。当偏见成为记录，真相该由谁书写？',file:'yaoyan',poster:'film-art-0.webp'}, {name:'泡泡玛特',en:'MOLLY · 20TH ANNIVERSARY',line:'以想象，致敬 MOLLY 的二十年。',text:'以泡泡玛特 MOLLY 20 周年为创作主题，运用 AIGC 影像展开创意表达，将角色形象、场景与动态视觉串联，呈现一段关于 MOLLY 的想象之旅。',file:'popmart'}, {name:'误差',en:'THE BEAUTY OF IMPERFECTION',line:'不完美，才是人的灵魂所在。',text:'陪伴机器人织忆想修复老周的一件旧毛衣，却发现长短不一的衣袖承载着妻子淑贞留下的记忆。它逐渐理解：人所珍藏的，是爱与时间留下的不完美痕迹。',file:'error'}];
  film.innerHTML = '<section class="screening"><div class="theatre-frame"><div class="film-stage"><video playsinline controls preload="metadata"></video><article aria-live="polite"><div class="film-titles"><i lang="en"></i><h2></h2><h3></h3><p></p></div><button type="button">播放影片 ▷</button></article></div></div><footer><nav aria-label="选择短片"></nav><button class="film-info" type="button">影片介绍</button></footer></section>';  const player = film.querySelector("video");
  // Extend the actual perimeter pixels into the gutters and the film selector.
  // All destinations use local layout coordinates, before the laptop perspective.
  const screening=film.querySelector(".screening");
  const frame=screening.querySelector(".theatre-frame");
  const backdrop=document.createElement("canvas");
  backdrop.className="screening-perimeter";
  backdrop.setAttribute("aria-hidden","true");
  screening.prepend(backdrop);
  const artwork=new Image();
  function paintPerimeter(){
    const width=screening.clientWidth, height=screening.clientHeight;
    if(!artwork.naturalWidth || !width || !height || !frame.offsetWidth)return;
    backdrop.width=width;
    backdrop.height=height;
    const ctx=backdrop.getContext("2d");
    const w=artwork.naturalWidth, h=artwork.naturalHeight;
    const left=frame.offsetLeft, top=frame.offsetTop;
    const xs=[0,left,left+frame.offsetWidth,width];
    const ys=[0,top,top+frame.offsetHeight,height];
    const sourceX=[[0,1],[0,w],[w-1,1]];
    const sourceY=[[0,1],[0,h],[h-1,1]];
    for(let row=0;row<3;row++){
      for(let col=0;col<3;col++){
        if(row===1 && col===1)continue;
        const dw=xs[col+1]-xs[col], dh=ys[row+1]-ys[row];
        if(dw>0 && dh>0)ctx.drawImage(artwork,sourceX[col][0],sourceY[row][0],sourceX[col][1],sourceY[row][1],xs[col],ys[row],dw,dh);
      }
    }
  }
  artwork.onload=paintPerimeter;
  artwork.src="assets/screening-frame.png";
  const perimeterObserver=new ResizeObserver(paintPerimeter);
  perimeterObserver.observe(screening);
  perimeterObserver.observe(frame);
  const intro = film.querySelector("article");
  const info = film.querySelector(".film-info");
  function showIntro(){ player.pause(); intro.hidden=false; info.hidden=true; }
  function selectFilm(index){
    const {name:title,en,line,text:description,file,poster}=films[index];
    player.poster=poster ? archive+poster : "assets/"+file+"-cover.jpg";
    player.src=archive+"media/"+file+".mp4";
    player.load();
    player.setAttribute("aria-label",title);

    intro.querySelector("i").textContent=en;
    intro.querySelector("h2").textContent=title;
    intro.querySelector("h3").textContent=line;
    intro.querySelector("p").textContent=description;
    film.querySelectorAll("nav button").forEach((button,n)=>button.setAttribute("aria-pressed",String(n===index)));
    showIntro();
  }
  films.forEach(({name:title},index)=>{
    const button=document.createElement("button");
    button.textContent=title; button.onclick=()=>selectFilm(index);
    film.querySelector("nav").append(button);
  });
  intro.querySelector("button").onclick=async()=>{
    try {await player.play(); intro.hidden=true; info.hidden=false;} catch {showIntro();}
  };
  info.onclick=showIntro;
  selectFilm(0);
  new MutationObserver(()=>{if(film.hidden)player.pause();else paintPerimeter()}).observe(film,{attributes:true,attributeFilter:["hidden"]});  document.querySelector('[data-panel="code"]').innerHTML='<article class="code-work"><img src="assets/chujian-room.png" alt="初见育儿平台房间场景"><div><h2>初见</h2><p>育儿平台 · 交互网页设计</p><a href="https://chujian-babycare.pages.dev/" target="_blank" rel="noopener">进入初见育儿平台 ↗</a></div></article>';
  const shortcut=document.createElement("button");
  shortcut.className="works-shortcut";
  shortcut.dataset.work="index";
  shortcut.setAttribute("aria-label","直达高光作品");
  shortcut.title="直达高光作品";
  shortcut.innerHTML='<span class="letter-flap" aria-hidden="true"></span>';
  document.querySelector('[data-panel="world"]').append(shortcut);
  window.showPortfolio=function show(key,host){
    if(key==="index"){
      host.innerHTML='<h2>高光作品</h2><nav class="work-nav"></nav>';
      for(const [id,title] of [...Object.entries(works).map(([id,item])=>[id,item[0]]),["aigc","梦境放映厅"],["code","初见育儿平台"]]){
        const button=document.createElement("button");
        button.textContent=title;
        button.onclick=()=>{
          if(works[id])return show(id,host);
          host.closest("dialog").close();
          window.nestedWorld.setProgress(.42);
          document.querySelector('[data-tab="'+id+'"]').click();
        };
        host.querySelector("nav").append(button);
      }
      return;
    }
    if(key==="about"){
      host.innerHTML='<div class="portrait-front" role="img" aria-label="雷倩雯"></div><h2>雷倩雯</h2><p>视觉传达设计 · 数字媒体艺术设计方向</p><p>品牌、书籍、数字产品与 AIGC 影像</p><a href="assets/lei-qianwen-resume.pdf" download>下载简历与作品集</a>　<a href="mailto:julia_lei@yeah.net">联系我</a>';
      return;
    }
    const [title,note,images]=works[key];
    if(key==="app"){window.openDouding(host);return;}
    if(key==="book"){window.openLanternBook(host,images);return;}
    host.innerHTML='<h2></h2><p></p><figure class="work-board"><a target="_blank" rel="noopener" title="放大查看"><img></a></figure><nav class="work-nav"><button>上一页</button><input type="range" min="1" aria-label="跳至作品页"><output aria-live="polite"></output><button>下一页</button></nav>';
    host.querySelector("h2").textContent=title;
    host.querySelector("p").remove();
    host.querySelector("h2").classList.add("museum-title");
    const slider=host.querySelector("input");
    slider.max=images.length;
    const [prev,next]=host.querySelectorAll("button");
    function page(number){
      const img=host.querySelector("img");
      img.src=images[number-1];img.alt=title+" · "+number;
      img.parentElement.href=img.src;
      slider.value=number;
      host.querySelector("output").textContent=number+" / "+images.length;
      prev.disabled=number===1;next.disabled=number===images.length;
    }
    prev.onclick=()=>page(Number(slider.value)-1);
    next.onclick=()=>page(Number(slider.value)+1);
    slider.oninput=()=>page(Number(slider.value));
    page(1);
  };
})();

window.openDouding=function(host){
 const screens=[["routes","选择旅程"],["seat","选择座位"],["home","首页"],["focus","专注中"],["tickets","旅程票根"],["pause","暂停旅程"],["community","一起专注"],["profile","专注记录"]];
 host.innerHTML='<article class="douding-case"><div class="phone-lineup" tabindex="0" role="group" aria-label="豆叮 App 界面，左右滑动或使用方向键切换"></div><nav class="douding-select" aria-label="查看产品界面"></nav><section class="douding-context"><h3>从开始，到抵达</h3><p>选择旅程与座位，进入地图上的专注过程。暂停后保留进度，完成后收集票根与城市纪念。</p></section><nav class="phone-controls" aria-label="手机展示切换"><button type="button" class="phone-prev" aria-label="上一个界面">←</button><output aria-live="polite"></output><button type="button" class="phone-next" aria-label="下一个界面">→</button></nav></article>';
 const lineup=host.querySelector(".phone-lineup");
 const top=host.querySelector(".douding-context");host.querySelector(".douding-case").prepend(top);top.after(host.querySelector(".douding-select"));
 const nav=host.querySelector(".douding-select");
 let selected=2,renderVersion=0;
 lineup.innerHTML='<p class="phone-loading" role="status">正在加载界面…</p>';
 async function render(){
  const version=++renderVersion,fragment=document.createDocumentFragment();
  [-2,-1,0,1,2].forEach(offset=>{
   const index=(selected+offset+screens.length)%screens.length;
   const [file,label]=screens[index];
   const figure=document.createElement("figure");
   figure.className="device device-"+Math.abs(offset);
   figure.dataset.offset=offset;
   figure.innerHTML='<button type="button" class="device-preview" aria-label="'+label+'"'+(offset===0?' aria-current="true"':' tabindex="-1"')+'><span class="phone-shell"><span class="phone-display"><img class="phone-screen" src="assets/douding/'+file+'.webp" alt="'+label+'" decoding="async" draggable="false"></span><img class="phone-hardware" src="assets/douding/iphone15-frame.png" alt="" draggable="false"></span></button><figcaption>'+label+'</figcaption>';
   figure.querySelector('button').onclick=()=>{if(offset!==0){selected=index;render();}};
   fragment.append(figure);
  });
  await Promise.all(Array.from(fragment.querySelectorAll('img')).map(image=>image.decode().catch(()=>{})));
  if(version!==renderVersion||!lineup.isConnected)return;
  lineup.replaceChildren(fragment);
  nav.querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===selected)));
  host.querySelector('.phone-controls output').textContent=(selected+1)+' / '+screens.length+' · '+screens[selected][1];
 }
 screens.forEach(([file,label],i)=>{const b=document.createElement("button");b.textContent=label;b.onclick=()=>{selected=i;render()};nav.append(b)});
 const step=direction=>{selected=(selected+direction+screens.length)%screens.length;render();};
 host.querySelector('.phone-prev').onclick=()=>step(-1);
 host.querySelector('.phone-next').onclick=()=>step(1);
 lineup.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}});
 let start=null;
 lineup.addEventListener('pointerdown',e=>{if(e.isPrimary)start={x:e.clientX,y:e.clientY};},{passive:true});
 lineup.addEventListener('pointerup',e=>{
   if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
   if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){e.preventDefault();step(dx<0?1:-1);}
 });
 lineup.addEventListener('pointercancel',()=>start=null,{passive:true});
 render();
};
