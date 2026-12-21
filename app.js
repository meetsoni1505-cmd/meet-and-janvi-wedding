'use strict';
const byId=id=>document.getElementById(id);
const venue='Hotel Vrundavan, near Madhavkampa, Bayad, Gujarat, India';
const events=[
 {day:24,time:'07:15',label:'7:15 AM',guTime:'સવારે ૭:૧૫',en:'Ganesh Sthapan',gu:'ગણેશ સ્થાપન'},
 {day:24,time:'08:30',label:'8:30 AM',guTime:'સવારે ૮:૩૦',en:'Mandap Muhurat',gu:'મંડપ મુહૂર્ત'},
 {day:24,time:'09:15',label:'9:15 AM',guTime:'સવારે ૯:૧૫',en:'Pithi',gu:'પીઠી'},
 {day:24,time:'15:30',label:'3:30 PM',guTime:'બપોરે ૩:૩૦',en:'Mameru',gu:'મામેરું'},
 {day:24,time:'19:00',label:'7:00 PM',guTime:'સાંજે ૭:૦૦',en:'Dinner',gu:'ભોજન સમારંભ',venue:true},
 {day:24,time:'22:00',label:'10:00 PM',guTime:'રાત્રે ૧૦:૦૦',en:'Raas Garba',gu:'રાસ ગરબા',venue:true,featured:true},
 {day:25,time:'08:30',label:'8:30 AM',guTime:'સવારે ૮:૩૦',en:'Grah Shanti',gu:'ગ્રહશાંતિ'},
 {day:25,time:'16:00',label:'4:00 PM',guTime:'સાંજે ૪:૦૦',en:'Jaan Prasthan',gu:'જાન પ્રસ્થાન'},
 {day:25,time:'17:30',label:'5:30 PM',guTime:'સાંજે ૫:૩૦',en:'Hast Melap',gu:'હસ્ત મેળાપ',venue:true,featured:true}
];
let lang='en';
function renderEvents(){
 for (const day of [24,25]){
   const container=byId('events'+day);container.replaceChildren();
   for(const e of events.filter(item=>item.day===day)){
     const row=document.createElement('div');row.className='event';
     const span=document.createElement('span');span.setAttribute('aria-hidden','true');
     const info=document.createElement('div');
     const name=document.createElement('div');name.className='event-name';name.textContent=e[lang];
     const translation=document.createElement('div');translation.className='event-translation';translation.textContent=e[lang==='en'?'gu':'en'];
     const time=document.createElement('time');time.className='event-time';time.dateTime='2027-02-'+e.day+'T'+e.time+':00+05:30';time.textContent=lang==='gu'?e.guTime:e.label;
     info.append(name,translation);row.append(span,info,time);container.append(row);
   }
 }
}
function translate(){
 document.documentElement.lang=lang;
 document.querySelectorAll('[data-en][data-gu]').forEach(el=>el.textContent=el.dataset[lang]);
 const language=byId('language');language.textContent=lang==='en'?'ગુ':'EN';
 language.setAttribute('aria-label',lang==='en'?'Switch to Gujarati':'Switch to English');
 renderEvents();
}
byId('language').addEventListener('click',()=>{lang=lang==='en'?'gu':'en';translate()});
renderEvents();

// Gold scratch seals, with an accessible non-gesture alternative.
const canvases=[...document.querySelectorAll('.scratch canvas')];
const scratches=canvases.map(c=>({canvas:c,revealed:false,drawing:false,last:null}));
function drawSeal(item){
 if(item.revealed)return;
 const c=item.canvas,rect=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
 if(item.initialized&&c.width===width&&c.height===height)return;
 item.initialized=true;c.width=width;c.height=height;
 const ctx=c.getContext('2d'),w=c.width,h=c.height;
 ctx.globalCompositeOperation='source-over';
 const g=ctx.createLinearGradient(0,0,w,h);
 g.addColorStop(0,'#916b35');g.addColorStop(.3,'#d3b377');g.addColorStop(.48,'#f6e0a7');g.addColorStop(.65,'#b58b43');g.addColorStop(1,'#896332');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(let i=0;i<Math.min(w*h/17,2400);i++){ctx.fillStyle=i%3?'rgba(255,245,204,.32)':'rgba(109,78,25,.25)';ctx.fillRect(Math.random()*w,Math.random()*h,1.5*dpr,1*dpr)}
 ctx.strokeStyle='rgba(255,244,202,.72)';ctx.lineWidth=1*dpr;ctx.strokeRect(5*dpr,5*dpr,w-10*dpr,h-10*dpr);
 ctx.fillStyle='#fff4cc';ctx.font=(36*dpr)+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✧',w/2,h/2);
}
function reveal(item){
 if(item.revealed)return;
 item.revealed=true;item.canvas.classList.add('done');
 item.canvas.parentElement.classList.add('seal-open');
 item.canvas.parentElement.dispatchEvent(new CustomEvent('sealreveal',{bubbles:true}));
 if(scratches.every(s=>s.revealed)){
   byId('revealDate').hidden=true;
   byId('dateDetails').hidden=false;
 }
}
function scratch(item,e){
 if(item.revealed||!item.drawing)return;
 const c=item.canvas,r=c.getBoundingClientRect(),ctx=c.getContext('2d'),p={x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};
 ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=35*c.width/r.width;
 ctx.beginPath();ctx.moveTo(item.last?.x??p.x,item.last?.y??p.y);ctx.lineTo(p.x+.01,p.y+.01);ctx.stroke();item.last=p;
}
function progress(item){
 const c=item.canvas,ctx=c.getContext('2d'),data=ctx.getImageData(0,0,c.width,c.height).data;
 let clear=0,total=0;for(let i=3;i<data.length;i+=64){if(data[i]<20)clear++;total++}
 if(clear/total>.37)reveal(item);
}
scratches.forEach(item=>{
 drawSeal(item);
 item.canvas.addEventListener('pointerdown',e=>{e.preventDefault();item.canvas.setPointerCapture(e.pointerId);item.drawing=true;item.last=null;scratch(item,e)});
 item.canvas.addEventListener('pointermove',e=>{if(item.drawing){scratch(item,e);if(Math.random()<.25)progress(item)}});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])item.canvas.addEventListener(name,()=>{if(item.drawing){item.drawing=false;progress(item)}});
});
byId('revealDate').addEventListener('click',()=>scratches.forEach(reveal));
const observer=new ResizeObserver(entries=>{for(const entry of entries){const item=scratches.find(s=>s.canvas===entry.target);if(item&&!item.drawing&&!item.revealed)drawSeal(item)}});
canvases.forEach(c=>observer.observe(c));

// The countdown uses explicit IST, regardless of visitors' time zones.
const startTime=Date.parse('2027-02-24T07:15:00+05:30');
const finishTime=Date.parse('2027-02-25T17:30:00+05:30');
function updateCountdown(){
 const now=Date.now(),target=now<startTime?startTime:finishTime,delta=Math.max(0,Math.floor((target-now)/1000));
 const pad=n=>String(n).padStart(2,'0');
 byId('days').textContent=pad(Math.floor(delta/86400));byId('hours').textContent=pad(Math.floor(delta%86400/3600));byId('minutes').textContent=pad(Math.floor(delta%3600/60));byId('seconds').textContent=pad(delta%60);
 if(now>=startTime){const p=byId('countdownCaption');p.dataset.en=now>=finishTime?'Our special day has arrived!':'Until our Hast Melap · 25 February';p.dataset.gu=now>=finishTime?'અમારો શુભ દિવસ આવી ગયો!':'હસ્ત મેળાપ સુધી · ૨૫ ફેબ્રુઆરી';p.textContent=p.dataset[lang]}
}
updateCountdown();setInterval(updateCountdown,1000);

// Portable calendar download, with a start time only because end times aren't printed.
const escICS=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
function downloadCalendar(all){
 const selected=all?events:events.filter(e=>e.en==='Hast Melap');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Meet and Janvi//Wedding Invitation//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
 for(const [idx,e] of selected.entries()){
   lines.push('BEGIN:VEVENT','UID:meet-janvi-'+e.day+'-'+e.time.replace(':','')+'@wedding','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(new Date('2027-02-'+e.day+'T'+e.time+':00+05:30')),'SUMMARY:'+escICS('Meet & Janvi — '+e.en),'DESCRIPTION:'+escICS('Wedding celebrations of Meet and Janvi. Time is in IST.'));
   if(e.venue)lines.push('LOCATION:'+escICS(venue));lines.push('END:VEVENT');
 }
 lines.push('END:VCALENDAR');
 const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=all?'Meet_Janvi_Wedding_Events.ics':'Meet_Janvi_Wedding.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.querySelectorAll('.calendar').forEach(b=>b.addEventListener('click',()=>downloadCalendar(b.dataset.calendar==='all')));

byId('showMap').addEventListener('click',()=>{
 const frame=document.createElement('iframe');frame.title='Map of Hotel Vrundavan, Bayad';frame.loading='lazy';frame.referrerPolicy='no-referrer-when-downgrade';frame.src='https://maps.google.com/maps?q=Hotel%20Vrundavan%20Bayad%20Gujarat&t=&z=15&ie=UTF8&iwloc=&output=embed';byId('mapPanel').replaceChildren(frame);
});

// A small, original instrumental motif; opt-in only, with no external audio or subscriptions.
let audio=null,audioTimer=null,playing=false;
const melody=[60,62,65,67,69,67,65,62,60,65,67,72,69,67,65,60];
function note(ctx,midi,t,length,volume){
 const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=440*Math.pow(2,(midi-69)/12);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.035);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+length+.01);
}
function phrase(){
 if(!audio||!playing)return;
 const t=audio.currentTime+.08;
 melody.forEach((n,i)=>{note(audio,n,t+i*.5,1.12,.036);note(audio,n+12,t+i*.5,.45,.008)});
 [48,55,53,55].forEach((n,i)=>note(audio,n,t+i*2,2.2,.021));
}
byId('sound').addEventListener('click',async()=>{
 const button=byId('sound');
 if(playing){playing=false;clearInterval(audioTimer);try{await audio.close()}catch{}audio=null;button.setAttribute('aria-pressed','false');button.setAttribute('aria-label','Play music');button.textContent='♫';return}
 try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;audio=new Ctx();await audio.resume();playing=true;button.setAttribute('aria-pressed','true');button.setAttribute('aria-label','Pause music');button.textContent='Ⅱ';phrase();audioTimer=setInterval(phrase,8000)}catch{button.setAttribute('aria-label','Music unavailable');button.textContent='♫'}
});

// Warm sparks above the palace, generated decoratively and ignored by screen readers.
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const container=document.querySelector('.sparks');
 for(let i=0;i<20;i++){const s=document.createElement('i');s.className='spark';s.style.left=(4+Math.random()*92)+'%';s.style.top=(4+Math.random()*91)+'%';s.style.setProperty('--delay',Math.random()*8+'s');s.style.setProperty('--duration',3+Math.random()*5+'s');container.append(s)}
}
