(() => {
  const chapters = [
    ["个人简介","雷倩雯","我擅长把一个想法做成观众能看见、用户能上手的作品。在短片《误差》里，我从原创脚本一路做到剪辑和声音；在「初见」里，我把新手父母的育儿问题整理成场景，用 Codex 做出了可交互的原型。"],
    ["教育背景","重庆交通大学<br><span class='resume-subtitle'>艺术设计学院</span>","数字媒体艺术设计方向，本科。GPA 3.95，专业排名第 4。","课程成绩<br>视觉传达设计概论 94<br>设计策划与调研 92<br>视觉创意设计 91<br>数字媒体设计Ⅱ 90<br>视觉设计技术 89"],
    ["专业技能","掌握工具"],
    ["项目经历 · 影像","《误差》","独立构思科技与情感记忆冲突的故事，设计景别、构图、运镜及情绪节奏。运用 AIGC 制作角色、场景和动态素材，独立完成剪辑、音效与后期。"],
    ["项目经历 · 影像","《妖言》","围绕偏见与真相构思古风悬疑故事，主导八幕结构与多视角反转。制定角色、场景与分镜的视觉风格，将脚本和关键帧制作成动态短片。"],
    ["项目经历 · 交互设计","初见 <span class='latin-title'>CHUJIAN</span>","针对新手父母育儿知识碎片化的问题，按卧室、玩具房、客厅、厨房组织内容。设计新手模拟与月龄匹配双入口，优先完成 0—12 个月阶段的核心功能，用 Codex 搭建可交互的高保真原型。"],
    ["项目经历 · 产品策划","豆叮专注 <span class='latin-title'>App</span>","面向 ADHD 人群开展问卷与访谈，识别 7 项行为干扰因素。基于需求优先级规划任务拆解、AI 提醒、共同专注和情绪记录，完成信息架构、核心流程及高保真界面。"],
    ["校园经历 · 2024.12","校园跨年嘉年华","作为主要负责人，统筹面向 3000 人的活动方案、8 个集章点位、舞台演出和整点抽奖，协调百人志愿者团队、供应商、预算与物料。","实际触达 2500 人，集章兑奖率 65%，抽奖参与超 1800 人次，满意度 92%。现场零安全事故，活动结束后整理执行 SOP 和复盘报告。"],
    ["校园经历 · 2024.10","“奔跑吧，青春”<br><span class='resume-subtitle'>师生环校跑</span>","负责 2.7 公里赛道的补给、摄影和医疗点布局，统筹物资、奖品核销、现场调度与应急处理，协助 958 名选手安全完赛。"],
    ["校园经历","学院青年志愿者协会<br><span class='resume-subtitle'>办公室主任</span>","任办公室主任，参与志愿活动组织与执行，负责人员沟通、工作协调，以及活动资料和会议记录整理。"],
    ["荣誉奖项","竞赛获奖","第十届“两岸新锐设计竞赛·华灿奖”总赛一等奖","第17届全国大学生广告艺术大赛重庆赛区一等奖","第13届未来设计师·全国高校数字艺术设计大赛重庆赛区一等奖","第十届“两岸新锐设计竞赛·华灿奖”赛区赛二等奖","第14届未来设计师·全国高校数字艺术设计大赛重庆赛区二等奖","第12届未来设计师·全国高校数字艺术设计大赛重庆赛区三等奖","第12届未来设计师·全国高校数字艺术设计大赛哔哩哔哩视频设计专题赛人气奖"]
  ];
  const dialog=document.createElement("section");
  dialog.className="resume-scene";
  dialog.setAttribute("aria-label","雷倩雯的个人简历");
  dialog.innerHTML='<video class="orbit-video" src="assets/girl-standing-loop.webm" muted loop playsinline preload="metadata" aria-label="雷倩雯手持电脑原地转身"></video><div class="resume-scroll" tabindex="0" aria-label="个人简历字幕"></div><div class="resume-actions"><button type="button" class="back">← 回到作品</button><button type="button" class="toggle">暂停</button><button type="button" data-document="resume">简历</button></div>';
  document.querySelector("#story").after(dialog);
  const video=dialog.querySelector("video"), scroll=dialog.querySelector(".resume-scroll"), toggle=dialog.querySelector(".toggle");
  window.prepareMobilePortrait?.(video);
  // Called directly by the entering touch gesture, before Safari loses its
  // user activation. IntersectionObserver remains the desktop fallback.
  window.startPortrait=()=>play();
  function softwareSkills(){
    const tools=[["Ps","Photoshop"],["Ai","Illustrator"],["Pr","Premiere Pro"],["Ae","After Effects"],["GPT","ChatGPT"],["TD","TouchDesigner"],["DS","DeepSeek"]];
    const group=document.createElement("div");
    group.className="software-skills";
    group.innerHTML='<div role="list" aria-label="软件技能"></div>';
    for(const [mark,name] of tools){
      const item=document.createElement("span");
      item.className="software-icon";
      item.role="listitem";
      item.title=name;
      item.setAttribute("aria-label",name);
      item.textContent=mark;
      group.firstChild.append(item);
    }
    return group;
  }  for(const [label,title,...lines] of chapters){
    const section=document.createElement("section");
    if (title==="《妖言》" || ["教育背景","校园经历 · 2024.12","荣誉奖项"].includes(label)) section.classList.add("resume-paper");
    section.classList.add("resume-beat");
    section.innerHTML='<small>'+label+'</small><h2>'+title+'</h2>'+lines.map(t=>'<p>'+t+'</p>').join("");
    const copy=document.createElement("div");
    copy.className="resume-copy";
    copy.append(...Array.from(section.children));
    if(label==="专业技能")copy.append(softwareSkills());
    section.append(copy);
    scroll.append(section);
  }
  // Measure against the actual scrollport so reversing or pausing keeps the
  // typography at the same point in the sequence as the reader left it.
  const ending=document.createElement("section");
  ending.className="resume-ending";
  ending.setAttribute("aria-label","感谢观看与联系方式");
  ending.innerHTML='<div class="ending-copy"><h2>感谢观看</h2><address><a href="mailto:julia_lei@yeah.net">邮箱 · julia_lei@yeah.net</a><a href="tel:13718359444">电话 · 137 1835 9444</a></address><nav aria-label="结束后的操作"><button type="button" class="replay">重新观看</button><button type="button" data-document="resume">简历</button><button type="button" data-document="portfolio">作品集</button></nav></div>';
  scroll.append(ending);
  ending.querySelector(".replay").onclick=()=>{
    video.pause();
    scroll.scrollTop=0;
    window.nestedWorld.returnToWorks();
    window.nestedWorld.setProgress(0);
    window.ScrollTrigger?.update();
  };
  const beats=Array.from(scroll.children).filter(beat=>beat!==ending);
  function positionCaptions(){
    const center=scroll.getBoundingClientRect().top+scroll.clientHeight*.5;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile=matchMedia('(max-width:700px)').matches;
    const rect=ending.getBoundingClientRect();
    const progress=Math.max(0,Math.min(1,(scroll.getBoundingClientRect().bottom-rect.top)/(scroll.clientHeight*.6)));
    dialog.style.setProperty("--ending-progress",progress);
    ending.style.setProperty("--thanks-opacity",Math.max(0,(progress-.65)/.35));
    dialog.classList.toggle('is-ending',mobile && progress>=.98);
    for(const beat of mobile?[]:beats){
      const rect=beat.getBoundingClientRect();
      const distance=(rect.top+rect.height/2-center)/Math.max(1,scroll.clientHeight);
      const opacity=reduced||mobile ? 1 : Math.max(0,Math.min(1,(.66-Math.abs(distance))/.28));
      beat.style.setProperty("--ink-opacity",opacity);
      beat.style.setProperty("--ink-rise",reduced||mobile?"0px":Math.max(-12,Math.min(12,distance*20))+"px");
    }
  }
  scroll.addEventListener("scroll",positionCaptions,{passive:true});
  new ResizeObserver(positionCaptions).observe(scroll);
  let frameId=0, lastTime=0, fraction=0, readingUntil=0, touchingCaptions=false, userScrolling=false;
  // Let native finger scrolling and its momentum finish before the gentle
  // automatic roll resumes. The portrait keeps playing throughout.
  const readingGesture=()=>{userScrolling=true;readingUntil=performance.now()+1400;};
  scroll.addEventListener('scroll',()=>{if(userScrolling)readingUntil=performance.now()+1400;},{passive:true});
  scroll.addEventListener('touchstart',()=>{touchingCaptions=true;readingGesture();},{passive:true});
  scroll.addEventListener('touchmove',readingGesture,{passive:true});
  for(const type of ['touchend','touchcancel'])scroll.addEventListener(type,()=>{touchingCaptions=false;readingGesture();},{passive:true});
  scroll.addEventListener('wheel',readingGesture,{passive:true});
  function tick(){
    const time=video.currentTime;
    // Use decoded media time so buffering and pause also hold the captions.
    let delta=time-lastTime;
    if(delta<0 && Number.isFinite(video.duration))delta+=video.duration;
    lastTime=time;
    if(matchMedia('(max-width:700px)').matches&&(touchingCaptions||performance.now()<readingUntil)){
      fraction=0;frameId=requestAnimationFrame(tick);return;
    }
    userScrolling=false;
    // Add the automatic advance to the live native scroll offset, including
    // any distance the wheel or trackpad has just contributed.
    const speed=matchMedia('(max-width:700px)').matches?Math.max(10,scroll.clientHeight*.032):Math.max(22,scroll.clientHeight*.043);
    fraction+=Math.max(0,delta)*speed;
    const advance=Math.floor(fraction);
    fraction-=advance;
    if(advance) scroll.scrollTop+=advance;
    frameId=requestAnimationFrame(tick);
  }
  async function play(){try{await video.play();}catch{toggle.textContent="播放";}}
  video.onplay=()=>{cancelAnimationFrame(frameId);lastTime=video.currentTime;fraction=0;toggle.textContent="暂停";frameId=requestAnimationFrame(tick);};
  video.onpause=()=>{cancelAnimationFrame(frameId);toggle.textContent="继续播放";};
  toggle.onclick=()=>{if(!video.paused){video.pause();return;}if(scroll.scrollTop+scroll.clientHeight>=scroll.scrollHeight-1)scroll.scrollTop=0;play();};
  dialog.querySelector(".back").onclick=()=>window.nestedWorld.returnToWorks();
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let inView=false;
  // The profile is the next physical section. Downward and reverse scrolling
  // use the same document path, including wheel, trackpad and keyboard input.
  new IntersectionObserver(([entry])=>{
    const visible=entry.intersectionRatio>=.55;
    if(visible===inView)return;
    inView=visible;
    if(!visible){if(!document.body.classList.contains('is-mobile-profile'))video.pause();return;}
    positionCaptions();
    if(!reduced.matches)play();
    else toggle.textContent="播放";
  },{threshold:[0,.55,1]}).observe(dialog);
  window.openCredits=()=>dialog.scrollIntoView({behavior:reduced.matches||matchMedia('(max-width:700px)').matches?"instant":"smooth",block:"start"});
})();
