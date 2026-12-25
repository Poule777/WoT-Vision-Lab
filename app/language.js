'use strict';
const languageKey='wot-vision-lab-lang';
let lang='ru';
try{if(localStorage.getItem(languageKey)==='en')lang='en'}catch{}
const L=(ru,en)=>lang==='ru'?ru:en;
const defaultNames={'Моя сборка':'My build','Противник':'Opponent','Свой танк':'Custom tank'};
const displayName=t=>!t.tier&&!t.renamed&&lang==='en'&&Object.hasOwn(defaultNames,t.name)?defaultNames[t.name]:t.name;
const fixedLabels={
  'WoT Vision Lab 1.3 · Расчёт засвета':'WoT Vision Lab 1.3 · Spotting calculator',
  'Разделы':'Navigation','Полигон':'Range','Таблицы':'Tables','Сравнение':'Compare','Мои сборки':'My builds','Язык интерфейса':'Interface language',
  'Восстановить исходный пример':'Restore the example','Сбросить сценарий':'Reset scenario','Методика и справка':'Method and help','Справка':'Help','Сохранить':'Save',
  'Симулятор взаимного засвета':'Two-way spotting simulator','Схема обнаружения':'Spotting diagram',
  'Один луч обзора. Метки А и Б обозначают танки. Меняйте дистанцию ползунком под схемой.':'One line of sight between A and B. Drag the markers or use the slider.',
  'Кусты на линии обзора':'Bushes along the line of sight','Твой засвет':'Your spotting','Засвет врага':'Enemy spotting',
  'Дистанция между танками':'Distance between tanks','На метр ближе':'One metre closer','Расстояние в метрах':'Distance in metres','На метр дальше':'One metre farther','м':'m','565 м':'565 m',
  'Укрытие':'Cover','Настроить':'Configure','Открыто':'Open','В кусту':'In a bush','За кустом':'Behind bush','Два куста':'Two bushes',
  'Разбор засвета':'Spotting details','Показать расчёт':'Show calculation','Неофициальный расчёт для WoT PC':'Unofficial calculator for WoT PC','Как это работает':'How it works',
  'Закрыть':'Close','Подбор дистанции выстрела':'Find a firing distance','Таймер засвета':'Spotting timer','Дистанция выстрела':'Shot planner','Таймер':'Timer'
};
// Only bind original UI nodes once. User data and rendered profiles never pass through a string translator.
const languageBindings=[];
function collectLabels(){
  const tree=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  const bind=(s,write)=>{
    const key=s.trim();
    if(Object.hasOwn(fixedLabels,key))languageBindings.push(()=>write(s.replace(key,L(key,fixedLabels[key]))));
  };
  while(tree.nextNode()){
    const n=tree.currentNode;
    if(!n.parentElement.closest('script,style,svg,noscript'))bind(n.data,x=>n.data=x);
  }
  document.querySelectorAll('[title],[aria-label]').forEach(el=>{
    for(const attr of ['title','aria-label'])if(el.hasAttribute(attr))bind(el.getAttribute(attr),x=>el.setAttribute(attr,x));
  });
}
let teams,letters,names,nations,labelCVS,stats,numberFormat;
function labels(){
  document.documentElement.lang=lang;
  languageBindings.forEach(f=>f());
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  numberFormat=new Intl.NumberFormat(L('ru-RU','en-GB'),{maximumFractionDigits:2,useGrouping:false});
  teams=L(['Мой танк','Танк противника'],['My tank','Enemy tank']);
  letters=L(['А','Б'],['A','B']);
  names=L({heavy:'ТТ',medium:'СТ',light:'ЛТ',td:'ПТ-САУ',spg:'САУ',custom:'Вручную'},
          {heavy:'Heavy',medium:'Medium',light:'Light',td:'TD',spg:'SPG',custom:'Manual'});
  nations=L({usa:'США',germany:'Германия',ussr:'СССР',france:'Франция',china:'Китай',uk:'Великобритания',japan:'Япония',czech:'Чехословакия',poland:'Польша',sweden:'Швеция',italy:'Италия'},
            {usa:'USA',germany:'Germany',ussr:'USSR',france:'France',china:'China',uk:'UK',japan:'Japan',czech:'Czechoslovakia',poland:'Poland',sweden:'Sweden',italy:'Italy'});
  labelCVS=[L('Без CVS','No CVS'),'CVS 15%','CVS 20%'];
  stats={view:[L('Обзор','View range'),50,700],stationary:[L('Стоя','Stationary'),0,100],stillShot:[L('Выстрел стоя','Firing at rest'),0,100],
    moving:[L('На ходу','Moving'),0,100],moveShot:[L('Выстрел на ходу','Firing on the move'),0,100],velocity:[L('Скорость снаряда','Shell velocity'),1,4000]};
}
function switchLanguage(code){
  if(code===lang)return;
  lang=code;
  $('toast').hidden=true;
  labels();mount();
  try{localStorage.setItem(languageKey,lang)}catch{message(L('Язык выбран до закрытия приложения.','Language set for this session.'))}
}
