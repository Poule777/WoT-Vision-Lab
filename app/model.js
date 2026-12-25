'use strict';
// Pure model. Tank index always denotes the TARGET in seen[], not the observer.
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const round2=n=>Math.round((n+1e-9)*100)/100;
const tiersCVS=[[1,1],[.85,.90],[.8,.875]];
const situational={emergency:5,hold:5,firstAid:5,armor:5,ally:2.5,assist:2.5};
function crewBonus(g){
  const perks=(g.bia?5:0)+Object.entries(situational).reduce((n,[k,v])=>n+(g[k]?v:0),0);
  return (g.food?10:0)+g.vents+(g.vents&&g.directive===25?2.5:0)+g.extraCrew+perks*g.skill/100;
}
function shell(t){return t.velocity*(1+(t.gear.charge ? .1*t.gear.skill/100:0))}
function blankGear(){
  return {bia:false,food:false,vents:0,extraCrew:0,garage:0,charge:false,separate:false,emergency:false,hold:false,firstAid:false,armor:false,ally:false,assist:false,optic:0,exhaust:0,paint:0,recon:false,radio:false,camo:false,directive:0,fieldView:0,fieldCamo:0,skill:100,cold:false,viewPercent:0};
}
function fromRecord([name,short,tier,type,nation,view,st,mv,gunFactor,velocity,gun,id]){
  const value=(raw,k=1)=>round2(raw*57*k);
  return {catalogId:id,name,short,tier,type,nation,gun,view,velocity,stationary:value(st),moving:value(mv),
    stillShot:value(st,gunFactor),moveShot:value(mv,gunFactor),cvs:0,move:false,shot:false,gear:blankGear()};
}
// Keep exact numerical profile coefficients for unedited garage values.
const profiles=new Map();
function setProfiles(records){for(const row of records)profiles.set(row[11],row)}
function preset(key,side=0){
  const offsets={open:[],near:[5],far:[20],double:[20,38]}[key];
  return offsets.map(offset=>({side,offset,density:50}));
}
function initial(){
  const base={tier:0,type:'custom',nation:'',gun:'',short:'',move:false,cvs:0,velocity:1200};
  return {tanks:[
    {...base,name:'Моя сборка',view:480,stationary:40,stillShot:8,moving:30,moveShot:6,shot:true,gear:blankGear()},
    {...base,name:'Противник',view:456,stationary:25,stillShot:5,moving:20,moveShot:4,shot:false,gear:blankGear()}],
    bushes:preset('near'),distance:300,blocked:false,retention:20};
}
// Optional estimates for bonuses. Use the final garage values and zero bonuses for exact manual input.
function effective(t,move=t.move,shot=t.shot){
  const g=t.gear, ready=!move&&!g.cold;
  const skill=(g.skill??100)/100;
  const optics=g.optic>=25&&!ready ? 0 : g.optic;
  const boost=optics>0&&optics<25&&g.directive===2.5?2.5:0;
  const bonus=crewBonus(g),eff=1+bonus/100;
  const radioEff=eff+(g.separate?Math.round(10*eff)/100:0);
  const trained=t.view*(1+.43*bonus/100);
  const perks=trained*(1+skill*((g.recon ? .02*eff:0)+(g.radio ? .03*radioEff:0)));
  const calculated=perks*(1+(optics+boost)/100)*(1+g.viewPercent/100)+g.fieldView;
  const view=g.garage||calculated;
  const base=move?t.moving:t.stationary, fired=move?t.moveShot:t.stillShot;
  const raw=profiles.get(t.catalogId), ref=raw&&raw[move?7:6]*57;
  const original=raw&&base===round2(ref)&&fired===round2(ref*raw[8]);
  const keep=original?raw[8]:base>0?clamp(fired/base,0,1):0;
  const exhaust=g.exhaust>0?g.exhaust+(g.directive===-2?2:0):ready?-g.exhaust:0;
  const flat=g.paint+g.fieldCamo+exhaust;
  const vehicle=original?ref*(shot?keep:1):shot?fired:base;
  const crew=raw?.[12]||4;
  const training=g.directive===10?(g.camo&&skill===1?1.1:1):g.camo?skill:0;
  const camo=vehicle*(1+(.43/.57)*(1.1-.1/crew)*eff*training)+flat*(shot?keep:1);
  return {view:Math.max(50,view),camo:clamp(camo,0,100),keep,bonus,trained,perks,calculated};
}
// Bonus for each bush from a single target's perspective, before CVS and the cap.
function coverBreakdown(s,i,t=s.tanks[i]){
  let far=0, best=-1;
  const items=[];
  for(const [k,b] of s.bushes.entries()){
    const gap=b.side===i?b.offset:s.distance-b.offset;
    if(b.offset>s.distance||!b.density)items.push({reason:'outside',value:0});
    else if(s.distance-gap<15)items.push({reason:'transparent',value:0});
    else if(t.shot&&gap<15){
      if(best===-1||b.density>s.bushes[best].density)best=k;
      items.push({reason:'weaker',value:0});
    }else{
      items.push({reason:'full',value:b.density});
      far+=b.density;
    }
  }
  let near=0;
  if(best>=0){
    near=s.bushes[best].density*(s.retention===-1?effective(t).keep:s.retention/100);
    items[best]={reason:'shot',value:near};
  }
  return {items,total:Math.min(80,far+near)};
}
function foliage(s,i,t=s.tanks[i]){return coverBreakdown(s,i,t).total;}
function range(view,camo,bush,cvs,moving){
  const [leaf,travel]=tiersCVS[cvs];
  const cover=clamp(bush,0,80)*leaf,vehicle=camo*(moving?travel:1);
  const total=Math.min(100,cover+vehicle);
  const limit=clamp(view-(view-50)*total/100,50,445);
  return {limit,vehicle,cover,total,view};
}
function check(s,i,t=s.tanks[i]){
  const o=s.tanks[1-i];
  const foliageInfo=coverBreakdown(s,i,t);
  const r=range(effective(o).view,effective(t).camo,foliageInfo.total,o.cvs,t.move);
  return {...r,bushEffects:foliageInfo.items,visible:s.distance<=50||(!s.blocked && s.distance<=r.limit+1e-9)};
}
function evaluate(s){return {seen:[check(s,0),check(s,1)]};}
function distanceToHide(s,i){
  // Result assumes the same line of sight and the same foliage relative to the target.
  return Math.floor((s.blocked?50:check(s,i).limit)+1e-9)+1;
}
function rows(target,observer){
  return [80,50,25,0].map(bush=>[false,true].flatMap(move=>[false,true].map(shot=>
    range(effective(observer).view,effective(target,move,shot).camo,bush,observer.cvs,move).limit
  )));
}
// Scan whole metres. Visibility can be discontinuous as a bush enters the ray.
// Applying a plan preserves each bush's attachment and the chosen movement state.
function shotPlan(state,margin=0){
  const safe=[],solo=[];
  if(!state.blocked){
    const probe={...state,tanks:[{...state.tanks[0],shot:true},state.tanks[1]]};
    function push(list,d){
      const tail=list.at(-1);
      if(tail&&tail[1]===d-1)tail[1]=d;
      else list.push([d,d]);
    }
    for(let d=51;d<=565;d++){
      probe.distance=d;
      const danger=check(probe,0);
      if(d<=danger.limit+margin+1e-9)continue;
      push(safe,d);
      if(check(probe,1).visible)push(solo,d);
    }
  }
  return {safe,solo,nearest:safe[0]?.[0]??null,recommended:solo[0]?.[0]??safe[0]?.[0]??null};
}
function timing({contact=0,linger=10,jamming=false,target=false,signal=false}={}){
  const lamp=3-(signal ? .75:0);
  const duration=linger+(target?2:0)-(jamming?1:0);
  return {lamp,duration,end:contact+duration};
}
// iyouxin Unspotted Kill Range is an empirical timing estimate only.
// Never fold this into check(), even when we assume a lethal hit.
function killRange(velocity){return Math.max(0,velocity/6-5)}
function finisher(s,i=0,v=shell(s.tanks[i])){
  const t=s.tanks[i],d=s.distance;
  const before=check(s,i,{...t,shot:false}),after=check(s,i,{...t,shot:true});
  const max=killRange(v);
  const status=s.blocked?'blocked':d>565?'outside':before.visible?'visible':
    !after.visible?'hidden':d<=max+1e-9?'possible':'risk';
  return {before,after,max,status,required:(d+5)*6};
}
function killWindows(s,i,v){
  const intervals=[];
  if(s.blocked)return intervals;
  const probe={...s},hi=Math.min(445,Math.floor(killRange(v)+1e-9));
  for(let d=51;d<=hi;d++){
    probe.distance=d;
    if(finisher(probe,i,v).status!=='possible')continue;
    const last=intervals.at(-1);
    if(last&&last[1]===d-1)last[1]=d;
    else intervals.push([d,d]);
  }
  return intervals;
}
if(typeof module!=='undefined')module.exports={shell,crewBonus,finisher,killWindows,killRange,initial,range,foliage,preset,rows,evaluate,effective,fromRecord,distanceToHide,check,shotPlan,timing,setProfiles,blankGear};
