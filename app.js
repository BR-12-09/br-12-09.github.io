'use strict';
const $=id=>document.getElementById(id);
const queryLang=new URLSearchParams(location.search).get("lang");
let lang=queryLang==="en"?"en":"fr";
const t=(fr,en)=>lang==="fr"?fr:en;
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const repoBase="https://github.com/BR-12-09/";
const link=(url,txt)=>'<a target="_blank" rel="noopener" href="'+url+'">'+txt+'</a>';
const readout=(number,digits)=>number.toLocaleString(lang==='fr'?'fr-FR':'en-GB',{minimumFractionDigits:digits,maximumFractionDigits:digits});
function language(code,update=false){
  lang=code;
  document.documentElement.lang=lang;
  document.title=t("Baptiste Ribeyrol · Ingénieur Data Science & IA","Baptiste Ribeyrol · Data Science & AI Engineer");
  document.querySelectorAll('[data-en]').forEach(n=>{
    if(!n.dataset.fr)n.dataset.fr=n.textContent;
    n.textContent=n.dataset[lang];
  });
  for (const l of ['en','fr']) $(l).setAttribute('aria-pressed',String(l===lang));
  $('cv').setAttribute('aria-label',t('Télécharger mon CV','Download my CV'));
  document.querySelector('meta[name=description]').content=t('Baptiste Ribeyrol, ingénieur diplômé de l’ESIEE Paris. Six projets en IA et data, et mon travail chez Thales et DotVision.', 'Baptiste Ribeyrol, ESIEE Paris engineering graduate. Six data and AI projects, plus my work at Thales and DotVision.');
  $('copy-mail').setAttribute('aria-label',t("Copier l’adresse e-mail","Copy email address"));
  $("exit").setAttribute("aria-label",t("Fermer","Close"));
  document.querySelector('.more').setAttribute('aria-label',t("Tous mes dépôts GitHub","All my GitHub repositories"));
  $('copy-note').textContent='';
  $('cards').innerHTML=screens().map((p,i)=>{
    const source=p.repo?link(repoBase+p.repo,svg('github')+'GitHub'):'';
    const action=p.action||t("Voir le projet","View project");
    const open=p.study || ['motogp','tutoring','bitcoin','energy'].includes(p.id)
      ? '<button type="button" aria-haspopup="dialog" aria-label="'+action+' · '+p.name+'" data-open="'+p.id+'">'+svg(p.study?"read":"show")+action+'</button>'
      : link(p.url||repoBase+p.repo,svg("show")+action);
    return '<article class="card" id="'+p.id+'"><div class="cover"><img alt="" src="assets/'+p.img+'.jpg" '+(i>=2?'loading="lazy"':'')+'></div>'+
      '<div class="info"><span class="kind">'+p.kind+'</span><h3>'+p.name+'</h3><p>'+p.text+'</p><div class="stack">'+p.tools+'</div></div>'+
      '<div class="links">'+open+source+'</div></article>';
  }).join("");
  if(update){
    const u=new URL(location.href);
    if(lang==='en') u.searchParams.set('lang','en');
    else u.searchParams.delete('lang');
    history.replaceState(null,'',u);
  }
  updateActive();
}
$('fr').onclick=()=>language('fr',true);
$('en').onclick=()=>language('en',true);
function toggleMenu(open){
  $('nav').classList.toggle('open',open);
  $('menu').setAttribute('aria-expanded',String(open));
  $('menu').innerHTML=svg(open?'close':'bars');
}
$('menu').onclick=e=>{e.stopPropagation();toggleMenu(!$('nav').classList.contains('open'))};
document.addEventListener('keydown',e=>{if(e.key==="Escape"&&$('nav').classList.contains('open')){toggleMenu(false);$('menu').focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('#menu')&&$('nav').classList.contains('open'))toggleMenu(false)});
const navLinks=Array.from($('nav').children);
function updateActive(){
  let current=navLinks[0];
  for(const a of navLinks){
    if($(a.hash.slice(1)).getBoundingClientRect().top<=Math.max(108,innerHeight*.28))current=a;
  }
  if(Math.ceil(innerHeight+scrollY)>=document.documentElement.scrollHeight-4)current=navLinks[3];
  for(const a of navLinks){
    if(a===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',updateActive,{passive:true});
let clearMsg;
$('copy-mail').onclick=async()=>{
  const a=document.querySelector('.address a');
  try{await navigator.clipboard.writeText(a.textContent);$('copy-note').textContent=t("Adresse copiée","Email copied")}
  catch{
    const r=document.createRange(),s=window.getSelection();
    r.selectNodeContents(a);s.removeAllRanges();s.addRange(r);
    $('copy-note').textContent=t("Adresse sélectionnée. Utilise la commande Copier.","Email selected. Use the Copy command.");
  }
  clearTimeout(clearMsg);clearMsg=setTimeout(()=>$('copy-note').textContent='',4500);
};
const dialog=$('detail'),detail=$('detail-body');
function show(name,content,wide=false){
  $('modal-title').textContent=name;
  detail.innerHTML=content;
  dialog.classList.toggle("wide",wide);
  dialog.showModal();
  dialog.scrollTop=0;
}
$('exit').onclick=()=>dialog.close();
dialog.onclose=()=>detail.replaceChildren();
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
const projectLinks=(p,extra='')=>'<div class="demo-links">'+link(repoBase+p.repo,svg('github')+t("Code sur GitHub","Source on GitHub"))+extra+'</div>';
$('cards').addEventListener('click',e=>{
  const button=e.target.closest('button[data-open]');
  if(!button)return;
  const p=screens().find(p=>p.id===button.dataset.open);
  if(p.study)return studies[p.study](p);
  if(p.id==='bitcoin')return showBitcoinResults(p);
  if(p.id==='energy')return energy(p);
  const notes=p.id==='motogp'?t('Tape « vinales » ou « 12 » pour retrouver Maverick Viñales et son historique. La démo utilise une copie locale des données de 2025.','Try “vinales” or “12” to see Maverick Viñales and his past teams. This French demo runs on a local copy of the 2025 data.'):t('Avec Bob, ouvre les créneaux du cours de Python. Demande une réservation, puis passe sur le compte d’Alice pour l’accepter. Les comptes sont fictifs et la démo se réinitialise à la fermeture.','As Bob, open “Créneaux” for Python and request a slot. Switch to Alice to accept it. The French demo uses fictional accounts and resets when closed.');
  const url='demos/'+p.id+'.html';
  show(p.name,'<p>'+notes+'</p>'+projectLinks(p,link(url,t('Ouvrir dans un onglet','Open in a new tab')))+
    '<iframe lang="fr" title="'+p.name+'" src="'+url+'"></iframe><p class="stack">'+p.tools+'</p><br>',true);
});
function showBitcoinResults(p){
  const models=[t('Toujours prédire une hausse','Always predict a rise'),t('Prix et volume · 3 variables','Price and volume · 3 features'),t('Prix et volume · 8 variables','Price and volume · 8 features')];
  show(p.name,'<p>'+t('J’ai entraîné deux régressions logistiques sur 42 742 observations de 2018 à 2022. Je les ai ensuite évaluées sur les mêmes 17 413 heures en 2023 et 2024.','I trained two logistic regressions on 42,742 observations from 2018 to 2022. Both models were tested on the same 17,413 hours in 2023 and 2024.')+'</p>'+
    '<div class="filters"><label>'+t("Mesure","Metric")+'<select id="metric"><option>'+t('Part de prédictions correctes','Accuracy')+'</option><option>ROC AUC</option></select></label></div>'+
    '<div class="scores" id="scores" aria-live="polite"></div><p id="interpretation"></p>'+
    '<h3>'+t('Pourquoi écarter les transactions blockchain ?','Why leave out blockchain data?')+'</h3><p>'+t("Les transactions s’arrêtent en août 2012 et les prix commencent en décembre 2017. La première jointure avait remplacé toutes les valeurs absentes par des zéros. J’ai donc repris l’expérience avec les prix et les volumes seuls.","The transaction records end in August 2012, while prices begin in December 2017. The original join filled all missing values with zero, so I ran the experiment again using only prices and volume.")+'</p>'+
    projectLinks(p,link(repoBase+p.repo+'/blob/main/src/benchmark.py',t('Voir le protocole','Evaluation code'))));
  function display(){
    const auc=$('metric').selectedIndex===1;
    $('scores').innerHTML=(auc?[.5,.5493,.551]:[51.25,53.40,53.31]).map((v,i)=>'<div><span>'+models[i]+'</span><strong>'+readout(v,auc?4:2)+(auc?'':t(' %','%'))+'</strong></div>').join("");
    $('interpretation').textContent=auc?t("Le modèle à huit variables classe légèrement mieux les heures de hausse. L’écart de 0,0017 reste très faible.","The eight-feature model ranks rising hours slightly better. The difference is only 0.0017."):t("Trois variables suffisent pour gagner 2,15 points sur la référence. Il faudrait vérifier si cet avantage persiste sur d’autres périodes.","Three features beat the baseline by 2.15 percentage points. I’d test other periods before drawing a wider conclusion.");
  }
  $('metric').onchange=display;display();
}
function energy(p){
  const types=t(['Photovoltaïque','Éolien','Hydraulique','Bioénergies','Cogénération','Autres filières','Toutes les filières'],['Solar','Wind','Hydropower','Bioenergy','Cogeneration','Other sources','All sources']);
  const options=arr=>arr.map(n=>'<option>'+n+'</option>').join('');
  show(p.name,'<p>'+t("Sélectionne un département, une filière et une année pour lire la production mesurée. L’extrait Enedis couvre une partie du réseau français et son périmètre varie selon l’année.","Choose a department, energy source and year to see measured output. The Enedis extract covers part of the French grid and its coverage varies from year to year.")+'</p>'+
    '<div class="filters"><label>'+t("Département","Department")+'<select id="place"><option value="*">'+t("Tous les départements","All departments")+'</option>'+options(Object.keys(byDept).filter(d=>d!=='*').sort((a,b)=>a.localeCompare(b,'fr')))+'</select></label><label>'+t("Filière","Source")+'<select id="source">'+options(types)+'</select></label></div>'+
    '<output id="energy-value" aria-live="polite"></output><div class="plot" id="plot"></div>'+
    '<p class="stack">'+t("Le graphique distingue zéro production et données manquantes (barre hachurée). D’après le projet réalisé avec Vladislav Senechal à l’ESIEE Paris.","A striped mark means that no records exist, which differs from zero output. Based on my project with Vladislav Senechal at ESIEE Paris.")+'</p>'+projectLinks(p));
  let chosen=2023;
  function refresh(){
    const dep=$("place").value,i=$('source').selectedIndex;
    const series=Array.from({length:13},(_,j)=>{
      const row=byDept[dep][2011+j];
      return !row?null:i===6?row.reduce((a,b)=>a+b,0):row[i];
    });
    const high=Math.max(0,...series),factor=high>=1e6?1e6:high>=1000?1000:1,unit=factor===1e6?' TWh':factor===1000?' GWh':' MWh';
    const caption=(v,year)=>year+' · '+(v===null?t('Données absentes','No records'):v>0&&v/factor<.005?'< 0'+t(',','.')+'01'+unit:readout(v/factor,2)+unit);
    $('plot').replaceChildren();
    series.forEach((v,j)=>{
      const y=2011+j,btn=document.createElement('button');
      btn.type="button";btn.title=caption(v,y);btn.setAttribute('aria-label',btn.title);
      btn.classList.toggle('absent',v===null);
      btn.innerHTML='<span style="height:'+(v===null?'12px':v===0?'2px':Math.max(2,100*v/high)+'%')+'"></span><small>'+String(y).slice(-2)+'</small>';
      btn.onclick=()=>{chosen=y;select()};
      $('plot').append(btn);
    });
    function select(){
      Array.from($('plot').children).forEach((el,k)=>el.setAttribute('aria-pressed',String(chosen===k+2011)));
      $('energy-value').textContent=caption(series[chosen-2011],chosen);
    }
    select();
  }
  $('place').onchange=refresh;$('source').onchange=refresh;refresh();
}
$('cv').onclick=()=>{
  const list=document.querySelector('.downloads').cloneNode(true);
  list.querySelector('strong').remove();
  if(lang==='en')list.prepend(list.lastElementChild);
  show(t('Télécharger mon CV','Download my CV'),list.outerHTML);
};
$('credits').onclick=()=>{
  const photo=(id,name)=>link('https://images.unsplash.com/photo-'+id,name);
  show(t('Crédits','Credits'),'<ul class="credit-list"><li>Portrait · '+link('https://github.com/BR-12-09','Baptiste Ribeyrol')+'</li>'+
   '<li>MotoGP · '+link('https://commons.wikimedia.org/wiki/File:Marc_M%C3%A1rquez_at_Czech_Motorcycle_Grand_Prix_at_Brno_2025.jpg','Marc Márquez, Brno 2025')+' · Pavel21kriz, Wikimedia Commons · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+t(' (recadrage à l’écran, même licence)',' (display crop, same licence)')+'</li>'+
   '<li>Unsplash · '+link('https://unsplash.com/photos/doctor-examining-brain-scan-on-tablet-at-desk-Wl3hAbxMF80','Vitaly Gariev')+' · '+link('https://unsplash.com/photos/close-up-photography-of-human-eye-B0zAPSrEcFw','Victor Freitas')+'</li>'+
   '<li>Unsplash · '+photo('1518546305927-5a555bb7020d','Bitcoin')+' · '+photo('1466611653911-95081537e5b7',t('Énergie','Energy'))+' · '+photo('1522202176988-66273c2fd55f',t('Tutorat','Tutoring'))+'</li>'+
   '<li>Enedis · '+link(repoBase+'france-electricity-dashboard',t('Données et projet de Vladislav Senechal et Baptiste Ribeyrol','Data and project by Vladislav Senechal and Baptiste Ribeyrol'))+'</li>'+
   '<li>'+t('Polices','Fonts')+' · '+link('assets/manrope-OFL.txt','Manrope')+' · '+link('assets/inter-OFL.txt','Inter')+' · SIL OFL 1.1</li></ul>');
};
// A static point cloud drawn at the layout’s actual pixel density.
function drawField(){
  const c=$('wave'),w=c.clientWidth,h=c.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
  if(!w||!h)return;
  c.width=w*d;c.height=h*d;
  const ctx=c.getContext('2d');
  ctx.scale(d,d);
  const small=w<=740;
  const left=small?0:w*.32,wide=w-left;
  const step=Math.max(6,wide/160);
  for(let i=0;i<60;i++){
    const z=i/59;
    for(let j=0;j<wide/step+1;j++){
      const u=j*step/wide,phase=5.94*u-1.42+1.86*z;
      const shape=.55+.49*(z-.5)+.263*Math.sin(phase)+.091*Math.cos(u*10.6+z*2.9);
      const x=left+j*step+(i%2)*.3,y=small?shape*179+4:shape*h;
      const a=small?.42:Math.min(1,Math.max(0,(u-.18)/.26));
      const b=Math.sin(Math.PI*z)**.74;
      const alpha=(.2+.49*b)*a;
      const r=(.52+.65*b+.35*Math.cos(phase+2))*(small?.72:1);
      ctx.beginPath();ctx.fillStyle='rgba(48,114,244,'+alpha+')';ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
  }
}
language(lang);
new ResizeObserver(drawField).observe($("home"));
window.addEventListener("resize",updateActive);

