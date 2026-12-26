/* キャラの絵。face=顔、full=全身、cut=奥義カットイン用。画像を差し替えれば全画面に反映される */
const PIC={},ART={};
for(const c of HEROES)PIC[c.id]={face:`img/${c.id}-face.webp`,full:`img/${c.id}.webp`};
for(const c of BOSSES)PIC[c.id]={face:`img/${c.id}-face.webp`,full:`img/${c.id}.webp`,cut:`img/${c.id}-cut.webp`};
for(const k in PIC)ART[k]=`<image href="${PIC[k].face}" width="100" height="100"/>`;
const pic=(id,k,cls='')=>`<img class="port ${cls}" src="${PIC[id][k]}" alt="" decoding="sync" draggable="false">`;
const port=(id,cls)=>pic(id,'face',cls),fig=id=>pic(id,'full');
const STAR='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l3.300 7 7.700 1-5.600 5.300L18.800 22 12 18.200 5.200 22l1.400-7.700L1 9l7.700-1z" fill="#ffc928" stroke="#8a5a00" stroke-width="1.200" stroke-linejoin="round"/></svg>';
const COIN='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#c98508"/><circle cx="12" cy="11.300" r="9" fill="#ffd34a"/><path d="M12 6l4 5.500-4 5.500-4-5.500z" fill="#c98508"/></svg>';
/* ワールドマップ用の島（120×110） */
const isle=(g,r,top)=>`<path d="M12 62q48 26 96 0-6 18-24 22-8 20-24 24-14-4-22-22-20-6-26-24z" fill="${r}"/><path d="M62 80q30-4 46-18-6 18-24 22-8 20-24 24z" fill="#0003"/><ellipse cx="60" cy="60" rx="50" ry="17" fill="${g}"/>${top}`;
const ISLES=[
 isle('#79c84f','#b98a5a','<path d="M36 60V34h8v-6h6v6h20v-6h6v6h8v26q-24 7-48 0z" fill="#f4efe4"/><path d="M70 28h6v6h8v26q-7 2-14 3z" fill="#cfc4b0"/><path d="M34 34l9-20 9 20zM68 34l9-20 9 20z" fill="#2f6bd0"/><path d="M50 30l10-24 10 24z" fill="#e0392f"/><path d="M54 63V50q6-7 12 0v13z" fill="#7a4a24"/><path d="M60 6V0l9 3z" fill="#ffc83a"/>'),
 isle('#7d4a3c','#4a2a2a','<path d="M22 62q20-10 26-48h24q6 38 26 48-38 14-76 0z" fill="#6a3428"/><path d="M62 14h10q6 38 26 48-14 5-28 7z" fill="#4c2220"/><path d="M47 14q13-7 26 0-4 8-7 4-2 18-6 30-3-18-6-28-5 2-7-6z" fill="#ff8a1f"/><path d="M52 8q-4-8 4-10 6-4 8 4 8 2 2 8z" fill="#5a3a40"/>'),
 isle('#f3faff','#7fa6c9','<path d="M46 60L40 28l14-20 10 22-2 32z" fill="#8fe0ff"/><path d="M54 8l10 22-2 32-8-1z" fill="#4aaede"/><path d="M66 60l2-24 10-12 8 14-4 22z" fill="#bff0ff"/><path d="M78 24l8 14-4 22-6 1z" fill="#7fc9ec"/><circle cx="30" cy="56" r="9" fill="#fff"/><circle cx="30" cy="43" r="6.500" fill="#fff"/><path d="M24 38h12l-1-8h-10z" fill="#e0392f"/><path d="M30 44l7 1-7 1z" fill="#ff8a1f"/>'),
 isle('#4b4168','#2a2140','<circle cx="84" cy="22" r="17" fill="#ffe9a8"/><path d="M34 62V36l6-24 7 24v-4l13-32 13 32v4l7-20 6 20v24q-26 8-52 0z" fill="#2c1c44"/><path d="M60 0l13 32v4l7-20 6 20v24q-12 4-26 5z" fill="#1a0f2c"/><path d="M54 64V52l6-8 6 8v12z" fill="#e64cff"/><path d="M39 40h4v7h-4zM76 40h4v7h-4z" fill="#e64cff"/>'),
 isle('#e3b23c','#3a1216','<path d="M28 60h64v-8H28zM36 52h48v-8H36z" fill="#fff0b8"/><path d="M40 44h40V28H40z" fill="#f2be2c"/><path d="M64 28h16v16H64z" fill="#c98508"/><path d="M34 30q26-6 52 0L76 18H44z" fill="#a3121f"/><path d="M42 14L38-2l12 7L60-8l10 13 12-7-4 16q-18-5-36 0z" fill="#ffd34a"/><path d="M55 44V34h10v10z" fill="#5a0c14"/>'),
 isle('#dbe6f2','#566684','<path d="M20 62L58-6l38 68q-38 12-76 0z" fill="#8ea3c4"/><path d="M58-6l38 68q-16 5-32 6z" fill="#667ba0"/><path d="M58-6l17 31-9-4-7 8-8-7-9 4z" fill="#fff"/><path d="M52 40q8-9 16 0-8 9-16 0z" fill="#fff"/><circle cx="60" cy="40" r="4" fill="#c8102e"/><path d="M92 2a12 12 0 1 0 10 18A11 11 0 0 1 92 2z" fill="#fff6d0"/>'),
 isle('#33211f','#170d0f','<path d="M54 60V6l8-14 8 14v54z" fill="#ff7a14"/><path d="M59 58V4l3-8 3 8v54z" fill="#ffe14a"/><path d="M42 6h40v7H42z" fill="#2a1a1c"/><path d="M26 62q4-18 0-28 12 8 12 18 4-6 2-14 12 10 8 26zM98 62q-4-18 0-28-12 8-12 18-4-6-2-14-12 10-8 26z" fill="#ff5a0a"/>'),
 isle('#3d8f86','#2c3b5a','<path d="M30 62V22h7v40zM83 62V22h7v40z" fill="#d5371c"/><path d="M18 14q42 9 84 0l-4 10q-38 7-76 0zM30 31h60v6H30z" fill="#d5371c"/><path d="M40 62q-6-20 8-26 10-4 10-14 8 10-2 18-10 6-4 20zM80 62q8-18-6-24-8-4-6-12-8 10 2 18 8 6 2 18z" fill="#5fa84a"/><path d="M96-6L84 14h8l-8 18 20-24h-9l7-14z" fill="#ffe14a"/>')];
if(typeof module!=='undefined')module.exports={ART,PIC,ISLES};
