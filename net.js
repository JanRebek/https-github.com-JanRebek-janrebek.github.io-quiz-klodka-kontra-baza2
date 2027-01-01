// Pokój gry. Każdy gracz co 2 s rozgłasza swój stan dwoma niezależnymi drogami:
//  1) WebRTC (PeerJS): bezpośrednio, twórca pokoju przekazuje wiadomości dalej,
//  2) MQTT przez WebSocket: publiczne brokery, działa też tam, gdzie WebRTC jest zablokowane.
// Wiadomość ma numer, więc duplikaty i spóźnione kopie są odrzucane.
window.claude=(()=>{
  const CFG={prefix:'kkb-quiz-',peer:undefined,mqtt:['wss://mqtt.eclipseprojects.io:443/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],beat:2000,gone:12000,...(window.KKB_NET||{})};
  const ss={get(k){try{return sessionStorage.getItem(k)}catch{return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}},del(k){try{sessionStorage.removeItem(k)}catch{}}};
  const rnd=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');
  const pin=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
  const norm=s=>{const m=String(s??'').replace(/^.*#/,'').replace(/[\s-]/g,'');return /^\d{6}$/.test(m)?m:null};
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  let code=norm(location.hash)||norm(ss.get('kkb-room')),host=!!code&&ss.get('kkb-host')===code,go,started=false;
  const chosen=new Promise(f=>go=f),my=rnd(),P=new Map(),onP=[],onC=[];
  let mine={},seq=0,ok=false,rtc=false;const mq=new Set();

  const list=()=>[{peer:my,sameTab:true,kind:'viewer',presence:mine},...[...P].map(([id,x])=>({peer:id,sameTab:false,kind:'viewer',presence:x.p,beats:x.n}))];
  const safe=f=>{try{f()}catch(e){console.error(e)}},fire=()=>onP.forEach(f=>safe(()=>f({peers:list()})));
  const state=()=>{const v=rtc||mq.size>0;if(v!==ok){ok=v;onC.forEach(f=>safe(()=>f(v)))}};
  const packet=bye=>JSON.stringify({i:my,s:++seq,p:mine,...(bye?{b:1}:{})});
  function cast(bye){if(!started)return;const m=packet(bye);rtcSend(m);mqttSend(m)}
  const dead=new Map();
  function recv(t,from){
    if(typeof t!=='string'||t.length>8000)return;let m;try{m=JSON.parse(t)}catch{return}
    if(!obj(m)||typeof m.i!=='string'||!/^[a-z0-9]{10}$/.test(m.i)||m.i===my||!Number.isSafeInteger(m.s)||!obj(m.p))return;
    const o=P.get(m.i);if(m.s<=(o?o.s:dead.get(m.i)??-1))return;
    if(host)relay(t,from);
    if(m.b){dead.set(m.i,m.s);if(P.delete(m.i))fire();return}
    if(!o&&P.size>=12)return;
    const j=JSON.stringify(m.p);P.set(m.i,{s:m.s,p:m.p,j,t:Date.now(),n:(o?.n||0)+1});
    if(!o)cast();if(!o||o.j!==j||o.n<4)fire()}

  // --- WebRTC ---
  let peer=null,up=null,upT=0,backoff=0;const conns=new Set();
  const give=(c,t)=>{try{if(c?.open)c.send(t)}catch{}};
  const rtcSend=t=>{if(host)conns.forEach(c=>give(c,t));else give(up,t)};
  const relay=(t,from)=>conns.forEach(c=>c!==from&&give(c,t));
  const hook=c=>{c.on('data',t=>recv(t,c));c.on('error',()=>{})};
  function rtcOpen(){
    if(!window.Peer||!window.RTCPeerConnection)return;try{peer?.destroy()}catch{}conns.clear();up=null;
    let me;try{me=peer=host?new Peer(CFG.prefix+code,CFG.peer):new Peer(CFG.peer)}catch{return}
    me.on('open',()=>{backoff=0;if(me!==peer)return;if(host){rtc=true;state()}else dial()});
    me.on('disconnected',()=>setTimeout(()=>{try{if(me===peer&&me.disconnected&&!me.destroyed)me.reconnect()}catch{}},3000));
    me.on('error',e=>{if(me!==peer)return;if(e.type==='peer-unavailable'){up=null;return}
      if(e.type==='webrtc'||e.type==='invalid-id')return;
      if(host?conns.size:up?.open)return;rtc=false;state();backoff=Math.min(30000,(backoff||1500)*2);setTimeout(()=>me===peer&&rtcOpen(),backoff)});
    me.on('connection',c=>{if(!host||conns.size>=8){c.on('open',()=>c.close());return}hook(c);
      c.on('open',()=>{conns.add(c);give(c,packet());P.forEach((x,i)=>give(c,JSON.stringify({i,s:x.s,p:x.p})))});
      c.on('close',()=>conns.delete(c))})}
  function dial(){if(host||!peer||peer.destroyed||peer.disconnected||!peer.open)return;try{up?.close()}catch{}
    const c=up=peer.connect(CFG.prefix+code,{reliable:true});upT=Date.now();if(!c)return;hook(c);
    c.on('open',()=>{if(c===up){rtc=true;state();cast()}});
    c.on('close',()=>{if(c===up){up=null;rtc=false;state()}})}

  // --- MQTT 3.1.1, tylko QoS 0 ---
  const te=new TextEncoder(),td=new TextDecoder(),str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]};
  const frame=(h,b)=>{const l=[];let n=b.length;do{let x=n&127;n>>=7;l.push(n?x|128:x)}while(n);return new Uint8Array([h,...l,...b])};
  const topic=()=>CFG.prefix+code,socks=new Map();
  const mqttSend=t=>{const f=frame(0x30,[...str(topic()),...te.encode(t)]);mq.forEach(w=>{try{w.send(f)}catch{}})};
  function mqttOpen(url,wait=2000){
    let w,buf=new Uint8Array(0),ping,heard=Date.now(),over=false;
    const end=()=>{if(over)return;over=true;clearInterval(ping);mq.delete(w);state();try{w?.close()}catch{}setTimeout(()=>mqttOpen(url,Math.min(30000,wait*2)),wait)};
    try{w=new WebSocket(url,'mqtt')}catch{end();return}
    w.binaryType='arraybuffer';socks.set(url,end);
    w.onopen=()=>{heard=Date.now();w.send(frame(0x10,[...str('MQTT'),4,2,0,40,...str('kkb'+rnd())]))};
    w.onclose=w.onerror=end;
    ping=setInterval(()=>{if(Date.now()-heard>35000||(!mq.has(w)&&Date.now()-heard>12000))return end();if(mq.has(w))try{w.send(new Uint8Array([0xC0,0]))}catch{}},10000);
    w.onmessage=e=>{if(!(e.data instanceof ArrayBuffer))return;heard=Date.now();const d=new Uint8Array(e.data),b=new Uint8Array(buf.length+d.length);b.set(buf);b.set(d,buf.length);buf=b;
      for(;;){if(buf.length<2)return;let n=0,i=1,k=0,x;do{if(i>=buf.length)return;x=buf[i++];n|=(x&127)<<k;k+=7}while(x&128&&k<28);
        if(n>200000)return end();if(buf.length<i+n)return;const h=buf[0],q=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(h>>4===2){if(q[1]!==0)return end();w.send(frame(0x82,[0,1,...str(topic()),0]))}
        else if(h>>4===9){if(q[2]===128)return end();wait=2000;mq.add(w);state();cast()}
        else if(h>>4===3){const l=q[0]<<8|q[1];recv(td.decode(q.slice(2+l)))}}}}

  function start(){if(started)return;started=true;rtcOpen();CFG.mqtt.forEach(u=>mqttOpen(u));
    setInterval(()=>cast(),CFG.beat);
    setInterval(()=>{const n=Date.now();let d=0;P.forEach((x,i)=>{if(n-x.t>CFG.gone){dead.set(i,x.s);P.delete(i);d=1}});if(d)fire();
      if(!host&&peer?.open&&!up?.open&&n-upT>12000)dial()},1500)}
  addEventListener('pagehide',()=>{cast(true);try{peer?.destroy()}catch{}rtc=false});
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  addEventListener('online',()=>{if(started){[...socks.values()].forEach(f=>f());if(!rtc)rtcOpen()}});
  addEventListener('hashchange',()=>{const n=norm(location.hash);if(n&&n!==code){ss.del('kkb');ss.set('kkb-room',n);location.reload()}});
  const api=window.KKB={get code(){return code},get host(){return host},chosen,create(){enter(pin(),true)},join(v){const n=norm(v);if(!n)return false;enter(n,false);return true},
    leave(){cast(true);for(const k of['kkb','kkb-room','kkb-host'])ss.del(k);try{history.replaceState(null,'',location.href.split('#')[0])}catch{}location.reload()}};
  function enter(c,h){code=c;host=h;ss.set('kkb-host',h?c:'');ss.set('kkb-room',c);try{history.replaceState(null,'','#'+c)}catch{location.hash=c}go();api.onroom?.()}
  if(code)enter(code,host);
  const room={peers:list,presence:async p=>{mine={...mine,...JSON.parse(JSON.stringify(p))};cast()},onPeers:f=>{onP.push(f);f({peers:list()})},onConnection:f=>{onC.push(f);f(ok)}};
  return{use:async n=>{if(n!=='room')return null;await chosen;start();return room}};
})();
