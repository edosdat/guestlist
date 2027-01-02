/* Contexte audio, batterie de synthèse et ambiances : commun aux deux applis */
window.Son=(()=>{
let ac,noise;const live=new Set(),track=n=>{live.add(n);n.onended=()=>live.delete(n)};
const ROWS=[['ride','Ride'],['open','Charley ouv.'],['hat','Charley'],['rim','Rim'],['conga','Conga'],['snare','Caisse claire'],['kick','Grosse caisse']];
const B0='................';
// x fort, o doux
const STY={
 swing:{n:'Swing',bpm:[100,220,130],comp:'swing',bass:'walking',sw:75,u:8,d:{ride:'x...x.o.x...x.o.',hat:'....x.......x...',kick:'o...o...o...o...'}},
 ballade:{n:'Ballade jazz',bpm:[50,85,66],comp:'tenu',bass:'ronde',sw:60,u:8,d:{ride:'x...o.o.x...o.o.',rim:'............o...',hat:'....x.......x...',kick:'o.......o.......'}},
 bossa:{n:'Bossa',bpm:[100,160,126],comp:'bossa',bass:'bossa',sw:0,u:8,d:{hat:'x.o.x.o.x.o.x.o.',rim:'x.....x.....x...',kick:'x.....ox......o.'}},
 funk:{n:'Funk',bpm:[88,125,104],comp:'funk',bass:'funk',sw:12,u:16,d:{hat:'x.oox.o.x.oox.o.',open:'..............o.',snare:'....x..o.o..x...',kick:'x..x......x.....'}},
 afro:{n:'Afrobeat',bpm:[95,130,112],comp:'afro',bass:'afro',sw:15,u:16,d:{hat:'x.ox.ox.ox.ox.o.',conga:'..o...xx..o...xx',snare:'....o..x....o..x',kick:'x.....x...x.....'}},
 boom:{n:'Boom bap',bpm:[76,100,88],comp:'soul',bass:'funk',sw:45,u:16,d:{hat:'x.o.x.o.x.o.x.o.',snare:'....x.......x..o',kick:'x......x..x.....'}},
 soul:{n:'Néo-soul',bpm:[62,92,76],comp:'soul',bass:'ronde',sw:40,u:16,d:{hat:'x.oxo.x.x.oxo.x.',rim:'....x.......x...',kick:'x......o..x.....'}},
 blues:{n:'Blues shuffle',bpm:[70,140,96],comp:'charleston',bass:'boogie',sw:100,u:8,d:{hat:'x.o.x.o.x.o.x.o.',snare:'....x.......x...',kick:'x.......x.o.....'}},
 pop:{n:'Pop',bpm:[84,132,104],comp:'tenu',bass:'croches',sw:0,u:8,d:{hat:'x.o.x.o.x.o.x.o.',snare:'....x.......x...',kick:'x.....o.x.o.....'}},
 valse:{n:'Valse jazz',ts:3,bpm:[84,200,132],comp:'valse',bass:'valse',sw:66,u:8,d:{ride:'x...x.o.x.......',hat:'....x...x.......',kick:'o...............'}},
 disco:{n:'Disco',bpm:[108,128,118],comp:'contre',bass:'croches',sw:0,u:16,d:{hat:'x.o.x.o.x.o.x.o.',open:'..x...x...x...x.',snare:'....x.......x...',kick:'x...x...x...x...'}},
 clic:{n:'Métronome',bpm:[40,240,100],comp:'tenu',bass:'non',sw:0,u:8,d:{rim:'x...o...o...o...'}},
 rien:{n:'Clavier seul',bpm:[40,240,100],comp:'tenu',bass:'non',sw:0,u:8,d:{}}};
const drums=d=>Object.fromEntries(ROWS.map(([k])=>[k,[...(d[k]||B0)].map(c=>c==='x'?2:c==='o'?1:0)]));

function nz(t,ty,f,q,v,dec){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dec);s.connect(b).connect(g).connect(me.bus);s.start(t,Math.random()*.5);s.stop(t+dec+.02);track(s)}
function tn(t,ty,f0,f1,sw,v,dec){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+sw);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dec);o.connect(g).connect(me.bus);o.start(t);o.stop(t+dec+.02);track(o)}
// Batterie enregistrée (kit/*.mp3) ; tant qu'elle n'est pas chargée, ou hors ligne, les sons fabriqués ci-dessous prennent le relais
const kit={};
function loadKit(){for(const k of['kick','kick1','snare','snare1','hat','open','ride'])fetch(`kit/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>ac.decodeAudioData(a)).then(b=>{
  const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i+=2)pk=Math.max(pk,Math.abs(d[i]));let i0=0;while(i0<d.length&&Math.abs(d[i0])<pk*.03)i0++;
  kit[k]={b,off:Math.max(0,i0/b.sampleRate-.001),g:.8/(pk||1)}}).catch(()=>{})}
function sp(k,t,v,dec){const r=kit[k];if(!r)return false;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=r.b;g.gain.setValueAtTime(v*r.g,t);if(dec)g.gain.setTargetAtTime(0,t+dec,dec/2.5);s.connect(g).connect(me.bus);s.start(t,r.off);s.stop(t+(dec?dec*4:1.5));track(s);return true}
const HIT={
 kick:(t,v)=>{if(sp(v<.7?'kick1':'kick',t,v<.7?Math.min(1,v*1.6):.95*v))return;tn(t,'sine',135,48,.07,.95*v,.3);nz(t,'lowpass',2200,1,.25*v,.02)},
 snare:(t,v)=>{if(sp(v<.7?'snare1':'snare',t,v<.7?Math.min(1,v*1.5)*.8:.8*v))return;tn(t,'triangle',230,165,.05,.4*v,.12);nz(t,'highpass',1500,.6,.42*v,.17)},
 rim:(t,v)=>{tn(t,'triangle',1750,1500,.01,.4*v,.035);tn(t,'sine',520,480,.02,.3*v,.04)},
 hat:(t,v)=>sp('hat',t,.5*v)||nz(t,'highpass',7800,.8,.24*v,.045),
 open:(t,v)=>sp('open',t,.42*v,.2)||nz(t,'highpass',7000,.8,.2*v,.26),
 ride:(t,v)=>{if(sp('ride',t,.36*v,.3))return;nz(t,'bandpass',8600,1.1,.2*v,.42);for(const f of[3130,4420,5870])tn(t,'square',f,f,.01,.011*v,.4);nz(t,'highpass',6000,1,.12*v,.02)},
 conga:(t,v)=>{tn(t,'sine',265,205,.04,.5*v,.17);nz(t,'bandpass',1500,2,.15*v,.02)}};
const clic=(t,a)=>tn(t,'square',a?1600:1100,a?1500:1050,.01,.16,.05);
const me={ROWS,STY,drums,HIT,clic,track,live,kit,use(c){const o=ac;ac=c;return o},bus:null,eng:null,open(){
  if(me.eng)return me.eng;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  const out=ac.createGain(),cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;cp.attack.value=.004;cp.release.value=.18;out.connect(cp);
  const mg=ac.createGain();mg.gain.value=.85;cp.connect(mg).connect(ac.destination);
  const sr=ac.sampleRate,ir=ac.createBuffer(2,sr*1.6,sr);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l+=((Math.random()*2-1)-l)*.45;d[i]=l*Math.exp(-i/sr*4.2)}}
  const rv=ac.createConvolver();rv.buffer=ir;rv.connect(out);
  noise=ac.createBuffer(1,sr,sr);const n=noise.getChannelData(0);for(let i=0;i<sr;i++)n[i]=Math.random()*2-1;
  loadKit();
  return me.eng={ac,out,rv,end:mg}}};
return me})();
