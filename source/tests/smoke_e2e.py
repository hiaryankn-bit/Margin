# Smoke test of the whole app in a real browser: every course and topic plays a question (right and wrong),
# every lesson page opens, every main screen renders, and nothing throws.
import asyncio,subprocess,time,os,sys,tempfile
from playwright.async_api import async_playwright
APP=os.environ.get('APP_DIR','/home/claude/margin-app');CHROME=os.environ.get('CHROME','/usr/bin/google-chrome');PORT=8815
web=subprocess.Popen(['python3','-m','http.server',str(PORT),'-d',APP],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate
        await pg.goto(f'http://localhost:{PORT}/');await pg.wait_for_timeout(1500)
        await ev("S.v4seen=true;S.seenVer=APP_VER;S.myCourses=COURSES.map(c=>c.id);closeModal(true)")
        keys=await ev("Object.keys(REG)");print('topics',len(keys))
        bad=[]
        for k in keys:
            r=await ev(f"""(()=>{{try{{const k='{k}';S.course=REG[k].course.id;startRound('node',k,true);for(let i=0;i<2;i++){{const q=RD.queue[RD.i];if(!q)return 'no question';const wrong=q.options.find(o=>o.key!==String(q.answer).split(',')[0]);answer(i===0||!wrong?q.answer:wrong.key);next()}}closeModal&&closeModal(true);return 'ok'}}catch(e){{return e.message}}}})()""")
            if r!='ok':bad.append((k,r))
        print('rounds checked',len(keys),'failures',bad[:10])
        lbad=[]
        for k in keys:
            r=await ev(f"""(()=>{{try{{lesson('{k}');for(let i=0;i<LSN.pages.length;i++){{LSN.page=i;renderLesson()}}closeModal&&closeModal(true);return 'ok'}}catch(e){{return e.message}}}})()""")
            if r!='ok':lbad.append((k,r))
        print('lessons checked',len(keys),'failures',lbad[:10])
        vbad=[]
        for v in ['today','courses','stats','library','ask']:
            r=await ev(f"(()=>{{try{{go('{v}');return 'ok'}}catch(e){{return e.message}}}})()");await pg.wait_for_timeout(150)
            if r!='ok':vbad.append((v,r))
        r=await ev("(()=>{try{settings();return 'ok'}catch(e){return e.message}})()")
        if r!='ok':vbad.append(('settings',r))
        print('views failures',vbad)
        await b.close()
        ok=not bad and not lbad and not vbad and not errs
        print('page errors',errs[:5]);print('RESULT','ALL PASSED' if ok else 'FAILED');return ok
ok=asyncio.run(main());web.terminate();sys.exit(0 if ok else 1)
