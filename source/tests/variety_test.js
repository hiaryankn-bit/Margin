// Guard against repetitive practice: every topic must give at least MIN structurally different questions in 60 draws.
const fs=require('fs'),vm=require('vm'),path=require('path');const root=path.join(__dirname,'..');const MIN=+process.env.MIN||5;
const M=JSON.parse(fs.readFileSync(root+'/modules.json','utf8'));
const files=['core/core0','core/core1','questions/q8',...M.generatorTests].map(f=>root+'/src/'+f+'.js');
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+';this.C=COURSES',ctx);
const low=[];for(const c of ctx.C)for(const w of c.worlds)for(const t of w.nodes){const s=new Set();for(let i=0;i<60;i++){const q=t.gen();s.add(JSON.stringify((q.multi||[q]).map(p=>[p.prompt,p.options.map(o=>o.html).sort()])))}if(s.size<MIN)low.push(c.id+'_'+t.id+'='+s.size)}
console.log(low.length?'TOO REPETITIVE: '+low.join(' '):'variety ok (every topic ≥ '+MIN+' distinct questions in 60)');process.exit(low.length?1:0);
