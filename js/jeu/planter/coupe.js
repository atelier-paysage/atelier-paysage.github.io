// Le dessin de la coupe du sol (idée 318) : fosse, terre, compost, motte, tuteur, eau, paillage, d'après l'état « e ».
import { I, SOL, CX, MW, MH, n1, al, P, S, T, tremble, grains } from './traits.js';
import { V, branche, rameau, fleur, SAC, SEAU, TAS, TUT } from './etapes.js';

// Le sac de compost, ouvert, dans le style des outils (demande d'Anthony, 31/12/2026). Son pied est en 0,0.
const trait=`stroke="${I}" stroke-linejoin="round" stroke-width=`;
const SAC_COMPOST=`<g transform="translate(${SAC} ${SOL})">`
 +P('M-28 -64Q-25 -78 -11 -78Q0 -88 12 -80Q26 -79 28 -64z','#4a3020',trait+'"2"')+S('M-18 -71l6 -2M-3 -80l6 1M8 -74l7 -1M-7 -70l5 1M19 -70l4 1',2.2,'#8d6646')+S('M-12 -76l3 1M3 -72l4 -2M15 -77l3 2',2,'#23160e')
 +P('M-35 0Q-42 -32 -32 -62H32Q42 -32 35 0Q0 5 -35 0z','#6f9a58',trait+'"2"')+P('M18 -61H31Q40 -32 34 -.8Q26 1.600 16 2.300Q24 -32 18 -61z','#4d7440')+S('M-31 -50Q-35.500 -30 -31 -8',2.6,'#bcd9a5')
 +P('M-34 -67Q0 -60 34 -67Q38 -62 34 -56Q0 -49 -34 -56Q-38 -62 -34 -67z','#93bb78',trait+'"1.6"')+S('M-26 -60.500l5 .9M-10 -58.300l5 .3M7 -58l5 -.3M22 -59.800l5 -.9',1.5,'#4d7440')
 +P('M-32 -41Q0 -37 32 -41V-19Q0 -15 -32 -19z','#fffdf6',trait+'"1.6"')+T(0,-24,'compost').replace('class="lg"','class="lg" style="font-size:14.5px;stroke-width:0"')
 +P('M-6 -2.500Q-7.500 -13 6 -13.500Q7 -2.500 -6 -2.500z','#bcd9a5',trait+'"1.4"')+S('M-7 -1.500Q-2 -7 2 -10',1.2)+'</g>';

const melangeC=(a,b,t)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.substr(k,2),16)*(1-t)+parseInt(b.substr(k,2),16)*t).toString(16).padStart(2,'0')).join('');
export function dessinerCoupe(e,mode,etape,$){const met=(i,h)=>{const g=$(i);if(g.dessinFait!==h){g.dessinFait=h;g.innerHTML=h}};const p=e.trou,dw=MW*(.45+.3*p),dp=MH*1.5*p,G=CX-dw,D=CX+dw,B=SOL+dp;let s='';const creuse=mode&&etape&&etape.id==='creuser';
 s+=P(`M-700 ${SOL}H1400V700H-700z`,'#b98a62')+P(`M-700 ${SOL}H1400V${SOL+74}`+tremble([[1400,SOL+74],[-700,SOL+74]],5,40,5).replace('M','L')+'z','#9a6c48')+grains(-690,1390,SOL+10,SOL+70,130,11,['#7f5636','#b48a62'])+grains(-690,1390,SOL+84,690,240,90,['#a37650','#d0a67c','#8f6442']);
 if(creuse&&p<1)s+=S(`M${CX-MW*.75} ${SOL}V${SOL+MH*1.5}H${CX+MW*.75}V${SOL}`,2,'#fff6e0','stroke-dasharray="7 6"');
 if(p>0){s+=P(tremble([[G,SOL-2],[G+5*p,B],[D-5*p,B],[D,SOL-2]],3)+'z','#f3e6cd')+S(tremble([[G,SOL],[G+5*p,B],[D-5*p,B],[D,SOL]],3),2);}
 if(creuse&&p>.3)s+=S(`M${CX-MW/2} ${SOL}V${SOL+MH}H${CX+MW/2}V${SOL}`,1.4,'#7a6a58','stroke-dasharray="4 4"')+(p===1?T(CX,SOL+MH/2+5,'motte'):'');
 // fond ameubli
 if(e.amb>0){const x1=G+6+(D-G-12)*e.amb;s+=P(tremble([[G+5,B+14],[G+5,B-7],[x1,B-7],[x1,B+14]],8,9,3)+'z','#8a5f3e')+grains(G+8,x1-2,B-8,B+13,Math.round(34*e.amb),50,['#5f3f28','#a87b54','#c79b70']);let z='';for(let x=G+10;x<x1-6;x+=11)z+=`M${n1(x)} ${n1(B+3)}l4 7l-3 6M${n1(x+4)} ${n1(B-4)}l5 4`;s+=S(z,1.2)}
 // compost au fond, terre mélangée dessus, puis terre sous la motte
 const bas=e.py+MH,la=(y0,y1,c,g,cs)=>P(tremble([[G+5,y0],[G+4,y1+2],[CX,y1],[D-4,y1+2],[D-5,y0]],g,12,2)+'z',c)+grains(G+8,D-8,y1+3,y0-1,Math.round((y0-y1)*1.4),g+50,cs);
 if(e.fc>0)s+=la(B-3,B-3-11*e.fc,'#35241a',21,['#1f140d','#5b4030']);if(e.ft>0)s+=la(B-13,B-13-7*e.ft,'#5a3b27',25,['#2b1c13','#8d6646']);
 if(e.pot===1&&e.px===CX&&(e.ft===1||fleur())&&bas<B-(e.ft?20:4))s+=la(B-(e.ft?19:3),bas+1,'#5a3b27',29,['#2b1c13','#8d6646']);
 if(e.remb>0){const y0=Math.min(bas+4,B-4),h=(y0-SOL)*e.remb,y=y0-h-(e.remb===1?7*(1-e.tas):0),o=e.hum;s+=P(tremble([[G+3,y0],[G+1,y+4],[CX,y],[D-1,y+4],[D-3,y0]],33,12,2)+'z','#5a3b27')+grains(G+6,D-6,y+6,y0-2,Math.round(70*e.remb),130,['#40291c','#9a6f4a','#2f2018'])+S(tremble([[G+1,y+4],[CX,y],[D-1,y+4]],33,12,2),1.5);
  if(o)s+=P(`M${CX-14-44*o} ${SOL}Q${CX-70*o} ${SOL+112*o} ${CX} ${SOL+114*o}Q${CX+70*o} ${SOL+112*o} ${CX+14+44*o} ${SOL}z`,'#2f4f78',`opacity="${.3}"`)}
 let av='';if(e.cuv){const h=13*e.cuv;for(const z of[-1,1])av+=P(tremble([[CX+z*92,SOL+1],[CX+z*82,SOL-h],[CX+z*72,SOL-h],[CX+z*60,SOL+1]],z+44,8,1.4)+'z','#7d5537',`stroke="${I}" stroke-width="1.500" stroke-linejoin="round"`)}
 if(e.eau>0)av+=P(`M${CX-66} ${SOL+1}V${SOL-9*e.eau}Q${CX-33} ${SOL-9*e.eau-2} ${CX} ${SOL-9*e.eau}T${CX+66} ${SOL-9*e.eau}V${SOL+1}z`,'#7fbad6',`opacity=".85" stroke="${I}" stroke-width="1.200"`);
 if(e.pail>0){const n=Math.round(78*e.pail);for(let k=0;k<n;k++){const u=k<26?-1:k<52?1:al(k)*2-1,x=k<52?CX+u*(20+al(k+9)*46):CX+u*66,y=SOL-1-al(k*5)*9;av+=`<path d="M${n1(x-6)} ${n1(y)}l3 -3l9 1l-2 4z" fill="${['#c4783a','#a85f2c','#d99a58'][k%3]}" stroke="${I}" stroke-width=".7" transform="rotate(${n1((al(k*3)-.5)*70)} ${n1(x)} ${n1(y)})"/>`}}
 // herbe, tas de terre, terreau
 let h='';for(let x=-696;x<1396;x+=9)if(x<CX-dw*(p?1:0)-6||x>CX+dw*(p?1:0)+6)h+=`M${x} ${SOL}l${n1((al(x)-.5)*6)} ${n1(-5-al(x*3)*6)}`;s+=S(h,2,'#7fa34a')+S(tremble([[-700,SOL],[p?G:CX,SOL]],2)+tremble([[p?D:CX,SOL],[1400,SOL]],4),2);
 const t=e.tt;if(t>.02){const w=36+46*t,ht=62*t;s+=P(tremble([[TAS-w,SOL],[TAS-w*.45,SOL-ht*.8],[TAS,SOL-ht],[TAS+w*.5,SOL-ht*.7],[TAS+w,SOL]],60,12,3)+'z',melangeC('#94663f','#523420',e.mel),`stroke="${I}" stroke-width="2" stroke-linejoin="round"`)+grains(TAS-w*.6,TAS+w*.6,SOL-ht*.6,SOL-4,20,61,['#5f3f28','#b48a62']);if(e.comp>0&&e.mel<1)s+=P(tremble((j=>[[TAS-w*.5*j,SOL-ht*(1-.24*j)],[TAS-6,SOL-ht-10*e.comp],[TAS+w*.55*j,SOL-ht*(1-.34*j)],[TAS+w*.3*j,SOL-ht*(1-.55*j)],[TAS-w*.1,SOL-ht*(1-.42*j)],[TAS-w*.5*j,SOL-ht*(1-.24*j)]])(.35+.65*e.comp),64,9,2)+'z','#35241a',`opacity="${(e.comp>.5?1:.99)*(1-e.mel)}"`);if(e.mel>0)s+=grains(TAS-w*.66,TAS+w*.62,SOL-ht*.62,SOL-3,Math.round(46*e.mel),260,['#2b1c13','#35241a','#a87b54'])}
 s+=SAC_COMPOST;
 met('fond',s);const ty=-(1-e.tut)*56,ly=SOL-32;met('tuteur',e.tut?P(`M${TUT-5} ${SOL-70+ty}h10V${SOL+126+ty}l-5 12l-5 -12z`,'#c99a62',`stroke="${I}" stroke-width="2" stroke-linejoin="round"`)+P(`M${TUT+1.5} ${n1(SOL-69+ty)}h2.500V${n1(SOL+126+ty)}l-3 7z`,'#a5744a')+S(`M${TUT-2.500} ${n1(SOL-58+ty)}v52M${TUT-2.500} ${n1(SOL+16+ty)}v70`,1.300,'#e0bb86')+P(`M${TUT-5} ${n1(SOL+126+ty)}l5 12l5 -12q-5 -2.500 -10 0z`,'#e0bb86',`stroke="${I}" stroke-width="1.600" stroke-linejoin="round"`):'');met('lien',e.att?(e.att<1?S(`M${CX+7} ${ly}Q${CX} ${ly+7} ${CX-8} ${ly}l-14 9`,7,I)+S(`M${CX+7} ${ly}Q${CX} ${ly+7} ${CX-8} ${ly}l-14 9`,4,'#5a7f8f'):[[7,I],[4,'#5a7f8f']].map(([w,c])=>S(`M${CX+7} ${ly-3}Q${CX-2} ${ly-9} ${CX-24} ${ly}T${TUT-7} ${ly+4}M${CX+7} ${ly+3}Q${CX-2} ${ly+9} ${CX-24} ${ly}T${TUT-7} ${ly-4}`,w,c)).join('')):'');met('devant',av);
 // seau (vu en coupe), devant et derrière la motte
 met('seau',P(`M${SEAU-58} ${SOL-92}L${SEAU-48} ${SOL}H${SEAU+48}L${SEAU+58} ${SOL-92}z`,'#b9d9e6','opacity=".55"')+P(`M${SEAU-56} ${SOL-76}L${SEAU-48} ${SOL}H${SEAU+48}L${SEAU+56} ${SOL-76}z`,'#5fa6c8','opacity=".45"')+S(`M${SEAU-58} ${SOL-92}L${SEAU-48} ${SOL-1}H${SEAU+48}L${SEAU+58} ${SOL-92}`,3)+S(`M${SEAU-56} ${SOL-76}q14 -5 28 0t28 0t28 0t28 0`,1.5));
 // branches à habiller : devant le feuillage pendant l'étape, derrière ensuite
 const enH=mode&&etape&&etape.id==='habiller';let br='',ch='';for(let k=0;k<3;k++){const b=branche(k),f=Math.max(0,Math.min(1,e.hab-k));br+=rameau(b.b,b.c,k,2);if(f===0)br+=rameau(b.c,b.f,k+5,4);else if(enH){const X=[-74,72,46][k],q=[b.c[0]+(X-b.c[0])*f,b.c[1]+(MH-5-b.c[1])*f*f],l=Math.hypot(b.f[0]-b.c[0],b.f[1]-b.c[1]);ch+=rameau(q,[q[0]+l*Math.sin(b.t)*(1-f)+l*f,q[1]-l*Math.cos(b.t)*(1-f)-2*f],k+9,4)}}
 if(V.con||fleur())br=ch='';met('branches',enH?'':br);met('brdevant',enH?br+ch:'');
 // motte
 let m='';const g=e.grif,w=MW/2;if(g>0){let r='';for(let k=0;k<22;k++){const a=k/21,cote=a<.32?-1:a>.68?1:0,l=(8+al(k+2)*10)*g;const x=cote?cote*w:-w+(a-.32)/.36*MW,y=cote?14+(cote<0?a/.32:(1-a)/.32)*54:MH;r+=`M${n1(x)} ${n1(y)}q${n1((cote||al(k)-.5)*l*.6)} ${n1(cote?l*.1:l*.4)} ${n1((cote||(al(k)-.5)*1.4)*l)} ${n1(cote?l*.6:l)}`}m+=S(r,3,I)+S(r,1.7,'#e2c79a')}
 m+=P(tremble([[-w,0],[-w,MH],[w,MH],[w,0]],77,10,1.4)+'z','#5f412c',`stroke="${I}" stroke-width="2" stroke-linejoin="round"`)+grains(-w+4,w-4,5,MH-4,26,81,['#2f2018','#86603f']);
 if(g<1){let r='';for(let k=0;k<7;k++)r+=`M${-w+3} ${20+k*7.5}q${w-3} ${10-k%3*5} ${MW-6} ${k%2?-3:3}`;m+=S(r,2.2,'#e2c79a',`opacity="${n1(1-g)}"`)}else m+=S('M-20 12l-14 22M-6 14l-6 40M8 14l5 42M22 12l12 24',1.800,'#e2c79a');
 met('motte',m);$('sujet').setAttribute('transform',`translate(${n1(e.px)} ${n1(e.py)})`);
 const C0=P(`M${-w-5} -5H${w+5}V6H${w+3}L${w-3} ${MH+3}H${-w+3}L${-w-3} 6H${-w-5}z`,'#4a5d56',`stroke="${I}" stroke-width="2" stroke-linejoin="round"`)+S(`M${-w+8} 16L${-w+13} ${MH-6}`,2,'#8da097');
 met('pot',e.pot?'':C0);met('potvide',e.pot?`<g transform="translate(${n1(e.potx)} ${n1(e.poty)})">${C0}</g>`:'');
 // repères du collet
 const nv=mode==='niveau';$('reperes').innerHTML=nv?S(`M${CX-190} ${SOL}H${CX+150}`,2,'#c8335a','stroke-dasharray="8 6"')+T(CX-98,SOL+24,'niveau du sol','end')+`<ellipse cx="${CX}" cy="${n1(e.py-1)}" rx="10" ry="6" fill="#c8335a" stroke="${I}" stroke-width="1.500"/>`+S(`M${CX+13} ${n1(e.py-3)}L${CX+98} ${n1(Math.max(e.py-20,SOL+20))}`,1.5)+T(CX+102,n1(Math.max(e.py-16,SOL+26)),'collet','start'):''}
