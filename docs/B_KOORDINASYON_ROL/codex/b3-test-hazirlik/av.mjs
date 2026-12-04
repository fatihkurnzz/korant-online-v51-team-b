import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function instrument(record) {
  const trace=[];
  let recording,mix;
  const t=()=>performance.now();
  function log(event,data={}) { trace.push({event,t:t(),...data}); }
  window.__b3AV=trace;
  const registered=new WeakSet();
  function source(e) {
    if (registered.has(e)) return;
    registered.add(e);
    for (const type of ['loadedmetadata','playing','pause','ended','seeking','seeked','ratechange','error'])
      e.addEventListener(type,()=>log('media:'+type,{url:e.currentSrc,time:e.currentTime,duration:e.duration,
        rate:e.playbackRate,loop:e.loop,paused:e.paused}));
  }
  addEventListener('play',e=>{if (e.target instanceof HTMLMediaElement) source(e.target);},true);
  const start=AudioScheduledSourceNode.prototype.start;
  const stop=AudioScheduledSourceNode.prototype.stop;
  const ids=new WeakMap();
  let next=0;
  AudioScheduledSourceNode.prototype.start=function (...args) {
    const result=start.apply(this,args);
    const id=++next;
    ids.set(this,id);
    log('audio:start',{id,context:this.context.currentTime,args,duration:this.buffer?.duration,
      rate:this.playbackRate?.value,loop:this.loop,loopStart:this.loopStart,loopEnd:this.loopEnd});
    this.addEventListener('ended',()=>log('audio:ended',{id,context:this.context.currentTime}),{once:true});
    return result;
  };
  AudioScheduledSourceNode.prototype.stop=function (...args) {
    const result=stop.apply(this,args);
    log('audio:stop',{id:ids.get(this),context:this.context.currentTime,args});
    return result;
  };
  if (record) {
    const connect=AudioNode.prototype.connect;
    const mirrored=new WeakSet();
    // A parallel destination records the game mix while preserving its speaker route.
    AudioNode.prototype.connect=function (destination,...args) {
      const result=connect.call(this,destination,...args);
      if (destination===this.context.destination&&!mirrored.has(this)) {
        try {
          if (!mix) {
            mix=this.context.createMediaStreamDestination();
            const recorder=new MediaRecorder(mix.stream);
            const chunks=[];
            recording={recorder,chunks,started:t()};
            recorder.addEventListener('dataavailable',e=>{if(e.data.size) chunks.push(e.data);});
            recorder.start(1000);
            log('recording:start',{kind:'Web Audio'});
          }
          if (mix.context===this.context) {
            connect.call(this,mix);
            mirrored.add(this);
          }
        } catch(error) { log('recording:error',{message:error.message}); }
      }
      return result;
    };
  }
  addEventListener('DOMContentLoaded',()=>{
    let last='';
    setInterval(async ()=>{
      const scene=window.DD_AUDIO?.scene?.()??null;
      let audio;
      try { audio=await import('/js/audio.js'); } catch {}
      const state=audio?.audioState?.();
      const anim=Array.from(document.querySelectorAll('.bopen,.banner,.p25bres,.p33-serit,.dlg,.ares,.wheel'))
        .filter(el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true}))
        .map(el=>({class:el.className,text:el.textContent.trim().slice(0,100)}));
      const key=JSON.stringify({scene,active:state?.active,recent:state?.recent,anim});
      if (key!==last) {log('state',JSON.parse(key));last=key;}
    },80);
  },{once:true});
  window.__b3FinishAudio=async ()=>{
    if (!recording) return null;
    const {recorder,chunks,started}=recording;
    await new Promise(resolve=>{recorder.addEventListener('stop',resolve,{once:true});recorder.stop();});
    const blob=new Blob(chunks,{type:recorder.mimeType});
    const result=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result.split(',')[1]);
      reader.onerror=reject;
      reader.readAsDataURL(blob);
    });
    return {base64:result,type:blob.type,bytes:blob.size,started,ended:t()};
  };
}

export async function attachAV(page,cdp,directory,record) {
  const players=[], frames=[];
  cdp.on('Media.playerEventsAdded',({playerId,events})=>{
    for (const event of events) {
      try {players.push({playerId,cdpTime:event.timestamp,...JSON.parse(event.value)});}
      catch {players.push({playerId,cdpTime:event.timestamp,value:event.value});}
    }
  });
  await cdp.send('Media.enable');
  if (record) await cdp.send('Performance.enable');
  if (record) {
    await page.addInitScript(instrument,true);
    mkdirSync(join(directory,'av-frames'),{recursive:true});
    cdp.on('Page.screencastFrame',({data,metadata,sessionId})=>{
      const name=String(frames.length).padStart(6,'0')+'.jpg';
      frames.push({name,...metadata});
      writeFileSync(join(directory,'av-frames',name),Buffer.from(data,'base64'));
      cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
    });
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:70,everyNthFrame:3});
  }
  return {async finish() {
    const timeline=record ? await page.evaluate(()=>window.__b3AV??[]) : [];
    let recording=null,timebase=null;
    if (record) {
      await cdp.send('Page.stopScreencast');
      const {metrics}=await cdp.send('Performance.getMetrics');
      const navigation=metrics.find(m=>m.name==='NavigationStart')?.value;
      timebase={navigationMonotonicSeconds:navigation,frameClock:'CDP monotonicTimestamp',eventClock:'performance.now milliseconds'};
      if (Number.isFinite(navigation)) for (const frame of frames)
        frame.documentMs=(frame.monotonicTimestamp-navigation)*1000;
      recording=await page.evaluate(()=>window.__b3FinishAudio?.()??null);
      if (recording) {
        const {base64,...meta}=recording;
        const file='game-audio.'+(meta.type.includes('ogg')?'ogg':'webm');
        writeFileSync(join(directory,file),Buffer.from(base64,'base64'));
        recording={...meta,file};
      }
    }
    const intro=players.filter(x=>x.event==='kLoad'&&x.url?.endsWith('/audio/intro.ogg'))
      .filter(x=>players.some(y=>y.event==='kPlay'&&y.playerId===x.playerId&&y.cdpTime>=x.cdpTime));
    const report={players,timeline,frames,recording,intro,timebase,review:'BEKLIYOR'};
    writeFileSync(join(directory,'av.json'),JSON.stringify(report,null,2)+'\n');
    return {events:players.length,timeline:timeline.length,frames:frames.length,audio:recording,matchedIntro:intro.length};
  }};
}
