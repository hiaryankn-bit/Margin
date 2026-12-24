;(() => {
// Original vector artwork. Seeded geometry keeps the landscape steady on redraw.
function valley() {
  let seed = 1234;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pine = (x,y,h,color) => {
    let d = 'M0 0';
    for (const side of [1,-1]) {
      d += 'M0 0';
      for (let i=1;i<=13;i++) {
        const t=i/14;
        d += 'L'+(side*t*(12+9*rnd())).toFixed(1)+' '+(t*96).toFixed(1)+'l'+(-side*t*10).toFixed(1)+' -3';
      }
      d+='L0 91Z';
    }
    return `<path fill="${color}" transform="translate(${x} ${y-h}) scale(${h/100})" d="${d}M-1.5 28h3v74h-3Z"/>`;
  };
  function ridge(pts,fill,rough,trees) {
    let d='', forest='';
    for(let i=1;i<pts.length;i++) {
      const [x0,y0]=pts[i-1],[x1,y1]=pts[i];
      for(let x=x0;x<x1;x+=2) {
        const y=Math.round(y0+(y1-y0)*(x-x0)/(x1-x0)+rough*(rnd()-.5+Math.sin(x*.17)*.45+Math.sin(x*.66)*.18));
        d+=(d?'L':'M')+x+' '+y;
        if(trees && rnd()>.33) forest+=pine(x,y+2,Math.round(trees*(.25+.85*rnd())),fill);
      }
    }
    return `<path fill="${fill}" d="${d}V260H${pts[0][0]}Z"/>`+forest;
  }
  return `<svg class="valley" aria-hidden="true" viewBox="0 0 660 250" preserveAspectRatio="xMaxYMid slice">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#bab9f4"/><stop offset=".54" stop-color="#f9d7ce"/><stop offset="1" stop-color="#a9acf1"/></linearGradient>
      <linearGradient id="haze"><stop stop-color="var(--mist)"/><stop offset=".27" stop-color="var(--mist)" stop-opacity=".97"/><stop offset=".7" stop-color="var(--mist)" stop-opacity="0"/></linearGradient>
      <filter id="paper"><feTurbulence baseFrequency=".76" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <path fill="url(#sky)" d="M0 0H660V250H0Z"/>
    <g class="night-stars" fill="white">${Array.from({length:68},(_,i)=>`<circle cx="${250+i*137%410}" cy="${i*59%111}" r="${.35+i%4*.25}"/>`).join("")}</g>
    <circle class="v-sun" fill="#fff4d4" cx="500" cy="87" r="35"/>
    <path fill="#fff" opacity=".38" d="M336 64l106-2-27 3zm153 28 136-3-41 4H462zm3-12-81 3h-91l52-4zM610 32l50-3v4h-80z"/>
    <g class="v-r1">${ridge([[0,130],[260,94],[340,125],[408,99],[458,134],[505,113],[526,117],[586,75],[623,102],[664,71]],'#b4a9d7',4)}</g>
    <g class="v-r2">${ridge([[0,160],[300,145],[384,114],[463,150],[561,112],[578,120],[644,85],[664,88]],'#918aca',4)}</g>
    <g class="v-r3">${ridge([[0,180],[255,112],[295,129],[359,138],[429,170],[552,147],[620,108],[664,100]],'#7370b9',3)}</g>
    <path class="v-water" fill="#cdc5ee" d="M0 171H660V250H0Z"/>
    <path class="v-glint" fill="#fff2d9" opacity=".8" d="M380 173l130 1-55 2h-55l21-2zm64 9 120 1-105 2zm-42 12 65-2 35 2z"/>
    <g class="v-r4">${ridge([[0,128],[270,134],[365,163],[396,179],[425,184],[463,189],[342,218]],'#59569c',2,10)}</g>
    <g class="v-r5">${ridge([[408,225],[496,198],[538,178],[568,176],[617,143],[666,119]],'#484486',3,15)}</g>
    <g class="v-r6">${ridge([[0,216],[269,183],[335,203],[358,220],[452,246],[480,251]],'#353471',3,17)}</g>
    <g class="v-r7">${ridge([[402,254],[512,220],[568,212],[667,169]],'#2d295e',2,24)}</g>
    <g class="v-pines">${[[552,230,53],[575,221,76],[595,217,48],[608,223,111],[637,206,140],[660,213,100],[327,226,57],[349,239,91],[365,248,54]].map(a=>pine(...a,'#282554')).join('')}</g>
    <path class="v-birds" fill="none" stroke="#494167" stroke-linecap="round" stroke-width="1.6" d="M411 60q6-1 9 4 2-6 9-7m-34-12q5 0 7 3 2-5 6-5m33 0q4 0 6 3 2-5 7-5"/>
    <path filter="url(#paper)" opacity=".15" d="M0 0H660V250H0Z"/>
    <path fill="url(#haze)" d="M0 0H660V250H0Z"/>
  </svg>`;
}
function subjectArt(id) {
  const lines=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const motifs={
    m135:()=>lines(32,i=>`<ellipse rx="78" ry="33" transform="rotate(${i*5.625})"/>`),
    m137:()=>lines(25,i=>`<path d="M-145 ${30+i*2} Q-81 ${15-i*7} -15 ${i*4-30} T136 ${-85+i*3}"/>`),
    chem:()=>lines(6,i=>`<g transform="rotate(${60*i}) translate(36 -21)"><path d="M-36-21V21L0 42 36 21V-21L0-42Z"/><circle cx="36" cy="21" r="7" fill="currentColor"/><circle cy="-42" r="4" fill="currentColor"/></g>`),
    phys:()=>lines(13,i=>`<ellipse rx="${96-i*4}" ry="${24+i*2}" transform="rotate(${i*8-65})"/>`)+ '<circle r="9" fill="currentColor"/><circle cx="43" cy="-58" r="5" fill="currentColor"/>'
  };
  return `<svg class="motif" viewBox="-110 -90 220 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${id==='chem'?1.5:1}">${(motifs[id]||motifs.m135)()}</svg>`;
}
// Keep the Phase 5 routes and actions available behind the new entry points.
const original = {shell, go, viewCourses, viewToday};
const titles={m135:'Algebra',m137:'Calculus I',chem:'Chemistry',phys:'Mechanics'};
const subject = id => titles[id] || CREG[id].full || CREG[id].name;
const tint = id => `style="--tone:var(--tone-${id},var(--violet))"`;
const logo = `<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" fill="var(--violet)"><path d="M2 25V8l7-4v18zm10 2V8l7-4v19zm10 1V9l7-4v19z"/></svg>`;
const iconPath = {
  moon:'M20.7 15A9 9 0 0 1 9 3.3 9 9 0 1 0 20.7 15Z',
  panel:'M3 5Q3 3 5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19ZM9 3V21',
  arrow:'M4 12H20M13 5L20 12 13 19',
  dots:'M4 12h.4m7.4 0h.4m7.4 0h.4',
  calendar:'M4 5h16v16H4ZM8 3v4M16 3v4M4 10h16M8 14h2m4 0h2m-8 3h2',
  tune:'M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8zm4 10h4v4h-4z',
  sparkle:'M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM18 2v6m-3-3h6'
};
function glyph(name,size=18) {
  if(!iconPath[name]) return ic(name,size);
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='dots'?3:1.7}" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPath[name]}"/></svg>`;
}
let overviewRequested=false, detail=false, extended=false, timerHandle;
const action = (key,label,icon) => `<button class="ui-icon" data-ui="${key}" title="${label}" aria-label="${label}">${glyph(icon,19)}</button>`;
function courseDot(id) {
  return `<i class="ui-dot" ${tint(id)}></i>`;
}
shell = function() {
  original.shell();
  $('#side').innerHTML=`<button class="ui-logo" data-act="nav" data-id="today">${logo}Margin</button>
    ${NAV.map(([id,label,icon])=>`<button class="nav" data-act="nav" data-id="${id}" ${VIEW.name===id?'aria-current="page"':''}>${glyph(id==='ask'?'sparkle':icon,19)}${label}</button>`).join('')}
    <div class="ui-group">My courses<button data-act="ccmanage" aria-label="Manage courses">${ic('plus',16)}</button></div>
    ${myCourses().map(c=>`<button class="nav ui-short" data-act="course" data-id="${c.id}" ${detail&&VIEW.name==='courses'&&S.course===c.id?'aria-current="page"':''}>${courseDot(c.id)}${esc(c.name)}</button>`).join('')}
    <div class="ui-foot"><button class="nav" data-act="settings">${ic('settings',19)}Settings</button>
    <button class="ui-user" data-act="level"><b>${esc((S.name||'S')[0])}</b><span>${esc(S.name||'Student')}<small>Level ${lvlInfo(S.xp).n}</small></span>${ic('chev',16)}</button></div>`;
};
go = function(name) {
  clearInterval(timerHandle);
  if(name!=='today' && name!=='courses') document.body.classList.remove('ui-hidden');
  detail=name==='courses' && !overviewRequested;
  overviewRequested=false;
  if(name!=='today') extended=false;
  original.go(name);
  if (name==='today' && $('#ui-time') && Number($('#ui-time').dataset.end)>Date.now()) timerHandle=setInterval(()=>{
    const el=$('#ui-time');
    if(!el) return clearInterval(timerHandle);
    if(Number(el.dataset.end)<=Date.now()) return go('today');
    el.textContent = Math.ceil((Number(el.dataset.end)-Date.now())/60000)+' min left';
  },10000);
};
function barTitle(label) {
  const dark=DARK_THEMES.includes(S.appearance);
  return `<div class="ui-header">
    <button class="ui-collapse" data-ui="collapse" aria-label="Toggle sidebar">${glyph('panel')}</button>
    <button class="ui-logo" data-act="nav" data-id="today">${logo}Margin</button>
    <span class="ui-crumb">${label}</span>
    <button class="ui-search" data-ui="search" aria-label="Search topics">${ic('search',17)} <span>Search topics</span><kbd>⌘ K</kbd></button>
    ${action('theme',dark?'Use light theme':'Use dark theme',dark?'today':'moon')}
    <button class="ui-icon mob-only" data-act="settings" aria-label="Settings">${ic('settings',19)}</button>
    </div>`;
}
function feature(m,item) {
  const time=m?.deadline, expired=time&&time<=Date.now(), marking=m?.wstage && m.wstage!=='write';
  // A student with no history has nothing completed, so don't tell them the plan is done.
  const fresh=!m && !item && !(S.xp>0) && !Object.keys(S.srs||{}).length && Object.values(S.hist||{}).every(d=>!(d&&d.q>0));
  const status = marking?'Marking':expired?'Time up':m?'In progress':item?'Up next':fresh?'Getting started':'All clear';
  const course=m?.sp.cid || (item && REG[item.k].course.id);
  const title=m?m.sp.title:item?REG[item.k].name:fresh?'Start your first topic':'Plan complete';
  const body=m?`${(m.log||[]).length} of ${m.base} answered <span>·</span> ${marking?'Written section':expired?'Time is up':time?`<span id="ui-time" data-end="${time}">${Math.ceil((time-Date.now())/60000)} min left</span>`:'Untimed'}`:
    item?`${KIND_LBL[item.kind]} · ${item.min} min`:fresh?'Import your LEARN dates so Margin can plan around them, or pick a topic.':'Explore courses or come back tomorrow.';
  const run=m?'data-act="mockresume"':item?planAction(item):'data-act="nav" data-id="courses"';
  return `<section class="ui-feature">${valley()}<div class="ui-copy">
     <div class="ui-kicker"><i></i>${status}${course?' &nbsp; · &nbsp; '+esc(CREG[course].name):''}</div>
     <h2>${esc(title)}</h2><p>${body}</p>
     <div class="ui-ctas"><button class="ui-primary" ${run}>${m?marking?'Continue marking':expired?'Open exam':'Resume exam':item?'Start studying':fresh?'Pick a topic':'View courses'} ${glyph('arrow')}</button>
     ${fresh&&!(S.uni)?'<button class="ui-secondary" data-uni="open">Connect university</button>':''}</div>
    </div>${m?action('options','Exam options','dots'):''}</section>`;
}
const planAction = i=>`data-act="plango" data-id="${i.k}" data-t="${i.kind}"`;
function planList(plan) {
  const {items,remaining,budget,spent}=plan;
  return `<section class="ui-card ui-plan"><div class="ui-head"><h2>Today’s plan</h2>
    <button data-ui="budget" aria-label="Change daily time goal">${ic('clock',16)} ${remaining} min left ${ic('down',15)}</button></div>
    <div class="ui-track" role="progressbar" aria-label="Minutes studied" aria-valuemin="0" aria-valuemax="${budget}" aria-valuenow="${Math.min(spent,budget)}"><i style="width:${Math.min(100,100*spent/(budget||1))}%"></i></div>
    <div class="ui-sub">${spent} of ${budget} min studied</div>
    ${items.map(i=>{
      const n=REG[i.k],id=n.course.id;
      return `<button class="ui-task" ${tint(id)} ${planAction(i)}>
       <span class="ui-taskbody"><strong>${esc(n.name)}</strong><small>${esc(n.course.name)} <span>·</span> ${KIND_LBL[i.kind]}</small></span>
       <span class="ui-duration">${i.min} min</span>${ic('chev',16)}</button>`;
    }).join('')||'<p class="ui-sub">Nothing else scheduled today.</p>'}
    ${typeof mistakeQueue==='function' && mistakeQueue(S.course).waiting.length ? '<p class="ui-sub">Corrected mistakes awaiting recheck</p>':''}
    <button class="ui-more" data-ui="extended">All study tools ${glyph('arrow',16)}</button></section>`;
}
function activity() {
  const values=Array.from({length:7},(_,i)=>{const day=dayOffset(i-6);return [day,Math.round((S.hist[dayStr(day)]?.ms||0)/60000)]});
  const sum=values.reduce((s,v)=>s+v[1],0), peak=Math.max(...values.map(v=>v[1]),60);
  return `<section class="ui-card ui-activity"><div class="ui-head"><h2>Study activity</h2><button data-act="nav" data-id="stats" aria-label="View statistics">${ic('chev',18)}</button></div>
    <div class="ui-time">${Math.floor(sum/60)}h ${sum%60}m <span>Last 7 days</span></div>
    <div class="ui-chart">${values.map(([d,v],i)=>`<div title="${v} minutes"><span class="sr">${d.toLocaleDateString('en',{weekday:'long'})}, ${v} minutes</span><i style="height:${Math.max(2,Math.round(87*v/peak))}px"></i><span aria-hidden="true">${d.toLocaleDateString('en',{weekday:'short'})}</span></div>`).join('')}</div></section>`;
}
function notebookCard() {
  const n=(S.mistakes||[]).length;
  if(!n) return '';
  const counts={};
  for(const m of S.mistakes) counts[m.nk]=(counts[m.nk]||0)+1;
  const top=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
  return `<section class="ui-card"><div class="ui-head"><h2>Mistake notebook</h2><button data-uni="notebook" aria-label="Open mistake notebook">${ic('chev',18)}</button></div>
   <p class="ui-sub">${n} saved mistake${n===1?'':'s'}${top&&REG[top[0]]?`. Most often: ${esc(REG[top[0]].name)} (${top[1]})`:''}.</p>
   <button class="ui-more" data-uni="notebook">Open notebook ${glyph('arrow',16)}</button></section>`;
}
function countdownCard() {
  if(typeof examCountdown!=='function') return '';
  const e=upcoming().find(x=>daysUntil(x.date)<=60);
  const P=e&&examCountdown(e);
  if(!P||!P.total) return '';
  const now=P.days[0], pips=P.days.slice(0,14);
  const dropped=P.days.length>pips.length;
  if(dropped) pips[pips.length-1]=P.days[P.days.length-1];
  const startAttrs=now.kind==='learn'||now.kind==='mixed'
    ? `data-act="start" data-type="node" data-id="${esc(now.keys[0])}"`
    : `data-act="start" data-type="exam" data-id="${esc(e.id)}"`;
  const headline=P.dl===0?'Exam today':P.dl===1?'1 day left':`${P.dl} days left`;
  const missed=typeof missedStudyDays==='function'&&!studiedOn(dayStr())?missedStudyDays(e):[];
  const canNotify='Notification' in window&&Notification.permission==='default';
  const alert=missed.length?`<div class="cd-missed" role="status"><span><b>You missed ${esc(missedLabel(missed))}</b><small>Its topics are now spread over the ${P.dl} day${P.dl===1?'':'s'} left. A session today catches you up.</small></span>
     <span class="cd-missed-acts"><button class="cd-go" ${startAttrs}>Catch up ${ic('chev',16)}</button><button class="cd-dismiss" data-ui="cdack" data-id="${esc(e.id)}">Dismiss</button></span></div>`:'';
  return `<section class="ui-card ui-countdown" ${tint(e.course)}><div class="ui-head"><h2>Exam countdown</h2><button data-act="guide" data-id="${esc(e.id)}" aria-label="Open the full countdown plan">${ic('chev',18)}</button></div>
   <div class="cd-top"><span class="cd-big">${headline}</span><small>${courseDot(e.course)}${esc(e.title)}</small></div>${alert}
   <div class="cd-ready"><div class="cd-bar" role="progressbar" aria-label="Topics ready" aria-valuemin="0" aria-valuemax="${P.total}" aria-valuenow="${P.ready}"><i style="width:${Math.round(P.ready*100/P.total)}%"></i></div><small>${P.ready} of ${P.total} topics ready</small></div>
   <ol class="cd-pips" aria-label="Days until the exam">${pips.map((d,i)=>{
     const dt=dayOffset(d.off);
     return `${dropped&&i===pips.length-1?'<li class="cd-gap" aria-hidden="true">…</li>':''}<li class="cd-pip cd-${d.kind}${d.off===0?' cd-now':''}" title="${dt.toLocaleDateString('en',{weekday:'long',month:'short',day:'numeric'})}: ${COUNTDOWN_LBL[d.kind]}"><i></i><span>${dt.toLocaleDateString('en',{weekday:'narrow'})}</span></li>`;
   }).join('')}</ol>
   <div class="cd-today"><span><b>Today: ${COUNTDOWN_LBL[now.kind]}</b>${now.keys.length?`<small>${now.keys.map(k=>esc(REG[k].name)).join(', ')}</small>`:''}</span>
   <button class="cd-go" ${startAttrs}>Start ${ic('chev',16)}</button></div>
   ${canNotify?'<button class="cd-notify" data-ui="cdnotify">Remind me if I miss a study day</button>':''}
   <button class="ui-more" data-act="guide" data-id="${esc(e.id)}">Full countdown plan ${glyph('arrow',16)}</button></section>`;
}
function datesPanel() {
  return `<section class="ui-card ui-exams"><div class="ui-head"><h2>Upcoming exams</h2>
   <button data-act="exams" aria-label="Manage exams">${ic('plus',19)}</button></div>
   ${upcoming().slice(0,4).map(e=>{
     const day=daysUntil(e.date), d=dayOffset(day);
     return `<button class="ui-exam" data-act="guide" data-id="${esc(e.id)}" ${tint(e.course)}>
      <span class="ui-date">${d.toLocaleDateString('en',{month:'short'})}<b>${d.getDate()}</b></span>
      <span class="ui-taskbody"><strong>${esc(e.title)}</strong><small>${courseDot(e.course)}${esc(CREG[e.course]?.name||'Exam')} · ${day===0?'Today':day===1?'Tomorrow':day+' days'}</small></span></button>`;
   }).join('')||'<button class="ui-more" data-act="exams">Add an exam</button>'}</section>`;
}
viewToday = function() {
  if(extended) return '<button class="ui-back" data-ui="extended">'+ic('back')+' Today</button>'+original.viewToday();
  const plan=planToday(), m=mockSaved();
  // Older builds return only the daily target and proposed tasks.
  if(plan.remaining == null){
    plan.spent=Math.max(0,Math.ceil((hist().ms||0)/60000));
    plan.remaining=Math.max(0,plan.budget-plan.spent);
    const next=plan.items.find(i=>!i.done && myCourseIds().includes(REG[i.k].course.id));
    let left=plan.remaining;
    plan.items=plan.items.filter(item=>{
      if(item.done || !myCourseIds().includes(REG[item.k].course.id) || item.min>left) return false;
      left-=item.min;
      return true;
    });
    if(next && !plan.items.length && left>0) plan.items=[{...next,min:left}];
  }
  return `<div class="ui-wrap">${barTitle('Today')}<div class="ui-inner">
    <div class="ui-intro"><div><p>${new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>
    <h1>${greet()}${S.name?', <em>'+esc(S.name)+'</em>':''}</h1></div>
    ${liveStreak()>0?`<button class="ui-streak" data-act="level">${ic('flame',18,1.9)} ${liveStreak()}<span>-day streak</span></button>`:''}</div>
    ${feature(m,plan.items[0])}<div class="ui-layout"><div class="ui-column">${planList(plan)}${notebookCard()}</div>
     <aside class="ui-column">${countdownCard()}${activity()}${datesPanel()}${typeof uniCardHtml==='function'?uniCardHtml():''}</aside></div></div></div>`;
};
viewCourses = function() {
  if(detail) return '<button class="ui-back" data-ui="overview">'+ic('back')+' All courses</button>'+original.viewCourses();
  return `<div class="ui-wrap">${barTitle('Courses')}<div class="ui-inner">
    <div class="ui-intro"><div><p>Study library</p><h1>My <em>courses</em></h1></div>
    <button class="ui-manage" data-act="ccmanage">${ic('plus',17)} Manage<span> courses</span></button></div>
    <div class="ui-grid">${myCourses().map(c=>{
      const nodes=allNodes(c.id), due=nodes.filter(n=>isDue(n.key)).length,
        started=nodes.filter(n=>S.srs[n.key]?.h?.length).length;
      return `<button class="ui-course" data-act="course" data-id="${c.id}" ${tint(c.id)}>
        <span class="ui-cover">${subjectArt(c.id)}<span>${esc(c.name)}</span><strong>${esc(subject(c.id))}</strong></span>
        <span class="ui-details"><span>${started} of ${nodes.length} topics started</span><b>${due?due+' due':'Up to date'}</b>${ic('chev',16)}</span>
        <span class="ui-track"><i style="width:${started*100/(nodes.length||1)}%"></i></span></button>`;
    }).join('')}</div></div></div>`;
};
function uiModal(title,body){
  modal(`<div class="box-h"><h2 class="t-title">${title}</h2><button class="icon-btn" data-act="close" aria-label="Close">${ic('x')}</button></div>${body}`);
}
function uiSearch(){
  uiModal('Search topics','<input id="ui-query" class="textin" placeholder="Try limits or vectors" aria-label="Search topics"><div id="ui-results" aria-live="polite"></div>');
  const input=$('#ui-query');
  input.oninput=()=>{
    const hits=searchHits(input.value);
    $('#ui-results').innerHTML = hits.map(({n,c})=>`<button class="row" data-ui="hit" data-id="${n.key}">${courseDot(c.id)}<span class="main-t"><span class="t">${esc(n.name)}</span><span class="s">${esc(c.name)}</span></span>${ic('chev')}</button>`).join('') || (input.value.trim().length>1?'<p>No matching topics.</p>':'');
  };
  input.onkeydown=e=>{if(e.key==='Enter') $('#ui-results button')?.click()};
  input.focus();
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&VIEW.main&&!$('#modal.show')){
    e.preventDefault();uiSearch();
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b) return;
  const {act,id,ui}=b.dataset;
  if(act==='nav') {overviewRequested=id==='courses';extended=false}
  if(act==='course') detail=true;
  if(act==='ccmanage') detail=true;
  if(act==='nav'||act==='course')document.body.classList.remove('ui-hidden');
  switch(ui){
    case 'collapse':document.body.classList.toggle('ui-hidden');break;
    case 'theme':
      S.appearance=DARK_THEMES.includes(S.appearance)?'paper':'night';
      overviewRequested=VIEW.name==='courses'&&!detail;save();go(VIEW.name);$('[data-ui=theme]').focus({preventScroll:true});break;
    case 'search':uiSearch();break;
    case 'hit':closeModal(true);S.course=REG[id].course.id;detail=true;go('courses');openNode(id);break;
    case 'budget':
      uiModal('Daily study goal',`<div class="group">${[20,30,45,60,90,120].map(n=>`<button class="row" data-ui="set" data-id="${n}">${n} minutes ${n===S.dailyMin?ic('check'):''}</button>`).join('')}</div>`);break;
    case 'set':S.dailyMin=Number(id);save();go('today');break;
    case 'options':uiModal('Saved exam',mockResumeHtml());break;
    case 'overview':overviewRequested=true;go('courses');break;
    case 'extended':extended=!extended;go('today');break;
    case 'cdack':{
      const ex=(S.exams||[]).find(x=>x.id===id);
      if(ex){countdownTrack(ex).ack=dayStr(dayOffset(-1));save();}
      go('today');break;
    }
    case 'cdnotify':cdEnableReminders();break;
  }
},true);

})();
