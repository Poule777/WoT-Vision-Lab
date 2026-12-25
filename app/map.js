'use strict';
const ink=['#b8ed61','#ff8873'];
function line(c,x,y,u,v,color,w=1,dash=[]){
  c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke();c.setLineDash([]);
}
function disk(c,x,y,r,color,border,w=1){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);
  if(color){c.fillStyle=color;c.fill()}
  if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke()}
}
function rect(c,x,y,w,h,r,col){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
}
// Deterministic contour field. Decorative elevation has no effect on the single sight line.
function terrain(canvas,w,h){
  const c=canvas.getContext('2d');
  const W=canvas.width=Math.round(w*1.5),H=canvas.height=Math.round(h*1.5);
  const img=c.createImageData(W,H);
  let seed=1291;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const grid=Float32Array.from({length:65536},rnd);
  function f(x,y){
    let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    const p=i+256*j, a=grid[p]*(1-u)+grid[p+1]*u, b=grid[p+256]*(1-u)+grid[p+257]*u;
    return a+(b-a)*v;
  }
  for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){
    const a=x/W*6,b=y/H*3.6;
    const z=f(a+3,b+10)*1.1+f(a*2+2,b*2)*.33+f(a*4,b*4)*.08+f(a*11,b*11)*.014;
    const contour=Math.abs((z*18)%1-.5);
    const light=(contour<.039?14:0)+(rnd()-.5)*6+f(a*36,b*36)*6+Math.floor(z*18)*.8;
    img.data[k]=13+light;img.data[k+1]=22+light;img.data[k+2]=20+light*.72;img.data[k+3]=255;
  }
  c.putImageData(img,0,0);c.scale(1.5,1.5);
  const shade=c.createRadialGradient(w/2,h/2,10,w/2,h/2,w*.63);
  shade.addColorStop(0,'#151d1720');shade.addColorStop(1,'#0a0f12ad');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
}
function tankPin(c,x,y,i,shot,scale){
  c.save();c.translate(x,y);c.scale(i?-scale:scale,scale);
  const tint=ink[i],body=i?'#a45448':'#74983f',dark=i?'#5e2c27':'#344d22';
  c.shadowColor='#000b';c.shadowBlur=7;
  disk(c,0,0,29,'#101716d8',tint,1.2);c.shadowBlur=0;
  for(const top of [-14,8]){
    rect(c,-19,top,36,6,1.8,dark);
    for(let x=-17;x<17;x+=4)rect(c,x,top+.5,2.5,5,.5,tint);
  }
  rect(c,-18,-9,37,18,3,body);
  rect(c,-16,-7,10,14,1,dark);
  for(let x=-15;x<-7;x+=3)line(c,x,-5,x,5,body,1);
  rect(c,-6,-7.5,18,15,4,tint);
  disk(c,1,0,5.1,body,dark);disk(c,1,0,2,dark);
  rect(c,10,-3,7,6,1,dark);rect(c,12,-1.5,25,3,1,tint);
  rect(c,33,-2.5,6,5,.7,tint);
  if(shot){
    c.beginPath();c.moveTo(40,0);c.lineTo(47,-6);c.lineTo(46,-2);c.lineTo(56,0);c.lineTo(46,2);c.lineTo(47,6);c.closePath();
    c.fillStyle='#ffce72';c.fill();
  }
  c.restore();
}
// Create a reusable, shaded canopy. Drawing once keeps distance changes cheap.
function canopy(){
  const leaf=document.createElement('canvas');
  leaf.width=leaf.height=144;
  const c=leaf.getContext('2d');
  c.translate(72,72);
  disk(c,0,4,54,'#102a20');
  const shades=['#194934','#225d3c','#397547','#558e49','#84ab52','#b5ce6a'];
  for(let j=0;j<12;j++){
    const angle=j*2.4, radius=42*(1-j/13);
    const x=radius*Math.sin(angle),y=radius*Math.cos(angle);
    const g=c.createRadialGradient(x-7,y-10,1,x,y,27);
    g.addColorStop(0,shades[j>6?5:4]);g.addColorStop(.54,shades[j>6?3:2]);g.addColorStop(1,shades[0]);
    disk(c,x,y,25,g);
    for(let k=0;k<26;k++){
      const a=k*2.4+j, r=22*Math.sqrt(1-k/27);
      c.beginPath();
      c.ellipse(x+Math.sin(a)*r,y+Math.cos(a)*r,6,3.4,1.5-a,0,2*Math.PI);
      c.fillStyle=shades[clamp(Math.floor(2.3-(Math.cos(a)+Math.sin(a))*.96+k%3-1+j/8),0,5)];
      c.fill();
    }
  }
  return 'url('+leaf.toDataURL()+')';
}
// Spread overlapping callouts in screen space only. Their anchors stay in world space.
function pinPositions(points,width,slot,gap){
  const step=slot+gap, edge=slot/2+7;
  const left=[],right=[];
  points.forEach((x,k)=>left.push(Math.max(x,k?left[k-1]+step:edge)));
  for(let k=points.length-1;k>=0;k--)right[k]=Math.min(points[k],k<points.length-1?right[k+1]-step:width-edge);
  return points.map((_,k)=>clamp((left[k]+right[k])/2,edge+step*k,width-edge-step*(points.length-1-k)));
}
function drawBushes(c,s,seen,w,h,xs,dy,px,sc){
  const layer=document.getElementById('markers');
  const list=[];
  if(!s.blocked)s.bushes.forEach((b,k)=>{
    if(seen[0].bushEffects[k].reason==='outside')return;
    const x=xs[b.side]+(b.side?-1:1)*b.offset*px;
    list.push({b,k,x});
  });
  list.sort((a,b)=>a.x-b.x);
  const n=list.length;
  if(!n){layer.replaceChildren();return}
  if(!layer.style.getPropertyValue('--canopy'))layer.style.setProperty('--canopy',canopy());
  const gap=w<500?5:9, available=(w-16-(n-1)*gap)/n;
  const crowded=n>3 && (list[n-1].x-list[0].x)<(n-1)*48;
  const slot=Math.min(available,crowded?39:w<520?147:w<760?152:176);
  const centers=pinPositions(list.map(p=>p.x),w,slot,gap);
  const y=dy-clamp(h*.186,61,100);
  const compact=slot<145||h<375, iconOnly=slot<108;
  layer.className=iconOnly?'icons':compact?'smallPins':'';
  while(layer.childElementCount>n)layer.lastElementChild.remove();
  list.forEach(({b,k,x},j)=>{
    const effects=seen.map(r=>r.bushEffects[k]);
    const loss=effects.find(v=>v.reason==='shot'||v.reason==='weaker');
    const ignored=effects.every(v=>v.reason==='transparent');
    const location=fmt(b.offset)+L(' м от ',' m from ')+letters[b.side];
    const density=fmt(b.density)+'%', after=loss?fmt(loss.value)+'%':ignored?'0%':density;
    const reason=loss?.reason==='weaker'?L('Учтён более густой куст','A denser bush takes priority'):loss?L('После выстрела','After firing'):ignored?L('Прозрачен для обоих','Transparent to both'):L('Бонус куста','Bush bonus');
    const info=location+' · '+(loss||ignored?density+'. '+reason+' '+after:reason+' '+density)+
      L(' до CVS и общего ограничения. Нажми, чтобы изменить куст.',' before CVS and the total cap. Drag to move or click to edit.');
    const label=(loss||ignored)&&after!==density?density+' → '+after:density;
    let el=layer.children[j];
    if(!el){
      el=document.createElement('button');el.className='bushPin';el.dataset.act='custom';
      el.innerHTML='<i aria-hidden="true"></i><span><small></small><strong></strong></span>';
      layer.append(el);
    }
    el.dataset.bush=k;el.dataset.state=ignored?'ignored':loss?'shot':'full';
    el.title=info;el.setAttribute('aria-label',L('Куст ','Bush ')+(k+1)+'. '+info);
    el.style.left=centers[j]+'px';el.style.top=y+'px';
    el.style.maxWidth=slot+'px';
    const tight=slot<130;
    el.querySelector('small').textContent=tight?fmt(b.offset)+L(' м · ',' m · ')+letters[b.side]:location;
    el.querySelector('strong').textContent=tight||label.length>12||(slot<162&&label.length>10)?after:label;
    // Mark exact horizontal distance even when the pin would otherwise hide behind a tank.
    const minDist=Math.min(Math.abs(x-xs[0]),Math.abs(x-xs[1]));
    const stop=dy-(minDist<33*sc?sc*31+6:minDist<56*sc?11:0);
    const col=ignored?'#bed0cb':loss?'#ffcb74':'#a6de93';
    line(c,centers[j],y+10,x,stop,'#101810c0',3.5);
    line(c,centers[j],y+10,x,stop,col,1.4);
    disk(c,x,stop,4,col,'#182017',1.5);
  });
}
function tag(c,x,y,text,color,bg,font='600 12px Golos, sans-serif'){
  c.save();c.textAlign='center';c.textBaseline='middle';c.font=font;
  const tw=c.measureText(text).width;
  if(bg)rect(c,x-tw/2-8,y-14,tw+16,28,6,bg);
  c.fillStyle=color;c.fillText(text,x,y+.5);c.restore();
}
function drawMap(s,seen){
  const canvas=document.getElementById('map'),w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    terrain(document.getElementById('terrain'),w,h);
  }
  const c=canvas.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
  const d=s.distance,dy=h*(h<345 ? .56 : .545),mid=w*.5;
  const pinSize=clamp(w/55,12,16);
  const px=(w*.64)/Math.max(135,90+d*.7),space=d*px, xs=[mid-space/2,mid+space/2];
  const unit=px>4?10:px>2?25:px>.9?50:100;
  const cell=unit*px;
  for(let x=mid%cell;x<w;x+=cell)line(c,x,0,x,h,'#d1e1c514');
  for(let y=dy%cell;y<h;y+=cell)line(c,0,y,w,y,'#d1e1c514');
  for(let j=0;j<2;j++){
    const r=s.blocked?50:seen[1-j].limit;
    disk(c,xs[j],dy,r*px,ink[j]+'0b');
    c.setLineDash(j?[6,4]:[]);disk(c,xs[j],dy,r*px,null,ink[j]+'d0',1.5);c.setLineDash([]);
    if(r>50)disk(c,xs[j],dy,50*px,null,ink[j]+'40',1);
  }
  const sc=Math.min(clamp(w/695,.88,1.19),w/415,Math.max(.48,space/156),h/325);
  line(c,xs[0],dy,xs[1],dy,'#f7f9efc5',1.45,[5,4]);
  drawBushes(c,s,seen,w,h,xs,dy,px,sc);
  if(s.blocked){
    for(let i=0;i<6;i++){rect(c,mid-8,dy-42+i*14,16,13,1,'#8b938b');rect(c,mid-7,dy-41+i*14,3,11,1,'#ccd5c3')}
  }
  for(let i=0;i<2;i++){
    const x=xs[i],sy=space<62?dy+6:dy;
    const pinX=space<62?mid+(i?1:-1)*31:x;
    tankPin(c,pinX,sy,i,s.tanks[i].shot,sc);
    const target=document.querySelector(`[data-tank="${i}"]`);
    const size=clamp(62*sc,38,80)+'px';
    Object.assign(target.style,{left:pinX+'px',top:sy+'px',width:size,height:size});
    target.title=teams[i]+L(' · перетащи по горизонтали или используй ← →',' · drag horizontally or use ← →');
    target.setAttribute('aria-label',target.title+' · '+d+L(' м',' m'));
    const text=i?L('Б · Враг','B · Enemy'):L('А · Ты','A · You');
    tag(c,space<96?mid+(i?1:-1)*46:x,sy+sc*29+23,text,ink[i],'#101915f0','600 '+pinSize+'px Golos, sans-serif');
  }
  if(space>=100 && (h>=360||s.blocked||!document.getElementById('markers').childElementCount)){
    const y=h>=360?Math.max(76,h*.223):dy-65;
    line(c,xs[0],y,xs[1],y,'#d4ddceb0',1);
    for(const x of xs)line(c,x,y-4,x,y+4,'#d4ddce');
    tag(c,mid,y,d+L(' м',' m'),'#fff','#17221ff5','600 '+(pinSize+2)+'px Exo, sans-serif');
  }
  else if(space>=205 && !s.blocked){
    tag(c,mid,dy+32,d+L(' м',' m'),'#fff','#17221ff5','600 '+(pinSize+2)+'px Exo, sans-serif');
  }
  if(w>495){
    line(c,19,h-23,19+cell,h-23,'#d4decc',1.3);
    for(const x of [19,19+cell])line(c,x,h-27,x,h-22,'#d4decc');
    tag(c,19+cell/2,h-36,unit+L(' м',' m'),'#d3ddcb',null,'500 '+(pinSize-1)+'px Golos, sans-serif');
  }
}

// Drag in metres on the single sight line. Bush offsets stay relative to their selected vehicle.
function mapControls(board){
  let drag=null,noClick=false;
  const handle=target=>target.closest('[data-tank],[data-bush]');
  const move=(el,delta)=>{
    if(el.dataset.bush!==undefined){
      const b=state.bushes[+el.dataset.bush];
      b.offset=clamp(round2(b.offset+(b.side?-1:1)*delta),0,state.distance);sync();
      board.querySelector(`[data-bush="${state.bushes.indexOf(b)}"]`)?.focus({preventScroll:true});
    }else changeDistance(state.distance+(+el.dataset.tank?1:-1)*delta);
  };
  board.addEventListener('keydown',e=>{
    const el=handle(e.target);
    if(el&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();move(el,(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?10:1));
    }
  });
  board.addEventListener('pointerdown',e=>{
    const el=handle(e.target);
    if(!el||drag||e.button!==0)return;
    noClick=false;
    const b=state.bushes[+el.dataset.bush],d=state.distance,w=board.clientWidth;
    const scale=w*.64/Math.max(135,90+d*.7);
    drag={id:e.pointerId,x:e.clientX,el,b,d,offset:b?.offset,side:b?.side??+el.dataset.tank,w,scale};
    if(el.isConnected&&e.isTrusted)el.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)<3)return;
    drag.moved=true;
    const {b,side,d,scale,offset,w}=drag;
    board.classList.add('dragging');
    if(b){
      const next=clamp(Math.round(offset+dx*(side?-1:1)/scale),0,state.distance);
      if(next!==b.offset){b.offset=next;sync()}
    }else{
      // Invert drawMap's automatic zoom so the selected pin follows the pointer.
      const span=d*scale+dx*2*(side?1:-1);
      const a=clamp(span/(w*.64),0,600/510);
      const next=Math.round(Math.max(135*a,90*a/(1-.7*a)));
      if(next!==state.distance)changeDistance(next);
    }
  });
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    noClick=drag.moved&&e.type==='pointerup';
    board.classList.remove('dragging');drag=null;
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,finish);
  board.addEventListener('click',e=>{
    if(noClick&&handle(e.target)&&e.detail!==0){e.stopPropagation();e.preventDefault()}
    noClick=false;
  },true);
}
