// La plantation interactive (idée 318, demandée par Anthony) : l'élève choisit l'outil en bas, puis fait le geste
// (porter, frotter, taper) dans une coupe du sol. S'ouvre par-dessus le village ; rien n'est enregistré ici :
//   planter({ espece, premiere }) → 'complete', 'acceleree', ou null si l'élève annule (ou quitte la page).
import { ESPECES } from '../regles.js';
import { dessinArbre } from '../arbres.js';
import { modeCalme } from '../../affichage.js';
import { I, SOL, CX, MW, MH, n1, P, S, tremble, grains } from './traits.js';
import { OUTILS, PIED, LE } from './outils.js';
import { ET, DEPART, V, choisirVegetal, fleur, branche, pour, enCourt, HORS, SEAU, PLA, POT, TAS, PS } from './etapes.js';
import { LOGOS } from './logos.js';
import { dessinerCoupe } from './coupe.js';
// Idée 324 (31/12/2026, Anthony) : en mode professeur seulement, un bouton « Passer l'exercice » plante tout de suite.
import { estToutDebloque, codeConnecte } from '../../donnees.js';
import { sauterExercice } from './exercice-prof.js';
const PASSER='<button type="button" class="planter-passer" data-passer>⏭ Passer l’exercice <small>(professeur)</small></button>';

let racine=null,svg=null,finir=null,calme=false,rapide=false,prevu=0;
let e={...DEPART},liste=[],pos=0,im=0,out='',occupe=false,mode='',retour=null,err=0,jeton=0,tenu=false,main=[CX,SOL-60],prise=[0,0],presse=false,av0=0,bouge=0;
const $=i=>racine.querySelector(`[data-p="${i}"]`);
const etapeId=()=>liste.length?liste[pos]:-1;
const dessiner=()=>dessinerCoupe(e,mode,ET[etapeId()],$);
const redessine=()=>{prevu=prevu||requestAnimationFrame(()=>{prevu=0;if(racine&&liste.length)dessiner()})};

const logo=n=>`<svg viewBox="0 0 48 48" aria-hidden="true">${LOGOS[n]??''}</svg>`;
const PAGE=`<div class="planter-page">
  <section data-p="choix" hidden><h1 data-p="tchoix" tabindex="-1">Quelle plantation choisis-tu ?</h1><p>Végétal : <b data-p="qui"></b></p>
    <div class="planter-deux"><button type="button" data-facon="acceleree">${logo('acceleree')}<b>Plantation accélérée</b><span>3 étapes : creuser ; enlever le pot et placer ; <span data-p="court3"></span>.</span></button>
    <button type="button" data-facon="complete">${logo('complete')}<b>Plantation complète</b><span>Toutes les étapes, jusqu’au paillage.</span></button></div>
    <button type="button" data-facon="">Retour à la forêt</button><span data-p="passer1"></span></section>
  <section data-p="jeu" class="planter-jeu" hidden><ol data-p="fil" class="planter-fil"></ol>
    <div class="planter-tete"><div><p data-p="num" class="planter-num"></p><div class="planter-titre"><svg data-p="logo" viewBox="0 0 48 48" aria-hidden="true"></svg><h2 data-p="titre" tabindex="-1"></h2></div><p data-p="but"></p></div><div><div data-p="action"></div><div data-p="avis" class="planter-avis" role="status"></div></div></div>
    <div class="planter-cadre"><svg data-p="coupe" viewBox="-130 28 880 408" role="group" aria-label="Vue en coupe du sol"><rect x="-700" y="-400" width="2100" height="1200" fill="#fbf5e6"/><g data-p="fond"></g><g data-p="tuteur"></g><g data-p="sujet"><g data-p="branches"></g><g data-p="plante"></g><g data-p="brdevant"></g><g data-p="motte"></g><g data-p="pot"></g></g><g data-p="potvide"></g><g data-p="lien"></g><g data-p="seau"></g><g data-p="devant"></g><g data-p="reperes"></g><g data-p="aide"></g><g data-p="outil"></g><g data-p="cible" role="button" tabindex="0"><circle class="an" r="34"/></g></svg></div>
    <div data-p="outils" class="planter-outils" role="group" aria-label="Les outils"></div><div class="planter-bas"><span data-p="passer2"></span><button type="button" data-p="quitter">Annuler la plantation</button></div></section></div>`;

// Le dessin du végétal dans la coupe : celui du site, sans son ombre, à la bonne hauteur. Une haie se plante plant par plant.
const HAUTEURS={arbres:150,arbustes:92,haies:96,fleurs:70};
function poserVegetal(espece){
 const cle=V.g==='haies'?(V.con?'cypres':'troene'):espece,p=$('plante');
 p.innerHTML=`<g>${dessinArbre(cle,1,0).replace(/^<ellipse[^>]*\/>/,'')}</g>`;
 let b=p.getBBox();const z=Math.min(HAUTEURS[V.g]/Math.max(1,-b.y),150/Math.max(1,b.width));
 p.firstChild.setAttribute('transform',`scale(${z.toFixed(2)})`);b=p.getBBox();Object.assign(V,{w:Math.max(-b.x,b.x+b.width),h:-b.y});
}

// Les styles, chargés une seule fois, à la première plantation (index.html n'est pas modifié).
let styles=null;
const chargerStyles=()=>styles??=new Promise(ok=>{const l=document.createElement('link');l.rel='stylesheet';l.href=new URL('../../../css/planter.css',import.meta.url).href;l.onload=l.onerror=ok;document.head.append(l)});

// Pour les essais automatiques seulement : où en est la plantation, et où faire le geste (en points du dessin).
export function etatEssai(){
 if(!racine)return null;const g=mode==='geste'?ET[etapeId()].i[im]:null,x=ET[etapeId()];
 return{mode,occupe,etape:x?.id,total:liste.length,pos,im,outil:x?.i[im]?.o[0],hauteur:Math.round((e.py-SOL)/18),k:g?.k,zone:g?.z,de:g&&depart(g),a:g?.k==='porte'?arrivee(g):null,pied:!!g?.pied};
}

export async function planter({espece,premiere}){
 if(racine)return null;
 if(sauterExercice())return 'passee';               // le professeur a éteint l'exercice : planté tout de suite
 const info=ESPECES[espece],avant=document.activeElement;choisirVegetal(info);
 calme=modeCalme()||matchMedia('(prefers-reduced-motion: reduce)').matches;
 racine=document.createElement('div');racine.className='planter'+(calme?' calme':'');racine.setAttribute('role','dialog');racine.setAttribute('aria-modal','true');racine.setAttribute('aria-label',`Planter : ${info.nom}`);
 racine.innerHTML=PAGE;
 await chargerStyles();
 const derriere=[...document.body.children].filter(x=>!x.inert);
 // Le village est caché pendant la plantation : ses animations (pluie, nuages) ralentiraient un vieil ordinateur.
 const cacher=oui=>derriere.forEach(x=>{x.inert=oui;x.style.visibility=oui?'hidden':''});cacher(true);
 document.body.append(racine);svg=$('coupe');brancher();$('quitter').onclick=()=>terminer(null);
 if(estToutDebloque(codeConnecte())){$('passer1').innerHTML=$('passer2').innerHTML=PASSER;racine.querySelectorAll('[data-passer]').forEach(b=>b.onclick=v=>{v.stopPropagation();terminer('passee')})}
 const recadrer=()=>liste.length&&vue(),partir=()=>terminer(null);
 addEventListener('resize',recadrer);addEventListener('hashchange',partir);
 return new Promise(ok=>{
  finir=facon=>{removeEventListener('resize',recadrer);removeEventListener('hashchange',partir);cacher(false);
   if(avant?.isConnected)avant.focus?.({preventScroll:true});ok(facon)};
  if(premiere)return commencer(false,espece);
  $('qui').textContent=info.nom;$('court3').textContent=fleur()?'arroser':'former la cuvette et arroser';
  $('choix').hidden=false;$('tchoix').focus({preventScroll:true});
  $('choix').onclick=v=>{const b=v.target.closest('button');if(!b)return;if(!b.dataset.facon)return terminer(null);$('choix').hidden=true;commencer(b.dataset.facon==='acceleree',espece)};
 });
}
function commencer(r,espece){
 rapide=r;liste=ET.map((_,i)=>i).filter(rapide?enCourt:pour);pos=im=0;e={...DEPART};retour=null;out='';mode='';occupe=tenu=presse=false;
 $('outils').innerHTML=Object.keys(OUTILS).map(o=>`<button type="button" data-o="${o}" aria-pressed="false">${ico(o)}${OUTILS[o].n}</button>`).join('');
 $('fil').innerHTML=liste.map(()=>'<li><span class="vh"></span></li>').join('');
 $('jeu').hidden=false;poserVegetal(espece);avantEtape();$('titre').focus({preventScroll:true});racine.scrollTo(0,0);
}
function terminer(facon){
 if(!racine)return;clearTimeout(retour);jeton++;tenu=presse=false;liste=[];mode='';racine.remove();racine=svg=null;const f=finir;finir=null;f?.(facon);
}
function vers(but,ms,fin){const j=++jeton,d={...e};if(calme||!ms){Object.assign(e,but);dessiner();fin&&fin();return}const t0=performance.now();(function pas(){if(j!==jeton)return;const t=Math.min(1,(performance.now()-t0)/ms),u=1-(1-t)**3;for(const k in but)e[k]=t===1?but[k]:d[k]+(but[k]-d[k])*u;if('px'in but&&t<1&&Math.abs(but.px-d.px)>30)e.py-=Math.sin(Math.PI*u)*36;dessiner();t<1?requestAnimationFrame(pas):fin&&fin()})()}

const gesteId=()=>ET[etapeId()].i[im],petit=()=>innerWidth<=860;
const CHARGE={terre:['#94663f','#6b4629'],compost:['#35241a','#5b4030'],melange:['#523420','#2b1c13']};
function vue(){const x=ET[etapeId()];svg.setAttribute('viewBox',!petit()?'-130 28 880 408':(x&&x.v==='g')?'-130 28 560 408':'200 28 560 408')}
function etatFinal(k){const o={};for(const q of ET[k].i)Object.assign(o,q.pr,q.f?q.f(1):q.s);if(ET[k].niv)o.py=SOL;return o}
function avantEtape(){const i=etapeId();im=0;err=0;out='';tenu=false;vue();
 // version courte : les étapes non jouées se font toutes seules
 const saut={};for(let k=pos?liste[pos-1]+1:0;k<i;k++)if(pour(k)&&!(rapide&&HORS.includes(ET[k].id)))Object.assign(saut,etatFinal(k));
 if(Object.keys(saut).length){occupe=true;mode='attente';panneau();if(saut.pot)Object.assign(e,{pot:1,potx:POT,poty:PS});vers(saut,700,avantGeste)}else avantGeste()}
function avantGeste(){const q=gesteId();occupe=false;tenu=false;av0=0;if(!q.o.includes(out)){out='';mode='outil';err=0}else mode='geste';const d=depart(q);main=[d[0]+(q.k==='porte'?0:0),d[1]-16];panneau();dessiner();if(document.activeElement===document.body||mode==='geste')viser()}
const viser=()=>{const b=mode==='geste'?$('cible'):mode==='niveau'?$('action').querySelector('button'):null;b&&b.focus({preventScroll:true})};
// points de départ et d'arrivée d'un geste
function depart(q){if(q.k==='tape')return q.a;if(q.k==='frotte')return[(q.z[0]+q.z[2])/2,(q.z[1]+q.z[3])/2];if(q.obj==='plante')return[e.px,e.py+(e.pot?24:20)];if(q.obj==='pot')return[e.px,e.py+44];return q.de}
function arrivee(q){return q.obj==='plante'?[q.s.px,q.s.py+(q.s.px===SEAU?-4:24)]:q.obj==='pot'?[q.s.potx,q.s.poty+44]:q.a}
const ico=o=>`<svg viewBox="${OUTILS[o].v}" aria-hidden="true">${OUTILS[o].d}</svg>`;
function dire(t,c=''){$('avis').className='planter-avis '+c;$('avis').innerHTML=t}
// La barre d'avancement : le morceau en cours se remplit à chaque geste ; quand l'étape est finie, il devient vert.
function barre(x){
 [...$('fil').children].forEach((li,j)=>{const fini=j<pos||(j===pos&&mode==='fini'),ici=j===pos&&!fini;
  li.classList.toggle('f',fini);li.classList.toggle('i',ici);li.style.setProperty('--p',fini?1:ici?im/x.i.length:0);
  li.firstChild.textContent=`Étape ${j+1}${fini?' : faite':ici?' : en cours':''}`});
}
function panneau(){const x=ET[etapeId()],q=x.i[im];barre(x);
 $('num').textContent=`Étape ${pos+1} sur ${liste.length}`;$('titre').textContent=x.t;if($('logo').dataset.id!==x.id){const l=$('logo');l.dataset.id=x.id;l.innerHTML=LOGOS[x.id]??'';l.classList.remove('neuf');l.getBoundingClientRect();l.classList.add('neuf')}$('but').textContent=x.b;
 $('action').innerHTML=mode==='outil'?`<p class="geste">Choisis l’outil pour ${q.p}.</p>`:mode==='geste'?`<p class="geste">${q.g}</p>`:mode==='niveau'?'<p class="geste">Regarde le collet. Ajoute ou enlève de la terre sous la motte. Puis valide.</p><div class="niv"><button data-n="-1">Ajouter de la terre</button><button data-n="1">Enlever de la terre</button><button data-n="0">Valider</button></div>':'';
 $('outils').classList.toggle('choisir',mode==='outil');[...$('outils').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===out&&!!out));aide()}
function aide(){const q=mode==='geste'&&gesteId(),z=$('cible');z.style.display=q&&!occupe?'':'none';svg.classList.toggle('main',mode==='geste');let h='';
 if(q&&!occupe){const d=depart(q);z.setAttribute('transform',`translate(${d})`);z.setAttribute('aria-label',q.g);const c=(p,r=30)=>`<circle class="an" cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}" fill="#fff3c0" fill-opacity=".3" stroke="#c8335a" stroke-width="4"/>`;
  if(q.k==='porte'){const a=arrivee(q);if(tenu)h=c(a,36);else{const y=Math.min(d[1],a[1])-70,x2=a[0]+(d[0]-a[0])*.12;h=c(d)+S(`M${n1(d[0])} ${n1(d[1]-34)}Q${n1((d[0]+a[0])/2)} ${n1(y-30)} ${n1(x2)} ${n1(a[1]-30)}`,3,'#c8335a','stroke-dasharray="3 9"')+`<circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="26" fill="none" stroke="#c8335a" stroke-width="2.500" stroke-dasharray="6 6"/>`}}
  if(q.k==='tape')h=c(q.a,28);
  if(q.k==='frotte'){const[a,b,k,l]=q.z,m=(b+l)/2;h=`<rect x="${a}" y="${b}" width="${k-a}" height="${l-b}" rx="16" fill="#fff3c0" fill-opacity=".18" stroke="#c8335a" stroke-width="3" stroke-dasharray="8 7"/>`+S(`M${a+16} ${b-14}H${k-16}M${a+26} ${b-22}l-10 8l10 8M${k-26} ${b-22}l10 8l-10 8`,3.5,'#c8335a')}}
 $('aide').innerHTML=h;tient()}
function tient(){const q=mode==='geste'&&gesteId();if(!q||!out){$('outil').innerHTML='';return}const c=tenu&&CHARGE[q.obj],y=out==='beche'?-10:-12;
 $('outil').innerHTML=`<g transform="translate(${n1(main[0])} ${n1(main[1])})"><g id="coup">${OUTILS[out].d}${c?P(tremble([[-20,y+6],[-16,y-9],[-4,y-19],[9,y-15],[20,y-2],[17,y+9],[0,y+13],[-20,y+6]],91,8,2)+'z',c[0],`stroke="${I}" stroke-width="2" stroke-linejoin="round"`)+grains(-13,13,y-10,y+8,9,95,[c[1],'#a87b54']):''}</g>${q.pluie&&presse?`<g transform="translate(-16 -42)"><g class="pluie">${S('M0 0l-9 24M7 -4l-7 30M-5 6l-7 22M3 12l-6 24',2,'#4f94b8')}</g></g>`:''}</g>`}
const coup=()=>{const k=$('coup');k&&!calme&&k.classList.add(out==='masse'?'frappe':'va')};
function suivant(){im++;const x=ET[etapeId()];tenu=presse=false;if(im<x.i.length)avantGeste();else if(x.niv){occupe=false;mode='niveau';panneau();dessiner();viser()}else finEtape()}
function prendre(p){const q=gesteId();tenu=true;dire('');if(q.obj==='plante')prise=[p[0]-e.px,p[1]-e.py];if(q.obj==='pot'){prise=[p[0]-e.px,p[1]-e.py];Object.assign(e,{pot:1,potx:e.px,poty:e.py})}main=p;if(q.pr)vers(q.pr,220);else dessiner();aide()}
function porter(p){main=p;const q=gesteId();if(tenu&&q.obj==='plante'){e.px=p[0]-prise[0];e.py=Math.min(p[1]-prise[1],q.s.px===CX?q.s.py:PS);redessine()}else if(tenu&&q.obj==='pot'){e.potx=p[0]-prise[0];e.poty=Math.min(p[1]-prise[1],PS);redessine()}tient()}
function arrive(q){if(q.obj==='plante')return Math.abs(e.px-q.s.px)<62&&Math.abs(e.py-q.s.py)<130;if(q.obj==='pot')return Math.abs(e.potx-q.s.potx)<56;return Math.abs(main[0]-q.a[0])<74&&Math.abs(main[1]-q.a[1])<95}
function poser(){const q=gesteId();occupe=true;tenu=false;aide();vers(q.s,260,suivant)}
// le pied descend deux fois, puis la terre est tassée
function fouler(){const q=gesteId(),j=jeton;$('aide').innerHTML='';$('outil').innerHTML=`<g transform="translate(${q.a[0]} ${SOL-3})${q.a[0]>CX?' scale(-1 1)':''}"><g class="${calme?'':'foule'}">${PIED}</g></g>`;setTimeout(()=>{if(j===jeton&&mode==='geste')vers(q.s,calme?0:260,()=>setTimeout(()=>{if(racine&&mode==='geste')suivant()},calme?300:120))},calme?350:620)}
function frotter(d){const q=gesteId();av0=Math.min(1,av0+d/q.n);Object.assign(e,q.f(av0));redessine();if(av0===1){occupe=true;presse=false;aide();setTimeout(suivant,calme?0:200)}}
function taper(){occupe=true;if(gesteId().pied)return fouler();coup();$('aide').innerHTML='';setTimeout(()=>vers(gesteId().s,230,suivant),calme?0:170)}
const pt=v=>{const p=new DOMPoint(v.clientX,v.clientY).matrixTransform(svg.getScreenCTM().inverse());return[p.x,p.y]},dansZone=(p,z,m=22)=>p[0]>z[0]-m&&p[0]<z[2]+m&&p[1]>z[1]-m&&p[1]<z[3]+m;
const AIDE={plante:'Prends d’abord le végétal, dans le cercle.',pot:'Prends d’abord le conteneur, dans le cercle.',terre:'Prends d’abord la terre, dans le cercle.',compost:'Prends d’abord le compost, dans le cercle.',melange:'Prends d’abord la terre mélangée, dans le cercle.'};
function brancher(){
svg.onpointerdown=v=>{if(v.button)return;v.preventDefault();if(mode==='outil'){dire('Choisis d’abord un outil, en bas.','non');return}if(mode!=='geste'||occupe)return;try{svg.setPointerCapture(v.pointerId)}catch{}const p=pt(v),q=gesteId();presse=true;bouge=0;main=p;
 if(q.k==='porte'){if(tenu)porter(p);else{const d=depart(q),r=q.obj==='plante'?[62,150]:q.obj==='pot'?[62,62]:q.obj==='terre'?[66,60]:q.obj==='compost'?[60,75]:[95,62];if(Math.abs(p[0]-d[0])<r[0]&&Math.abs(p[1]-d[1])<r[1])prendre(p);else{dire(AIDE[q.obj],'non');tient()}}}
 else if(q.k==='tape'){if(Math.hypot(p[0]-q.a[0],p[1]-q.a[1])<q.r+(petit()?14:0)){dire('');taper()}else tient()}
 else{if(dansZone(p,q.z)){dire('');frotter(q.n*.07)}tient()}};
svg.onpointermove=v=>{if(mode!=='geste'||occupe)return;const p=pt(v),q=gesteId(),d=Math.hypot(p[0]-main[0],p[1]-main[1]);bouge+=d;if(q.k==='frotte'&&presse&&dansZone(p,q.z)){main=p;frotter(Math.min(d,60));if(mode==='geste'&&!occupe)tient()}else porter(p)};
svg.onpointerup=svg.onpointercancel=v=>{if(!presse)return;presse=false;if(mode!=='geste'||occupe)return;const q=gesteId();if(q.k==='porte'&&tenu){if(arrive(q))poser();else if(bouge>30)dire('Continue jusqu’au cercle rouge.','non')}else tient()};
// au clavier : Entrée fait le geste à la place de la souris
$('cible').onkeydown=v=>{if(v.key!=='Enter'&&v.key!==' ')return;v.preventDefault();if(occupe||mode!=='geste')return;const q=gesteId();if(q.k==='tape')taper();else if(q.k==='frotte')frotter(q.n*.25);else if(!tenu)prendre(depart(q));else poser()};
$('outils').onclick=v=>{const b=v.target.closest('button');if(!b||occupe||(mode!=='outil'&&mode!=='geste')||tenu)return;const q=gesteId(),o=b.dataset.o;if(o===out)return;
 if(q.o.includes(o)){out=o;mode='geste';if($('avis').classList.contains('non'))dire('');panneau();viser();if(petit())racine.scrollTo(0,0)}else{err++;dire(`${OUTILS[o].r} ${err>1?'Indice : prends '+LE[q.o[0]]+'.':'Essaie un autre outil.'}`,'non')}};
$('action').onclick=v=>{const b=v.target.closest('button');if(!b||occupe||mode!=='niveau')return;const n=b.dataset.n;if(n==='0'){const h=Math.round((e.py-SOL)/18);if(!h)finEtape();else dire(h>0?'Trop bas : le collet est enterré. Ajoute de la terre sous la motte.':'Trop haut : le collet dépasse du sol. Enlève de la terre sous la motte.','non')}else{const y=Math.max(SOL-18,Math.min(SOL+18,Math.round((e.py-SOL)/18)*18+SOL+ +n*18));dire('');vers({py:y},calme?0:160)}};
}
function finEtape(){occupe=true;mode='fini';out='';panneau();dire('À retenir. '+ET[etapeId()].r,'bon');const c=jeton,der=pos+1>=liste.length;retour=setTimeout(()=>{if(jeton!==c)return;if(der)terminer(rapide?'acceleree':'complete');else{pos++;avantEtape()}},der?1500:calme?300:700)}
