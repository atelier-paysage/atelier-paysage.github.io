// Les petits traits de dessin de la plantation (idée 318) : tracé à la main, grains de terre, texte.
// Repères de la scène : SOL = niveau du sol, CX = milieu de la fosse, MW et MH = largeur et hauteur de la motte.
export const I='#3a2c24',SOL=290,CX=380,MW=84,MH=72,n1=v=>+v.toFixed(1);
export const al=k=>{const x=Math.sin(k*127.1+3.7)*43758.5453;return x-Math.floor(x)};
export const P=(d,c,o='')=>`<path d="${d}" fill="${c}" ${o}/>`,S=(d,w=1.5,c=I,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
export const T=(x,y,t,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="lg">${t}</text>`;
export const tremble=(pts,g,pas=14,am=1.6)=>{const o=[];for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/pas));for(let k=0;k<n;k++){const t=k/n;o.push([a+(c-a)*t+(k?(al(g+i*31+k)-.5)*2*am:0),b+(d-b)*t+(k?(al(g+i*17+k*3)-.5)*2*am:0)])}}o.push(pts[pts.length-1]);return'M'+o.map(p=>n1(p[0])+' '+n1(p[1])).join('L')};
export const grains=(x0,x1,y0,y1,n,g,cs)=>{let s='';if(x1<=x0||y1<=y0)return s;for(let k=0;k<n;k++){const x=x0+al(g+k)*(x1-x0),y=y0+al(g+k*7+1)*(y1-y0),r=1+al(g+k*3)*2;s+=`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(r*1.3)}" ry="${n1(r)}" fill="${cs[k%cs.length]}"/>`}return s};
