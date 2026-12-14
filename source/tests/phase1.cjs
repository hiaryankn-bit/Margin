// Run after build_pwa.py with jsdom 26 available. Uses a disposable offline DOM.
const {JSDOM}=require("jsdom"),assert=require('node:assert/strict');
const dom=new JSDOM(require("fs").readFileSync(require("path").resolve(__dirname,"../../index.html"),"utf8"),{url:"https://example.invalid",runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false,addEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.fetch=async()=>{throw Error('offline')}}});
const ev=s=>dom.window.eval(s);
setTimeout(()=>{try{
ev('S.v4seen=true;S.seenVer=APP_VER;S.myCourses=COURSES.map(c=>c.id);closeModal(true);S.gems=0;startRound("node",Object.keys(REG)[0],true)');
ev('useHint()');assert.equal(ev('S.gems'),0);ev('answer(RD.queue[0].answer)');
assert(ev('RD.hinted && !Object.keys(RD.touched).length && (S.srs[RD.queue[0].nk].m[0]&5)===5'));
ev('const sample = RD.queue[0];for(let i=0;i<41;i++)addMistake({...sample,prompt:"Example "+i});startRound("fix");answer(RD.queue[0].answer)');
assert(ev('S.mistakes.length===41 && S.mistakes[0].recheckAt>Date.now()'));
ev('S.mistakes=S.mistakes.slice(0,1)');
assert(ev('mistakeQueue(S.course).ready.length===0 && viewToday().includes("awaiting recheck")'));
ev('S.mistakes[0].recheckAt=1;startRound("fix");answer(RD.queue[0].answer)');
assert(ev('S.mistakes.length===0 && S.stats.fixed===1'));
ev('window.oldSave=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error("full")};save();save()');
assert.equal(ev('document.querySelectorAll("#save-warning").length'),1);
ev('Storage.prototype.setItem=oldSave;document.querySelector("#save-warning button").click()');
assert(ev('!document.querySelector("#save-warning") && JSON.parse(localStorage.getItem(LS)).stats.fixed===1'));
ev('aiSettings();$("#aikey").value="mock-test-only";aiKeySave()');
assert(ev('tutKey()==="mock-test-only" && !localStorage.getItem(AICFG)'));
ev('aiKeyDel()');assert(ev('!tutKey()'));
const score = (text, total) => ev('parseScore(' + JSON.stringify(text) + ',' + JSON.stringify(total) + ')');
assert.equal(score('**Score:** 4.5/5\n**Verdict:** Good','5').s,4.5);
assert.equal(score('**Score:** 0/5','').s,0);
for(const bad of ['4/10','4/5x','4/5/2','4/0','6/5','4/5\n**Score:** 3/5','4/'+'9'.repeat(400)])
  assert.equal(score('**Score:** '+bad,'5'),null);
assert(ev('gradeResHtml({text:"**Score:** 4/10",expected:"5",done:true}).includes("No mark was saved")'));
assert(!ev('gradeResHtml({text:"**Score:** 4/5",done:false}).includes("gscore")'));
console.log("Phase 1 flows passed");
let n=0;
for(const k of ev('Object.keys(REG)')){
ev('S.course=REG["'+k+'"].course.id;startRound("node","'+k+'",true);answer(RD.queue[0].answer);closeModal(true)');n++;
}
console.log(n,"topics opened and answered");
}finally{dom.window.stop();setTimeout(()=>process.exit(0),10)}},300)
