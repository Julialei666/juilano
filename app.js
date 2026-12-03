/* ==========================================================================
   天马行空 · 套娃作品集
   --------------------------------------------------------------------------
   关键点：
   - 网页本体固定为 1440 × 960，只做等比 scale + x/y 平移。
   - 独立电脑阶段与房间阶段都用同一份 .browser。
   - 房间阶段额外叠一层 girl-overlay.png，所以人物背影真实地挡在网页前面。
   ========================================================================== */
(() => {
  "use strict";

const DETAIL = {
    book: ["书籍装帧", "摩天轮上的作品入口。这里可以放封面、跨页、纸张和装帧过程。"],
    app: ["ADHD App 设计", "旋转木马上的作品入口。这里可以放体验流程、界面和设计思考。"],
    museum: ["攀枝花博物馆文创", "茶杯游乐设施上的作品入口。这里可以放文创实物、包装和应用场景。"],
    aigc: ["AIGC 影像", "视频播放器与项目说明的预留位。可以继续接入真实影像、分镜和生成过程。"],
    code: ["Web coding", "交互网页与代码项目预留位。这里可以放源码、技术拆解和线上地址。"],
    about: ["关于我", "你好，我是雷芊雯。这里可以继续补充个人介绍、经历与联系方式。"],
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const stage = $("#stage");
  const browser = $("#browser");
  const browserChrome = $("#browserChrome");
  const camera = $("#cameraWorld");
  const girlLayer = $("#girlLayer");
  const girlButton = $("#girlButton");
  const progressBar = $("#progressBar");
  const scrollHint = $("#scrollHint");
  const dialog = $("#detail");
  const detailContent = $("#detailContent");

  let activeTab = "world";
  let timeline = null;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  if (!window.gsap || !window.ScrollTrigger) {
    console.warn("GSAP unavailable");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  // Mobile browser chrome changes height during a swipe; it must not rebuild
  // the pinned camera on every address-bar animation.
  ScrollTrigger.config({ignoreMobileResize:true});

  /* ------------------------------------------------------------------------
     固定设计坐标 → 视口变换
     --------------------------------------------------------------------- */
  // Four inner LCD corners measured in the original photograph, clockwise.
  // The homography places the live DOM on the screen, including its slight tilt.
  let returningToPage = false;
  function fitDisplay(viewport, blend=0) {
    const lcd = [[677,171],[1261,171],[1255,554],[673,548]];
    const [a,b,c,d] = lcd.map((point,i)=>point.map((n,axis)=>viewport ? n+(viewport[i][axis]-n)*blend : n));
    browser.style.height = (938+(1440*stage.clientHeight/stage.clientWidth-938)*blend)+"px";
    const dx = b[0]-c[0], dy = b[1]-c[1];
    const ex = d[0]-c[0], ey = d[1]-c[1];
    const sx = a[0]-b[0]+c[0]-d[0], sy = a[1]-b[1]+c[1]-d[1];
    const determinant = dx*ey-ex*dy;
    const g = (sx*ey-ex*sy)/determinant, h = (dx*sy-sx*dy)/determinant;
    const w = browser.offsetWidth, height = browser.offsetHeight;
    browser.style.transform = 'matrix3d('+[
      (b[0]-a[0]+g*b[0])/w,(b[1]-a[1]+g*b[1])/w,0,g/w,
      (d[0]-a[0]+h*d[0])/height,(d[1]-a[1]+h*d[1])/height,0,h/height,
      0,0,1,0,a[0],a[1],0,1
    ].join(',')+')';
  }

  // Dolly out from the LCD. Foreground depth projects the seated figure out of
  // the close-up, then brings her naturally into view as the camera retreats.
  function renderCamera(progress) {
    const w = stage.clientWidth, h = stage.clientHeight;
    const mobile = w <= 700;
    stage.classList.toggle('mobile-screen-contained',mobile&&progress>.08);
    const far = mobile ? Math.min(w/1670,h/942)*1.04 : Math.max(w/1670,h/942);
    const near = mobile ? w/574*1.08 : Math.max(w/574,h/372)*1.14;
    const scale = near * Math.pow(far/near,progress);
    const focusX = 967+(835-967)*progress;
    const focusY = 359+(471-359)*progress;
    camera.style.transform = 'translate('+(w/2-focusX*scale)+'px,'+(h*(mobile ? .47 : .5)-focusY*scale)+'px) scale('+scale+')';
    if(mobile)camera.querySelector('.desk-plate').style.opacity=clamp(progress/.12,0,1);
    else camera.querySelector('.desk-plate').style.opacity='';
    if(returningToPage){
      const blend=clamp(progress<=.24 ? (progress-.03)/.21 : (.44-progress)/.20,0,1);
      const left=focusX-w/(2*scale),top=focusY-h/(2*scale);
      const right=left+w/scale,bottom=top+h/scale;
      fitDisplay([[left,top],[right,top],[right,bottom],[left,bottom]],blend*blend*(3-2*blend));
      if(progress>.44 || progress<.03)returningToPage=false;
    }
    const depth = 0.53;
    const separation = far/scale-depth;
    girlLayer.hidden = separation <= 0.06;
    if (!girlLayer.hidden) {
      const relative = (1-depth)*far/(scale*separation);
      girlLayer.style.transformOrigin = focusX+'px '+focusY+'px';
      girlLayer.style.transform = 'scale('+relative+')';
    }
    const chrome = clamp((progress-.025)/.14,0,1);
    browserChrome.style.opacity = chrome;
    browserChrome.style.transform = 'translateY('+((1-chrome)*-55)+'px)';
    updateHUD(progress);
  }

  function updateHUD(progress) {
    if (progress > .7) window.preparePortraitFrames?.();
    progressBar.style.width = `${progress * 100}%`;


    document.body.classList.toggle("is-dark", progress > 0.56);
    scrollHint.textContent = progress > .9 ? "继续下滑，走近设计者 ↓" : "向下滚动，继续探索 ↓";

    const chromeLive = progress > 0.12;
    browserChrome.classList.toggle("is-live", chromeLive);
    browserChrome.inert = !chromeLive;

    const girlActive = progress > .86;
    girlLayer.setAttribute("aria-hidden", String(!girlActive));
    girlButton.classList.toggle("is-active", girlActive);
    girlButton.tabIndex = girlActive ? 0 : -1;
    gsap.set(girlButton, { pointerEvents: girlActive ? "auto" : "none" });
  }

  /* ------------------------------------------------------------------------
     标签页
     --------------------------------------------------------------------- */
  function activateTab(name) {
    if (!name || name === activeTab) return;
    const previous = $(`.panel[data-panel="${activeTab}"]`);
    const next = $(`.panel[data-panel="${name}"]`);
    if (!next) return;

    activeTab = name;

    $$(".tab").forEach((tab) => {
      const isActive = tab.dataset.tab === name;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });

    if (previous && previous !== next) {
      gsap.to(previous, {
        autoAlpha: 0,
        y: -8,
        duration: 0.26,
        ease: "power2.in",
        overwrite: true,
        onComplete: () => {
          previous.hidden = true;
          previous.classList.remove("is-active");
          gsap.set(previous, { clearProps: "opacity,visibility,transform" });
        },
      });
    }

    next.hidden = false;
    next.classList.add("is-active");
    gsap.fromTo(
      next,
      { autoAlpha: 0, y: 12 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.48,
        ease: "power3.out",
        overwrite: true,
        clearProps: "transform",
      }
    );
  }

  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activateTab(tab.dataset.tab);
      }
    });
  });

  $("#closeTab").addEventListener("click", () => {
    const order = ["world", "aigc", "code"];
    const index = order.indexOf(activeTab);
    activateTab(order[(index + 1) % order.length]);
  });

  /* ------------------------------------------------------------------------
     作品弹窗
     --------------------------------------------------------------------- */
  function openDetail(key) {
    window.showPortfolio(key, detailContent);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  $$("[data-work]").forEach((button) => {
    button.addEventListener("click", () => openDetail(button.dataset.work));
  });
  girlButton.addEventListener("click", () => window.openCredits());

  $("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  /* ------------------------------------------------------------------------
     初始化：网页可见、图层隐藏
     --------------------------------------------------------------------- */
  fitDisplay();
  const lens = { progress: 0 };
  renderCamera(0);
  timeline = gsap.to(lens, {
    progress: 1,
    ease: "none",
    onUpdate: () => renderCamera(lens.progress),
    scrollTrigger: {
      trigger: "#story", start: "top top", end: "bottom bottom",
      pin: matchMedia('(max-width:700px)').matches ? false : ".pin-stage", scrub: 0.35, anticipatePin: 1,
      onRefresh: () => { fitDisplay(); renderCamera(lens.progress); }
    }
  });
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });

  /** 调试：直接在控制台查看当前进度。 */
  window.nestedWorld = {
    get progress() {
      return timeline.scrollTrigger ? timeline.scrollTrigger.progress : 0;
    },
    setProgress(value) {
      if (!timeline.scrollTrigger) return;
      const trigger = timeline.scrollTrigger;
      window.scrollTo(0, trigger.start + (trigger.end - trigger.start) * clamp(Number(value) || 0, 0, 1));
    },
    returnToWorks() {
      activateTab("world");
      // Return to the live tabs at the close-up, before the keyboard reveal.
      this.setProgress(.24);
      ScrollTrigger.update();
      returningToPage = true;
      timeline.scrollTrigger.getTween()?.progress(1);
      browser.querySelector(".world-art-link--ferris, .ride--ferris").focus({preventScroll:true});
    },
    openDetail,
  };
})();
