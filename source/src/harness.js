// =====================================================================
// Learn: a teaching harness (measure → plan → teach → practice)
//
// Margin's own implementation of the teaching theory behind LearnHarness
// (github.com/amosblomqvist/learnharness, AGPL-3.0, by Amos Blomqvist):
// probe where the learner's understanding ends, plan the smallest
// dependency path from what they hold to the goal, then teach one
// reasoning step at a time, checking every step before building on it.
// No LearnHarness code is used. The app's own question generators do the
// measuring, its own lesson material grounds the teaching, and the graph
// of propositions lives in the progress object on this device.
// =====================================================================

const LH_PLAN_SYS=`You plan a teaching session for a first-year University of Waterloo student (MATH 135, MATH 137, CHEM 120, PHYS 121).
You are given their goal, what they already hold, and where their understanding broke down. Reply with the smallest dependency path that carries them from what they hold to the goal: the fewest facts, in the order they must be taught, each resting on something already held or on an earlier node. Leave out anything they already hold. Leave out anything the goal does not need. Do not write the lesson.
Reply with exactly one JSON object and nothing else, no code fences:
{"nodes":[{"title":"one fact or idea, short","why":"why the goal needs it"}],"edges":[["title it rests on","title that follows"]]}
Two to seven nodes. Use the course material's notation, theorem names and constants. Write math in LaTeX between dollar signs ($x^2$, $\\frac{a}{b}$), doubling backslashes inside the JSON (\\frac).`;

const LH_SYS=`You are the teaching agent in Margin, a study app for a first-year University of Waterloo student taking MATH 135 (algebra and proofs), MATH 137 (calculus), CHEM 120 and PHYS 121.

You teach by moving one reasoning step at a time. A step attaches exactly one new fact to something the student already holds, so that it lands as obviously true rather than as another thing to memorise. The session ends when the goal feels obviously true to them — not when it has been covered, recited or named.

Rules:
- One reasoning step per reply. Never a multi-step lecture.
- End every step with exactly one check: a question that only understanding of that step answers. Two to four options, exactly one correct, and options that are wrong for a reason worth seeing.
- A failed check means the step did not land. Re-explain it in a genuinely different way, then check it again. Never build on a failed or unchecked step.
- Do not re-teach what they already hold. Do not narrate the method, number the steps, announce the plan or restate the structure.
- The course material given to you outranks your general knowledge for notation, theorem names and constants. Cite it in brackets as [Lesson: name].
- Write math in LaTeX between dollar signs ($x^2$, $\\frac{a}{b}$), with backslashes doubled inside the JSON ($\\frac{1}{2}$). No headings, no bold.
- Be brief. Every sentence either installs understanding or it is noise.

Reply with exactly one JSON object and nothing else — no code fences, no text outside it:
{"say":"the step, in prose","claim":"the single fact this step established, one sentence","check":{"q":"the check","options":["…","…","…"],"correct":0,"because":"why the right option is right"}}
"correct" is the 0-based index of the right option. When the goal now feels obviously true, reply {"say":"…","done":true} instead. When re-explaining a step that failed, add "repair": true. Escape quotes and newlines so the JSON parses.`;

const lhS0=()=>{const s=S.lh;return s&&typeof s==='object'&&s.phase?s:null};
const lhCourse=()=>REG[S.lh&&S.lh.k]?REG[S.lh.k].course.id:S.course;
function lhErr(e){const c=e&&e.code;
  return c==='no_ai'?'The tutor is not connected. Add an API key above, or open Margin in Claude, then continue.'
   :c==='not_granted'?'Claude access was not allowed, so the lesson cannot continue.'
   :c==='rate_limited'?'Too many requests at once. Wait a moment, then continue.'
   :(e&&e.message)||'Something went wrong talking to the tutor.'}

// ---------- a plain one-of-N question from the app's own generators ----------
function lhPlainQ(k){let q=single(k);for(let i=0;i<8&&(q.sel||q.num||q.multi);i++)q=single(k);return q}

// ---------- session lifecycle ----------
function lhStart(goal){
  const g=String(goal||'').trim();
  if(!g){toast('Say what you want to understand first','x');return}
  let k=TUT.ctx&&TUT.ctx.k&&REG[TUT.ctx.k]?TUT.ctx.k:null;
  if(!k){const h=searchHits(g);if(h.length)k=h[0].n.key}
  if(!k)k=recommended(S.course);
  if(!REG[k]){toast('Pick a course first','x');return}
  S.course=REG[k].course.id;
  const pre=(PRE()[k]||[]).filter(p=>REG[p]&&statusOf(p)!=='mastered').slice(0,2);
  const probe=[...pre,k].map(t=>({k:t,q:lhPlainQ(t),picked:null,ok:null,why:''}));
  S.lh={phase:'measure',goal:g,k,probe,pi:0,plan:null,steps:[],cur:null,msgs:[],added:[],premise:null,busy:false,err:'',at:Date.now()};
  save();go('ask');
}
function lhNew(){S.lh=null;save();go('ask')}
function lhEnd(){const s=lhS0();if(!s)return;TUT.abort&&TUT.abort.abort&&TUT.abort.abort();s.busy=false;s.phase='done';s.cur=null;save();go('ask')}

// ---------- measure ----------
function lhProbe(key){
  const s=lhS0();if(!s||s.phase!=='measure')return;
  const p=s.probe[s.pi];if(!p||p.picked!=null)return;
  p.picked=key;p.ok=key===p.q.answer;
  const w=$('#lhwhy');p.why=w?String(w.value||'').slice(0,400):'';
  try{srsPush(p.k,p.ok);lpRecord(p.q,p.ok,{ms:0,hint:false,hard:false,rt:'lh'})}catch(e){}
  sfx(p.ok?'good':'bad');save();go('ask');
}
function lhNext(){
  const s=lhS0();if(!s||s.phase!=='measure'||s.busy)return;
  const p=s.probe[s.pi];if(p&&p.picked==null){toast('Answer the question first','x');return}
  if(s.pi+1<s.probe.length){s.pi++;save();go('ask');return}
  lhPlan();
}

// ---------- plan ----------
async function lhPlan(){
  const s=lhS0();if(!s||s.busy)return;
  s.phase='plan';s.busy=true;s.plan=null;s.err='';save();go('ask');
  let plan=null;
  try{if(await aiRoute())plan=await lhPlanAsk(s)}catch(e){}
  s.plan=plan||lhPlanLocal(s);s.busy=false;save();go('ask');
}
async function lhPlanAsk(s){
  const n=REG[s.k];
  const held=s.probe.filter(p=>p.ok).map(p=>REG[p.k]&&REG[p.k].name).filter(Boolean);
  const broke=s.probe.filter(p=>p.picked!=null&&!p.ok).map(p=>REG[p.k]&&REG[p.k].name).filter(Boolean);
  const hits=search(lessonIndex(),`${s.goal} ${n?n.name:''}`,3);
  const q=`GOAL: ${s.goal}
${n?`TOPIC: ${n.name} (${n.course.name}, ${n.world.title})`:''}
WHAT THEY ALREADY HOLD (from the probe; omit these from the plan): ${held.join(', ')||'nothing established'}
WHERE THE PROBE BROKE DOWN: ${broke.join(', ')||'no gaps shown'}
THEIR OWN WORDS: ${s.probe.filter(p=>p.why).map(p=>`"${p.why}"`).join(' | ')||'(not given)'}
COURSE MATERIAL (use its notation and names):
${ctxBlock(hits)}
Plan the lesson now, as the JSON object specified.`;
  TUT.abort=new AbortController();
  const txt=await callAI(LH_PLAN_SYS,[{role:'user',content:q}],()=>{},TUT.abort.signal);
  const o=lhParse(txt);
  const nodes=(o&&Array.isArray(o.nodes)?o.nodes:[]).map(x=>({t:String(x&&(x.title||x.t)||'').trim(),why:String(x&&x.why||'').trim()})).filter(x=>x.t).slice(0,7);
  if(!nodes.length)return null;
  const edges=(Array.isArray(o.edges)?o.edges:[]).filter(e=>Array.isArray(e)&&e.length===2).slice(0,12);
  return{nodes,edges,src:'tutor'};
}
function lhPlanLocal(s){
  const held=new Set(s.probe.filter(p=>p.ok).map(p=>p.k));
  const seen=new Set([s.k]),nodes=[];
  const walk=(k,depth)=>{
    for(const p of PRE()[k]||[]){
      if(!REG[p]||seen.has(p))continue;
      seen.add(p);walk(p,depth+1);
      if(!held.has(p)&&statusOf(p)!=='mastered')nodes.push({t:REG[p].name,why:`${REG[k].name} is built on it${statusOf(p)==='weak'?' and it looks weak':''}`});
    }
  };
  walk(s.k,0);
  nodes.push({t:REG[s.k].name,why:'this is the goal'});
  return{nodes:nodes.slice(-7),edges:[],src:'app'};
}

// ---------- teach ----------
function lhBrief(s){
  const n=REG[s.k];
  const held=s.probe.filter(p=>p.ok).map(p=>REG[p.k]&&REG[p.k].name).filter(Boolean);
  const broke=s.probe.filter(p=>p.picked!=null&&!p.ok).map(p=>REG[p.k]&&REG[p.k].name).filter(Boolean);
  const words=s.probe.filter(p=>p.why).map(p=>`${REG[p.k]?REG[p.k].name:p.k}: "${p.why}"`);
  const plan=((s.plan&&s.plan.nodes)||[]).map((x,i)=>`${i+1}. ${x.t}${x.why?' — '+x.why:''}`).join('\n');
  const hits=search(lessonIndex(),`${s.goal} ${n?n.name:''}`,4);
  return `GOAL (what must feel obviously true at the end): ${s.goal}
${n?`TOPIC: ${n.name} (${n.course.name}, ${n.world.title})`:''}
WHAT THEY ALREADY HOLD (do not re-teach these): ${held.join(', ')||'nothing established yet'}
WHERE THE PROBE BROKE DOWN: ${broke.join(', ')||'no gaps shown'}
THEIR OWN WORDS: ${words.join(' | ')||'(not given)'}
PLAN (a map, not a script; never narrate it or turn it into labelled segments):
${plan||'(none)'}
LEARNER PROFILE (from their practice history; estimates, not facts):
${learnerBrief(n?n.course.id:S.course)||'(no practice history yet)'}
COURSE MATERIAL (outranks general knowledge; cite as [Lesson: name]):
${ctxBlock(hits)}
Begin with the first reasoning step.`;
}
function lhMessages(s){
  const out=[{role:'user',content:lhBrief(s)},{role:'assistant',content:'Understood.'}];
  for(const m of (s.msgs||[]).slice(-12))out.push({role:m.role==='user'?'user':'assistant',content:String(m.content||'').slice(0,3000)});
  if(out[out.length-1].role!=='user')out.push({role:'user',content:'Continue with the next reasoning step.'});
  return out;
}
async function lhTeach(){
  const s=lhS0();if(!s||s.busy)return;
  if(s.phase!=='plan')return;
  s.phase='teach';s.cur=null;s.steps=[];s.msgs=[];s.added=[];s.premise=null;s.err='';save();
  lhTurn('Begin. One reasoning step, then a check.');
}
async function lhTurn(cue){
  const s=lhS0();if(!s||s.busy)return;
  if(!(await aiRoute())){s.err='The tutor is not connected. Add an API key above, or open Margin in Claude.';save();go('ask');return}
  if(cue)s.msgs.push({role:'user',content:cue});
  if((s.msgs||[]).length>16)s.msgs=s.msgs.slice(-16);
  s.busy=true;s.err='';save();go('ask');
  TUT.abort=new AbortController();
  try{
    const txt=await callAI(LH_SYS,lhMessages(s),t=>{const el=$('#lhstream');if(el){el.hidden=false;el.innerHTML=md(t)}},TUT.abort.signal);
    s.msgs.push({role:'assistant',content:String(txt||'').slice(0,6000)});
    if(s.cur&&s.cur.check)s.steps.push({say:s.cur.say,claim:s.cur.claim,ok:!!s.cur.ok});
    const cur=lhStep(lhParse(txt),txt);
    s.cur=cur;
    if(cur.done){s.phase='done';if(!s.rewarded){s.rewarded=true;try{addXp(25);checkAch()}catch(e){}}}
    if(!cur.say&&!cur.check&&!cur.claim&&!cur.done)s.err='The tutor sent something unreadable. Try Continue.';
  }catch(e){s.err=lhErr(e)}
  s.busy=false;save();go('ask');
}
function lhContinue(kind){
  const s=lhS0();if(!s||s.busy||s.phase!=='teach')return;
  const c=s.cur;
  if(c&&c.check&&c.picked==null){toast('Answer the check first: teaching never builds on an unchecked step','x');return}
  let cue='Continue with the next reasoning step.';
  if(c&&c.check&&c.picked!=null){
    const ok=!!c.ok;
    cue=`My answer to your check was ${ok?'right':'wrong'}.`+(c.why?` My thinking: ${c.why}`:'')+(ok?' Continue with the next reasoning step.':' That step did not land. Re-explain it a different way, then check it again before building on it.');
  }
  if(kind==='repair')cue=`That step did not land${c&&c.check&&c.picked!=null?`; my answer was "${c.check.options[c.picked]}"`:''}. Re-explain it in a genuinely different way, then check it again. Do not build on it yet.`;
  lhTurn(cue);
}
function lhCheck(i){
  const s=lhS0();if(!s||!s.cur||!s.cur.check||s.cur.picked!=null)return;
  const c=s.cur.check;
  if(!(i>=0&&i<c.options.length))return;
  const w=$('#lhwhy');
  s.cur.why=w?String(w.value||'').slice(0,400):'';
  s.cur.picked=i;s.cur.ok=i===c.correct;
  sfx(s.cur.ok?'good':'bad');
  lhGraphAdd(s,s.cur.ok);
  save();go('ask');
}

// ---------- the knowledge graph ----------
// A proposition joins the graph only when its check was answered. The next held
// step records the one it follows from, so the graph keeps reasoning chains:
// a premise and what was built on it, never an unchecked step in between.
function lhGraphAdd(s,ok){
  const c=s&&s.cur;if(!c)return;
  const claim=strip(c.claim||c.say||'').slice(0,240);
  if(!claim)return;
  S.lhg=S.lhg&&typeof S.lhg==='object'?S.lhg:{props:[]};
  S.lhg.props=Array.isArray(S.lhg.props)?S.lhg.props:[];
  const id='p'+Date.now().toString(36)+Math.floor(Math.random()*46656).toString(36);
  S.lhg.props.push({id,t:claim,k:s.k,from:s.premise?[s.premise]:[],ok:!!ok,at:Date.now()});
  if(S.lhg.props.length>240)S.lhg.props.shift();
  if(ok){s.premise=id;(s.added=s.added||[]).push(id)}
}

// ---------- reply parsing (the model may slip; never crash on it) ----------
function lhParse(text){
  let t=String(text||'').trim();
  if(!t)return null;
  const f=t.match(/```(?:json)?\s*([\s\S]*?)```/);if(f)t=f[1].trim();
  const i=t.indexOf('{'),j=t.lastIndexOf('}');
  if(i<0||j<=i)return null;
  // LaTeX backslashes are repaired first: "\theta" is valid JSON (a tab), so a
  // failed parse never reveals it.
  const raw=t.slice(i,j+1);
  for(const cand of [texFixJson(raw),raw]){
    try{const o=JSON.parse(cand);if(o&&typeof o==='object'&&!Array.isArray(o))return o}catch(e){}
  }
  return null
}
function lhStep(o,raw){
  const out={say:'',claim:'',check:null,done:false,repair:false,picked:null,ok:null,why:''};
  if(!o){out.say=String(raw||'').trim().slice(0,4000);return out}
  out.say=String(o.say||o.text||'').trim();
  out.claim=String(o.claim||'').trim();
  out.done=!!o.done;out.repair=!!o.repair;
  const c=o.check;
  if(c&&typeof c==='object'){
    const opts=(Array.isArray(c.options)?c.options:[]).map(x=>typeof x==='string'?x:String(x&&(x.label||x.text||x.html)||'')).map(x=>x.trim()).filter(Boolean).slice(0,5);
    let ci=-1;
    const cr=c.correct!=null?c.correct:c.answer;
    if(typeof cr==='number')ci=cr;
    else if(typeof cr==='string'){const s=cr.trim();const f=opts.findIndex(x=>x===s);ci=f>=0?f:(/^\d+$/.test(s)?+s:-1)}
    if(opts.length>=2&&ci>=0&&ci<opts.length)out.check={q:String(c.q||c.question||'').trim(),options:opts,correct:ci,because:String(c.because||c.explanation||'').trim()};
  }
  if(!out.say&&!out.check&&!out.claim&&!out.done)out.say=String(raw||'').trim().slice(0,4000);
  return out;
}

// ---------- views ----------
function learnView(){
  const s=lhS0();
  const h=`<div class="lh"><div class="ask-h"><div><h1 class="t-title">Ask</h1><p class="t-sub">Learn works out where your understanding ends, plans the shortest path to your goal, then teaches one reasoning step at a time. Every step is checked before the next is built on it.</p></div></div>
   ${askTabs()}<div id="aiwarn">${!IN_CLAUDE&&!aiCfg()?noKeyHtml():''}</div>${lhPhaseHtml(s)}${lhGraphHtml()}</div>`;
  return h;
}
function lhPhaseHtml(s){
  if(!s||s.phase==='goal')return lhGoalHtml();
  if(s.phase==='measure')return lhMeasureHtml(s);
  if(s.phase==='plan')return lhPlanHtml(s);
  if(s.phase==='done')return lhDoneHtml(s);
  return lhTeachHtml(s);
}
function lhGoalHtml(){
  const k=TUT.ctx&&TUT.ctx.k&&REG[TUT.ctx.k]?TUT.ctx.k:null;
  return `<div class="sec" style="margin-top:0"><div class="sec-h"><h2 class="t-sec">What do you want to understand?</h2><span class="link">Goal, not topic</span></div>
   <p class="t-sub" style="margin:0 0 12px">One thing you want to feel obviously true by the end. Margin measures where you stand, plans the path, and teaches it.</p>
   ${k?`<div class="ctxchip">${markEl(k)}<span>About <b>${REG[k].name}</b></span></div>`:''}
   <label class="t-label" for="lhgoal">Your goal</label>
   <textarea id="lhgoal" class="lhgoal" placeholder="e.g. Why does Bézout's lemma make the modular inverse exist?"></textarea>
   <div class="stack" style="margin-top:12px"><button class="btn btn-primary btn-lg btn-block" data-act="lhstart">${ic('bolt',17)} Work out the path</button></div>
   ${(S.lhg&&S.lhg.props&&S.lhg.props.length)?`<p class="t-sub" style="font-size:12px;margin-top:10px">${S.lhg.props.length} proposition${S.lhg.props.length===1?'':'s'} already in your knowledge graph.</p>`:''}</div>`;
}
function lhMeasureHtml(s){
  const p=s.probe[s.pi];
  if(!p)return lhGoalHtml();
  const answered=p.picked!=null;
  const last=s.pi+1>=s.probe.length;
  return `<div class="sec" style="margin-top:0"><div class="sec-h"><h2 class="t-sec">Measure</h2><span class="link">Question ${s.pi+1} of ${s.probe.length}</span></div>
   <p class="t-sub" style="margin:0 0 12px">Before teaching anything, these find where your understanding ends. Just answer; a wrong answer is information.</p>
   <div class="qmeta">${markEl(p.k)}<span><span style="color:var(--ink);font-weight:500">${REG[p.k].name}</span><br>${REG[p.k].course.name}, ${esc(REG[p.k].world.title)}</span></div>
   <div class="prompt">${p.q.prompt}</div>
   ${answered&&p.why?`<div class="tnote" style="margin-top:10px;font-size:13px">You said: ${esc(p.why)}</div>`:`<textarea class="lh-why" id="lhwhy" placeholder="How are you thinking about it? (optional, and useful)"></textarea>`}
   <div class="opts" role="group" aria-label="Answers">${p.q.options.map((o,i)=>{
     const cls=!answered?'':(o.key===p.q.answer?'right':o.key===p.picked?'wrong':'dim');
     return `<button class="opt ${cls}" data-act="lhprobe" data-k="${o.key}" ${answered?'disabled':''}>${i<9?`<span class="kbd k">${i+1}</span>`:''}<span>${o.html}</span>${answered&&o.key===p.q.answer?`<span class="ic">${ic('check',18,2)}</span>`:''}</button>`}).join('')}</div>
   ${answered?`<div class="card3d" style="margin-top:14px"><div class="fb">${ic(p.ok?'check':'x',16,2.4)}<span>${p.ok?'Right':'Not quite'}${last?'. This is where the lesson starts.':'.'}</span></div>
     ${(p.q.steps||[]).length?`<ol class="steps">${p.q.steps.filter(Boolean).map(t=>`<li>${t}</li>`).join('')}</ol>`:''}</div>
     <div class="gbtns2"><button class="btn btn-primary" data-act="lhnext">${last?'Plan the lesson':'Next question'}</button></div>`
    :`<p class="t-sub" style="font-size:12px;margin-top:12px">Pick an answer to continue.</p>`}
   ${s.err?`<p class="xerr">${esc(s.err)}</p>`:''}</div>`;
}
function lhPlanHtml(s){
  if(s.busy||!s.plan)return `<div class="sec" style="margin-top:0"><div class="sec-h"><h2 class="t-sec">Plan</h2><span class="link">Working out the path</span></div><p class="t-sub"><span class="typing">Choosing the fewest steps from what you hold to the goal…</span></p></div>`;
  const P=s.plan.nodes;
  return `<div class="sec lh-plan" style="margin-top:0"><div class="sec-h"><h2 class="t-sec">Plan</h2><span class="link">${P.length} step${P.length===1?'':'s'}${s.plan.src==='app'?', from your prerequisite map':''}</span></div>
   <p class="t-sub" style="margin:0 0 12px">This is the map, not the lesson: the facts between where you are and your goal, in the order they have to come. Nothing you already hold is repeated, and nothing off the path is taught.</p>
   <div class="group">${P.map((x,i)=>`<div class="row"><span class="mark sm num">${i+1}</span><span class="main-t"><span class="t">${texEsc(x.t)}</span><span class="s">${texEsc(x.why||'')}</span></span></div>`).join('')}</div>
   <div class="stack" style="margin-top:16px"><button class="btn btn-primary btn-lg btn-block" data-act="lhteach">Start teaching</button><button class="btn btn-ghost btn-block" data-act="lhnew">Start over</button></div>
   ${s.err?`<p class="xerr">${esc(s.err)}</p>`:''}</div>`;
}
function lhTeachHtml(s){
  const steps=(s.steps||[]).map(st=>`<div class="lh-step">${st.say?`<div class="lh-say">${md(st.say)}</div>`:''}${st.claim?`<div class="lh-claim">${texEsc(st.claim)}</div>`:''}</div>`).join('');
  const c=s.cur;
  let cur='';
  if(s.busy)cur=`<div class="lh-step"><div class="lh-say"><span class="typing">Thinking…</span></div><div id="lhstream" hidden></div></div>`;
  else if(c){
    const answered=c.check&&c.picked!=null;
    cur=`<div class="lh-step">${c.say?`<div class="lh-say">${md(c.say)}</div>`:''}${c.claim?`<div class="lh-claim">${esc(c.claim)}</div>`:''}
     ${c.check?`<div class="lh-chk"><div class="t-label">Check this step</div><div class="prompt" style="font-size:16px;margin-top:6px">${md(c.check.q)}</div>
      <div class="opts" style="margin-top:12px">${c.check.options.map((o,i)=>{
        const cls=!answered?'':(i===c.check.correct?'right':i===c.picked?'wrong':'dim');
        return `<button class="opt ${cls}" data-act="lhcheck" data-id="${i}" ${answered?'disabled':''}><span class="kbd k">${i+1}</span><span>${texEsc(o)}</span>${answered&&i===c.check.correct?`<span class="ic">${ic('check',18,2)}</span>`:''}</button>`}).join('')}</div>
      ${answered?`<div class="fb-note" style="margin-top:10px">${c.ok?'Right. ':'Not quite. '}${c.check.because?md(c.check.because):''}</div>`
       :`<textarea class="lh-why" id="lhwhy" placeholder="Your thinking, in your own words (optional)"></textarea>`}</div>`:''}</div>`;
  }
  const c2=s.cur;
  let acts='';
  if(s.busy)acts='';
  else if(c2&&c2.check&&c2.picked==null)acts=`<p class="t-sub" style="font-size:12px;margin-top:12px">Answer the check above. Teaching never builds on an unchecked step.</p>`;
  else acts=`<div class="gbtns2"><button class="btn btn-primary" data-act="lhgo" data-id="next">Continue</button>${c2&&c2.check&&c2.picked!=null&&!c2.ok?`<button class="btn btn-secondary" data-act="lhgo" data-id="repair">Explain it another way</button>`:''}</div>`;
  return `<div class="sec" style="margin-top:0"><div class="sec-h"><h2 class="t-sec">${esc(String(s.goal).slice(0,80))}</h2><button class="link" data-act="lhend">End</button></div>
   <p class="t-sub" style="margin:0 0 4px">${REG[s.k]?esc(REG[s.k].name)+', '+esc(REG[s.k].course.name):''}${(s.steps||[]).length?` · ${s.steps.length} step${s.steps.length===1?'':'s'} built`:''}</p>
   ${s.err?`<p class="xerr" role="alert">${esc(s.err)}</p>`:''}
   ${steps}${cur}${acts}</div>`;
}
function lhDoneHtml(s){
  const ids=new Set(s.added||[]);
  const mine=((S.lhg&&S.lhg.props)||[]).filter(p=>ids.has(p.id));
  return `<div class="sec" style="margin-top:0"><div class="sec-h"><h2 class="t-sec">Session done</h2><span class="link">${(s.steps||[]).length} step${(s.steps||[]).length===1?'':'s'} taught</span></div>
   <div class="gcard"><div class="t-label">The goal</div><div class="lh-say" style="margin-top:4px">${esc(String(s.goal).slice(0,240))}</div>
   ${s.cur&&s.cur.say?`<div class="lh-say" style="margin-top:12px">${md(s.cur.say)}</div>`:''}</div>
   ${mine.length?`<div class="sec"><div class="sec-h"><h2 class="t-sec">Added to your graph</h2><span class="link">${mine.length} proposition${mine.length===1?'':'s'}</span></div><div class="group">${mine.map(p=>`<div class="row"><span class="mark sm">${ic('seal',16)}</span><span class="main-t"><span class="t" style="white-space:normal;font-weight:400;line-height:1.5">${esc(p.t)}</span>${p.from.length?`<span class="s">Follows from ${esc((S.lhg.props.find(x=>x.id===p.from[0])||{}).t||'an earlier step')}</span>`:''}</span></div>`).join('')}</div></div>`:''}
   <div class="stack" style="margin-top:16px">${REG[s.k]?`<button class="btn btn-primary btn-lg btn-block" data-act="start" data-type="node" data-id="${s.k}">Practise ${esc(REG[s.k].name)}</button>`:''}<button class="btn btn-secondary btn-block" data-act="lhnew">Learn something else</button></div>
   <p class="t-sub" style="font-size:12px;margin-top:10px">Practice is separate from teaching on purpose: it is retrieval under exam conditions, drawn from the same topics.</p></div>`;
}
function lhGraphHtml(){
  const all=(S.lhg&&Array.isArray(S.lhg.props))?S.lhg.props:[];
  if(!all.length)return '';
  const ps=all.slice(-10).reverse();
  const held=all.filter(p=>p.ok).length;
  return `<div class="sec"><div class="sec-h"><h2 class="t-sec">Knowledge graph</h2><span class="link">${held} held of ${all.length}</span></div>
   <p class="t-sub" style="margin:0 0 10px">Propositions the teaching established, each with the step it follows from. An estimate of what you have built, not a score.</p>
   <div class="group">${ps.map(p=>{const from=p.from&&p.from.length?all.find(x=>x.id===p.from[0]):null;return `<div class="row"><span class="mark sm">${p.ok?ic('check',15,2.4):ic('half',15)}</span><span class="main-t"><span class="t" style="white-space:normal;font-weight:400;line-height:1.5">${esc(p.t)}</span><span class="s">${REG[p.k]?esc(REG[p.k].name):''}${from?` · follows from: ${esc(String(from.t).slice(0,70))}`:''}${p.ok?'':' · check failed, not held'}</span></span></div>`}).join('')}</div>
   ${all.length>ps.length?`<p class="t-sub" style="font-size:12px">Showing the latest ${ps.length} of ${all.length}.</p>`:''}</div>`;
}
