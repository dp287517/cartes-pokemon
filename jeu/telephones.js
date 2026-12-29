// Côté écran : la salle, le code à scanner, et la recopie des boutons vers chaque téléphone.
(()=>{const $=i=>document.getElementById(i),AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',J=JEU,tel=[null,null];let salle='',lien=null,num=0,etat='',essais=0;
const base=()=>'grifouilles-jeu/'+salle,clef='grif-salle';
const nouvelle=()=>{const a=new Uint8Array(6);crypto.getRandomValues(a);return[...a].map(x=>AL[x%32]).join('')};
/* ce que chaque joueur peut toucher en ce moment : [élément ou fonction, texte, petit texte, genre, éteint] */
const txt=b=>{const s=b.querySelector('small');return[(s?b.textContent.replace(s.textContent,''):b.textContent).trim(),s?s.textContent:'']};
function vue(i){const m=$('menu'),c=$('carte'),r=$('rec'),t=$('tel');let l=[],titre='',genre='';if(!t.hidden)return{l:[[$('telok'),'Jouer','','go',0]],titre:'Téléphone connecté',genre};
 if(!m.hidden)return{l:[...m.querySelectorAll('[data-mo]')].map(b=>[b,...txt(b),'',0]),titre:'Choisissez une partie',genre};
 if(!c.hidden)return{l:[...c.querySelectorAll('[data-w]:not([disabled])')].map(b=>[b,b.querySelector('b').textContent,b.querySelector('small').textContent,'',0]).concat([[c.querySelector('.ret'),'Retour au menu','','',0]]),titre:'La carte des mondes',genre};
 if(!r.hidden)return{l:[...r.querySelectorAll('button')].map(b=>[b,...txt(b),'go',0]),titre:r.querySelector('h2').textContent,genre};
 const p=$('p'+i),j=J.J[i];if(p.querySelector('.gr')){return{l:[[()=>J.change(j,j.k-1),'◀','','fl',0],[()=>J.change(j,j.k+1),'▶','','fl',0],[p.querySelector('.go'),...txt(p.querySelector('.go')),'go',0]],titre:j.d.nom+' : '+j.d.txt,genre:'choix'}}
 l=[...p.querySelectorAll('button')].map(b=>[b,...txt(b),(b.className||'').split(' ')[0],b.disabled?1:0]);const a=p.querySelector('.att');genre=p.querySelector('.man')?'man':'';titre=a?a.textContent:p.querySelector('.jg')?'Arrête le curseur au milieu':genre?'Glisse le doigt ou touche':l.length?'À toi !':'Regarde l’écran';return{l,titre,genre}}
const etats=[{s:'',v:0,l:[]},{s:'',v:0,l:[]}];
function envoie(i,force){if(!lien||!lien.ok||!tel[i])return;const v=vue(i),j=i&&J.duo?J.P2:J.J[i],e=etats[i],vie=J.etat==='duel'&&j.max?[j.d.nom,Math.max(0,Math.ceil(j.pv)),j.max,j.en]:0,s=JSON.stringify([v.titre,v.genre,v.l.map(x=>x.slice(1)),vie]);if(s!==e.s){e.s=s;e.v++;e.l=v.l}else if(!force)return;lien.envoie(base()+'/e'+i,{v:e.v,c:s})}
let att=0;const bouge=()=>{if(att)return;att=setTimeout(()=>{att=0;envoie(0);envoie(1)},30)};
/* les boutons de l'écran ne s'effacent que si le téléphone sert vraiment : appui récent et réponse récente */
const cache=()=>{const n=performance.now();[0,1].forEach(i=>{const t=tel[i];document.body.classList.toggle('tel'+i,!!(t&&t.p&&n-t.p<25000&&n-t.t<6000))})};
const statut=()=>{cache();$('teln').innerHTML='';[0,1].forEach(i=>{const s=document.createElement('span');s.className=tel[i]?'on':'';s.textContent='Téléphone '+(i+1)+(tel[i]?' connecté':' attendu');$('teln').append(s)});$('telb').querySelector('small').textContent=tel[0]||tel[1]?((tel[0]?1:0)+(tel[1]?1:0))+' sur 2 connectés':'Un code à scanner';
 if(lien&&lien.ok)lien.envoie(base()+'/s',{a:tel.map(t=>t&&t.i)})};
function recu(_,m){if(!m||typeof m.i!=='string'||m.i.length>16)return;let k=tel.findIndex(t=>t&&t.i===m.i);if(k<0){if(m.t!=='salut')return;k=tel.findIndex(t=>!t);if(k<0)return lien.envoie(base()+'/s',{a:tel.map(t=>t&&t.i)});tel[k]={i:m.i};statut();etats[k].s='';envoie(k,true);JEU.dis('Téléphone '+(k+1)+' connecté !',1300)}
 tel[k].t=performance.now();if(m.t==='salut'){lien.envoie(base()+'/s',{a:tel.map(t=>t&&t.i),r:m.i,h:m.h});return envoie(k,true)}
 if(m.t==='ap'&&Number.isInteger(m.n)){const e=etats[k];if(m.v!==e.v)return envoie(k,true);const x=e.l[m.n];if(!x||x[4])return;tel[k].p=performance.now();cache();window.RETARD=Math.max(0,Math.min(250,+m.l||0));const b=x[0];try{if(typeof b==='function')b();else if(b.isConnected&&!b.disabled)b.onpointerdown?b.onpointerdown():b.click()}finally{window.RETARD=0}bouge()}}
function connecte(){if(lien)return;$('tele').textContent='Connexion…';const c=num+salle;lien=Relais(num,[base()+'/m'],{recu,ouvert(){essais=0;try{localStorage.setItem(clef,JSON.stringify([c,Date.now()]))}catch(e){}code(c);statut()},ferme(avait){lien=null;if(!avait&&!tel[0])num=(num+1)%RELAIS.length;if(++essais<9)setTimeout(connecte,avait?700:300);else $('tele').textContent='Pas de connexion internet. Les boutons de l’écran marchent toujours.'}})}
function code(c){const u=new URL('manette.html',location.href.split(/[?#]/)[0])+'#'+c;$('tele').textContent='';$('telc').textContent=c;const f=()=>{const q=qrcode(0,'M');q.addData(u);q.make();$('telq').innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true})};if(window.qrcode)f();else{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';s.onload=f;s.onerror=()=>$('tele').textContent='Code à taper sur le téléphone : '+c;document.head.append(s)}}
const ouvre=()=>{$('tel').hidden=false;if(!salle)salle=nouvelle();essais=0;connecte();statut()};$('telb').onclick=ouvre;$('telok').onclick=()=>$('tel').hidden=true;
new MutationObserver(bouge).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','disabled']});
setInterval(()=>{const n=performance.now();let ch=false;tel.forEach((t,i)=>{if(t&&n-t.t>14000){tel[i]=null;ch=true}});if(ch)statut();cache();envoie(0,true);envoie(1,true)},1600);
/* même salle si la page est rechargée : les téléphones se reconnectent seuls */
try{const s=JSON.parse(localStorage.getItem(clef)||'0');if(s&&Date.now()-s[1]<432e5&&/^[0-2][A-Z2-9]{6}$/.test(s[0])){num=+s[0][0];salle=s[0].slice(1);connecte()}}catch(e){}
window.TEL={tel,vue,recu,ouvre,get lien(){return lien},get code(){return num+salle}}})();
