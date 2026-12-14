// Workspace math tests: symbolic derivatives in radians and degrees mode, checked against finite differences.
// Run from source/: node test_mathx.js
const fs=require('fs'),vm=require('vm');
const ctx={console,Math,JSON};vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/features/mathx.js','utf8')+'\n;this.T={mxLine,mxParse,mxEval,mxHtml,mxTex,mxCheck,mxDiff,mxLineHtml,mxLineTex,setDeg:v=>{MX_DEG=v},tidyMiss:()=>MX_TIDY_MISS};',ctx);
const{mxLine,mxParse,mxEval,mxHtml,mxCheck,mxDiff,setDeg}=ctx.T;
// mxPlain lives in ws.js with browser code around it; load just that function
vm.runInContext(fs.readFileSync('src/features/ws.js','utf8').match(/function mxPlain[\s\S]*?\n(?=async function wsTex)/)[0]+';this.mxPlain=mxPlain;',ctx);
const txt=n=>mxHtml(n).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
let fails=0,total=0;const ok=(c,m)=>{total++;if(!c){fails++;console.log('FAIL',m)}};

const EXPRS=['sin x','cos x','tan x','sec x','csc x','cot x','sin(2x)','3cos(4x)','sin(x/2)','x^2 sin x','sin(x)^2','sin(x) cos(x)','tan(x^2)','e^(sin x)','ln(2 + cos x)','sin(cos x)','asin(x/2)','acos(x/2)','atan x','x atan x','x^3 - 2x'];
for(const deg of[false,true]){setDeg(deg);
 for(const s of EXPRS){const E=mxParse(s);let D;try{D=mxDiff(E,'x')}catch(e){ok(false,`${deg?'DEG':'RAD'} ${s}: ${e.message}`);continue}
  // central difference of the function as the workspace evaluates it (sin x in degrees mode means sin of x degrees)
  const xs=/a(sin|cos)|tan\(x\^2/.test(s)?[-1.3,-0.4,0.3,1.1,1.7]:[-2.3,-0.7,0.4,1.3,2.9,17,45.5];
  const cd=(x,h)=>(-mxEval(E,{x:x+2*h})+8*mxEval(E,{x:x+h})-8*mxEval(E,{x:x-h})+mxEval(E,{x:x-2*h}))/(12*h);
  for(const x of xs){const h=1e-3*(1+Math.abs(x)),num=cd(x,h),num2=cd(x,h/4),sym=mxEval(D,{x});
   // skip points where the numeric estimate itself is unreliable (near a pole of tan or sec)
   if(!isFinite(num)||!isFinite(sym)||Math.abs(num-num2)>1e-6*(1+Math.abs(num)))continue;ok(Math.abs(num-sym)<=1e-5*(1+Math.abs(num)),`${deg?'DEG':'RAD'} d/dx ${s} at x=${x}: symbolic ${sym}, numeric ${num} (${txt(D)})`)}
  // the derivative must survive the plain-text round trip the "d/dx of last step" button uses
  const back=mxParse(ctx.mxPlain(D));for(const x of[0.37,1.9])ok(Math.abs(mxEval(back,{x})-mxEval(D,{x}))<1e-9*(1+Math.abs(mxEval(D,{x}))),`${deg?'DEG':'RAD'} round trip of d/dx ${s}: ${ctx.mxPlain(D)}`)}}

// exact display of the common cases
const show=(deg,s)=>{setDeg(deg);return txt(mxLine(s).E)};
const cases=[[false,'d/dx sin x','cos x'],[false,'d/dx cos x','−sin x'],[false,'d/dx tan x','sec2 x'],[false,'d/dx sin(2x)','2cos (2x)'],[false,'d/dx asin x','1√1 − x2'],
 [true,'d/dx sin x','π180 · cos x'],[true,'d/dx cos x','−(π180 · sin x)'],[true,'d/dx tan x','π180 · sec2 x'],[true,'d/dx sin(2x)','π90 · cos (2x)'],[true,'d/dx 3cos(4x)','−(π15 · sin (4x))'],
 [true,'d/dx sin(x/2)','π360 · cos (x2)'],[true,'d/dx asin x','180π · 1√1 − x2'],[true,'d/dx x^3','3x2']];
for(const[deg,s,want]of cases){const got=show(deg,s);ok(got===want,`${deg?'DEG':'RAD'} ${s}: got "${got}", want "${want}"`)}

// step checking follows the mode: in degrees, cos x is not the derivative of sin x
const chk=(deg,a,b)=>{setDeg(deg);const r=mxCheck(mxLine(a),mxLine(b));return r&&r.s};
ok(chk(false,'d/dx sin x','cos x')==='ok','RAD: cos x follows d/dx sin x');
ok(chk(true,'d/dx sin x','cos x')==='bad','DEG: cos x does not follow d/dx sin x');
ok(chk(true,'d/dx sin x','pi/180 cos x')==='ok','DEG: π/180 cos x follows d/dx sin x');
ok(chk(true,'d/dx cos x','-pi/180 sin x')==='ok','DEG: −π/180 sin x follows d/dx cos x');
ok(chk(true,'d/dx tan x','pi/180 sec(x)^2')==='ok','DEG: π/180 sec² x follows d/dx tan x');
setDeg(false);

// absolute value bars: nested, side by side, and unbalanced
const env={x:-2,y:5,a:-1,b:2,c:-3};
for(const[s,want]of[['|x|',2],['|2|x||',4],['|2 * |x||',4],['|a|b|c|',6],['||x|-1|',1],['|x-|y||',7],['| |x| - |y| |',3],['-|x-3|+|x|',-3],['2|x|',4],['sin|x|',Math.sin(2)],['|x|^2',4],['|2|x||+|3|',7],['|(|x|)|',2],['\\left|x\\right|',2],['\\left|2\\left|x\\right|\\right|',4]]){
 let got;try{got=mxEval(mxParse(s),env)}catch(e){got='ERR '+e.message}
 ok(Math.abs(got-want)<1e-12,`abs ${s}: got ${got}, want ${want}`);
 // the plain text the workspace writes back must read the same way
 if(typeof got==='number'){const pl=ctx.mxPlain(mxParse(s));let back;try{back=mxEval(mxParse(pl),env)}catch(e){back='ERR '+e.message}ok(Math.abs(back-want)<1e-12,`abs round trip ${s} -> ${pl}: ${back}`)}}
for(const s of['|x','x|','|2|x|','||x|'])ok((()=>{try{mxParse(s);return false}catch(e){return /isn’t closed/.test(e.message)}})(),`abs ${s}: want an unclosed-bar error`);
{const L=mxLine('d/dx |2|x||');ok(L.E&&Math.abs(mxEval(L.E,{x:-1.5})+2)<1e-9,'d/dx |2|x|| at x=-1.5 is -2')}

// second derivatives: d²/dx² f (and d^2/dx^2, \frac{d^2}{dx^2}, d/dx d/dx), tidied for display
const D2=[...EXPRS,'x/(x+1)','sqrt x','1/x','ln(x^2+1)','(x^2+1)^3','e^(x^2)','x e^x','x^2/(x-1)^2','(2x+1)^(-2)','sqrt(4x+1)','x sqrt x','1/sqrt(x)','cos(x)^3','tan(x)^2','x^3 ln x','e^(-x) sin x','(x-1)/(x+1)','1/(x^2+1)','sec x','x^4 - 3x^2 + 2','0.5x^3','x^(1/2)','|x| x'];
for(const deg of[false,true]){setDeg(deg);
 for(const s of D2){let L;try{L=mxLine('d²/dx² '+s)}catch(e){ok(false,`${deg?'DEG':'RAD'} d²/dx² ${s}: ${e.message}`);continue}
  const E=mxParse(s),f=x=>mxEval(E,{x});
  const c2=(x,h)=>(-f(x+2*h)+16*f(x+h)-30*f(x)+16*f(x-h)-f(x-2*h))/(12*h*h);
  const xs=/a(sin|cos)|tan\(x\^2/.test(s)?[-0.7,-0.3,0.25,0.6]:[-2.3,-0.7,0.4,1.3,2.9,17,45.5];
  for(const x of xs){const h=1e-2*(1+Math.abs(x)),num=c2(x,h),num2=c2(x,h/2),sym=mxEval(L.E,{x});
   if(!isFinite(num)||!isFinite(sym)||Math.abs(num-num2)>1e-5*(1+Math.abs(num)))continue;
   ok(Math.abs(num-sym)<=1e-4*(1+Math.abs(num)),`${deg?'DEG':'RAD'} d²/dx² ${s} at x=${x}: symbolic ${sym}, numeric ${num} (${txt(L.E)})`)}
  // every spelling gives the same thing, and so does the "d/dx of last step" button's d²/dx² line
  const d1=mxLine('d/dx '+s);
  for(const alt of['d^2/dx^2 '+s,'d/dx d/dx '+s,'\\frac{d^2}{dx^2} '+s,'d²/dx² '+ctx.mxPlain(d1.dOf)]){let A;try{A=mxLine(alt)}catch(e){ok(false,`${alt}: ${e.message}`);continue}
   for(const x of[0.37,1.9,-1.1]){const a=mxEval(A.E,{x}),b=mxEval(L.E,{x});ok((!isFinite(a)&&!isFinite(b))||Math.abs(a-b)<1e-9*(1+Math.abs(b)),`${deg?'DEG':'RAD'} ${alt}: ${a} vs ${b}`)}}
  // and the result survives the plain-text round trip
  const back=mxParse(ctx.mxPlain(L.E));for(const x of[0.37,1.9])ok((!isFinite(mxEval(L.E,{x}))&&!isFinite(mxEval(back,{x})))||Math.abs(mxEval(back,{x})-mxEval(L.E,{x}))<1e-9*(1+Math.abs(mxEval(L.E,{x}))),`${deg?'DEG':'RAD'} round trip of d²/dx² ${s}: ${ctx.mxPlain(L.E)}`)}}
setDeg(false);
for(const[s,want]of[['d²/dx² x^3','6x'],['d^2/dx^2 x^4 - 3x^2','12x2 − 6'],['d/dx d/dx x^3','6x'],['\\frac{d^2}{dx^2} x^4','12x2'],['d²/dx² sin x','−sin x'],['d²/dx² cos(2x)','−4cos (2x)'],
 ['d²/dx² e^(2x)','4e2x'],['d²/dx² x e^x','2ex + xex'],['d²/dx² 1/x','2x3'],['d²/dx² ln x','−1x2'],['d²/dx² sqrt x','−14x√x'],['d²/dx² x/(x+1)','−2(x + 1)3'],
 ['d²/dx² atan x','−2x(1 + x2)2'],['d²/dx² e^(x^2)','2ex2 + 4x2ex2'],['d²/dx² (x^2+1)^3','6(x2 + 1)2 + 24x2(x2 + 1)'],['d²/dx² x^2 sin x','2sin x + 4x · cos x − x2 · sin x'],['d²/dx² tan x','2sec2 x · tan x'],
 // first derivatives tidy too
 ['d/dx x/(x+1)','1(x + 1)2'],['d/dx (x^2+1)^3','6x(x2 + 1)2'],['d/dx x e^x','ex + xex'],['d/dx cos(2x)','−2sin (2x)'],['d/dx e^(x^2)','2xex2']]){
 let got;try{got=txt(mxLine(s).E)}catch(e){got='ERR '+e.message}ok(got===want,`${s}: got "${got}", want "${want}"`)}
{const L=mxLine('d²/dx² x^3');ok(/d<sup>2<\/sup>.*d<i>x<\/i><sup>2<\/sup>/.test(ctx.T.mxLineHtml(L)),'d²/dx² line shows d²/dx²');ok(ctx.T.mxLineTex(L)==='\\frac{d^2}{dx^2}\\left[x^{3}\\right]','d²/dx² LaTeX: '+ctx.T.mxLineTex(L))}
for(const[s,re]of[['d²/dx²',/Write what to differentiate/],['d^2/dx^2  ',/Write what to differentiate/],['d/dx d/dy x',/same d\/dx/]])ok((()=>{try{mxLine(s);return false}catch(e){return re.test(e.message)}})(),`${s}: want an error`);
{const c=(a,b)=>{const r=mxCheck(mxLine(a),mxLine(b));return r&&r.msg};
 ok(c('d/dx x^3','d²/dx² x^3')==='Second derivative of the same function','d²/dx² f under d/dx f');
 ok(c('x^3','d²/dx² x^3')==='Differentiates the line above twice','d²/dx² f under f');
 ok(c('d/dx x^3','d²/dx² x^4')==null,'d²/dx² of a different function starts something new');
 ok(mxCheck(mxLine('d²/dx² x^3'),mxLine('6x')).s==='ok','6x follows d²/dx² x³');
 ok(mxCheck(mxLine('d²/dx² x^3'),mxLine('3x^2')).s==='bad','3x² does not follow d²/dx² x³')}
// tidying never changes a value (it falls back to the untidied form if it would; that must not happen)
ok(ctx.T.tidyMiss()===0,`tidy fell back ${ctx.T.tidyMiss()} times`);
console.log('mathx checked',total,'errors',fails);if(fails)process.exit(1);
