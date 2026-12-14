const fs=require('fs');global.localStorage={getItem(){return null},setItem(){},removeItem(){}};global.navigator={userAgent:'x',onLine:true};
eval(fs.readFileSync(require('path').join(__dirname,'..','src','sync','sbsync.js'),'utf8')+';global.sbMerge=sbMerge;global.merge3NoBase=merge3NoBase');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}};
const base={xp:100,stats:{ans:10,cor:8},srs:{a:{n:1,due:5}},mistakes:[{nk:'a',at:1,q:'x'}],hist:{'2026-12-06':{n:3}},updatedAt:10,course:'m135'};
const A={...base,xp:120,stats:{ans:12,cor:9},srs:{...base.srs,b:{n:1,due:9}},mistakes:[...base.mistakes,{nk:'b',at:2,q:'y'}],hist:{'2026-12-06':{n:5}},updatedAt:20};
const B={...base,xp:150,stats:{ans:15,cor:12},srs:{...base.srs,c:{n:2,due:7}},mistakes:[{nk:'c',at:3,q:'z'}],hist:{'2026-12-06':{n:4}},updatedAt:15,course:'chem'};
const m=sbMerge(base,A,B);
ok(m.xp===170,'xp adds deltas '+m.xp);ok(m.stats.ans===17&&m.stats.cor===13,'stats add '+JSON.stringify(m.stats));
ok(m.srs.a&&m.srs.b&&m.srs.c,'srs union');ok(m.mistakes.length===2&&!m.mistakes.find(x=>x.nk==='a'),'mistake deleted on B stays deleted, adds from both '+JSON.stringify(m.mistakes));
ok(m.hist['2026-12-06'].n===6,'hist adds '+m.hist['2026-12-06'].n);ok(m.course==='chem','only B changed the course, so B wins '+m.course);ok(m.updatedAt===20,'updatedAt max');
const m2=sbMerge(m,m,m);ok(JSON.stringify(m2)===JSON.stringify(m),'idempotent');
const m3=sbMerge(base,base,B);ok(JSON.stringify(m3)===JSON.stringify({...B,updatedAt:15}),'one side changed → take it');
const nb=merge3NoBase({xp:50,srs:{a:1}},{xp:80,srs:{b:2}});ok(nb.xp===80&&nb.srs.a===1&&nb.srs.b===2,'no-base combine takes max, unions');
// both changed same srs topic: newer wins per field, timestamps max
const C={...base,srs:{a:{n:2,due:8}},updatedAt:30},D={...base,srs:{a:{n:3,due:6}},updatedAt:25};const m4=sbMerge(base,C,D);ok(m4.srs.a.due===8&&m4.srs.a.n===2,'conflict on same topic '+JSON.stringify(m4.srs.a));
console.log(fails?'FAILURES '+fails:'merge tests passed');
const left={srs:{x:{h:[1,1,0],m:[0,4,0],attemptIds:['1-a','2-a','4-a']}}};
const right={srs:{x:{h:[1,1],m:[0,1],attemptIds:['1-a','3-b']}}};
for (const merged of [sbMerge(null,left,right),merge3NoBase(right,left)]) {
  const x=merged.srs.x;
  ok(x.h.join()==='1,1,1,0' && x.m.join()==='0,4,1,0','preserve repeated scores and assistance flags');
  ok(sbMerge(null,merged,right).srs.x.h.length===4,'sync retry is idempotent');
}
if(fails) process.exitCode=1;
