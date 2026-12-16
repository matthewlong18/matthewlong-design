/* The café's sound. Real recordings live in /cafe-timer/audio/. If one can't load, the code-made
   version below plays instead, so the timer is never silent. To add a song: drop the .mp3 in
   audio/ and add its name to SONGS. With two or more, they play in turn and "Next record" shows. */
const SONGS=['slow-pour.mp3'],AUDIO='/cafe-timer/audio/';
/* What the announcer says as each cup lands. DAY is a 3 hour work day: a cup every 20 minutes, an hour call
   every third one. From 3 hours on, BONUS goes round and round. */
const DAY=['smooth','double-shot','hour-one-complete','impressive','flawless','final-hour','caffeinated','legendary'];
const BONUS=['unstoppable','smooth','impressive','double-shot','flawless','caffeinated'];
const lineFor=n=>DAY[n-1]||BONUS[(n-1-DAY.length)%BONUS.length];
function makeBand(AC){
  let c,master,bus,verb,room,noise,timer,bar=0,when=0,rec=0,on=false,bellNodes=[],bellAt=0;
  const hz=m=>440*2**((m-69)/12),R=Math.random;
  // each record: beats per minute, chords (MIDI notes, bass first) and the notes the melody may use
  const REC=[
    {bpm:72,ch:[[41,57,60,64,67],[40,55,59,62,66],[38,53,57,60,64],[43,53,59,64,69]],mel:[72,74,76,79,81,84]},
    {bpm:66,ch:[[46,62,65,69,72],[45,60,64,67,71],[43,58,62,65,69],[48,58,64,69,74]],mel:[70,72,74,77,79,82]},
    {bpm:78,ch:[[44,60,63,67,70],[43,58,62,65,69],[41,56,60,63,67],[46,56,62,67,72]],mel:[72,75,77,79,82,84]}];
  const gain=(v,to)=>{const n=c.createGain();n.gain.value=v;n.connect(to);return n};
  function init(ctx){
    if(c)return; c=ctx||new AC;
    try{navigator.audioSession.type='playback'}catch{}
    const lim=c.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.connect(c.destination);
    master=gain(.9,lim);
    const warm=c.createBiquadFilter();warm.type='lowpass';warm.frequency.value=3200;warm.Q.value=.3;warm.connect(master);
    bus=gain(0,warm); room=gain(0,master);
    const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=R()*2-1;noise=b;
    const L=c.sampleRate*2.2|0,ir=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<L;i++)q[i]=(R()*2-1)*(1-i/L)**3.2}
    verb=c.createConvolver();verb.buffer=ir;verb.connect(gain(.35,bus));
    // vinyl crackle, a 6 second loop
    const m=c.sampleRate*6,cr=c.createBuffer(1,m,c.sampleRate),e=cr.getChannelData(0);
    for(let i=0;i<m;i++)e[i]=(R()*2-1)*.006;
    for(let k=0;k<70;k++){const p=R()*(m-200)|0,a=.04+R()**4*.35;for(let i=0;i<60;i++)e[p+i]+=(R()*2-1)*a*Math.exp(-i/9)}
    const s=c.createBufferSource();s.buffer=cr;s.loop=true;s.connect(gain(.5,bus));s.start();
    ambience();
  }
  function ambience(){
    // brown noise loop: the low hum of a room and wind off the harbour
    const n=c.sampleRate*8,b=c.createBuffer(2,n,c.sampleRate);
    for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){y=(y+(R()*2-1)*.02)/1.02;d[i]=y*3}for(let i=0;i<4000;i++){const a=i/4000;d[i]=d[i]*a+d[n-4000+i]*(1-a)}}
    const src=()=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=8-4000/c.sampleRate;s.start(0,R()*6);return s};
    const lfo=(f,d,p)=>{const o=c.createOscillator();o.frequency.value=f;o.connect(gain(d,p));o.start()};
    const hum=gain(.5,room);src().connect(hum);
    const w=c.createBiquadFilter();w.type='bandpass';w.frequency.value=420;w.Q.value=1.4;const wg=gain(.5,room);w.connect(wg);src().connect(w);lfo(.07,160,w.frequency);lfo(.045,.3,wg.gain);
    // people talking at the next table: voice-shaped bands swelling at speaking speed
    for(const [f,r] of [[310,2.3],[480,3.1],[720,2.7],[1150,3.7]]){const q=c.createBiquadFilter();q.type='bandpass';q.frequency.value=f;q.Q.value=4;const a=gain(.28,room);q.connect(a);src().connect(q);lfo(r,.16,a.gain);lfo(r*.23,.12,a.gain)}
  }
  function clink(t){for(const f of [2350,3720,5480].map(f=>f*(.92+R()*.16)))tone(f,t,.022+R()*.014,.004,.22+R()*.2,room)}
  function tone(f,t,v,a,d,to,type='sine',det=0){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);o.connect(g);g.connect(to);o.start(t);o.stop(t+a+d+.05);return o}
  function keys(m,t,v,d){const w=(R()-.5)*9;for(const to of [bus,verb]){const k=to===verb?.5:1;tone(hz(m),t,v*k,.012,d,to,'triangle',w);tone(hz(m),t,v*k*.6,.012,d,to,'sine',w+7)}tone(hz(m+12),t,v*.16,.004,.35,bus)}
  function hit(t,v,d,type,f){const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(g);g.connect(bus);s.start(t,R());s.stop(t+d+.02)}
  function kick(t,v){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.32)}
  function play(t){
    const r=REC[rec],q=60/r.bpm,sw=q*.62,ch=r.ch[bar%4],sec=(bar>>2)%4,drums=sec!==0;
    ch.slice(1).forEach((m,i)=>keys(m,t+i*.022+R()*.01,.075,q*3.4));
    if(R()<.55)ch.slice(2).forEach((m,i)=>keys(m,t+q*2+sw+i*.016,.045,q*1.3));
    tone(hz(ch[0]),t,.26,.02,q*1.7,bus);tone(hz(ch[0]+(R()<.3?7:0)),t+q*2+sw,.2,.02,q*1.2,bus);
    if(drums){kick(t,.5);kick(t+q*2+(R()<.4?0:sw),.4);if(R()<.25)kick(t+q*3+sw,.22);
      for(const b of [1,3]){hit(t+q*b+.012,.2,.16,'bandpass',1700);tone(185,t+q*b+.012,.08,.002,.1,bus)}
      for(let i=0;i<4;i++){hit(t+q*i,.05,.05,'highpass',6500);hit(t+q*i+sw,.03+R()*.02,.04,'highpass',6500)}}
    if(sec!==1||bar%2){let n=2+R()*3|0,i=R()*r.mel.length|0;for(let k=0;k<n;k++){const b=[0,1,1.62,2,2.62,3,3.62][(k*2+(R()*2|0))%7];keys(r.mel[i],t+b*q,.06,q*1.5);i=Math.min(r.mel.length-1,Math.max(0,i+(R()*3|0)-1))}}
    bar++;if(bar%32===0)rec=(rec+1)%REC.length;
    return q*4;
  }
  /* ---- recordings ---- */
  const clip={},player=new Map;let song=0,want=false,hall,cafeOn=false,loading;
  const get=async f=>{const a=await fetch(AUDIO+f);if(!a.ok)throw a.status;return a};
  function load(){ // short sounds and the café loop, fetched once on the first tap
    return loading??=Promise.all(['cup.mp3','gong.mp3','cafe-loop.mp3','say-break.mp3','say-fight.mp3',...['finish-it',...new Set([...DAY,...BONUS])].map(l=>`say-${l}.mp3`)].map(async f=>{try{clip[f]=await c.decodeAudioData(await(await get(f)).arrayBuffer())}catch{}})).then(()=>{if(bellAt>c.currentTime+.3){const t=bellAt;unbell();bellAt=t;bellAtTime(t)}})}
  function shot(f,t,v){const s=c.createBufferSource();s.buffer=clip[f];s.connect(gain(v,master));s.start(t);return s}
  let voice=true,bellWork=true,dipping;
  function dip(to,secs){ // the music steps back while he talks
    const set=k=>{const a=player.get(SONGS[song]);if(want&&a&&!a.paused)glide(a,VOL*k);if(cafeOn&&hall)fade(hall,CAFE*k,.2)};
    clearTimeout(dipping);set(to);dipping=setTimeout(()=>set(1),secs*1000)}
  const VOL=.9;let ramp;
  function glide(a,to){clearInterval(ramp);if(to)a.play().catch(()=>{if(want)coded(true)});ramp=setInterval(()=>{const d=to-a.volume;if(Math.abs(d)<.04){a.volume=to;clearInterval(ramp);if(!to)a.pause()}else a.volume+=Math.sign(d)*.04},40)}
  async function track(){const f=SONGS[song];if(!player.has(f)){const a=new Audio;a.volume=0;player.set(f,a);a.onended=()=>{if(SONGS.length>1)skip();else{a.currentTime=0;a.play()}};
      try{a.src=URL.createObjectURL(await(await get(f)).blob())}catch{player.delete(f);throw 0}}return player.get(f)}
  async function spin(){try{const a=await track();if(want&&a===player.get(SONGS[song]))glide(a,VOL)}catch{if(want)coded(true)}}
  function skip(){const a=player.get(SONGS[song]);if(a){clearInterval(ramp);a.pause();a.currentTime=0;a.volume=0}song=(song+1)%SONGS.length;if(want)spin()}
  function coded(v){on=v;if(v&&when<c.currentTime)when=0;tick();fade(bus,v?1.1:0,v?.5:.25)}
  async function seats(v){cafeOn=v;await load();if(v!==cafeOn)return;const f=clip['cafe-loop.mp3'];
    if(!f)return fade(room,v?.15:0,.6);
    if(!hall){hall=gain(0,master);const s=c.createBufferSource();s.buffer=f;s.loop=true;s.loopStart=.2;s.loopEnd=28.2;s.connect(hall);s.start(0,.2)}
    fade(hall,v?CAFE:0,.6)}
  const CAFE=.45;
  let nextClink=0;
  function tick(){const now=c.currentTime;if(on){if(when<now)when=now+.1;while(when<now+5)when+=play(when)}
    if(now>nextClink-3){if(nextClink>now)clink(nextClink);nextClink=Math.max(now,nextClink)+4+R()*9}}
  const fade=(n,v,s)=>{n.gain.cancelScheduledValues(c.currentTime);n.gain.setTargetAtTime(v,c.currentTime,s)};
  const start=()=>{init();c.resume?.();load();timer??=setInterval(tick,800)};
  const unbell=()=>{for(const o of bellNodes)try{o.stop()}catch{}bellNodes=[];bellAt=0};
  const bellAtTime=t=>{const call=bellWork?'say-break.mp3':'say-fight.mp3';if(voice&&clip[call]){bellNodes=[shot(call,t,.83)];return}if(clip['gong.mp3']){bellNodes=[shot('gong.mp3',t,.9)];return}bellNodes=[];[[0,76],[.9,79],[1.8,84]].forEach(([d,m])=>{for(const [k,v] of [[1,.2],[2.76,.06],[5.4,.025]])bellNodes.push(tone(hz(m)*k,t+d,v,.005,3/k**.5,master))})};
  return{wake:start,
    async awake(){start();for(let i=0;i<8&&c.state!=='running';i++)await new Promise(r=>setTimeout(r,100));return c.state==='running'}, // did the browser let us play without a tap?
    songs:SONGS.length,
    music(v){start();want=v;if(v)spin();else{const a=player.get(SONGS[song]);if(a&&!a.paused)glide(a,0);coded(false)}},
    cafe(v){start();seats(v)},
    next(){skip()},
    bell(s,work=true){bellWork=work;if(!c)return;unbell();if(s>0){bellAt=c.currentTime+s;bellAtTime(bellAt)}},
    announcer(v){voice=v;if(c&&bellAt>c.currentTime+.3){const t=bellAt;unbell();bellAt=t;bellAtTime(t)}},
    say(line){if(voice&&c)load().then(()=>{const f=`say-${line}.mp3`;if(voice&&clip[f]&&c.state==='running'){shot(f,c.currentTime+.3,1);dip(.6,Math.max(2.4,clip[f].duration-1))}})},
    open(){const t0=Date.now();if(c)load().then(()=>{if(clip['gong.mp3']&&Date.now()-t0<4e3){shot('gong.mp3',c.currentTime+.05,.65);dip(.55,2.5)}})}, // the gong as work starts, a bit softer than the end
    clink(){if(!c||c.state!=='running'||!(want||cafeOn))return;
      if(clip['cup.mp3'])shot('cup.mp3',c.currentTime+.3,.8);else for(const [f,v] of [[2350,.05],[3720,.035],[5480,.02]])tone(f,c.currentTime+.35,v,.003,.35,master)},
    ring(){if(!c||c.state!=='running'){bellAt=0;return}if(voice)dip(.35,4.4);if(!bellAt||c.currentTime<bellAt-.6){unbell();bellAtTime(c.currentTime+.05)}bellAt=0},
    _render(o,kind){init(o);if(kind==='music'){bus.gain.value=1.1;on=true;let t=.1;while(t<o.length/o.sampleRate-4)t+=play(t)}else{room.gain.value=.5;clink(2);clink(5)}return o.startRendering()}};
}
const Band=makeBand(window.AudioContext||window.webkitAudioContext);
