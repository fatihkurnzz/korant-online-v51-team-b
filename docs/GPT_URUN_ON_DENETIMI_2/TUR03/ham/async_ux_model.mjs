// Exact handler excerpts from pinned ui-destek.js:100-104 and ui-social.js:91-96,192-197.
// Isolated handler harness with stubbed run, DOM, refresh. NOT full module/browser/HTTP.
import assert from 'node:assert/strict';
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
const ACT={}, SP={t:{id:'A'},view:'thread'}, CH={tab:'g',to:null};
const el={value:'ilk mesaj'}, box={scrollTop:0,scrollHeight:1};
let req=deferred(), payload, opened, barKey='',barTab='g'; const S={clan:null};
const $=s=>s==='#chlist'?box:el;
const document={getElementById:()=>el}; const toast=()=>{},peek=()=>{},pull=async()=>{};
const run=async(type,p)=>{payload={type,...p};return req.promise};
ACT.spOpen=({id})=>{opened=id};
ACT.spSay = async () => {
  const r = await run('ticket.say', { id: SP.t.id, text: document.getElementById('sptxt')?.value || '' });
  if (!r) return;
  ACT.spOpen({ id: SP.t.id });
};
ACT.cbSend = async () => {
  const el = $('#cbtext'), text = el.value.trim();
  if (!text || barTab === 'p' || (barTab === 'c' && !S.clan)) return ACT.chatOpen({ tab: barTab });
  const r = await run('chat.send', { ch: barTab, text });
  if (r) { el.value = ''; barKey = ''; if (r.sent === false) toast(r.muted.message); peek(); }
};
ACT.chSend = async () => {
  const el = $('#chtext'); if (!el) return;
  const text = el.value.trim(); if (!text) return;
  const r = await run('chat.send', { ch: CH.tab, to: CH.to, text });
  if (r) { el.value = ''; if (r.sent === false) toast(r.muted.message); await pull(); const l = $('#chlist'); if (l) l.scrollTop = l.scrollHeight; }
};
const pending=ACT.spSay(); SP.t=null; SP.view='list';req.resolve({ok:true}); let error=null;try{await pending}catch(e){error=e.message};assert.equal(payload.id,'A');assert.match(error,/null/);console.log(JSON.stringify({case:'support_reply_back',sentTicket:payload.id,view:SP.view,error,scope:'isolated_handler'}));
req=deferred();SP.t={id:'A'};const p2=ACT.spSay();SP.t={id:'B'};req.resolve({ok:true});await p2;assert.equal(opened,'B');console.log(JSON.stringify({case:'support_reply_switch',sentTicket:payload.id,reopenedTicket:opened,scope:'isolated_handler'}));
for(const name of ['cbSend','chSend']){req=deferred();el.value='ilk mesaj';const p=ACT[name]();el.value='ikinci taslak';req.resolve({sent:true});await p;assert.equal(payload.text,'ilk mesaj');assert.equal(el.value,'');console.log(JSON.stringify({case:'chat_draft_loss',handler:name,sent:payload.text,typedWhilePending:'ikinci taslak',after:el.value,scope:'isolated_handler'}));}
