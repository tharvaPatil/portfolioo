(function(){
  var cv=document.getElementById('c'),ctx=cv.getContext('2d');
  var hint=document.getElementById('hint');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr=Math.min(window.devicePixelRatio||1,2),W,H,dots=[],ripples=[];
  var mouse={x:-9999,y:-9999,on:false};
  var gap=34;

  function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
  var col=css('--dot');
  function build(){
    W=innerWidth;H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    dots=[];
    var cols=Math.ceil(W/gap)+1,rows=Math.ceil(H/gap)+1;
    var ox=(W-(cols-1)*gap)/2,oy=(H-(rows-1)*gap)/2;
    for(var i=0;i<cols;i++)for(var j=0;j<rows;j++){
      var x=ox+i*gap+(j%2?gap/2:0),y=oy+j*gap;
      dots.push({hx:x,hy:y,x:x,y:y,vx:0,vy:0,p:Math.random()*6.28});
    }
  }
  function ripple(x,y){ripples.push({x:x,y:y,r:0,a:1})}

  function frame(t){
    ctx.clearRect(0,0,W,H);
    col=css('--dot');
    ctx.fillStyle=col;
    for(var k=ripples.length-1;k>=0;k--){
      var rp=ripples[k];rp.r+=5;rp.a*=.975;
      if(rp.a<.02){ripples.splice(k,1)}
    }
    for(var n=0;n<dots.length;n++){
      var d=dots[n],fx=(d.hx-d.x)*.045,fy=(d.hy-d.y)*.045;
      if(mouse.on){
        var dx=d.x-mouse.x,dy=d.y-mouse.y,dist=Math.sqrt(dx*dx+dy*dy);
        if(dist<80&&dist>0.1){var f=(80-dist)/80;fx+=dx/dist*f*2.2;fy+=dy/dist*f*2.2}
      }
      for(var m=0;m<ripples.length;m++){
        var q=ripples[m],rx=d.x-q.x,ry=d.y-q.y,rd=Math.sqrt(rx*rx+ry*ry),band=Math.abs(rd-q.r);
        if(band<40&&rd>0.1){var g=(1-band/40)*q.a*3;fx+=rx/rd*g;fy+=ry/rd*g}
      }
      d.vx=(d.vx+fx)*.86;d.vy=(d.vy+fy)*.86;d.x+=d.vx;d.y+=d.vy;
      var sway=reduce?0:Math.sin(t/1600+d.p)*.8;
      var disp=Math.min(Math.hypot(d.x-d.hx,d.y-d.hy)/30,1);
      var rad=1.6+disp*2.6;
      ctx.globalAlpha=.35+disp*.55;
      ctx.beginPath();ctx.arc(d.x+sway,d.y+sway*.6,rad,0,6.283);ctx.fill();
    }
    ctx.globalAlpha=1;
    if(!reduce)requestAnimationFrame(frame);
  }

  function move(e){var p=e.touches?e.touches[0]:e;mouse.x=p.clientX;mouse.y=p.clientY;mouse.on=true;hint.classList.add('gone')}
  addEventListener('mousemove',move);
  addEventListener('touchmove',move,{passive:true});
  addEventListener('touchend',function(){mouse.on=false});
  addEventListener('mouseleave',function(){mouse.on=false});
  addEventListener('pointerdown',function(e){ripple(e.clientX,e.clientY);hint.classList.add('gone')});
  addEventListener('resize',build);
  var root=document.documentElement,tbtn=document.getElementById('theme');
  function setTheme(t,save){
    root.setAttribute('data-theme',t);
    tbtn.textContent=t==='dark'?'Light mode':'Dark mode';
    tbtn.setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode');
    if(save){try{localStorage.setItem('theme',t)}catch(e){}}
    if(reduce)frame(0);
  }
  var saved=null;try{saved=localStorage.getItem('theme')}catch(e){}
  setTheme(saved==='dark'?'dark':'light',false);
  tbtn.addEventListener('pointerdown',function(e){e.stopPropagation()});
  tbtn.addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark',true)});
  build();
  setTimeout(function(){ripple(W/2,H/2)},900);
  if(reduce){frame(0)}else{requestAnimationFrame(frame)}
})();
