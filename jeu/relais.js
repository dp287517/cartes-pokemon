// Petit relais entre l'écran et les téléphones : MQTT 3.1.1 sur WebSocket, réduit au strict nécessaire.
// Il ne transporte que des appuis de boutons et le texte des boutons, sous un code de salle tiré au hasard.
window.RELAIS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
window.Relais=(n,ecoute,{recu,ouvert,ferme})=>{const te=new TextEncoder,td=new TextDecoder,w=new WebSocket(RELAIS[n],'mqtt');w.binaryType='arraybuffer';let ok=false,fini=false,tampon=new Uint8Array(0),bat=0;const lim=setTimeout(()=>{if(!ok)fin()},6000);
const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]},paquet=(t,c)=>{const l=[];let x=c.length;do{let o=x%128;x=x>>7;if(x)o|=128;l.push(o)}while(x);if(w.readyState===1)w.send(new Uint8Array([t,...l,...c]))};
const fin=()=>{if(fini)return;fini=true;clearTimeout(lim);clearInterval(bat);try{w.close()}catch(e){}ferme&&ferme(ok)};
w.onopen=()=>paquet(0x10,[...str('MQTT'),4,2,0,40,...str('grif'+Math.random().toString(36).slice(2,12))]);w.onclose=w.onerror=fin;
w.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(tampon.length+a.length);b.set(tampon);b.set(a,tampon.length);let i=0;for(;;){if(b.length-i<2)break;let l=0,m=1,k=i+1,o;do{if(k>=b.length){l=-1;break}o=b[k++];l+=(o&127)*m;m*=128}while(o&128);if(l<0||k+l>b.length)break;const t=b[i]>>4,c=b.subarray(k,k+l);i=k+l;
 if(t===2){if(c[1])return fin();paquet(0x82,[0,1,...ecoute.flatMap(s=>[...str(s),0])])}else if(t===9){ok=true;clearTimeout(lim);bat=setInterval(()=>paquet(0xC0,[]),18000);ouvert&&ouvert()}else if(t===3){const n_=c[0]<<8|c[1];if(l<6000)try{recu(td.decode(c.subarray(2,2+n_)),JSON.parse(td.decode(c.subarray(2+n_))))}catch(e){}}}tampon=b.slice(i)};
return{envoie(s,o){paquet(0x30,[...str(s),...te.encode(JSON.stringify(o))])},ferme:fin,get ok(){return ok&&!fini}}};
