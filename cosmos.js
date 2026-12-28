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
