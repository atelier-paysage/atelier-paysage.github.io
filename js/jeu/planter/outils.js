// Les outils de la plantation (idée 318) : nom, à quoi ils servent, cadre du bouton (v) et dessin (d, pointe de travail en 0,0).
// Tous dessinés comme la masse (demande d'Anthony, 31/12/2026) : contour brun, une couleur, une ombre à droite, un reflet
// à gauche, bois veiné, acier plus clair au bord qui travaille.
import { I } from './traits.js';

const f=(d,c,w=2)=>`<path d="${d}" fill="${c}"${w?` stroke="${I}" stroke-width="${w}" stroke-linejoin="round"`:''}/>`;       // une forme (w 0 : ombre, sans contour)
const l=(d,c,w=1.3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;   // un trait
const BOIS='#c99a62',BOIS2='#a5744a',BOIS3='#e0bb86',ACIER='#8e99a1',ACIER2='#66727b',ACIER3='#d3dbe0',BORD='#bcc6cc',ROUGE='#c4553a',ROUGE2='#93392a',ROUGE3='#ec9a7c';
const MASSE = {"v":"-38 -78 96 92","d":"<g transform=\"rotate(-40)\"><path d=\"M8 -21.500L70 -21Q76 -22.500 80 -21.500Q83 -18 80 -13.500Q76 -12.500 70 -14L8 -13.500z\" fill=\"#c99a62\" stroke=\"#3a2c24\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M10 -16.500L70 -16.800Q76 -16 80.500 -16.500L79.300 -14.400Q76 -13.600 70 -15L10 -14.500z\" fill=\"#a5744a\"/><path d=\"M22 -19L46 -18.800M54 -18.700L64 -18.700\" fill=\"none\" stroke=\"#e0bb86\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-9 0L9 0L12 -4L12 -31L9 -35L-9 -35L-12 -31L-12 -4z\" fill=\"#8e99a1\" stroke=\"#3a2c24\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M4 -1L8.500 -1L11 -4.300L11 -30.700L8.500 -34L4 -34z\" fill=\"#66727b\"/><path d=\"M-7.500 -28L-7.500 -8\" fill=\"none\" stroke=\"#d3dbe0\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-9 0L9 0L12 -4L12 -7L-12 -7L-12 -4z\" fill=\"#bcc6cc\" stroke=\"#3a2c24\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-9 -35L9 -35L12 -31L12 -28L-12 -28L-12 -31z\" fill=\"#bcc6cc\" stroke=\"#3a2c24\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/></g>"};
// Le pied qui tasse la terre (l'élève garde les mains gantées comme outil : décidé par Anthony le 31/12/2026).
export const PIED = "<g><path d=\"M-21 -6L-21.500 -22Q-22 -31 -20 -38L4 -38Q4 -29 9 -25Q14 -21.500 19 -19.500Q25 -16 25 -6z\" fill=\"#a8703c\" stroke=\"#3a2c24\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M12 -6Q11 -15 16 -20.700Q25 -17 25 -6z\" fill=\"#7d5230\" stroke=\"#3a2c24\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-21 -6L-21.300 -19Q-13 -18 -11 -6z\" fill=\"#8a5a34\" stroke=\"#3a2c24\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-7 -8Q-6 -20 1 -25\" fill=\"none\" stroke=\"#e6c98f\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-1 -33l8 -1M1 -28.500l7.500 -2M5 -24.500l6.500 -3\" fill=\"none\" stroke=\"#3a2c24\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-1 -33l8 -1M1 -28.500l7.500 -2M5 -24.500l6.500 -3\" fill=\"none\" stroke=\"#f3e6cd\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-23 -7H26Q27 -3 25 0H18L17 -2H12L11 0H4L3 -2H-2L-3 0H-9L-10 -3H-13L-14 0H-23Q-24 -4 -23 -7z\" fill=\"#4a4340\" stroke=\"#3a2c24\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-20 -90Q-22 -62 -25 -35Q-10 -30 9 -34Q6 -62 7 -90z\" fill=\"#5f7b58\" stroke=\"#3a2c24\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-24.300 -40.500Q-9 -36 8 -39.500\" fill=\"none\" stroke=\"#3a2c24\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-12 -84Q-14 -66 -13 -52M0 -78Q1 -64 -2 -54M-19 -50q7 4 13 1\" fill=\"none\" stroke=\"#40573c\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>";
// Le manche en bois, sa poignée en T et la douille d'acier : bêche, pelle, fourche-bêche.
const MANCHE=f('M-3.500 -42L-3.100 -116H3.100L3.500 -42z',BOIS)+f('M.8 -42V-115H2.300L2.600 -42z',BOIS2,0)+l('M-1.400 -108V-84M-1.400 -76V-58',BOIS3)
 +f('M-13 -123Q0 -120 13 -123Q17 -118.500 13 -113.500Q0 -116 -13 -113.500Q-17 -118.500 -13 -123z',BOIS)+f('M-13.700 -115.600Q0 -118 13.700 -115.600L12.800 -114.300Q0 -116.900 -12.800 -114.300z',BOIS2,0)+l('M-10 -119.900Q-3 -118.400 5 -119',BOIS3)
 +f('M-4.800 -52H4.800L6.500 -35H-6.500z',ACIER)+f('M1.800 -51H4L5.500 -36H2.300z',ACIER2,0)+l('M-2.900 -48L-3.700 -39',ACIER3,1.6);
const dent=x=>f(`M${x-2.500} -33L${x-2.200} -9L${x} 3L${x+2.200} -9L${x+2.500} -33z`,ACIER,1.8)+l(`M${x-.8} -28V-9`,ACIER3,1.2);
const doigt=d=>l(d,I,6)+l(d,ACIER,3.2)+l(d,ACIER3,1);

export const OUTILS={
 secateur:{n:'Sécateur',r:'Le sécateur sert à couper les branches.',v:'-34 -12 70 76',
  d:l('M4 20Q22 34 16 57',I,11)+l('M4 20Q22 34 16 57',ROUGE,7.4)+l('M8 21.500Q24 34 18 57',ROUGE2,2.2)+l('M7 25Q17 35 13.500 53',ROUGE3,1.5)
   +l('M-4 20Q-20 36 -10 57',I,11)+l('M-4 20Q-20 36 -10 57',ROUGE,7.4)+l('M-2 23Q-15 37 -8 57',ROUGE2,2.2)+l('M-7 25Q-18.500 38 -12.500 52',ROUGE3,1.5)
   +l('M-6 33q4 -4 6 0t6 0',I,3.2)+l('M-6 33q4 -4 6 0t6 0',ACIER3,1.3)
   +f('M8 25Q19 10 12 -5Q3 6 -3 20z',ACIER2)+l('M11.500 1Q14.500 9 9 18',ACIER,1.8)
   +f('M-7 25Q-18 6 -5 -9Q4 4 7 22z',ACIER)+f('M-5 -9Q4 4 7 22L3.500 22.600Q.5 6 -6.300 -6.500z',BORD,1.3)+l('M-9.800 1Q-11.500 9 -6 19',ACIER3,2)
   +`<circle cx="1" cy="20.500" r="4.600" fill="${BORD}" stroke="${I}" stroke-width="2"/><circle cx="1" cy="20.500" r="1.300" fill="${I}"/>`},
 beche:{n:'Bêche',r:'La bêche sert à creuser.',v:'-60 -128 120 134',
  d:MANCHE+f('M-14.500 -37H14.500L13.500 -8Q8 -.5 0 1Q-8 -.5 -13.500 -8z',ACIER)+f('M5.500 -36H13.500L12.500 -9H5.500z',ACIER2,0)+l('M-10 -31L-9.400 -15',ACIER3,2.6)+l('M0 -33V-17',ACIER2,1.8)
   +f('M-13.800 -14L-13.500 -8Q-8 -.5 0 1Q8 -.5 13.500 -8L13.800 -14Q8 -6.500 0 -5Q-8 -6.500 -13.800 -14z',BORD,1.6)+f('M-17 -40.500H17V-35.500H-17z',BORD,1.6)},
 pelle:{n:'Pelle',r:'La pelle sert à prendre et à déposer la terre ou le compost.',v:'-60 -128 120 134',
  d:MANCHE+f('M-12.500 -37Q0 -42 12.500 -37Q20 -27 16.500 -13Q11 1 0 3Q-11 1 -16.500 -13Q-20 -27 -12.500 -37z',ACIER)+f('M-7.500 -32Q0 -35.500 7.500 -32Q12.500 -25 10.300 -15Q7 -6 0 -4.500Q-7 -6 -10.300 -15Q-12.500 -25 -7.500 -32z',ACIER2,0)
   +l('M0 -31V-14',ACIER,2.2)+l('M-13.200 -28Q-14.800 -20 -11.800 -11',ACIER3,2.2)+f('M-16 -11Q-11 1 0 3Q11 1 16 -11Q9 -2.500 0 -1.500Q-9 -2.500 -16 -11z',BORD,1.6)},
 fourche:{n:'Fourche-bêche',r:'La fourche-bêche sert à ameublir et à mélanger la terre.',v:'-60 -128 120 134',
  d:MANCHE+dent(-13.500)+dent(-4.500)+dent(4.500)+dent(13.500)+f('M-17 -37Q0 -40.500 17 -37L16.300 -29.500Q0 -33 -16.300 -29.500z',ACIER)+f('M6 -38.500L16 -37L15.500 -31L6 -32z',ACIER2,0)+l('M-13 -35Q-6 -36.500 1 -36.700',ACIER3,1.8)},
 tuteur:{n:'Tuteur',r:'Le tuteur sert à tenir un arbre droit.',v:'-40 -92 80 104',
  d:f('M-6 -85H6V-13L0 1L-6 -13z',BOIS)+f('M2 -84H5V-13L1.500 -4z',BOIS2,0)+l('M-3 -76V-50M-3 -42V-22',BOIS3)+l('M0 -66q1.800 3 0 6t0 6',BOIS2)+f('M-6 -13L0 1L6 -13Q0 -16 -6 -13z',BOIS3,1.6)+f('M-6 -85Q0 -89 6 -85Q0 -81 -6 -85z',BOIS3,1.6)},
 masse:{n:'Masse',r:'La masse sert à enfoncer le tuteur.',...MASSE},
 lien:{n:'Lien souple',r:'Le lien souple sert à attacher l’arbre au tuteur.',v:'-34 -52 68 60',
  d:(b=>l(b,I,9.500)+l(b,'#5a7f8f',6)+l(b,'#a9c8d3',1.4))('M27 3Q30 -10 25 -20Q22 -44 -2 -44Q-26 -43 -26 -22Q-25 -3 -3 -3Q15 -4 15 -20Q14 -33 -1 -33Q-15 -32 -15 -21Q-14 -13 -4 -13')
   +f('M18.500 -23.500L31 -25.500L32.500 -16L20 -14z',BORD,1.8)+l('M22.500 -20.500L28.300 -21.400',ACIER2,1.8)},
 griffe:{n:'Griffe à main',r:'La griffe sert à démêler les racines.',v:'-34 -76 68 82',
  d:doigt('M0 -28V-20M-12 0Q-15 -20 0 -20Q15 -20 12 0M0 -20V1')+f('M-6 -69Q0 -74 6 -69Q8.500 -58 5.500 -48L6 -36H-6L-5.500 -48Q-8.500 -58 -6 -69z',ROUGE)+f('M2 -71Q7.200 -68 5.800 -57L3.800 -48L4.500 -37H1.800L1.600 -48Q4 -59 2 -71z',ROUGE2,0)+l('M-3.600 -66Q-5 -57 -3 -49',ROUGE3,1.8)
   +f('M-5 -37H5L4 -28H-4z',BORD,1.6)},
 gants:{n:'Mains gantées',r:'Les mains gantées servent à porter le végétal et à tasser.',v:'-34 -64 68 72',
  d:f('M-13 -45L-16 -21Q-17.500 -8 -14 -4.500Q-10 -2 -8 -7Q-7.500 1.500 -3.500 2Q.8 2 1 -5Q2 1.500 5.500 1Q9.600 0 9.500 -7Q11.500 -2.500 14 -5Q17 -9 15.500 -21L23 -31Q24.500 -37.500 18.500 -38.500Q14 -38 11 -31V-45z','#d98a4e')
   +f('M5 -44H10V-29Q15 -37 18.500 -37.300Q22.500 -36.500 21.900 -31.500L14.300 -21.500Q15.600 -10 13.500 -6Q11 -5 10 -10L9.500 -20Q5 -30 5 -44z','#b0683a',0)+l('M-8 -7V-18M1 -5V-18M9.500 -7V-18',I,1.500)+l('M-10.500 -40L-12.700 -22',"#f3bd8c",2)+l('M-9 -27Q-1 -23 6 -27','#8a4f2a',1.200)
   +f('M-16 -58Q-1 -61 14 -58L13 -43Q-1 -46 -15 -43z','#4f8a5c')+f('M7 -58.500L13 -57.500L12.200 -44.200L7 -45z','#356642',0)+l('M-12 -55L-11.300 -47M-6.500 -56L-6 -48','#93c49c',1.500)},
 arrosoir:{n:'Arrosoir',r:'L’arrosoir sert à arroser.',v:'-28 -72 116 84',
  d:(b=>l(b,I,8)+l(b,'#4b8265',4.600)+l(b,'#9ccbaf',1.200))('M50 -49Q90 -68 74 -10')
   +f('M27 -10L-8 -43L-2 -50.500L28 -27z','#5f9a7a')+f('M26 -12.500L-6.500 -43L-4.600 -45.300L26.500 -17z','#3f7358',0)+l('M2 -44.500L22 -29','#a8d6bb',1.600)
   +f('M26 -46Q48 -50 70 -46L73 2Q48 8 23 2z','#5f9a7a')+f('M56 -45L69 -44.500L71.700 1.300Q64 3.300 57 4z','#3f7358',0)+l('M31 -38L29.300 -8','#a8d6bb',2.800)+l('M25 -6Q48 0 72 -6',I,1.200)
   +f('M26 -46Q48 -52 70 -46Q48 -40 26 -46z','#2f5743',1.600)
   +f('M-17.500 -38.500L0 -57.500L-6.500 -63L-25 -45z',BORD)+f('M-17.500 -40.500L-1.800 -57.500L-3.800 -59.200L-19.800 -42.500z',ACIER,0)+l('M-19 -46.500h.01M-14 -51.500h.01M-9 -56.500h.01',I,2.200)},
 paillage:{n:'Paillage',r:'Le paillage couvre le sol et garde l’humidité.',v:'-40 -70 80 78',
  d:f('M-24 -48Q-20 -61 -8 -60Q2 -69 11 -61Q22 -60 24 -48z','#a5683a')+l('M-15 -54l8 -3M-3 -61l7 2M7 -56l8 -2M-6 -52l7 1M14 -52l5 1','#e0bb86',2.400)+l('M-12 -58l4 1M1 -55l5 -3M11 -60l4 2','#6f4225',2)
   +f('M-26 0Q-33 -26 -25 -48H25Q33 -26 26 0Q0 5 -26 0z','#e6c98f')+f('M13 -47H24Q31 -26 25 -.8Q18 1.500 11 2Q18 -24 13 -47z','#c79f62',0)+l('M-22.500 -36Q-25 -20 -21.500 -6','#fbeccb',2.400)
   +f('M-27 -52Q0 -46 27 -52Q30.500 -47.500 27 -42.500Q0 -36.500 -27 -42.500Q-30.500 -47.500 -27 -52z','#f0dcae',1.600)+l('M-20 -46.500l4 .8M-8 -44.600l4 .3M5 -44.300l4 -.3M17 -45.700l4 -.8','#c79f62',1.500)
   +f('M-9 -11Q-10 -26 7 -27Q8 -11 -9 -11z','#6f9a4a',1.600)+l('M-10 -9Q-3 -17 3 -22',I,1.300)}};
export const LE={secateur:'le sécateur',beche:'la bêche',fourche:'la fourche-bêche',griffe:'la griffe à main',gants:'les mains gantées',pelle:'la pelle',arrosoir:'l’arrosoir',paillage:'le paillage',tuteur:'le tuteur',masse:'la masse',lien:'le lien souple'};
