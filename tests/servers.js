// Lokalne odpowiedniki usług z internetu: strona, PeerJS, dwa brokery MQTT.
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer,createWebSocketStream}=require('ws');
const root=path.join(__dirname,'..'),T={'.html':'text/html','.js':'text/javascript'};
http.createServer((q,r)=>{const f=path.join(root,path.normalize(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
  fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(e?'':b)})}).listen(8123,'127.0.0.1');
require('peer').PeerServer({port:9000,path:'/',host:'127.0.0.1'});
for(const port of[9101,9102]){const a=require('aedes')(),s=http.createServer((q,r)=>{if(q.url==='/drop'){for(const c of w.clients)c.terminate()}r.end('ok')}),w=new WebSocketServer({server:s,handleProtocols:()=>'mqtt'});
  w.on('connection',x=>{const d=createWebSocketStream(x);d.on('error',()=>{});a.handle(d)});s.listen(port,'127.0.0.1')}
console.log('gotowe');
