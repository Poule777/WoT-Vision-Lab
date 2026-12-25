'use strict';
let shotMargin=0;
function shotDialog(){
  dialog(L('Подбор дистанции выстрела','Shot planner'),`<p class="hint">${L('Проверяем выстрел твоего танка на каждом целом метре до 565 м. Сохраняются движение обеих машин и привязка кустов к танкам.','Test your shot at every whole metre up to 565 m. Both movement settings and bush offsets stay fixed.')}</p>
    <div class="line marginLine"><label for="margin">${L('Запас за порогом обнаружения','Extra distance beyond detection')}</label><strong id="marginValue"></strong></div>
    <input id="margin" type="range" min="0" max="30" step="1" value="${shotMargin}">
    <div id="planResult" aria-live="polite"></div>`);
  const refresh=()=>{
    shotMargin=+$('margin').value;
    const unit=L(' м',' m');
    $('marginValue').textContent=shotMargin+unit;
    const {safe,solo,nearest,recommended}=shotPlan(state,shotMargin);
    const noShot=state.blocked;
    if(noShot){
      $('planResult').innerHTML=`<p class="preview">${ic('Shield')} ${L('Твёрдая преграда перекрывает выстрел. Убери её в настройках укрытия и повтори подбор.','A solid obstacle blocks the shot. Remove it in cover settings and try again.')}</p>`;
      return;
    }
    const spans=arr=>arr.length?arr.map(([a,b])=>(a===b?a:a+'–'+b)+unit).join(', '):L('Нет','None');
    const score=check({...state,distance:recommended},0,{...state.tanks[0],shot:true});
    const current=check(state,0,{...state.tanks[0],shot:true});
    const possible=solo.length>0;
    $('planResult').innerHTML=`<div class="panel planHero">
      <div class="muted">${L('Ближайшая позиция','Closest position')} · ${possible?L('свой засвет','own spotting'):L('нужен союзный засвет','requires allied spotting')}</div>
      <strong>${recommended}${unit}</strong>
      <span>${L('Порог обнаружения после выстрела','Detection limit after firing')} · ${fmt(score.limit)}${unit}</span></div>
      <div class="planList">
        <div><span>${L('Полёт на выбранной дистанции','Flight at the suggested distance')} · ${fmt(shell(state.tanks[0]))} ${L('м/с','m/s')}</span><b>≈ ${flightLabel(recommended,shell(state.tanks[0]))}</b></div>
        <div><span>${L('Без нового засвета','Avoid new detection')}</span><b>${spans(safe)}</b></div>
        <div><span>${L('Ты видишь цель и остаёшься скрыт','See the target and stay hidden')}</span><b>${spans(solo)}</b></div>
        <div><span>${L('Выстрел сейчас','Firing now')} · ${state.distance}${unit}</span><b class="${current.visible?'risk':'clear'}">${current.visible?L('Тебя увидят','Detected'):state.distance>565?L('За отрисовкой','Beyond draw range'):current.limit+shotMargin+1e-9>=state.distance?L('Мало запаса','Below margin'):L('Ты скрыт','Hidden')}</b></div>
      </div>
      <button class="textbtn killFromPlan" data-act="finish">${ic('Target')}${L('Добивание · оценка iyouxin ','Finishing shot · iyouxin ')}${killEstimate(shell(state.tanks[0]))}${ic('ChevronRight')}</button>
      <p class="hint">${L('Это расчёт нового засвета от одного противника. Если тебя уже видят, дождись окончания засвета. Смена позиции в бою может изменить укрытие.','This models a new spot by one opponent. If already spotted, wait for visibility to expire. Your cover may change when moving in battle.')}</p>
      <div class="dialogactions">${nearest!==recommended?`<button data-go="${nearest}">${L('С союзником','Allied spotting')} · ${nearest}${unit}</button>`:''}
      <button class="primary" id="usePlan" data-go="${recommended}">${ic('Crosshair')}${L('На полигон','Apply')} · ${recommended}${unit}</button></div>`;
    body.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{
      modal.close();state.tanks[0].shot=true;changeDistance(+b.dataset.go);
    });
  };
  $('margin').oninput=refresh;refresh();
}
let clockConfig={contact:2,linger:10,jamming:false,signal:false,target:false};
function timerDialog(){
  const c=clockConfig, sec=L(' с',' s');
  const box=(k,label)=>`<label class="check"><input type="checkbox" id="time-${k}" ${c[k]?'checked':''}>${label}</label>`;
  dialog(L('Таймер засвета','Spotting timer'),`<p class="hint">${L('Учебная симуляция с момента первого засвета. Отсчёт до исчезновения начинается с последнего обнаружения. В бою повторный засвет обновляет отсчёт.','Simulation from first detection. The fade countdown starts at the last detection and restarts with every new spot.')}</p>
    <div class="clockBox">
      <div class="line"><span id="timeStatus"></span><b id="lamp">${ic('Eye')} ${L('Лампа','Sixth Sense')}</b></div>
      <div class="clockRead" id="clockRead"></div><small id="clockCaption"></small>
      <div id="track"><div id="fill"></div><i id="lastMark"></i><i id="lampMark"></i></div>
      <input aria-label="${L('Момент симуляции','Simulation time')}" id="seek" type="range" min="0" step="0.01" value="0">
      <div class="line"><span id="nowTime"></span><span id="endTime"></span></div>
      <div class="clockBtns"><button class="primary" id="play"></button><button id="rewind">${ic('RotateCcw')}${L('Сначала','Reset')}</button></div>
    </div>
    <div class="formgrid">
      <label>${L('Контакт до потери обзора, с','Contact before breaking sight, s')}<select id="contact">${Array.from({length:31},(_,n)=>option(n,n,c.contact)).join('')}</select></label>
      <label>${L('База после потери обзора, с','Base time after breaking sight, s')}<select id="linger">${Array.from({length:16},(_,n)=>option(n+5,n+5,c.linger)).join('')}</select></label>
    </div>
    ${box('jamming',L('Твой радист · Создание помех (−1 с)','Your radio operator · Jamming (−1 s)'))}
    ${box('target',L('Наводчик врага · Злопамятный, цель в секторе (+2 с)','Enemy gunner · Designated Target, in viewing area (+2 s)'))}
    ${box('signal',L('Твой радист · Перехват сигнала (лампа на 0,75 с раньше)','Your radio operator · Signal Interception (alert 0.75 s earlier)'))}
    <p class="hint" id="events"></p><p class="hint">${L('Условная база 10 с и задержка лампы 3 с. Навыки приняты изученными на 100%. Таймер не связан с игрой.','Assumes 10 s of visibility and a 3 s alert delay, with fully trained perks. No game connection.')}</p>`);
  let elapsed=0,start=0,playing=false,frame=0,tm;
  const label=n=>fmt(n)+sec;
  const draw=()=>{
    const hidden=elapsed>=tm.end;
    $('timeStatus').textContent=hidden?L('Засвет закончился','Spot expired'):elapsed<c.contact?L('В прямой видимости','In direct view'):L('Обзор потерян, ты ещё виден','Sight broken, still visible');
    $('timeStatus').className=hidden?'clear':'risk';
    $('lamp').classList.toggle('lit',elapsed>=tm.lamp&&!hidden);
    $('clockRead').textContent=label(Math.ceil(Math.max(0,tm.end-elapsed)*10-1e-9)/10);
    $('clockCaption').textContent=L('До исчезновения','Until hidden');
    $('nowTime').textContent=label(Math.floor(elapsed*10)/10);
    $('fill').style.width=100*elapsed/tm.end+'%';$('seek').value=elapsed;
    $('play').textContent=playing?L('Пауза','Pause'):hidden?L('Повторить','Replay'):elapsed?L('Продолжить','Resume'):L('Старт','Start');
  };
  function stop(){playing=false;cancelAnimationFrame(frame)}
  function tick(){
    if(!modal.open||!$('seek')){stop();return}
    elapsed=Math.min(tm.end,(performance.now()-start)/1000);
    if(elapsed>=tm.end)stop();
    draw();if(playing)frame=requestAnimationFrame(tick);
  }
  function update(){
    stop();elapsed=0;
    for(const k of ['contact','linger'])c[k]=+$(k).value;
    for(const k of ['jamming','signal','target'])c[k]=$('time-'+k).checked;
    tm=timing(c);$('seek').max=tm.end;
    $('lastMark').style.left=c.contact*100/tm.end+'%';
    $('lampMark').style.left=tm.lamp*100/tm.end+'%';
    $('endTime').textContent=label(tm.end);
    $('events').textContent=L('Лампа','Alert')+' '+label(tm.lamp)+'   ·   '+L('Последний контакт','Last spot')+' '+label(c.contact)+'   ·   '+L('Ещё виден','Visibility persists')+' '+label(tm.duration);
    draw();
  }
  body.querySelectorAll('select,[type=checkbox]').forEach(el=>el.onchange=update);
  $('play').onclick=()=>{
    if(playing){stop();draw();return}
    if(elapsed>=tm.end)elapsed=0;
    start=performance.now()-1000*elapsed;playing=true;tick();
  };
  $('rewind').onclick=update;
  $('seek').oninput=e=>{stop();elapsed=+e.target.value;draw()};
  modal.addEventListener('close',stop,{once:true});update();
}

let pair=null;
function compare(){
  const base=state.tanks[0],enemy=state.tanks[1],unit=L(' м',' m');
  const setup=t=>({gear:{...t.gear},cvs:t.cvs});
  const clean={gear:blankGear(),cvs:0};
  const key=t=>JSON.stringify([t.catalogId,t.name,t.type,t.tier,t.view,t.stationary,t.moving,t.stillShot,t.moveShot,t.gear,t.cvs]);
  const signature=key(base);
  if(pair?.key!==signature){
    pair={key:signature,items:[setup(base),gearOn(base)||base.cvs?clean:{gear:{...blankGear(),optic:10},cvs:0}]};
  }
  function read(item){
    const t={...base,...item},s={...state,tanks:[t,enemy]},[me,them]=evaluate(s).seen;
    const x=s.blocked?50:them.limit,y=s.blocked?50:me.limit;
    return [shell(t),effective(t).view,effective(t,t.move,false).camo,effective(t,t.move,true).camo,x,y,x-y,shotPlan(s).nearest];
  }
  const values=pair.items.map(read);
  const options=[[L('Скорость снаряда','Shell velocity'),L(' м/с',' m/s'),1],[L('Обзор','View range'),unit,1],[L('Маскировка до выстрела','Concealment before firing'),'%',1],
    [L('Маскировка после выстрела','Concealment after firing'),'%',1],
    [L('Ты видишь','You spot'),unit,1],[L('Тебя видят','Enemy spots you'),unit,-1],
    [L('Преимущество в обзоре','Spotting advantage'),unit,1],[L('Мин. дистанция выстрела без нового засвета','Min. firing distance to stay hidden'),unit,-1]];
  const titles=[L('Сборка 1','Build 1'),L('Сборка 2','Build 2')];
  $('compare').innerHTML=`<div class="line sectiontop"><h2>${L('Сравнение сборок','Compare builds')}</h2><button data-page="field">${ic('ArrowLeft')}${L('Полигон','Range')}</button></div>
  <p class="lead muted">${L('Один танк и одинаковые условия. Меняются только бонусы и CVS.','Same tank and conditions. Only bonuses and CVS change.')} ${h(displayName(base))} · ${base.move?stats.moving[0]:stats.stationary[0]} · ${base.shot?L('после выстрела','firing'):L('без выстрела','not firing')} · ${state.distance}${unit} · ${h(scenarioName(state))} · ${L('Враг','Enemy')} — ${h(displayName(enemy))}</p>
  <div class="variants">${pair.items.map((item,i)=>`<div class="panel pane variant">
    <div class="line"><h2>${titles[i]}</h2><button class="textbtn" data-edit="${i}">${ic('Settings2')}${L('Настроить','Edit')}</button></div>
    <div class="loadouts"><select data-load="${i}" aria-label="${L('Загрузить оборудование','Load equipment')} · ${titles[i]}">
    <option value="">${L('Взять оборудование из…','Load equipment from…')}</option>
    ${option('current',L('Полигон','Range'))}${option('none',L('Без бонусов','No bonuses'))}
    ${entries.map((e,k)=>option(k,e.title)).join('')}</select>
    <select data-sight="${i}" aria-label="CVS · ${titles[i]}">${labelCVS.map((l,k)=>option(k,l,item.cvs)).join('')}</select></div>
    <div class="builddesc">${h(gearText(item.gear))}</div>
    <button data-use="${i}">${ic('Check')}${L('Применить на полигоне','Apply to range')}</button>
  </div>`).join('')}</div>
  <div class="panel pane scroll compareTable"><table><thead><tr><th>${L('Показатель','Metric')}</th><th>${titles[0]}</th><th>${titles[1]}</th><th>${L('Разница','Delta')} 2 − 1</th></tr></thead>
  <tbody>${options.map(([l,u,sign],i)=>{
    const a=values[0][i],b=values[1][i],delta=round2(b)-round2(a),diff=round2(delta);
    return `<tr><th class="${i===4?'clear':i===5?'risk':''}">${l}</th><td>${a===null?'—':fmt(a)+u}</td><td>${b===null?'—':fmt(b)+u}</td><td class="${diff*sign>0?'clear':diff?'risk':'muted'}">${a===null?'—':(diff>0?'+':'')+fmt(diff)+(u==='%'?L(' п. п.',' pp'):u)}</td></tr>`;
  }).join('')}</tbody></table></div>
  <p class="hint">${L('Зелёная разница означает улучшение во второй сборке. Для засвета врагом и безопасной дистанции меньшее значение лучше. Последняя строка допускает союзный засвет.','A green delta means build 2 improves the result. Lower is better for enemy spotting and minimum firing distance. The last row allows allied spotting.')}</p>
  <p class="hint">${L('Взял итоговые цифры из ангара? Убери повторные бонусы. Проверь совместимость оборудования в клиенте. Нажми «Сохранить», чтобы записать любой вариант.','Using final garage values? Avoid adding bonuses twice. Check equipment compatibility in the client. Use Save to store either build.')}</p>`;
  const bind=(attr,fn)=>$('compare').querySelectorAll('[data-'+attr+']').forEach(el=>{
    el[el.tagName==='SELECT'?'onchange':'onclick']=()=>fn(+el.dataset[attr],el.value);
  });
  bind('load',(i,k)=>{
    if(!k)return;
    pair.items[i]=k==='none'?clean:setup(k==='current'?base:entries[+k].state.tanks[0]);
    compare();
  });
  bind('sight',(i,k)=>{pair.items[i].cvs=+k;compare()});
  bind('edit',i=>gear({...base,...pair.items[i]},t=>{pair.items[i]=setup(t);compare()},titles[i]));
  bind('use',i=>{
    state.tanks[0]={...base,...structuredClone(pair.items[i])};
    pair.key=key(state.tanks[0]);
    setPage('field');mount();message(titles[i]+L(' на полигоне',' applied'));
  });
}

function gearText(g){
  const list=[];
  if(g.optic)list.push((g.optic>=25?L('Труба','Binocs'):L('Оптика','Optics'))+' +'+fmt(g.optic)+'%');
  if(g.exhaust)list.push((g.exhaust>0?L('Выхлоп','Exhaust'):L('Сеть','Net'))+' +'+fmt(Math.abs(g.exhaust))+'%');
  if(g.paint)list.push(L('Камуфляж','Paint')+' +'+g.paint+'%');
  if(g.bia)list.push(L('Боевое братство','Brothers in Arms'));
  if(g.food)list.push(L('Доппаёк','Food'));
  if(g.vents)list.push(L('Вентиляция ','Vents ')+fmt(g.vents)+'%');
  if(g.charge)list.push(L('Идеальный заряд','Perfect Charge'));
  if(g.garage)list.push(L('Ангар ','Garage ')+fmt(g.garage)+L(' м',' m'));
  if(crewBonus(g))list.push(L('Экипаж ','Crew ')+fmt(crewBonus(g))+'%');
  if(g.directive===25)list.push(L('Продувка','Vent Purge'));
  else if(g.directive===10)list.push(L('Естественные укрытия','Natural Cover'));
  else if(g.directive)list.push(L('Инструкция','Directive')+' +'+fmt(Math.abs(g.directive))+'%');
  const skills=[g.recon&&L('Разведка','Recon'),g.radio&&L('Радиоперехват','Situational Awareness'),g.camo&&L('Маскировка','Concealment')].filter(Boolean);
  if(skills.length)list.push(skills.join(', ')+' · '+fmt(g.skill)+'%');
  if(g.fieldView||g.viewPercent||g.fieldCamo)list.push(L('Поправки','Adjustments')+' '+fmt(g.viewPercent)+'% / '+fmt(g.fieldView)+L(' м',' m')+' / '+fmt(g.fieldCamo)+L(' п. п.',' pp'));
  if(g.cold&&(g.optic>=25||g.exhaust<0))list.push(L('Остановка < 3 с','Stopped < 3 s'));
  return list.join(' · ')||L('Без дополнительных бонусов','No additional bonuses');
}
function gear(t=state.tanks[active],commit=null,caption=''){
  const g=t.gear,tag=active,none=L('Нет','None'),pp=L(' п. п.',' pp');
  const select=(k,label,items)=>`<label>${label}<select id="g-${k}">${items.map(([n,l])=>option(n,l,g[k])).join('')}</select></label>`;
  const checkbox=(k,l)=>`<label class="check"><input type="checkbox" id="g-${k}" ${g[k]?'checked':''}>${l}</label>`;
  const number=(k,l,min,max)=>`<label>${l}<input type="text" inputmode="decimal" maxlength="7" id="g-${k}" value="${fmt(k==='velocity'?t.velocity:g[k])}" data-min="${min}" data-max="${max}"></label>`;
  const family=['light','medium'].includes(t.type)?'scout':['heavy','spg'].includes(t.type)?'heavy':t.type;
  const fit={scout:[6,8,9,-10,-12.5],td:[5,6,-15,-17.5],heavy:[3,4,-5,-7.5]}[family];
  const bonus=n=>(n>0?L('Выхлоп','Exhaust'):L('Сеть','Net'))+' +'+fmt(Math.abs(n))+pp;
  const presets=fit||[3,4,5,6,8,9,-5,-7.5,-10,-12.5,-15,-17.5];
  const exhaust=[[0,none],...presets.map(n=>[n,bonus(n)])];
  if(g.exhaust&&!presets.includes(g.exhaust))exhaust.push([g.exhaust,bonus(g.exhaust)+L(' · проверь класс',' · check class')]);
  const optics=[[0,none],...[10,11.5,12.5,13.5,25,27.5].map(n=>[n,(n>=25?L('Стереотруба','Binoculars'):L('Оптика','Optics'))+' +'+fmt(n)+'%'])];
  const directives=[[0,none],[2.5,L('Калибровка оптики +2,5%','Optical Calibration +2.5%')],[-2,L('Изоляция выхлопа +2 п. п.','Exhaust Insulation +2 pp')],[25,L('Продувка воздуховодов +2,5%','Vent Purge +2.5%')],[10,L('Естественные укрытия','Natural Cover')]];
  dialog((caption||L('Сборка','Build'))+' · '+displayName(t),`<p class="hint warn">${L('Используешь итоговые значения из ангара? Отключи дополнительные бонусы, чтобы не учесть их дважды. Эффекты приблизительные, проверь слоты и совместимость в клиенте.','Using final garage values? Turn extra bonuses off to avoid counting them twice. Effects are estimates. Check slots and compatibility in the game.')}</p>
    <div class="formgrid">
      ${select('optic',L('Оптика или стереотруба','Optics or binoculars'),optics)}
      ${select('exhaust',L('Маскировка','Concealment equipment')+(fit?' · '+names[t.type]:''),exhaust)}
      ${select('directive',L('Инструкция','Directive'),directives)}
      ${select('paint',L('Камуфляж корпуса','Hull camouflage'),[[0,none],...[2,3,4].map(n=>[n,'+'+n+pp])])}</div>
    <div class="formgrid">
    ${select('vents',L('Вентиляция','Ventilation'),[[0,none],...[5,6,7.5,8.5].map(n=>[n,'+'+fmt(n)+'%'])])}
    ${number('garage',L('Итог из ангара, м · 0 = расчёт','Garage view, m · 0 = calculate'),0,700)}</div>
    <p class="hint">${L('Введённый итог заменяет только обзор. Бонусы к нему повторно не прибавляются. Для сравнения оборудования оставь 0.','A garage value overrides view range only. No bonuses are added to it. Leave at 0 to compare equipment.')}</p>
    ${checkbox('cold',L('После остановки прошло меньше 3 с','Stopped for less than 3 s'))}
    <p class="hint">${L('Сеть и стереотруба активны после 3 с стоянки. Для инструкции нужны оптика или выхлоп соответствующего типа.','The net and binoculars activate after 3 s at rest. Directives require the matching optics or exhaust system.')}</p>
    <div class="checks">
      ${checkbox('bia',L('Боевое братство · экипаж +5%','Brothers in Arms · crew +5%'))}
      ${checkbox('food',L(t.nation==='france'?'Крепкий кофе · экипаж +10%':'Национальный паёк · экипаж +10%',t.nation==='france'?'Strong Coffee · crew +10%':'Food · crew +10%'))}
      ${checkbox('separate',L('Радист не командир · учитывать командирский бонус','Separate radio operator · apply commander bonus'))}
      ${checkbox('charge',L('Идеальный заряд · скорость снаряда +10%','Perfect Charge · shell velocity +10%'))}
      ${checkbox('recon',L('Разведка · обзор +2%','Recon · +2% view range'))}
      ${checkbox('radio',L('Радиоперехват · обзор +3%','Situational Awareness · +3% view range'))}
      ${checkbox('camo',L('Маскировка · зависит от экипажа','Concealment · crew dependent'))}
      ${number('skill',L('Освоение выбранных навыков, % (для команды — среднее)','Selected perk training, % (crew average for Concealment)'),0,100)}</div>
    <details class="situ"><summary>${L('Ситуативные навыки экипажа','Situational crew perks')}</summary>
    <p class="hint">${L('Включай только действующие эффекты.','Enable only effects active right now.')}</p>
    ${checkbox('emergency',L('15 с после получения урона · +5%','Emergency · 15 s after damage +5%'))}
    ${checkbox('hold',L('У врага на 3 машины больше или более · +5%','Hold the Line · down 3+ vehicles +5%'))}
    ${checkbox('firstAid',L('15 с после аптечки · +5%','Stay Sharp · 15 s after first aid +5%'))}
    ${checkbox('armor',L('Заблокировано больше своей прочности · +5%','Bulletproof · blocked more than initial HP +5%'))}
    ${checkbox('ally',L('Союзник того же класса в пределах 50 м · +2,5%','Side by Side · same type within 50 m +2.5%'))}
    ${checkbox('assist',L('Помощь уроном выше своей прочности · +2,5%','Communications Expert · assistance exceeds initial HP +2.5%'))}
    </details>
    ${number('extraCrew',L('Прочая поправка к эффективности экипажа, %','Other crew efficiency adjustment, %'),-50,50)}
    <h3>${L('Полевая модернизация и поправки','Field modifications and adjustments')}</h3>
    <p class="hint">${L('Введи разницу со знаком. Используй проценты или метры для одной поправки обзора.','Enter signed adjustments. Enter a given view change in either percent or metres.')}</p>
    <div class="formgrid">
    ${number('viewPercent',L('Обзор, %','View range, %'),-30,30)}${number('fieldView',L('Обзор, м','View range, m'),-150,150)}
    ${number('fieldCamo',L('Маскировка, п. п.','Concealment, pp'),-40,40)}
    ${number('velocity',L('Базовая скорость снаряда, м/с','Base shell velocity, m/s'),1,4000)}</div>
    <div id="liveFlight" class="liveFlight"><strong id="flightText" aria-live="polite"></strong><p id="gearKill"></p><p>${L('Скорость не меняет маскировку. Если цель погибнет до следующей проверки, она может не успеть дать засвет. Подробности — в «Добивании» на полигоне.','Velocity does not change concealment. A target destroyed before the next check might not spot you. See Finishing shot on the range.')}</p></div>
    <p class="hint">${h(t.gun)}</p>
    <div class="preview" id="estimate"></div>
    <div class="dialogactions"><button id="clearGear">${L('Убрать бонусы','Clear bonuses')}</button><button id="applyGear" class="primary">${L('Применить','Apply')}</button></div>`);
  if(commit)$('g-velocity').disabled=true;
  const refresh=()=>{
    let good=true;const g2={};
    for(const key of Object.keys(blankGear())){
      const el=$('g-'+key);
      g2[key]=el.type==='checkbox'?el.checked:el.tagName==='SELECT'?+el.value:num(el.value,+el.dataset.min,+el.dataset.max);
      el.setAttribute('aria-invalid',g2[key]===null);if(g2[key]===null)good=false;
    }
    const dir=$('g-directive');
    dir.options[1].disabled=g2.optic===0||g2.optic>=25;
    dir.options[2].disabled=g2.exhaust<=0;
    dir.options[3].disabled=!g2.vents;
    if(dir.selectedIndex<0||dir.options[dir.selectedIndex].disabled){dir.value='0';g2.directive=0}
    dir.disabled=false;
    $('g-cold').disabled=g2.optic<25&&g2.exhaust>=0;
    const velocity=num($('g-velocity').value,1,4000);
    $('g-velocity').setAttribute('aria-invalid',velocity===null);
    const draft={...t,gear:g2,velocity},speed=shell(draft);
    $('flightText').textContent=velocity===null?L('Введи 1–4000 м/с.','Enter 1–4000 m/s.'):flightDetails(state.distance,speed);
    $('gearKill').textContent=velocity===null?'':L('Добивание · оценка iyouxin ','Finishing shot · iyouxin estimate ')+killEstimate(speed);
    if(g2.garage&&g2.garage<50)good=false;
    $('applyGear').disabled=!good||velocity===null;
    $('estimate').textContent=$('applyGear').disabled?L('Навыки 0–100%, обзор ±30% и ±150 м, маскировка ±40 п. п., скорость 1–4000.','Training 0–100%, view ±30% and ±150 m, concealment ±40 pp, velocity 1–4000.'):
      L('Обзор ','View ')+fmt(effective(draft).view)+L(' м · до выстрела ',' m · before firing ')+fmt(effective(draft,t.move,false).camo)+L('% · после выстрела ','% · after firing ')+fmt(effective(draft,t.move,true).camo)+'%';
    if(good&&velocity!==null){
      const a=effective(draft);
      $('estimate').textContent+='\n'+L('База → экипаж (','Base → crew (')+fmt(a.bonus)+'%) → '+L('навыки → оборудование и поправки','perks → gear and adjustments')+'\n'+[t.view,a.trained,a.perks,a.calculated].map(fmt).join(' → ')+L(' м',' m')+(g2.garage?L(' · действует ангар',' · garage override active'):'')+
        '\n'+L('На ходу до / после выстрела · ','Moving before / after firing · ')+[false,true].map(v=>fmt(effective(draft,true,v).camo)+'%').join(' / ');
    }else if(g2.garage&&g2.garage<50)$('estimate').textContent=L('Обзор ангара от 50 до 700 м или 0.','Garage range 50–700 m or 0.');
    return draft;
  };
  body.querySelectorAll('input,select').forEach(e=>e.oninput=refresh);
  $('applyGear').onclick=()=>{
    const draft=refresh();if($('applyGear').disabled)return;
    modal.close();
    if(commit)commit(draft);else{state.tanks[tag]=draft;mount()}
  };
  $('clearGear').onclick=()=>{for(const [k,v] of Object.entries(blankGear())){const el=$('g-'+k);if(el.type==='checkbox')el.checked=false;else el.value=v}refresh()};
  refresh();
}

function help(){
  const sections=[
    [L('Полигон','Range'),
     L('Выбери танки в боковых панелях. Зелёный показывает, когда ты видишь цель, красный — когда видят тебя. В таблицах используются те же цвета. «На ходу» и «Выстрел» можно включать вместе. Введи обзор и четыре значения маскировки из ангара, отключив бонусы, уже учтённые в них.',
       'Choose both vehicles in the side panels. Green shows when you spot the target, red when the enemy spots you. The tables use the same colours. Moving and firing can be combined. Enter view range and all four garage concealment values, disabling any bonuses already included.'),
     L('Тяни танк или метку куста вдоль линии обзора. Стрелки ← → двигают выбранную метку на метр, вместе с Shift — на 10 м. Расстояния до кустов привязаны к выбранному танку. Нажми на куст, чтобы задать точное расстояние и плотность.',
       'Drag a vehicle or bush along the sight line. Move a focused marker with ← → by 1 m or hold Shift for 10 m. Each bush keeps its offset from the chosen tank. Click a bush to enter exact distance and density.')],
    [L('Как считается засвет','Spotting formula'),
     L('Порог равен обзору минус (обзор − 50 м) × долю маскировки. Маскировка ограничена 100%. До 50 м включительно действует рентген через преграды. Предел собственного засвета 445 м. Лишний обзор помогает против маскировки. Ориентир отрисовки по чужому засвету — 565 м.',
       'Spotting distance equals view range minus (view range − 50 m) × the concealment fraction. Concealment is capped at 100%. Proximity spotting works through obstacles up to and including 50 m. Own spotting is capped at 445 m. Extra view range helps counter concealment. Allied spotting uses a 565 m draw limit here.'),
     L('Проверяется новое обнаружение одной машиной по одной линии. Другие наблюдатели, рельеф, частичное перекрытие точек и интервалы серверных проверок не моделируются. Ползунок таймера показывает отдельный пример отсчёта с последнего контакта.',
       'The model checks a new spot by a single observer on one line. It excludes other observers, terrain, partial obstruction and server checks. The timer simulates a separate example from the last detection.')],
    [L('Кусты и командирский прибор','Bushes and CVS'),
     L('До восьми кустов. Ближе 15 м к наблюдателю куст прозрачен. При выстреле учитывается только самый густой из ближних к цели кустов, с уменьшенным бонусом. На 15 м и дальше в модели действует полный бонус. Для боя оставляй запас. В таблицах все кусты дальние.',
       'Up to eight bushes. A bush closer than 15 m to the observer is transparent. On firing, only the densest bush near the target counts, with a reduced bonus. The model gives full cover from 15 m onward. Leave extra room in battle. Tables always use distant bushes.'),
     L('Остаток задаётся вручную или оценивается по отношению маскировки после выстрела к обычной. Для примера взято 20% от 50%, то есть 10 п. п. Янтарная метка показывает вклад до лимита 80% и поправки CVS. Прибор уменьшает эффект растительности на 15/20%, маскировку движущейся машины на 10/12,5%.',
       'Set retention manually or estimate it from the ratio of firing to normal concealment. The example retains 20% of 50%, or 10 percentage points. Amber labels show the effect before the 80% foliage cap and CVS. CVS reduces foliage by 15/20% and moving concealment by 10/12.5%.')],
    [L('Добивание','Finishing shot'),
     L('Скорость меняет время полёта. Ориентир iyouxin для уничтожения цели до её проверки равен скорости в м/с, делённой на 6, минус 5 м. Реальный момент проверки неизвестен. Это оценка для единственного наблюдателя, если ты скрыт до выстрела и уничтожаешь цель сразу. Учитывай возможное непробитие и урон. Нажми «Добивание» у дистанции или «Полёт» под результатом любого танка.',
       'Shell velocity changes flight time. The iyouxin estimate for beating the next check is velocity in m/s divided by 6, minus 5 m. The actual check time is unknown. Assume one observer, a hidden shooter and an immediate kill. Penetration and damage can vary. Select Finishing shot beside the distance or Flight below either result.')],
    [L('Техника и сохранения','Vehicles and saved builds'),
     L('Профилей','Profiles')+' · '+catalog.length+' · '+L('Публичная версия не содержит каталог техники. Введи значения из ангара вручную. Оборудование, навыки и полевые поправки дают оценку.',
       'This public preview has no vehicle catalog. Enter garage values manually. Equipment, perks and field modifications are estimates.'),
     L('Сохранение включает обе машины и их состояние, укрытия и дистанцию. Для переноса используй экспорт и импорт JSON в «Мои сборки». Браузер и программа хранят данные отдельно.',
       'Save stores both vehicles, their states, cover and distance. Use JSON export and import in My builds for transfers. The browser and app use separate storage.')],
    [L('Источники','Sources'),'Wargaming · How to Survive, Equipment, Crew Training, Directives. iyouxin.eu/info · iyouxin.eu/original · spotter.gg · tanks.gg.',
     L('Независимая утилита для WoT PC. World of Tanks принадлежит Wargaming. Программа не связана с клиентом игры.',
       'Independent utility for WoT PC. World of Tanks belongs to Wargaming. The app does not interact with the game client.')]
  ];
  dialog(L('Методика и ограничения','Method and limitations'),`<div class="guide">${sections.map(([t,...ps])=>`<h3>${t}</h3>${ps.map(p=>`<p>${h(p)}</p>`).join('')}`).join('')}</div>`,'wide');
}

function flightLabel(distance,velocity){
  return (Math.round(distance*1000/velocity)/1000).toFixed(3).replace('.',L(',','.'))+L(' с',' s');
}
function flightDetails(distance,v){
  return L('Полёт на ','Flight over ')+distance+L(' м при ',' m at ')+fmt(v)+L(' м/с ≈ ',' m/s ≈ ')+flightLabel(distance,v);
}

const killEstimate=v=>killRange(v)>0?'≈ '+fmt(killRange(v))+L(' м',' m'):'—';
function timingVerdict(status,i){
  const own=i===0;
  switch(status){
    case 'blocked':return L('Преграда перекрывает выстрел.','A solid obstacle blocks the shot.');
    case 'outside':return L('За пределами принятой дистанции отрисовки.','Beyond the assumed draw distance.');
    case 'visible':return own?L('Ты в зоне засвета ещё до выстрела. Уничтожение цели не снимет уже полученный засвет.','You are in spotting range before firing. Destroying the target cannot cancel an existing spot.'):
        L('Стрелок в зоне обнаружения до выстрела. Уже полученный засвет сохранится.','The shooter is detectable before firing. An existing spot persists.');
    case 'hidden':return own?L('Даже после выстрела этот танк тебя не обнаружит по расчёту. Его необязательно уничтожать.','This tank is out of detection range even after you fire. A kill is unnecessary to stay hidden from it.'):
        L('Даже после выстрела противник вне зоны твоего обнаружения.','The enemy stays outside your spotting range even after firing.');
    case 'possible':return L('Есть шанс уничтожить цель раньше проверки засвета. Гарантии нет.','The shot may destroy the target before a spotting check. No guarantee.');
    case 'risk':return L('Дистанция больше ориентира. Цель может успеть обнаружить стрелка до попадания.','Beyond the estimate. The target may spot the shooter before impact.');
    case 'survives':return L('Цель выживает и может обнаружить стрелка после выстрела.','The target survives and can spot the shooter after firing.');
    case 'others':return L('Другие наблюдатели могут дать засвет. Добивание не сбрасывает предыдущий засвет.','Other observers can still spot the shooter. A kill does not clear earlier detection.');
  }
}
function flightDialog(){
  const i=active,t=state.tanks[i],d=state.distance,unit=L(' м',' m');
  dialog(L('Добивание и время полёта','Finishing shot and flight time')+' · '+displayName(t),`<p class="hint">${h(t.gun||teams[i])} · ${d}${unit} · ${t.move?stats.moving[0]:stats.stationary[0]}</p>
    <div class="formgrid">
      <label>${L('Базовая скорость снаряда, м/с','Base shell velocity, m/s')}<input inputmode="decimal" id="speed" maxlength="7" value="${fmt(t.velocity)}"></label>
      <div class="speedPresets">${[600,1000,2000].map(v=>`<button data-speed="${v}">${v}</button>`).join('')}</div>
    </div>
    <div id="killReadout" aria-live="polite"></div>
    <label class="check"><input id="lethal" type="checkbox" checked>${L('Попадание уничтожает цель сразу','The shell destroys the target on impact')}</label>
    <label class="check"><input id="alone" type="checkbox" checked>${L('Цель — единственный наблюдатель. Старого засвета нет','The target is the only observer. No earlier spot is active')}</label>
    <div id="killVerdict" aria-live="polite"></div>
    <p class="hint">${L('Ориентир iyouxin равен скорости ÷ 6 − 5 м. Взяты условные 1/6 с и запас 5 м. Момент следующей серверной проверки неизвестен. Время полёта оценено по прямой без замедления. Маскировка падает при выстреле при любой скорости.',
      'The iyouxin estimate uses velocity ÷ 6 − 5 m, assuming 1/6 s with a 5 m margin. The next server check is unknown. Flight assumes a straight path at constant speed. Firing reduces concealment regardless of velocity.')}</p>
    <div class="dialogactions"><button data-act="close">${L('Отмена','Cancel')}</button><button class="primary" id="applySpeed">${L('Применить скорость','Apply velocity')}</button></div>`);
  function refresh(){
    const input=num($('speed').value,1,4000),v=input===null?null:shell({...t,velocity:input});
    $('applySpeed').disabled=v===null;$('speed').setAttribute('aria-invalid',v===null);
    for(const b of body.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',+b.dataset.speed===input);
    if(v===null){
      $('killReadout').textContent=L('Введи 1–4000 м/с.','Enter 1–4000 m/s.');$('killVerdict').replaceChildren();return null;
    }
    const {before,after,status,required}=finisher(state,i,v);
    const eligible=status==='possible'||status==='risk';
    const assumed=$('lethal').checked&&$('alone').checked;
    const verdict=!eligible?status:!$('lethal').checked?'survives':!$('alone').checked?'others':status;
    const bands=assumed?killWindows(state,i,v):[];
    const interval=bands.map(([a,b])=>(a===b?a:a+'–'+b)+unit).join(', ');
    const last=bands.at(-1)?.[1];
    const needsAlly=!state.blocked&&state.distance<=565&&!check(state,1-i).visible;
    const limit=r=>fmt(state.blocked?50:r.limit)+unit;
    $('killReadout').innerHTML=`<div class="shotMetrics">
        <div><small>${L('Полёт на ','Flight over ')}${d}${unit} · ${fmt(v)} ${L('м/с','m/s')}</small><b>≈ ${flightLabel(d,v)}</b></div>
        <div><small>${L('Ориентир iyouxin','iyouxin estimate')}</small><b>${killEstimate(v)}</b></div>
      </div><div class="planList"><div><span>${L('Порог засвета стрелка до → после','Shooter detection limit before → after')}</span><b>${limit(before)} → ${limit(after)}</b></div>
      ${eligible?`<div><span>${L('Скорость по формуле на ','Velocity by formula at ')}${d}${unit}</span><b>${required}${L(' м/с',' m/s')}</b></div>`:''}</div>`;
    $('killVerdict').innerHTML=`<div class="outcome ${verdict==='hidden'?'clear':verdict==='possible'?'uncertain':'risk'}">${timingVerdict(verdict,i)}</div>
      ${needsAlly?`<p class="hint">${L('Сам стрелок сейчас цель не видит. Нужен союзный засвет, ещё действующий засвет или выстрел вслепую.','The shooter cannot currently spot the target. This requires allied or lingering vision, or a blind shot.')}</p>`:''}
      ${assumed&&!state.blocked?`<div class="planList"><div><span>${L('Где добивание может изменить исход','Where a finishing shot could matter')}</span><b>${interval||L('Нет интервала','No interval')}</b></div></div>
        <p class="hint">${L('В интервал входят дистанции, где стрелок скрыт до выстрела, становится заметен при выстреле и укладывается в ориентир по скорости.','The interval requires a hidden shooter who becomes detectable on firing and meets the velocity estimate.')}</p>
        ${last!==undefined&&last!==d?`<button id="tryFinish" class="textbtn">${ic('Crosshair')}${L('Проверить на полигоне','Try on range')} · ${last}${unit}</button>`:''}`:''}`;
    if($('tryFinish'))$('tryFinish').onclick=()=>{t.velocity=input;t.shot=true;modal.close();changeDistance(last)};
    return input;
  }
  for(const b of body.querySelectorAll('[data-speed]'))b.onclick=()=>{$('speed').value=b.dataset.speed;refresh()};
  $('speed').oninput=refresh;
  $('lethal').onchange=$('alone').onchange=refresh;
  $('applySpeed').onclick=()=>{const v=refresh();if(v!==null){t.velocity=v;modal.close();sync()}};
  refresh();
}
