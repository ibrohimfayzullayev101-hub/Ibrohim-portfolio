(() => {
  const canvas = document.getElementById('hny-snow');
  if (!canvas) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { canvas.style.display = 'none'; return; }
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  let width=0,height=0,dpr=1,flakes=[],raf=0;
  const resize=()=>{
    dpr=Math.min(window.devicePixelRatio||1,1.5);
    width=innerWidth;height=innerHeight;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(105,Math.max(35,Math.round(width*height/10500)));
    flakes=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,r:.7+Math.random()*2.1,vy:.35+Math.random()*1.25,vx:(Math.random()-.5)*.45,phase:Math.random()*6.28,spin:(Math.random()-.5)*.018,angle:Math.random()*6.28}));
  };
  const draw=()=>{
    ctx.clearRect(0,0,width,height);
    for(const f of flakes){
      f.phase+=.012;f.angle+=f.spin;f.x+=f.vx+Math.sin(f.phase)*.22;f.y+=f.vy;
      if(f.y>height+5){f.y=-5;f.x=Math.random()*width}
      if(f.x<-5)f.x=width+5;if(f.x>width+5)f.x=-5;
      ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.angle);
      ctx.fillStyle=`rgba(220,239,255,${.25+Math.random()*.25})`;
      ctx.shadowColor='#b9e3ff';ctx.shadowBlur=f.r>1.8?4:1.5;
      ctx.beginPath();ctx.arc(0,0,f.r,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    raf=requestAnimationFrame(draw);
  };
  resize();draw();
  addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else draw()});
})();
