'use strict';
// Cinematic flourishes remain decorative; all invitation content and controls work without them.
(() => {
  const hero = document.getElementById('welcome');
  const sky = hero.querySelector('.sky-show');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const replay = document.getElementById('replay');

  function prepareSky() {
    sky.replaceChildren();
    if (reduced.matches) return;
    const configs = [
      {left:'16%', top:'18%', delay:3.9, radius:38},
      {left:'86%', top:'29%', delay:5.25, radius:47},
      {left:'12%', top:'37%', delay:7.2, radius:29},
      {left:'87%', top:'17%', delay:9.1, radius:35}
    ];
    for (const config of configs) {
      const bloom = document.createElement('div');
      bloom.className = 'sky-burst';
      bloom.style.setProperty('--left', config.left);
      bloom.style.setProperty('--top', config.top);
      for (let n=0;n<18;n++){
        const dot=document.createElement('i');
        const angle=(n/18)*Math.PI*2 + Math.random()*.1;
        const radius=config.radius*(.7+Math.random()*.45);
        dot.style.setProperty('--x',Math.cos(angle)*radius+'px');
        dot.style.setProperty('--y',Math.sin(angle)*radius+'px');
        dot.style.setProperty('--dot',(1.2+Math.random()*1.8)+'px');
        dot.style.setProperty('--burst-delay',(config.delay+Math.random()*.21)+'s');
        bloom.append(dot);
      }
      sky.append(bloom);
    }
  }
  prepareSky();

  let replayTimer;
  function restart(){
    hero.classList.remove('is-playing');
    prepareSky();
    void hero.offsetWidth;
    hero.classList.add('is-playing');
  }
  replay.addEventListener('click',()=>{
    clearTimeout(replayTimer);
    const needsScroll=window.scrollY>45;
    window.scrollTo({top:0, behavior:reduced.matches?'auto':'smooth'});
    if(needsScroll&&!reduced.matches) replayTimer=setTimeout(restart,650);
    else restart();
  });

  // A smooth, very small parallax shift keeps the palace feeling dimensional.
  let pending=false;
  function onScroll(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      const height=hero.offsetHeight, y=window.scrollY;
      document.body.classList.toggle('on-paper',y>height-90);
      if(!reduced.matches&&y<height){
        hero.style.setProperty('--parallax',Math.min(48,y*.08)+'px');
      }
    });
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  // Observe groups rather than hiding entire sections, so text appears naturally during scrolling.
  if('IntersectionObserver' in window&&!reduced.matches){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting){
          entry.target.classList.add('cinema-on');
          observer.unobserve(entry.target);
        }
      }
    },{rootMargin:'0px 0px -3% 0px',threshold:.06});
    function register(el,delay=0,event=false){
      if(el.classList.contains('cinema-enter'))return;
      el.classList.add('cinema-enter');
      if(event)el.classList.add('cinema-event');
      el.style.setProperty('--enter-delay',delay+'ms');
      observer.observe(el);
      // No invisible keyboard targets, even when the visitor tabs ahead.
      el.addEventListener('focusin',()=>el.classList.add('cinema-on'),{once:true});
    }
    document.querySelectorAll('.section').forEach(section=>{
      let index=0;
      Array.from(section.children).forEach(el=>{
        if(el.classList.contains('timeline')||el.classList.contains('arch-card')||el.hidden)return;
        register(el,Math.min((index++)*65,180));
      });
    });
    document.querySelectorAll('.arch-card > :not(.arch-dots):not(.arch-floral)').forEach((el,i)=>register(el,(i%3)*45));
    document.querySelectorAll('.story-copy p').forEach((el,i)=>register(el,i*130));
    function registerEvents(){
      document.querySelectorAll('.event').forEach((el,i)=>register(el,(i%3)*70,true));
    }
    registerEvents();
    // Language toggling re-renders the wedding timeline.
    const timelineObserver=new MutationObserver(()=>registerEvents());
    document.querySelectorAll('.timeline').forEach(el=>timelineObserver.observe(el,{childList:true}));
    document.documentElement.classList.add('cinema-ready');
  }

  // A short golden glimmer follows each completed scratch seal.
  document.addEventListener('sealreveal',event=>{
    if(reduced.matches)return;
    const seal=event.target;
    for(let i=0;i<9;i++){
      const p=document.createElement('i');p.className='seal-particle';
      const angle=i*Math.PI*2/9,r=24+Math.random()*42;
      p.style.setProperty('--x',Math.cos(angle)*r+'px');
      p.style.setProperty('--y',Math.sin(angle)*r+'px');
      seal.append(p);
      p.addEventListener('animationend',()=>p.remove(),{once:true});
      setTimeout(()=>p.remove(),1100);
    }
  });
})();
