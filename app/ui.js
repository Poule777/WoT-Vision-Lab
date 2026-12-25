'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>numberFormat.format(round2(n));
const h=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"></use></svg>`;
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=ic(el.dataset.i));
collectLabels();labels();setProfiles(catalog);
const levels=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
const fieldList=Object.keys(stats);
const validNum=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const option=(v,l,val)=>`<option value="${h(v)}" ${String(v)===String(val)?'selected':''}>${h(l)}</option>`;
const gearOn=t=>Object.entries(blankGear()).some(([k,v])=>v!==t.gear[k]);
function message(text){
  $('toast').textContent=text;$('toast').hidden=false;
  clearTimeout(message.handle);message.handle=setTimeout(()=>$('toast').hidden=true,3400);
}
let state=initial(),page='field',active=0,entries=[];
const modal=$('modal'),body=$('modalbody');
function dialog(title,content,size=''){
  modal.className=size;$('modaltitle').textContent=title;body.innerHTML=content;
  if(!modal.open)modal.showModal();
  body.scrollTop=0;
}
function setPage(p){
  page=p;
  document.querySelectorAll('[data-page]').forEach(b=>b.dataset.page===p?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  for(const k of ['field','matrix','compare','library'])$(k).hidden=p!==k;
  sync();window.scrollTo(0,0);
}
function fieldHTML(i,key){
  const t=state.tanks[i], [label,min,max]=stats[key], unit=key==='view'?L('м','m'):key==='velocity'?L('м/с','m/s'):'%';
  return `<label class="field"><span>${label}</span><span class="inputbox"><input aria-label="${teams[i]} · ${label}" inputmode="decimal" autocomplete="off" data-stat="${key}" maxlength="7" value="${fmt(t[key])}" title="${min}–${max} ${unit}"><small>${unit}</small></span></label>`;
}
function tankHTML(i){
  const t=state.tanks[i],sign=letters[i];
  const selector=t.tier?levels[t.tier]+' · '+names[t.type]+' · '+nations[t.nation]:L('Ручной ввод','Manual input');
  return `<div class="sidehead"><strong class="letter">${sign}</strong><h2>${teams[i]}</h2>
    <button class="icon" data-act="rename" aria-label="${L('Изменить название','Rename vehicle')}" title="${L('Изменить название','Rename vehicle')}">${ic('Pencil')}</button></div>
    <button class="picker" data-act="pick">
    <span><strong>${h(displayName(t))}</strong><small>${h(selector)}</small></span>${ic('ChevronDown')}</button>
    <div class="line twomodes">
      <button data-toggle="move" aria-pressed="${t.move}">${ic('MoveHorizontal')}${L('На ходу','Moving')}</button>
      <button data-toggle="shot" aria-pressed="${t.shot}">${ic('Zap')}${L('Выстрел','Fire')}</button>
    </div>
    <div class="block">${fieldHTML(i,'view')}
    <div class="line fieldtitle">${L('Командирский прибор','Commander\'s Vision System')}</div>
    <div class="choice">${labelCVS.map((l,c)=>`<button data-cvs="${c}" title="${[L('Без прибора','No Commander\'s Vision System'),L('Обычный слот · −15% к кустам, −10% на ходу','Standard slot · −15% foliage, −10% moving'),L('Профильный слот · −20% к кустам, −12,5% на ходу','Matching slot · −20% foliage, −12.5% moving')][c]}" aria-pressed="${t.cvs===c}">${l}</button>`).join('')}</div>
    </div>
    <div class="block camo"><div class="line subhead">${L('Маскировка','Concealment')} <small id="boost${i}"></small></div>
    <div class="pairs">${fieldList.slice(1,5).map(k=>fieldHTML(i,k)).join('')}</div>
    <button class="gear" data-act="gear" title="${L('Оборудование и экипаж · приблизительный расчёт','Equipment and crew · estimate')}">${ic('Settings2')}${gearOn(t)?L('Бонусы · оценка','Estimated bonuses'):L('Оборудование и экипаж','Equipment and crew')}${ic('ChevronRight')}</button></div>
    <div id="stat${i}" class="result"></div>`;
}
function mount(){
  for(const i of [0,1]){const el=$(i?'opp':'own');el.dataset.team=i;el.innerHTML=tankHTML(i)}
  sync();
}
function scenarioName(s){
  if(s.blocked)return L('Твёрдое укрытие','Hard cover');
  const v=s.bushes.filter(b=>b.density>0&&b.offset<=s.distance);
  if(!v.length)return L('Без растительности','No vegetation');
  return v.map(b=>fmt(b.density)+'% · '+fmt(b.offset)+L(' м от ',' m from ')+letters[b.side]).join('  /  ');
}
function sync(){
  $('counter').textContent=entries.length||'';
  if(page==='library'){renderLibrary();return}
  if(page==='compare'){compare();return}
  if(page==='matrix'){matrix();return}
  const s=state, {seen}=evaluate(s),d=s.distance;
  const [me,them]=seen;
  for(const i of [0,1]){
    const t=s.tanks[i],el=$(i?'opp':'own'),r=seen[1-i];
    for(const b of el.querySelectorAll('[data-toggle]'))b.setAttribute('aria-pressed',t[b.dataset.toggle]);
    for(const b of el.querySelectorAll('[data-cvs]'))b.setAttribute('aria-pressed',t.cvs===+b.dataset.cvs);
    for(const input of el.querySelectorAll('[data-stat]')){
      input.closest('label').classList.toggle('selected',input.dataset.stat===(t.move?(t.shot?'moveShot':'moving'):(t.shot?'stillShot':'stationary')));
    }
    $('boost'+i).textContent=gearOn(t)?L('До бонусов','Base values'):'';
    $('stat'+i).innerHTML=`<div>${ic('Eye')} ${i?L('Тебя обнаружат с','Enemy spots you at'):L('Ты обнаружишь с','You spot at')}</div>
       <strong>${fmt(s.blocked?50:r.limit)} <small>${L('м','m')}</small></strong>
       <p><span>${s.blocked?L('Только рентген','Proximity only'):L('Обзор ','View ')+fmt(r.view)+L(' м',' m')}</span>
       <button data-act="flight" class="textbtn flightLink" title="${flightDetails(d,shell(t))}" aria-label="${flightDetails(d,shell(t))}">${ic('Send')}${L('Полёт','Flight')} ≈ ${flightLabel(d,shell(t))}</button></p>`;
  }
  $('mobileResult').innerHTML=[them,me].map((r,i)=>`<div class="team${i}"><small>${i?L('Тебя обнаружат с','Enemy spots you at'):L('Ты обнаружишь с','You spot at')}</small><strong class="tint">${fmt(s.blocked?50:r.limit)}${L(' м',' m')}</strong></div>`).join('');
  $('killInfo').innerHTML=ic('Target')+'<span>'+L('Добивание','Finishing shot')+'</span> '+killEstimate(shell(s.tanks[0]))+ic('ChevronRight');
  $('killInfo').title=L('Ориентир iyouxin для добивания единственного наблюдателя. Открой разбор.','iyouxin estimate for eliminating the sole observer. Open details.');
  if(document.activeElement!==$('distance'))$('distance').value=d;
  $('distanceBar').value=d;$('distanceBar').style.setProperty('--distance',d/6+'%');
  document.querySelectorAll('[data-step]').forEach(b=>b.disabled=d+Number(b.dataset.step)<0||d+Number(b.dataset.step)>600);
  for(const b of document.querySelectorAll('[data-preset]')) b.setAttribute('aria-pressed',!s.blocked&&JSON.stringify(s.bushes)===JSON.stringify(preset(b.dataset.preset)));
  const used=me.bushEffects.some(v=>v.reason!=='outside');
  if(s.blocked||!used){
    $('summary').textContent=s.blocked?L('Твёрдая преграда · только рентген','Hard cover · proximity only'):s.bushes.length?L('Между танками нет активных кустов','No active bushes between tanks'):L('Без растительности','No vegetation');
  }else{
    const close=seen.some(r=>r.bushEffects.some(v=>v.reason==='shot'));
    const extra=s.retention<0?L('по орудию','gun ratio'):fmt(s.retention)+L('% от бонуса','% retained');
    $('summary').innerHTML=`<div class="bonuses">${L('Маскировка от кустов','Bush cover')} <b>${letters[0]} +${fmt(me.cover)}%</b> <b>${letters[1]} +${fmt(them.cover)}%</b></div>`+
     (close?`<button class="textbtn" data-act="custom">${L('После выстрела · ','After firing · ')}${extra}</button>`:'');
  }
  const result=d<=50?L('Рентген · до 50 м','Proximity · ≤50 m'):s.blocked?L('Обзор перекрыт','Blocked sight'):me.visible?(them.visible?L('Взаимный засвет','Both spotted'):L('Тебя видит противник','Enemy spots you')):(them.visible?L('Видишь только ты','Only you spot'):L('Оба скрыты','Both hidden'));
  $('verdict').className='mapbadge '+(me.visible?'danger':'safe');
  $('verdict').innerHTML=ic(me.visible?'ScanEye':them.visible?'Eye':'EyeOff')+result;
  const safety=distanceToHide(s,0);
  const note=me.visible?`${L('Чтобы избежать нового засвета при том же укрытии, держись от ','To avoid new detection with the same cover, stay at least ')}<b>${safety}${L(' м',' m')}</b>.`:`${L('До порога обнаружения ещё ','Remaining distance to detection · ')}<b>${fmt(d-(s.blocked?50:me.limit))}${L(' м',' m')}</b>${L(' при том же укрытии.',' with the same cover.')}`;
  $('analysis').innerHTML=`<div><span>${L('Твой танк','Your tank')}</span><strong>${fmt(me.vehicle)}%</strong></div>
    <b>+</b><div><span>${L('Растительность','Foliage')}</span><strong>${fmt(me.cover)}%</strong></div>
    <b>${me.cover+me.vehicle>100?'→':'='}</b><div><span>${me.cover+me.vehicle>100?L('Предел','Cap'):s.tanks[1].cvs?L('С учётом CVS','After CVS'):L('Итого','Total')}</span><strong>${fmt(me.total)}%</strong></div>
    <p>${ic(me.visible?'ShieldAlert':'ShieldCheck')}<span>${d<=50?L('До 50 м танки обнаруживают друг друга через любое препятствие.','At 50 m or closer, vehicles detect each other through all obstacles.'):s.blocked?L('Твёрдое укрытие перекрывает обе линии обзора. Действует только рентген.','Hard cover blocks both sight lines. Only proximity spotting applies.'):note}</span></p>`;
  drawMap(s,seen);
}

function picker(){
  dialog(L('Выбор техники','Vehicle selection'),`<div class="filters">
    <input id="search" type="search" placeholder="${L('Название танка','Vehicle name')}" aria-label="${L('Название танка','Vehicle name')}" autocomplete="off">
    <select id="tier" aria-label="${L('Уровень','Tier')}"><option value="">${L('Уровень','Tier')}</option>${levels.map((l,j)=>j?option(j,l):'').reverse().join('')}</select>
    <select id="kind" aria-label="${L('Тип','Class')}"><option value="">${L('Тип','Class')}</option>${Object.entries(names).filter(([k])=>k!=='custom').map(([k,v])=>option(k,v)).join('')}</select>
    <select id="nation" aria-label="${L('Нация','Nation')}"><option value="">${L('Нация','Nation')}</option>${Object.entries(nations).map(([k,v])=>option(k,v)).join('')}</select></div>
    <div class="line pickcount"><span id="found" class="muted"></span><button class="textbtn" data-act="manual">${L('Ввести вручную','Enter manually')}</button></div>
    <div id="matches"></div><div class="hint">${L('Публичная версия без каталога техники. Введи параметры вручную.','No bundled vehicle database in this public preview. Enter garage values manually.')}</div>`,'wide');
  for(const id of ['search','kind','tier','nation'])$(id).oninput=match;
  $('search').focus();match();
}
function normalize(s){
  const keymap={'а':'a','в':'b','е':'e','с':'c','т':'t','л':'l','к':'k','х':'x','о':'o','м':'m','р':'p','у':'y'};
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/gu,'').replace(/ис(?=[ -]*\d)/g,'is').replace(/[авесткхомру]/g,c=>keymap[c]).replace(/[^a-zа-яё0-9]/gi,'');
}
function match(){
  const q=normalize($('search').value),tier=+$('tier').value,type=$('kind').value,country=$('nation').value;
  const aliases={'мантикора':'manticore','мантикор':'manticore','леопард':'leopard','ёлка':'elceven90','елка':'elceven90','борщ':'rhm-borsig','маус':'maus','бураск':'bourrasque','батчат':'bat-chatillon','гриль':'grille','суперконь':'superconqueror'};
  const key=normalize(aliases[$('search').value.toLowerCase().trim()]||q);
  const list=catalog.map((r,n)=>({r,n})).filter(({r})=>(!tier||r[2]===tier)&&(!type||r[3]===type)&&(!country||r[4]===country)&&
    (!key||normalize(r[0]).includes(key)||normalize(r[1]).includes(key)))
    .sort((a,b)=>Number(normalize(b.r[0])===key)-Number(normalize(a.r[0])===key));
  $('found').textContent=L('Найдено ','Found ')+list.length+L(' из ',' of ')+catalog.length;
  $('matches').innerHTML=list.map(({r,n})=>`<button class="record" data-record="${n}">
    <span class="tier">${levels[r[2]]}</span><span><strong>${h(r[0])}</strong><small>${names[r[3]]} · ${nations[r[4]]} · ${h(r[10])} · ${r[12]} ${L('чел.','crew')} · ${L('после выстрела остаётся','retained on firing')} ${fmt(r[8]*100)}%</small></span>
    <span class="numbers">${r[5]}${L(' м',' m')}<small>${fmt(r[6]*57)}${L('% стоя','% stationary')}</small></span>${ic('ChevronRight')}</button>`).join('')||`<p class="empty">${L('В публичной версии каталог не включён. Используй «Ввести вручную».','The public preview has no bundled vehicle catalog. Use Enter manually.')}</p>`;
  $('matches').scrollTop=0;
}
function choose(record){
  const before=state.tanks[active];
  const next=record?fromRecord(record):{...initial().tanks[active],name:'Свой танк'};
  state.tanks[active]={...next,move:before.move,shot:before.shot};
  modal.close();mount();
}
function num(v,min,max){
  const str=String(v).replace(/[\s\u00a0]/g,'').replace(',','.');
  if(!/^-?\d+(\.\d{0,2})?$/.test(str))return null;
  return validNum(Number(str),min,max)?Number(str):null;
}
function custom(selected){
  const bushes=structuredClone(state.bushes);
  dialog(L('Укрытия на линии обзора','Cover on the line of sight'),`<p class="hint">${L('Добавь кусты между танками. Укажи, от какого танка измеряется расстояние. Ближе 15 м к наблюдателю куст не мешает ему светить.','Add bushes between the vehicles and choose the reference tank for each. A bush closer than 15 m to the observer does not block their view.')}</p>
  <div id="bushrows"></div><button id="addBush">${ic('Plus')}${L('Добавить куст','Add bush')}</button>
  <label class="check"><input type="checkbox" id="blocked" ${state.blocked?'checked':''}>${L('Твёрдая преграда между танками','Solid obstacle between tanks')}</label>
  <h3>${L('Выстрел ближе 15 м от куста','Firing within 15 m of a bush')}</h3>
  <p class="hint">${L('У ближних кустов учитывается только самый густой. Доля оставшегося бонуса задаётся как допущение. Для исходного примера это 20% от 50%, то есть 10 п. п.','Only the densest nearby bush counts. Its retained bonus is an assumption. The example keeps 20% of 50%, or 10 percentage points.')}</p>
  <div class="formgrid"><label>${L('Расчёт остатка','Retention rule')}<select id="rule">
   ${option('manual',L('Ввести долю вручную','Set percentage manually'),state.retention<0?'auto':'manual')}${option('auto',L('По отношению маскировок','Use firing / base ratio'),state.retention<0?'auto':'manual')}
  </select></label><label>${L('Остаётся от бонуса, %','Bonus retained, %')}<input inputmode="decimal" id="keep" value="${fmt(state.retention<0?20:state.retention)}"></label></div>
  <div class="hint" id="balert" role="status"></div>
  <div class="dialogactions"><button data-act="close">${L('Отмена','Cancel')}</button><button class="primary" id="useBush">${L('Применить','Apply')}</button></div>`);
  const update=()=>{
    const auto=$('rule').value==='auto';$('keep').disabled=auto;
    const retention=auto?-1:num($('keep').value,0,100);
    $('keep').setAttribute('aria-invalid',retention===null);
    let ok=retention!==null;
    for(const [i,b] of bushes.entries()){
      const d=$('d'+i),p=$('p'+i),offset=num(d.value,0,600),density=num(p.value,0,50);
      b.side=+$('s'+i).value;
      d.setAttribute('aria-invalid',offset===null);p.setAttribute('aria-invalid',density===null);
      if(density===null||offset===null)ok=false;
      else{b.density=density;b.offset=offset}
    }
    const draft={...state,blocked:$('blocked').checked,bushes,retention};
    const notUsed=bushes.filter(b=>b.offset>state.distance).length;
    $('balert').textContent=!ok?L('Проверь расстояния (0–600), плотность (0–50) и остаток (0–100).','Check distances (0–600), density (0–50) and retention (0–100).'):draft.blocked?L('При перекрытой линии видимости работает только рентген.','Only proximity spotting works through hard cover.'):
      L('Тебя обнаружат с ','Enemy spots you at ')+fmt(check(draft,0).limit)+L(' м. ',' m. ')+(notUsed?L('Вне отрезка между машинами находятся кусты (','Bushes outside the line segment (')+notUsed+L('), они не влияют на расчёт.',') are ignored.'):L('На расстоянии ровно 15 м учитывается полный бонус.','At exactly 15 m the model uses the full bonus.'));
    $('addBush').disabled=!ok||bushes.length>=8;
    $('useBush').disabled=!ok;
    return draft;
  };
  const paint=()=>{
    $('bushrows').innerHTML=bushes.map((b,i)=>`<div class="bushrow">
      <label>${L('От танка','From tank')}<select id="s${i}">${option(0,L('А · я','A · me'),b.side)}${option(1,L('Б · враг','B · enemy'),b.side)}</select></label>
      <label>${L('До куста, м','Distance, m')}<input id="d${i}" inputmode="decimal" value="${fmt(b.offset)}"></label>
      <label>${L('Бонус, %','Bonus, %')}<input id="p${i}" inputmode="decimal" value="${fmt(b.density)}"></label>
      <button aria-label="${L('Удалить куст ','Remove bush ')}${i+1}" class="icon" data-cut="${i}">${ic('Trash2')}</button></div>`).join('');
    body.querySelectorAll('input,select').forEach(el=>el.oninput=update);
    body.querySelectorAll('[data-cut]').forEach(btn=>btn.onclick=()=>{bushes.splice(+btn.dataset.cut,1);paint()});update();
  };
  $('addBush').onclick=()=>{bushes.push({side:0,density:50,offset:Math.min(state.distance,20+18*bushes.length)});paint()};
  $('useBush').onclick=()=>{const next=update();if(!$('useBush').disabled){state=next;modal.close();sync()}};
  paint();
  if(Number.isInteger(selected)&&bushes[selected]){
    const input=$('d'+selected);
    input.closest('.bushrow').classList.add('highlight-row');
    input.scrollIntoView({block:'center'});
    input.focus({preventScroll:true});input.select();
  }
}
function explain(){
  const {seen}=evaluate(state);
  const out=seen.map((r,i)=>{
    const t=state.tanks[i],o=state.tanks[1-i],f=foliage(state,i),eff=effective(t);
    return `<div class="calc team${1-i}"><h3>${i?L('Ты обнаруживаешь противника','You spot the enemy'):L('Противник обнаруживает тебя','Enemy spots you')}</h3>
    <p>${L('Наблюдатель · ','Observer · ')}${h(displayName(o))} · ${fmt(r.view)}${L(' м',' m')} · ${labelCVS[o.cvs]}</p>
    <p>${L('Цель · ','Target · ')}${t.move?L('на ходу','moving'):L('стоит','stationary')} · ${t.shot?L('после выстрела','after firing'):L('без выстрела','not firing')}</p>
    <p>${L('Танк с учётом CVS · ','Vehicle after CVS · ')}${fmt(eff.camo)}% × ${fmt((t.move?tiersCVS[o.cvs][1]:1)*100)+'%'} = ${fmt(r.vehicle)}%</p>
    <p>${L('Кусты с учётом CVS · ','Foliage after CVS · ')}${fmt(f)}% × ${fmt(tiersCVS[o.cvs][0]*100)+'%'} = ${fmt(r.cover)}%</p>
    <p>${L('Сумма, максимум 100% · ','Combined, capped at 100% · ')}${fmt(r.total)}%</p>
    <div class="equation">${fmt(r.view)} − (${fmt(r.view)} − 50) × ${fmt(r.total)}% → ${fmt(r.limit)}${L(' м',' m')}</div>
    <p>${state.blocked?L('Твёрдая преграда меняет порог на 50 м. ','Hard cover sets the limit to 50 m. '):''}${r.visible?L('В зоне обнаружения','In spotting range'):L('Вне зоны обнаружения','Outside spotting range')}${L(' при ',' at ')}${state.distance}${L(' м',' m')}.</p></div>`;
  }).join('');
  const safe=shotPlan(state).nearest;
  dialog(L('Как получился результат','Calculation details'),out+`<div class="preview">${safe===null?L('Преграда перекрывает выстрел.','A solid obstacle blocks the shot.'):L('После выстрела новый засвет исключён в этой модели с дистанции ','First whole metre without new detection after firing in this model · ')+safe+L(' м. Проверь интервалы в подборе дистанции.',' m. See the intervals in the shot planner.')}</div><p class="hint">${L('Отображаемые числа округлены. Порог ограничен 50–445 м. Если ты уже засветился, выход за порог не снимает засвет мгновенно.','Figures are rounded for display. Detection is limited to 50–445 m. Moving out of range does not immediately clear an existing spot.')}</p>`);
}
function matrix(){
  $('matrix').innerHTML=`<div class="line sectiontop"><h2>${L('С какой дистанции видна цель','Detection ranges')}</h2><button data-page="field">${ic('ArrowLeft')}${L('Полигон','Range')}</button></div>
  <p class="muted lead">${L('Все значения в метрах. Здесь кусты находятся в 15 м или дальше от обеих машин. Текущая расстановка кустов и преграда на полигоне на таблицу не влияют.','All distances in metres. Bushes are at least 15 m from both vehicles. Range obstacles and bush positions do not affect these tables.')}</p>
  <div class="matrixgrid">${[1,0].map(i=>{
    const t=state.tanks[i];
    const o=state.tanks[1-i],v=effective(o).view;
    return `<div class="panel pane team${1-i}"><h2><span class="tint">${i?L('Ты видишь','You spot'):L('Тебя видят','Enemy spots you')}</span> · ${h(displayName(t))}</h2>
    <p class="muted">${L('Наблюдатель · ','Observer · ')}${h(displayName(o))} · ${fmt(v)}${L(' м',' m')}</p>
    ${labelCVS.map((l,k)=>`<div class="matrixblock ${o.cvs===k?'highlight':''}"><div class="line"><strong>${l}</strong><small>${o.cvs===k?L('На полигоне','On the range'):' '}</small></div><div class="scroll">
    <table><thead><tr><th>${L('Кусты','Bushes')}</th><th>${L('Стоя','Stationary')}</th><th>${L('Выстрел<br>стоя','Firing<br>at rest')}</th><th>${L('На ходу','Moving')}</th><th>${L('Выстрел<br>на ходу','Firing while<br>moving')}</th></tr></thead><tbody>
    ${rows(t,{...o,cvs:k}).map((values,j)=>`<tr><th>${[80,50,25,0][j]}%</th>${values.map((x,index)=>`<td class="${index===2*Number(t.move)+Number(t.shot)?'tint':''}">${fmt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`).join('')}
    <p class="hint">${h(displayName(o))} · ${flightDetails(state.distance,shell(o))}. ${L('Оценка iyouxin для добивания','iyouxin finishing-shot estimate')} · ${killEstimate(shell(o))}. ${L('Засвет всё ещё возможен.','Detection is still possible.')}</p></div>`;
  }).join('')}</div>`;
}
const storageKey='wot-vision-lab-1';
function validateEntry(e){
  function requireOK(condition){if(!condition)throw Error(L('Некорректный формат сборки. Используй экспорт Vision Lab 1.x.','Invalid build format. Use a Vision Lab 1.x export.'))}
  function boundedText(v,n){return typeof v==='string'&&v.length<=n}
  requireOK(e&&boundedText(e.title,65)&&e.title.trim());
  const s=e.state;
  requireOK(s&&Array.isArray(s.tanks)&&s.tanks.length===2&&Number.isInteger(s.distance)&&validNum(s.distance,0,600));
  requireOK(typeof s.blocked==='boolean'&&(s.retention===-1||validNum(s.retention,0,100)));
  requireOK(Array.isArray(s.bushes)&&s.bushes.length<=8);
  const bushes=s.bushes.map(b=>{
    requireOK(b&&[0,1].includes(b.side)&&validNum(b.offset,0,600)&&validNum(b.density,0,50));
    return {side:b.side,offset:b.offset,density:b.density};
  });
  const tanks=s.tanks.map(t=>{
    requireOK(t&&boundedText(t.name,100)&&boundedText(t.short,100)&&boundedText(t.gun,200)&&Object.hasOwn(names,t.type));
    requireOK(Number.isInteger(t.tier)&&validNum(t.tier,0,11)&&(!t.tier||Object.hasOwn(nations,t.nation)));
    requireOK([0,1,2].includes(t.cvs)&&typeof t.move==='boolean'&&typeof t.shot==='boolean');
    const out={name:t.name,short:t.short,tier:t.tier,type:t.type,nation:t.tier?t.nation:'',gun:t.gun,cvs:t.cvs,move:t.move,shot:t.shot,gear:blankGear()};
    for(const k of fieldList){requireOK(validNum(t[k],stats[k][1],stats[k][2]));out[k]=t[k]}
    if(t.renamed===true)out.renamed=true;
    // Legacy builds retain their original rounded fields until the user selects a new profile.
    const record=profiles.get(t.catalogId);
    if(record&&record[2]===t.tier&&record[3]===t.type&&record[4]===t.nation&&record[10]===t.gun)out.catalogId=record[11];
    const old=t.gear;
    requireOK(old&&typeof old==='object');
    const g={...blankGear(),...old};
    requireOK([0,5,6,7.5,8.5].includes(g.vents)&&validNum(g.extraCrew,-50,50)&&(g.garage===0||validNum(g.garage,50,700)));
    requireOK(validNum(g.skill,0,100)&&validNum(g.viewPercent,-30,30));
    requireOK(g&&[0,10,11.5,12.5,13.5,25,27.5].includes(g.optic)&&[0,2.5,-2,25,10].includes(g.directive)&&[0,2,3,4].includes(g.paint));
    requireOK([0,3,4,5,6,8,9,-5,-7.5,-10,-12.5,-15,-17.5].includes(g.exhaust)&&validNum(g.fieldView,-150,150)&&validNum(g.fieldCamo,-40,40));
    for(const k of Object.keys(out.gear)){requireOK(typeof g[k]===typeof out.gear[k]);out.gear[k]=g[k]}
    return out;
  });
  return {title:e.title,state:{tanks,bushes,distance:s.distance,blocked:s.blocked,retention:s.retention}};
}
let saving=false;
function storageWarning(){
  if(buildStore.status==='unreadable')return L('Старые сборки не прочитаны и защищены от перезаписи. Новые изменения только в памяти; экспортируй JSON.','Old builds could not be read and are protected from overwrite. New changes are session-only; export JSON.');
  if(buildStore.status==='conflict')return L('Коллекция изменена в другом окне. Изменения только в памяти; экспортируй JSON и перезапусти приложение.','The collection changed in another window. Changes are session-only; export JSON and restart the app.');
  return L('Безопасная запись недоступна. Изменения только в памяти; экспортируй JSON.','Safe storage writes unavailable. Changes are session-only; export JSON.');
}
async function storeEntries(next){
  if(next.length>300){message(L('Максимум 300 сборок. Удали ненужные или экспортируй коллекцию.','Maximum 300 builds. Delete old builds or export the collection.'));return false}
  if(saving){message(L('Подожди завершения записи.','Wait for the current write to finish.'));return false}
  saving=true;
  try{
    const saved=await buildStore.commit(next);
    entries=next;
    if(!saved)message(storageWarning());
    return saved;
  }finally{saving=false}
}
function renderLibrary(){
  $('library').innerHTML=`<div class="line sectiontop"><h2>${L('Мои сборки','My builds')}</h2>
    <div class="options"><button data-act="import">${ic('FileUp')}${L('Импорт','Import')}</button>
    <button data-act="export" ${entries.length?'':'disabled'}>${ic('FileDown')}${L('Экспорт JSON','Export JSON')}</button>
    ${buildStore.recovery!==null?`<button data-act="recovery">${L('Выгрузить исходные данные','Export original data')}</button>`:''}</div></div>
    ${buildStore.status!=='ready'?`<p class="hint" role="status">${h(storageWarning())}</p>`:''}
    <p class="lead muted">${L('Здесь хранятся полные сценарии. Чтобы проверить оборудование в одинаковых условиях, открой «Сравнение».','This list stores complete scenarios. Use Compare to test equipment in identical conditions.')}</p>
    ${entries.length?`<div class="panel pane scroll"><table class="saves"><thead><tr><th>${L('Сценарий','Scenario')}</th><th>${L('Условия','Conditions')}</th><th>${L('Видишь ты','You spot')}</th><th>${L('Видит враг','Enemy spots')}</th><th>${L('Разница','Delta')}</th><th>${L('Действия','Actions')}</th></tr></thead>
    <tbody>${entries.map(({state:s,title},idx)=>{
      const [a,b]=evaluate(s).seen,x=s.blocked?50:b.limit,y=s.blocked?50:a.limit;
      return `<tr><td><strong>${h(title)}</strong><small>${h(displayName(s.tanks[0]))} / ${h(displayName(s.tanks[1]))}</small></td>
      <td>${s.distance}${L(' м',' m')}<small>${h(scenarioName(s))}</small></td>
      <td>${fmt(x)}${L(' м',' m')}</td><td>${fmt(y)}${L(' м',' m')}</td><td style="color:var(${x>=y?'--green':'--red'})">${x>y?'+':''}${fmt(x-y)}${L(' м',' m')}</td>
      <td><div class="options"><button data-open="${idx}">${L('Открыть','Open')}</button><button class="icon" title="${L('Удалить сборку','Delete build')}" aria-label="${L('Удалить сборку','Delete build')}" data-remove="${idx}">${ic('Trash2')}</button></div></td></tr>`;
    }).join('')}</tbody></table></div>`:`<div class="empty panel">${ic('Bookmark')}<h2>${L('Сохранённых сборок пока нет','No saved builds yet')}</h2><p>${L('Настрой свой танк, противника и укрытия на полигоне.','Configure your vehicle, enemy and cover on the range.')}</p><button data-page="field">${L('К полигону','Go to range')}</button></div>`}`;
}
function saveCurrent(){
  if(page!=='compare'){inputTitle(false);return}
  dialog(L('Сохранить сборку','Save build'),`<p>${L('Выбери вариант. Сохранятся оба танка, укрытия и дистанция.','Choose a build. Both vehicles, cover and distance are included.')}</p><div class="saveChoices">
    ${pair.items.map((item,i)=>`<button data-save-build="${i}"><b>${L('Сборка ','Build ')}${i+1}</b><small>${labelCVS[item.cvs]} · ${h(gearText(item.gear))}</small></button>`).join('')}</div>`);
  body.querySelectorAll('[data-save-build]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.saveBuild;
    const draft=structuredClone(state);
    Object.assign(draft.tanks[0],structuredClone(pair.items[i]));
    inputTitle(false,draft,L('Сборка ','Build ')+(i+1)+' · ');
  });
}
function inputTitle(rename,scenario=state,prefix=''){
  const orig=rename?displayName(state.tanks[active]):(prefix+displayName(scenario.tanks[0])+' · '+scenario.distance+L(' м',' m')).slice(0,65);
  dialog(rename?L('Название танка','Vehicle name'):L('Сохранить сценарий','Save scenario'),`<label>${L('Название','Name')}<input id="newtitle" value="${h(orig)}" maxlength="65" autocomplete="off"></label>
  <p class="hint">${rename?L('Название служит подписью твоей конфигурации.','This name labels your configuration.'):L('Сохраняются обе машины, их состояние, дистанция и кусты. Можно сделать несколько версий с одинаковым названием.','Saves both vehicles, states, distance and cover. You can reuse a title.')}</p>
  <div class="dialogactions"><button data-act="close">${L('Отмена','Cancel')}</button><button class="primary" id="commitTitle">${L('Сохранить','Save')}</button></div>`);
  const input=$('newtitle');
  input.focus();input.select();
  input.oninput=()=>$('commitTitle').disabled=!input.value.trim();
  input.onkeydown=e=>{if(e.key==='Enter')$('commitTitle').click()};
  const commit=$('commitTitle');
  commit.onclick=async ()=>{
    const title=input.value.trim();if(!title)return;
    if(saving&&!rename){message(L('Подожди завершения записи.','Wait for the current write to finish.'));return}
    commit.disabled=true;
    if(rename){state.tanks[active].name=title;state.tanks[active].renamed=true}
    else if(await storeEntries([validateEntry({title,state:scenario}),...entries]))message(L('Сценарий сохранён','Scenario saved'));
    if(modal.open&&$('commitTitle')===commit)modal.close();
    mount();
  };
}
function downloadBuilds(text,name,type){
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([text],{type}));
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function exportJSON(){downloadBuilds(JSON.stringify({version:1,entries},null,2),'VisionLab-builds.json','application/json')}
$('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>2000000)throw Error();
    const data=JSON.parse(await file.text());
    if(!data||data.version!==1||!Array.isArray(data.entries)||!data.entries.length||data.entries.length>300)throw Error();
    const valid=data.entries.map(validateEntry);
    if(valid.length+entries.length>300){
      message(L('Недостаточно места: максимум 300 сборок. Удали старые сборки перед импортом.','Not enough space: maximum 300 builds. Delete old builds before importing.'));
      return;
    }
    if(await storeEntries([...valid,...entries]))message(L('Добавлено сборок · ','Builds added · ')+valid.length);
    sync();
  }catch{message(L('Не удалось прочитать сборки. Нужен JSON из Vision Lab 1.x до 2 МБ.','Could not read builds. Use a Vision Lab 1.x JSON under 2 MB.'))}
};

function confirmAction(title,text,label,callback){
  dialog(title,`<p>${h(text)}</p><div class="dialogactions"><button data-act="close">${L('Отмена','Cancel')}</button><button id="ok" class="primary">${h(label)}</button></div>`);
  $('ok').onclick=()=>{modal.close();callback()};
}
function changeDistance(value){
  state.distance=clamp(Math.round(value),0,600);sync();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset,side=b.closest('[data-team]');
  if(side)active=+side.dataset.team;
  const t=state.tanks[active];
  if(d.lang){switchLanguage(d.lang);return}
  if(d.page){setPage(d.page);return}
  if(d.toggle){t[d.toggle]=!t[d.toggle];sync()}
  if(d.cvs!==undefined){t.cvs=+d.cvs;sync()}
  if(d.preset){state.bushes=preset(d.preset);state.blocked=false;sync()}
  if(d.step)changeDistance(state.distance+Number(d.step));
  if(d.record!==undefined)choose(catalog[+d.record]);
  if(d.open!==undefined){state=structuredClone(entries[+d.open].state);mount();setPage('field')}
  if(d.remove!==undefined){
    const selected=entries[+d.remove];
    confirmAction(L('Удалить сборку?','Delete build?'),selected.title,L('Удалить','Delete'),async ()=>{
      await storeEntries(entries.filter(e=>e!==selected));sync();
    });
  }
  switch(d.act){
    case 'close':modal.close();break;
    case 'pick':picker();break;
    case 'finish':active=0;flightDialog();break;
    case 'flight':flightDialog();break;
    case 'plan':shotDialog();break;
    case 'timer':timerDialog();break;
    case 'gear':gear();break;
    case 'custom':custom(d.bush===undefined?undefined:+d.bush);break;
    case 'manual':choose(null);break;
    case 'explain':explain();break;
    case 'help':help();break;
    case 'save':saveCurrent();break;
    case 'rename':inputTitle(true);break;
    case 'reset':confirmAction(L('Восстановить пример?','Restore example?'),L('Несохранённые изменения будут потеряны. Сохранённые сборки останутся в списке.','Unsaved changes will be lost. Saved builds will remain available.'),L('Восстановить','Restore'),()=>{state=initial();mount();setPage('field')});break;
    case 'export':exportJSON();break;
    case 'recovery':if(buildStore.recovery!==null)downloadBuilds(buildStore.recovery,'VisionLab-original-storage.txt','text/plain');break;
    case 'import':$('file').click();break;
  }
});
$('distanceBar').oninput=e=>changeDistance(+e.target.value);
function editField(el,blur){
  const key=el.dataset.stat;
  if(!key&&el.id!=='distance')return;
  const owner=key?state.tanks[+el.closest('[data-team]').dataset.team]:state;
  const prop=key||'distance', [,min,max]=stats[prop]||['',0,600];
  const v=num(el.value,min,max);
  const good=v!==null&&(!!key||Number.isInteger(v));
  el.setAttribute('aria-invalid',!good&&!blur);
  if(good&&owner[prop]!==v){owner[prop]=v;sync()}
  if(blur){
    el.value=fmt(owner[prop]);
    if(!good)message(L('Допустимо от ','Enter a value from ')+min+L(' до ',' to ')+max+(key?L(' (до двух знаков после запятой).',' (up to two decimal places).'):L(' м, целое число.',' m in whole metres.'))+L(' Сохранено последнее верное значение.',' Kept the last valid value.'));
  }
}
document.addEventListener('input',e=>editField(e.target,false));
document.addEventListener('focusout',e=>{if(e.target.tagName==='INPUT')editField(e.target,true)});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&(e.target.dataset.stat||e.target.id==='distance'))e.target.blur();
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!modal.open){e.preventDefault();saveCurrent()}
});
const buildStore=openBuildStore(()=>localStorage,()=>navigator.locks,storageKey,validateEntry);
entries=buildStore.entries;
if(buildStore.status!=='ready')message(storageWarning());
mount();
new ResizeObserver(()=>{if(page==='field')drawMap(state,evaluate(state).seen)}).observe($('board'));
document.fonts.ready.then(()=>{if(page==='field')drawMap(state,evaluate(state).seen)});
mapControls($('board'));
