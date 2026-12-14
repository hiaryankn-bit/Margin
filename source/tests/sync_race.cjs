// Two isolated devices, real sync logic, in-memory revision server. No network.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = require('node:fs').readFileSync(__dirname + '/../src/sync/sbsync.js','utf8');
let row = null, reject = 0, duringWrite, offline = false;
function device() {
  const c = vm.createContext({
    S: {xp:0, srs:{}, stats:{ans:0}}, VIEW:{}, navigator:{onLine:true,userAgent:'test'},
    localStorage:{getItem(){return null},setItem(){}}, persistProgress(){},
    merge: structuredClone, setTimeout(){}, read(){
      if(offline) throw Error('offline');
      return structuredClone(row);
    },
    write(doc, rev){
      if(reject > 0){ reject--; return null; }
      if(rev !== (row?.rev || 0)) return null;
      if(duringWrite){const change=duringWrite;duringWrite=null;change();}
      row={doc:structuredClone(doc),rev:rev+1};
      return structuredClone(row);
    }
  });
  vm.runInContext(code + `
    SB.sess={uid:'test'};SB.lastBackup=Date.now();
    sbBadge=()=>{};sbEnsureFresh=async()=>{};sbGet=async()=>read();
    sbWrite=async(doc,rev)=>write(doc,rev);
    this.sync=()=>sbSync('quiet');this.state=SB;`,c);
  return c;
}
(async()=>{
  const a=device(), b=device();
  a.S.xp=100;await a.sync();await b.sync();
  assert.equal(b.S.xp,100);
  offline=true;
  a.S.xp+=20;b.S.xp+=50;
  await a.sync();await b.sync();assert.equal(row.doc.xp,100);
  offline=false;await a.sync();
  reject=5;await b.sync();
  assert.equal(b.state.state,'error');assert.equal(b.S.xp,150);
  assert.equal(b.state.base.xp,100);
  reject=1;duringWrite=()=>{b.S.xp+=7};
  await b.sync();assert.equal(row.doc.xp,170);assert.equal(b.S.xp,177);
  assert.equal(b.state.base.xp,170);
  for(let i=0;i<3;i++){await b.sync();await a.sync();}
  assert.equal(row.doc.xp,177);assert.equal(a.S.xp,177);assert.equal(b.S.xp,177);
  console.log('Two-device offline, conflict retry, concurrent local edit and convergence passed');
})().catch(e=>{console.error(e);process.exitCode=1});
