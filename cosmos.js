(()=>{
  const canvas=document.getElementById('cosmos');if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let w=1,h=1,dpr=1,stars=[],galaxy=[],glows=[],raf=0,previous=0,t=0,scroll=scrollY,sm=scrollY,mx=0,my=0,tx=0,ty=0;
  const tau=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,x)=>a+(b-a)*x;
  function rand(seed){let s=seed;return()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}}
  const colors=['#f6e5ff','#d7beff','#c1c4ff','#fff0cb','#eaca98'];
  function build(){const r=rand(402729);const low=w<820;stars=Array.from({length:low?340:760},()=>({x:r(),y:r(),z:.18+r()*.82,phase:r()*tau,speed:.35+r()*1.05,alpha:.16+r()*.7,rad:.35+Math.pow(r(),4)*1.5,color:colors[Math.floor(r()*colors.length)]}));galaxy=Array.from({length:low?420:1120},()=>{const radius=Math.pow(r(),.77),arm=Math.floor(r()*3),a=arm*tau/3+radius*4.85+(r()-.5)*(.22+.68*radius);return{r:radius,a,alpha:.08+r()*.58,rad:.23+Math.pow(r(),5)*1.25,phase:r()*tau,color:colors[Math.floor(r()*colors.length)]}});glows=Array.from({length:18},()=>({x:r(),y:r(),r:.25+r()*.6,a:.025+r()*.055,p:r()*tau}));}
  function size(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,w<820?1.25:1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);build();if(reduced.matches)draw(0);}
  function glow(x,y,rx,ry,co,alpha){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${co},${alpha})`);g.addColorStop(.45,`rgba(${co},${alpha*.36})`);g.addColorStop(1,`rgba(${co},0)`);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()}
  function draw(time){const sc=sm/Math.max(h,1),small=w<820;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#080817';ctx.fillRect(0,0,w,h);
    const cx=w*(.70+.08*Math.sin(sc*.42+time*.035)) + mx*25,cy=h*(.39+.10*Math.sin(sc*.38+time*.04))+my*20;
    glow(cx,cy,w*.85,h*.82,'98,45,142',.48);glow(w*.86,h*.28,w*.55,h*.65,'66,56,153',.26);glow(w*.15,h*.86,w*.65,h*.55,'61,32,117',.22);glow(cx*.99,cy*.97,w*.23,h*.26,'216,132,112',.14);
    ctx.globalCompositeOperation='screen';for(let i=0;i<glows.length;i++){const g=glows[i];let x=cx+(g.x-.5)*w*.85+Math.sin(time*.048+g.p)*w*.045,y=cy+(g.y-.5)*h*.65+Math.cos(time*.042+g.p)*h*.05;glow(x,y,w*g.r*.45,h*g.r*.43,i%3===0?'156,74,154':i%3===1?'81,74,187':'191,101,129',g.a)}
    const gx=small?w*.66:cx,gy=cy,scale=Math.min(w*.76,h*1.05),rot=-.35+time*.006+sc*.035;const co=Math.cos(rot),si=Math.sin(rot);
    glow(gx,gy,scale*.44,scale*.20,'174,106,192',.20);glow(gx,gy,scale*.12,scale*.065,'245,208,161',.40);
    for(const p of galaxy){const ang=p.a+time*.007/(p.r+.4),xx=Math.cos(ang)*p.r*scale*.64,yy=Math.sin(ang)*p.r*scale*.24;let x=gx+xx*co-yy*si,y=gy+xx*si+yy*co;ctx.fillStyle=p.color;ctx.globalAlpha=p.alpha*(.68+.32*Math.sin(p.phase+time*.65));ctx.beginPath();ctx.arc(x,y,p.rad,0,tau);ctx.fill()}
    ctx.globalCompositeOperation='source-over';for(const s of stars){const x=((s.x*w+mx*32*s.z+sc*11*s.z)%w+w)%w,y=((s.y*h+my*28*s.z-sc*19*s.z)%h+h)%h;const pulse=.5+.5*Math.sin(s.phase+time*s.speed);let a=s.alpha*(.48+.52*pulse);ctx.globalAlpha=a;ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(x,y,s.rad,0,tau);ctx.fill();if(s.rad>1.55&&pulse>.55){ctx.globalAlpha=a*.5;ctx.strokeStyle=s.color;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-4-s.rad,y);ctx.lineTo(x+4+s.rad,y);ctx.moveTo(x,y-4-s.rad);ctx.lineTo(x,y+4+s.rad);ctx.stroke();}}
    // A rare, restrained meteor, with a soft trailing glow.
    const cycle=(time+5)%19;if(cycle<1.4){const p=cycle/1.4;const x=w*(.95-.52*p),y=h*(.05+.4*p);ctx.globalAlpha=Math.sin(Math.PI*p)*.6;const g=ctx.createLinearGradient(x+90,y-66,x,y);g.addColorStop(0,'#d0bbff00');g.addColorStop(1,'#fff1cf');ctx.strokeStyle=g;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x+90,y-66);ctx.lineTo(x,y);ctx.stroke();}ctx.globalAlpha=1;}
  function loop(now){const dt=Math.min(.05,previous?(now-previous)/1000:0.016);previous=now;t+=dt;sm=mix(sm,scroll,1-Math.exp(-dt*4.2));mx=mix(mx,tx,.035);my=mix(my,ty,.035);draw(t);raf=requestAnimationFrame(loop)}
  function run(){cancelAnimationFrame(raf);previous=0;if(document.hidden)return;if(reduced.matches){sm=scroll;draw(0)}else raf=requestAnimationFrame(loop)}
  addEventListener('resize',size,{passive:true});addEventListener('scroll',()=>{scroll=scrollY;if(reduced.matches){sm=scroll;draw(0)}},{passive:true});addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){tx=e.clientX/w-.5;ty=e.clientY/h-.5}},{passive:true});document.addEventListener('visibilitychange',run);reduced.addEventListener('change',run);size();run();
})();


/* Estatísticas de visitas: consentimento opcional, sem publicidade. */
(function(){
  'use strict';
  const id='G-YQSBFLLRR2',key='site-analytics-consent-v1';
  if(!['/','/index.html'].includes(location.pathname)) return;
  let choice=null,started=false;
  try{choice=localStorage.getItem(key)}catch(e){}
  const style=document.createElement('style');
  style.textContent='#visitor-consent{position:fixed;left:18px;bottom:18px;z-index:1000;width:min(365px,calc(100vw - 36px));padding:18px;border:1px solid #d9b879;background:#111322;color:#f6eddd;border-radius:12px;box-shadow:0 8px 35px #0008;font:14px/1.5 system-ui,sans-serif}#visitor-consent[hidden]{display:none}#visitor-consent p{color:#f6eddd;margin:8px 0;font:inherit}#visitor-consent a{color:#f2d08e;text-decoration:underline}#visitor-consent div{display:flex;gap:8px;margin-top:12px}#visitor-consent button{flex:1;background:#d9b879;color:#141020;border:1px solid #d9b879;border-radius:6px;font:600 14px system-ui;padding:10px;cursor:pointer;min-height:40px}#visitor-settings{display:block;margin:12px auto;background:transparent;border:0;color:#f6eddd;text-decoration:underline;font:13px system-ui;padding:8px;cursor:pointer}';
  document.head.appendChild(style);
  const panel=document.createElement('section');panel.id='visitor-consent';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Cookies de estatísticas');
  panel.innerHTML='<strong>Cookies de estatísticas</strong><p>Com sua autorização, o Google Analytics mede visitas, localização aproximada e tipo de dispositivo. Não enviamos suas perguntas, mensagens ou dados de atendimento. Altere sua escolha a qualquer momento nas preferências de cookies.</p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Como o Google trata os dados</a><div><button type="button" data-choice="rejected">Recusar</button><button type="button" data-choice="accepted">Aceitar</button></div>';
  document.body.appendChild(panel);
  const settings=document.createElement('button');settings.id='visitor-settings';settings.type='button';settings.textContent='Preferências de cookies';document.body.appendChild(settings);
  function enable(){
    if(started||choice!=='accepted')return;started=true;window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
    const gtag=window.gtag,page=location.origin+location.pathname;let ref='';try{if(document.referrer)ref=new URL(document.referrer).origin}catch(e){}
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('set',{send_page_view:false,page_location:page,page_referrer:ref,page_title:location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false});
    gtag('js',new Date());gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:page,page_referrer:ref,page_title:location.pathname});
    gtag('event','page_view',{send_to:id,page_location:page,page_referrer:ref,page_title:location.pathname});
    const script=document.createElement('script');script.async=true;script.referrerPolicy='no-referrer';script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(script);
  }
  function decide(value){
    choice=value;try{localStorage.setItem(key,value)}catch(e){}panel.hidden=true;
    if(value==='accepted')enable();else{window['ga-disable-'+id]=true;for(const item of document.cookie.split(';')){const name=item.split('=')[0].trim();if(name==='_ga'||name.startsWith('_ga_'))for(const domain of ['',location.hostname,location.hostname.replace(/^www\./,'')])document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'')}if(started)location.reload()}
    settings.focus({preventScroll:true});
  }
  panel.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>decide(button.dataset.choice)));
  settings.addEventListener('click',()=>{panel.hidden=false;panel.querySelector('button').focus({preventScroll:true})});
  if(choice==='accepted')enable();else if(choice!=='rejected')panel.hidden=false;
})();
