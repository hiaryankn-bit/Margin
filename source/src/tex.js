// =====================================================================
// Math: a small LaTeX renderer, entirely local
//
// Margin ships no math library, so this is the subset of LaTeX the four
// courses and a tutoring model actually write: variables, fractions, roots,
// powers and subscripts, sums and integrals with limits, relations and set
// symbols, upright function names, text, accents, matrices, cases and
// aligned lines. Delimiters are $...$ (inline), $$...$$ (its own line),
// \(...\) and \[...\]. Fractions and radicals reuse the app's own .fr and
// .ovl markup, so rendered math matches the rest of the app.
//
//   tex(html)     math inside already-safe HTML (tags left alone, code skipped)
//   texEsc(s)     escape a raw string first, then render its math
//   texQ(q)       render math in a question object's prompt, options and steps
//   texSpeech(s)  the same math as words, for read-aloud
//   texFixJson(s) repair unescaped LaTeX backslashes in a JSON reply
//
// Nothing here throws on bad input: an unknown command is shown upright and
// an unterminated $ is left as text.
// =====================================================================

const TEX_GREEK={alpha:'α',beta:'β',gamma:'γ',delta:'δ',epsilon:'ε',varepsilon:'ε',zeta:'ζ',eta:'η',theta:'θ',vartheta:'ϑ',iota:'ι',kappa:'κ',lambda:'λ',mu:'μ',nu:'ν',xi:'ξ',omicron:'ο',pi:'π',varpi:'ϖ',rho:'ρ',varrho:'ϱ',sigma:'σ',varsigma:'ς',tau:'τ',upsilon:'υ',phi:'φ',varphi:'ϕ',chi:'χ',psi:'ψ',omega:'ω',Gamma:'Γ',Delta:'Δ',Theta:'Θ',Lambda:'Λ',Xi:'Ξ',Pi:'Π',Sigma:'Σ',Upsilon:'Υ',Phi:'Φ',Psi:'Ψ',Omega:'Ω'};
const TEX_SYM={cdot:'·',times:'×',div:'÷',pm:'±',mp:'∓',ast:'∗',star:'⋆',circ:'∘',bullet:'•',oplus:'⊕',ominus:'⊖',otimes:'⊗',odot:'⊙',le:'≤',leq:'≤',ge:'≥',geq:'≥',ne:'≠',neq:'≠',approx:'≈',sim:'∼',simeq:'≃',cong:'≅',equiv:'≡',propto:'∝',ll:'≪',gg:'≫',in:'∈',notin:'∉',ni:'∋',subset:'⊂',subseteq:'⊆',supset:'⊃',supseteq:'⊇',subsetneq:'⊊',cup:'∪',cap:'∩',setminus:'∖',emptyset:'∅',varnothing:'∅',forall:'∀',exists:'∃',nexists:'∄',neg:'¬',lnot:'¬',land:'∧',wedge:'∧',lor:'∨',vee:'∨',to:'→',rightarrow:'→',leftarrow:'←',Rightarrow:'⇒',implies:'⇒',Leftarrow:'⇐',Leftrightarrow:'⇔',iff:'⇔',mapsto:'↦',uparrow:'↑',downarrow:'↓',infty:'∞',partial:'∂',nabla:'∇',angle:'∠',perp:'⊥',parallel:'∥',triangle:'△',square:'□',Box:'□',therefore:'∴',because:'∵',ldots:'…',dots:'…',cdots:'⋯',vdots:'⋮',ddots:'⋱',hbar:'ℏ',ell:'ℓ',prime:'′',degree:'°',percent:'%',backslash:'\\',mid:'∣',nmid:'∤',bot:'⊥',top:'⊤',aleph:'ℵ'};
const TEX_BIGOP={sum:'∑',prod:'∏',coprod:'∐',int:'∫',iint:'∬',iiint:'∭',oint:'∮',bigcup:'⋃',bigcap:'⋂',bigoplus:'⨁',bigotimes:'⨂'};
const TEX_FN='sin cos tan sec csc cot arcsin arccos arctan sinh cosh tanh log ln lg exp max min sup inf lim det gcd lcm dim ker deg arg Pr mod'.split(' ');
const TEX_ARITY={frac:2,dfrac:2,tfrac:2,cfrac:2,binom:2,dbinom:2,sqrt:1,text:1,textrm:1,textnormal:1,mbox:1,operatorname:1,mathrm:1,mathbf:1,mathit:1,mathbb:1,mathcal:1,mathfrak:1,overline:1,underline:1,bar:1,vec:1,hat:1,tilde:1,dot:1,ddot:1,widehat:1,widetilde:1,boxed:1,pmod:1,not:1};
const TEX_BIN='+−±∓×·÷∗⋆∘•⊕⊖⊗⊙∪∩∧∨';
const TEX_REL='=<>≤≥≠≈∼≃≅≡∝≪≫∈∉∋⊂⊆⊃⊇⊆→←↔⇒⇐⇔↦∴∵⊥∥∣∤∅';
const TEX_CMD=new Set([...Object.keys(TEX_GREEK),...Object.keys(TEX_SYM),...Object.keys(TEX_BIGOP),...TEX_FN,...Object.keys(TEX_ARITY),
 'left','right','big','Big','bigg','Bigg','bigl','bigr','Bigl','Bigr','biggl','biggr','Biggl','Biggr','begin','end',
 'quad','qquad','displaystyle','textstyle','scriptstyle','limits','nolimits','hline','not']);
const TEX_SAY={le:'at most',leq:'at most',ge:'at least',geq:'at least',ne:'is not equal to',neq:'is not equal to',approx:'is about',equiv:'is equivalent to',times:'times',div:'divided by',cdot:'times',pm:'plus or minus',mp:'minus or plus',in:'in',notin:'not in',subset:'is a subset of',subseteq:'is a subset of',supset:'contains',supseteq:'contains',cup:'union',cap:'and',to:'to',rightarrow:'to',Rightarrow:'implies',Leftrightarrow:'if and only if',infty:'infinity',partial:'partial',int:'integral of',iint:'double integral of',oint:'contour integral of',sum:'sum of',prod:'product of',forall:'for all',exists:'there exists',emptyset:'the empty set',varnothing:'the empty set',therefore:'therefore',because:'because',mid:'divides',nmid:'does not divide',perp:'perpendicular to',parallel:'parallel to',triangle:'triangle',ldots:'and so on',dots:'and so on',cdots:'and so on',circ:'degrees',degree:'degrees',angle:'angle'};

function texE(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function texNorm(s){return String(s==null?'':s).replace(/&(amp|lt|gt|quot|nbsp|minus|times|divide|le|ge|ne|rarr|hellip|#39);/g,(m,k)=>({amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',minus:'−',times:'×',divide:'÷',le:'≤',ge:'≥',ne:'≠',rarr:'→',hellip:'…','#39':"'"})[k]||m).replace(/\u00a0/g,' ')}

// One balanced {…} group starting at i.
function texGroup(s,i){
  let d=0,j=i;
  for(;j<s.length;j++){
    const c=s[j];
    if(c==='\\'){j++;continue}
    if(c==='{'){d++;continue}
    if(c==='}'){d--;if(!d)break}
  }
  const src=s.slice(i+1,j);
  return{src,end:Math.min(s.length,j+1),hi:/\\(frac|dfrac|tfrac|sqrt|begin|sum|prod|int|oint|iint|binom)/.test(src)};
}
// One argument: a group, a command with its arguments, or a single character.
function texArg(s,i){
  while(s[i]===' ')i++;
  if(s[i]==='{')return texGroup(s,i);
  if(s[i]==='\\'){
    const m=/^\\([a-zA-Z]+|.)/.exec(s.slice(i));
    if(!m)return{src:'',end:i+1,hi:false};
    const name=m[1];let end=i+m[0].length;
    if(name==='sqrt'&&s[end]==='['){const k=s.indexOf(']',end);if(k>end)end=k+1}
    if(name==='not'){const g=texArg(s,end);return{src:s.slice(i,g.end),end:g.end,hi:false}}
    const n=TEX_ARITY[name]||0;
    for(let k=0;k<n;k++){const g=texArg(s,end);end=g.end}
    return{src:s.slice(i,end),end,hi:!!n};
  }
  const c=s[i]||'';
  return{src:c,end:i+(c?1:0),hi:false};
}
// A delimiter after \left, \right or \big.
function texDelim(s,i){
  while(s[i]===' ')i++;
  const c=s[i];
  if(!c)return{t:'',end:i};
  if(c==='.')return{t:'',end:i+1};
  if(c==='\\'){
    const m=/^\\([a-zA-Z]+|.)/.exec(s.slice(i));
    if(!m)return{t:'',end:i+1};
    const map={lbrace:'{',rbrace:'}',langle:'⟨',rangle:'⟩',vert:'|',Vert:'‖',lfloor:'⌊',rfloor:'⌋',lceil:'⌈',rceil:'⌉'};
    return{t:map[m[1]]||'',end:i+m[0].length};
  }
  return{t:c,end:i+1};
}

// ---------- the parser: a list of nodes, each a kind and its HTML ----------
function texSeq(src,display){
  const s=String(src==null?'':src),out=[];let i=0;
  const add=(h,k,x)=>{const n=Object.assign({h,k:k||'x',hi:false},x||{});out.push(n);return n};
  const pop=()=>out.length?out.pop():null;
  const top=()=>out.length?out[out.length-1]:null;
  const sub=v=>texNodes(texSeq(v,display),display);
  while(i<s.length){
    const c=s[i];
    if(c===' '||c==='\t'||c==='\n'||c==='\r'){i++;continue}
    if(c==='{'){const g=texGroup(s,i);add(sub(g.src),'x',{hi:g.hi});i=g.end;continue}
    if(c==='}'||c==='&'){i++;continue}
    if(c==='^'||c==='_'){
      const a=texArg(s,i+1),n=pop()||{h:'',k:'x'};
      if(c==='^')n.sup=sub(a.src);else n.sub=sub(a.src);
      if(a.hi)n.hi=true;
      out.push(n);i=a.end;continue;
    }
    if(c==='\\'){
      const m=/^\\(?:([a-zA-Z]+)|(.)|$)/.exec(s.slice(i));
      if(!m){i++;continue}
      const cmd=m[1]||'',ch=m[2]||'',after=i+m[0].length;
      if(!cmd){
        if(ch==='\\'){add('<br>','x');i=after;continue}
        if(ch===','||ch===':'||ch===';'||ch===' '){add('<span class="mth-sp"></span>','x');i=after;continue}
        if(ch==='!'){i=after;continue}
        if(ch&&'{}$%&#_'.indexOf(ch)>=0){add(texE(ch),'x');i=after;continue}
        add(texE(ch),'x');i=after;continue;
      }
      if(cmd==='left'||cmd==='right'){
        const d=texDelim(s,after);
        if(cmd==='right'){i=d.end;continue}
        let j=d.end,depth=1;
        while(j<s.length){
          if(/^\\left(?![a-zA-Z])/.test(s.slice(j))){depth++;j+=5;continue}
          if(/^\\right(?![a-zA-Z])/.test(s.slice(j))){depth--;if(!depth)break;j+=6;continue}
          j++;
        }
        const body=s.slice(d.end,j),dr=texDelim(s,j+6);
        const hi=/\\(frac|dfrac|tfrac|sqrt|begin|sum|prod|int|oint|iint|binom)/.test(body);
        const cl=hi?' class="mth-del mth-del-h"':' class="mth-del"';
        const op=d.t?`<span${cl}>${texE(d.t)}</span>`:'',cl2=dr.t?`<span${cl}>${texE(dr.t)}</span>`:'';
        add(op+sub(body)+cl2,'x',{hi});i=dr.end;continue;
      }
      if(/^(big|Big|bigg|Bigg)(l|r|m)?$/.test(cmd)){
        const d=texDelim(s,after);
        add(d.t?`<span class="mth-del mth-del-h">${texE(d.t)}</span>`:'','x');i=d.end;continue;
      }
      if(cmd==='begin'){
        const bm=/^\s*\{([a-zA-Z]+\*?)\}/.exec(s.slice(after));
        if(bm){
          const name=bm[1],start=after+bm[0].length,rest=s.slice(start);
          const em=new RegExp('\\\\end\\s*\\{'+name.replace('*','\\*')+'\\}').exec(rest);
          if(em){add(texEnv(name,rest.slice(0,em.index),display),'x',{hi:true});i=start+em.index+em[0].length;continue}
        }
        i=after;continue;
      }
      if(cmd==='frac'||cmd==='dfrac'||cmd==='tfrac'||cmd==='cfrac'||cmd==='binom'||cmd==='dbinom'){
        const a=texArg(s,after),b=texArg(s,a.end),A=sub(a.src),B=sub(b.src);
        const bin=cmd==='binom'||cmd==='dbinom';
        add(bin?`<span class="mth-binom"><span>${A}</span><span>${B}</span></span>`:`<span class="fr"><span>${A}</span><span>${B}</span></span>`,'x',{hi:true});
        i=b.end;continue;
      }
      if(cmd==='sqrt'){
        let j=after,n='';
        if(s[j]==='['){const k=s.indexOf(']',j);if(k>j){n=s.slice(j+1,k);j=k+1}}
        const a=texArg(s,j);
        add(`${n?`<sup>${sub(n)}</sup>`:''}√<span class="ovl">${sub(a.src)}</span>`,'x',{hi:true});
        i=a.end;continue;
      }
      if(cmd==='text'||cmd==='textrm'||cmd==='textnormal'||cmd==='mbox'){const a=texArg(s,after);add(texE(a.src),'t');i=a.end;continue}
      if(cmd==='operatorname'){const a=texArg(s,after);add(`<span class="mth-fn">${texE(a.src)}</span>`,'x');i=a.end;continue}
      if(cmd==='mathrm'){const a=texArg(s,after);add(`<span class="mth-rm">${sub(a.src)}</span>`,'x');i=a.end;continue}
      if(cmd==='mathbf'){const a=texArg(s,after);add(`<b>${sub(a.src)}</b>`,'x');i=a.end;continue}
      if(cmd==='mathit'){const a=texArg(s,after);add(`<i>${sub(a.src)}</i>`,'x');i=a.end;continue}
      if(cmd==='mathbb'||cmd==='mathcal'||cmd==='mathfrak'){
        const a=texArg(s,after);
        const bb={'R':'ℝ','Z':'ℤ','N':'ℕ','Q':'ℚ','C':'ℂ','P':'ℙ','F':'𝔽','E':'𝔼','H':'ℍ','K':'𝕂'};
        const h=cmd==='mathbb'?[...a.src].map(x=>bb[x]||x).join(''):a.src;
        add(`<span class="mth-rm">${texE(h)}</span>`,'x');i=a.end;continue;
      }
      if(cmd==='overline'||cmd==='bar'){const a=texArg(s,after);add(`<span class="ovl">${sub(a.src)}</span>`,'x',{hi:true});i=a.end;continue}
      if(cmd==='underline'){const a=texArg(s,after);add(`<span class="mth-ul">${sub(a.src)}</span>`,'x');i=a.end;continue}
      if(cmd==='boxed'){const a=texArg(s,after);add(`<span class="mth-box">${sub(a.src)}</span>`,'x',{hi:true});i=a.end;continue}
      if(cmd==='vec'||cmd==='hat'||cmd==='tilde'||cmd==='dot'||cmd==='ddot'||cmd==='widehat'||cmd==='widetilde'){
        const a=texArg(s,after),k=cmd.replace(/^wide/,'');
        add(`<span class="mth-acc mth-${k}">${sub(a.src)}</span>`,'x');i=a.end;continue;
      }
      if(cmd==='pmod'){const a=texArg(s,after);add(`<span class="mth-p">(mod&nbsp;</span>${sub(a.src)}<span class="mth-p">)</span>`,'x');i=a.end;continue}
      if(cmd==='not'){const a=texArg(s,after);add(sub(a.src).replace('=','≠').replace('∈','∉').replace('⊂','⊄').replace('≤','≰'),'r');i=a.end;continue}
      if(cmd==='quad'||cmd==='qquad'){add(`<span class="mth-sp" style="width:${cmd==='quad'?1:2}em"></span>`,'x');i=after;continue}
      if(cmd==='displaystyle'||cmd==='textstyle'||cmd==='scriptstyle'||cmd==='limits'||cmd==='nolimits'||cmd==='hline'){i=after;continue}
      if(TEX_BIGOP[cmd]){add(TEX_BIGOP[cmd],'x',{big:true});i=after;continue}
      // lim, max and friends stack their limit below in display math, as in print
      if(/^(lim|max|min|sup|inf|gcd|lcm|det|arg)$/.test(cmd)){add(cmd,'x',{big:true,lim:true});i=after;continue}
      if(TEX_FN.indexOf(cmd)>=0){add(`<span class="mth-fn">${cmd}</span>`,'x');i=after;continue}
      if(TEX_GREEK[cmd]){add(texE(TEX_GREEK[cmd]),/[A-Z]/.test(cmd)?'rm':'v');i=after;continue}
      if(TEX_SYM[cmd]){
        const g=TEX_SYM[cmd],k=TEX_BIN.indexOf(g)>=0?'o':TEX_REL.indexOf(g)>=0?'r':'x';
        add(texE(g),k);i=after;continue;
      }
      // unknown command: upright, never a crash
      add(`<span class="mth-fn">${texE(cmd)}</span>`,'x');i=after;continue;
    }
    const three=s.substr(i,3),two=s.substr(i,2);
    if(three==='<=>'){add('⇔','r');i+=3;continue}
    if(two==='>='){add('≥','r');i+=2;continue}
    if(two==='<='){add('≤','r');i+=2;continue}
    if(two==='!='){add('≠','r');i+=2;continue}
    if(two==='=>'){add('⇒','r');i+=2;continue}
    if(two==='->'){add('→','r');i+=2;continue}
    if(c>='0'&&c<='9'){
      let j=i;while(j<s.length&&s[j]>='0'&&s[j]<='9')j++;
      if(s[j]==='.'&&s[j+1]>='0'&&s[j+1]<='9'){j++;while(j<s.length&&s[j]>='0'&&s[j]<='9')j++}
      add(texE(s.slice(i,j)),'n');i=j;continue;
    }
    if(/[A-Za-z]/.test(c)){
      let j=i;while(j<s.length&&/[A-Za-z]/.test(s[j]))j++;
      const w=s.slice(i,j);
      if(TEX_FN.indexOf(w)>=0){add(`<span class="mth-fn">${w}</span>`,'x');i=j;continue}
      add(`<i>${texE(w)}</i>`,'v');i=j;continue;
    }
    if(c==="'"){const n=pop()||{h:'',k:'x'};n.sup=(n.sup||'')+'′';out.push(n);i++;continue}
    if(c==='-'||TEX_BIN.indexOf(c)>=0){
      const p=top(),pw=p?String(p.h).replace(/<[^>]+>/g,''):'';
      const unary=!p||p.k==='o'||p.k==='r'||'([{|=+−,;<'.indexOf(pw.slice(-1))>=0;
      add(texE(c==='-'?'−':c),unary?'x':'o');i++;continue;
    }
    if(c===':'){add(':', 'r');i++;continue}
    if(TEX_REL.indexOf(c)>=0){add(texE(c),'r');i++;continue}
    if(c===','||c===';'){add(texE(c),'p');i++;continue}
    add(texE(c),'x');i++;
  }
  return out;
}
function texNodes(ns,display){
  return (ns||[]).map(n=>{
    const sup=n.sup?`<sup>${n.sup}</sup>`:'',sub=n.sub?`<sub>${n.sub}</sub>`:'';
    if(n.big){
      const op=`<span class="mth-op${n.lim?' mth-limop':''}">${n.h}</span>`;
      if(display&&(sup||sub))return `<span class="mth-big">${sup?`<span class="mth-lim">${n.sup}</span>`:''}${op}${sub?`<span class="mth-lim">${n.sub}</span>`:''}</span>`;
      return `<span class="mth-x">${op}${sup}${sub}</span>`;
    }
    return `<span class="mth-${n.k}">${sup||sub?`<span class="mth-ss">${n.h}${sup}${sub}</span>`:n.h}</span>`;
  }).join('');
}
// aligned, gather, cases, matrix, array
function texEnv(name,body,display){
  let b=String(body==null?'':body);
  if(/^array/.test(name)){const m=b.match(/^\s*\{[^{}]*\}/);if(m)b=b.slice(m[0].length)}
  const html=b.split(/\\\\/).map(r=>r.replace(/^\s*\[[^\]]*\]/,'')).map(r=>
    `<span class="mth-tr">${r.split('&').map(c=>`<span class="mth-tc">${texNodes(texSeq(c,display),display)}</span>`).join('')}</span>`).join('');
  const cls='mth-tb'+(/cases/.test(name)?' mth-cases':/matrix/.test(name)?' mth-mat':/align|gather|split|eqnarray|array/.test(name)?' mth-al':'');
  const d=/pmatrix/.test(name)?['(',')']:/bmatrix/.test(name)?['[',']']:/vmatrix/.test(name)?['|','|']:/Bmatrix/.test(name)?['{','}']:/cases/.test(name)?['{','']:['',''];
  const del=t=>t?`<span class="mth-del mth-del-h">${texE(t)}</span>`:'';
  return `${del(d[0])}<span class="${cls}">${html}</span>${del(d[1])}`;
}
function texMath(src,display){
  const inner=texNodes(texSeq(texNorm(src),!!display),!!display);
  return `<span class="mth${display?' mthd':''}">${inner}</span>`;
}
// Math in one run of text (no tags in it).
function texSeg(t){
  if(t.indexOf('$')<0&&t.indexOf('\\(')<0&&t.indexOf('\\[')<0)return t;
  let out='',i=0;
  while(i<t.length){
    const c=t[i];
    if(c==='\\'){
      const n=t[i+1];
      if(n==='('||n==='['){
        const j=t.indexOf(n==='('?'\\)':'\\]',i+2);
        if(j>i){out+=texMath(t.slice(i+2,j),n==='[');i=j+2;continue}
      }
      if(n==='$'){out+='$';i+=2;continue}
      out+=c+(n||'');i+=n?2:1;continue;
    }
    if(c==='$'){
      if(t[i+1]==='$'){
        const j=t.indexOf('$$',i+2);
        if(j>i+2){out+=texMath(t.slice(i+2,j),true);i=j+2;continue}
        i+=2;continue;
      }
      let j=i+1,ok=false;
      while(j<t.length){
        const d=t[j];
        if(d==='\\'){j+=2;continue}
        if(d==='$'){ok=true;break}
        if(d==='\n')break;
        j++;
      }
      const inner=ok?t.slice(i+1,j):'';
      if(ok&&inner&&!/^\s|\s$/.test(inner)&&j-i<600){out+=texMath(inner,false);i=j+1;continue}
      out+='$';i++;continue;
    }
    out+=c;i++;
  }
  return out;
}
// Math in already-safe HTML: tags are copied through, code and scripts skipped.
function tex(h){
  const s=String(h==null?'':h);
  if(s.indexOf('$')<0&&s.indexOf('\\(')<0&&s.indexOf('\\[')<0)return s;
  let out='',i=0,skip=0;
  while(i<s.length){
    const tm=/<\/?[a-zA-Z!]/.exec(s.slice(i));
    const lt=tm?i+tm.index:-1,end=lt<0?s.length:lt,seg=s.slice(i,end);
    out+=skip?seg:texSeg(seg);
    if(lt<0)break;
    const gt=s.indexOf('>',lt);
    if(gt<0){out+=s.slice(lt);break}
    const tag=s.slice(lt,gt+1);out+=tag;
    const m=/^<(\/?)([a-zA-Z][a-zA-Z0-9]*)/.exec(tag);
    if(m&&/^(code|pre|script|style|textarea|kbd|samp)$/i.test(m[2]))skip=m[1]?Math.max(0,skip-1):skip+1;
    i=gt+1;
  }
  return out;
}
// A raw string from a person or a model: escape it, then render its math.
function texEsc(s){return tex(esc(s))}
// Math in a question object, at the point it is built, so every view gets it.
function texQ(q){
  if(!q||typeof q!=='object')return q;
  const f=v=>typeof v==='string'?tex(v):v;
  if(typeof q.prompt==='string')q.prompt=f(q.prompt);
  if(Array.isArray(q.options))q.options=q.options.map(o=>o&&typeof o.html==='string'?{...o,html:f(o.html)}:o);
  if(Array.isArray(q.steps))q.steps=q.steps.map(f);
  if(typeof q.hint==='string')q.hint=f(q.hint);
  if(typeof q.explain==='string')q.explain=f(q.explain);
  if(q.num&&typeof q.num==='object'){q.num={...q.num};if(typeof q.num.pre==='string')q.num.pre=f(q.num.pre);if(typeof q.num.post==='string')q.num.post=f(q.num.post);if(typeof q.num.show==='string')q.num.show=f(q.num.show)}
  return q;
}
// The same math, as words for read-aloud.
function texSay(e){
  let s=String(e==null?'':e);
  for(let a=0;a<3;a++)s=s.replace(/\\(d?t?frac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'$2 over $3').replace(/\\(d?binom)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'$2 choose $3');
  s=s.replace(/\\sqrt\s*(?:\[([^{}\]]*)\])?\s*\{([^{}]*)\}/g,(m,n,r)=>n?`the ${n} root of ${r}`:`the square root of ${r}`);
  s=s.replace(/\\left|\\right/g,' ');
  s=s.replace(/\^\{?2\}?/g,' squared ').replace(/\^\{?3\}?/g,' cubed ').replace(/\^\s*\{([^{}]{1,24})\}/g,' to the power of $1 ').replace(/\^([A-Za-z0-9])/g,' to the power of $1 ');
  s=s.replace(/_\{([^{}]{1,24})\}/g,' sub $1 ').replace(/_([A-Za-z0-9])/g,' sub $1 ');
  const say=(dict,fallback)=>Object.keys(dict).sort((a,b)=>b.length-a.length).forEach(k=>{s=s.replace(new RegExp('\\\\'+k+'(?![A-Za-z])','g'),' '+(fallback?k:dict[k])+' ')});
  say(TEX_SAY,false);say(TEX_GREEK,true);
  s=s.replace(/\\[a-zA-Z]+/g,' ').replace(/\\[,;:! ]/g,' ').replace(/[{}]/g,' ').replace(/\s+/g,' ').trim();
  return s;
}
function texSpeech(t){
  const s=String(t==null?'':t);
  if(s.indexOf('$')<0&&s.indexOf('\\(')<0&&s.indexOf('\\[')<0)return s;
  return s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]{1,400})\$/g,(m,a,b,c,d)=>{
    const inner=a||b||c||(d!=null?d:'');
    if(d!=null&&(/^\s|\s$/.test(d)))return m;
    return ' '+texSay(inner)+' ';
  });
}
// Models forget to double backslashes inside JSON. A backslash before a known
// LaTeX command name is a LaTeX backslash, so make it a valid JSON escape.
function texFixJson(t){
  return String(t==null?'':t).replace(/(?<!\\)\\([a-zA-Z]{2,})/g,(m,n)=>TEX_CMD.has(n)?'\\\\'+n:m);
}
