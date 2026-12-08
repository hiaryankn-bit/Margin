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
        dbad=[]
        for cid in ['m135','m137','chem','phys','chlab','phlab']:
            r=await ev(f"(()=>{{try{{const a=mockSpec('diag','{cid}').pool.length,b=allNodes('{cid}').length;return a===b&&b>0?'ok':a+' of '+b+' topics'}}catch(e){{return e.message}}}})()")
            if r!='ok':dbad.append((cid,r))
        print('diagnostic covers every topic, failures',dbad)
        wbad=[]
        for cid in ['m135','m137','phys']:
            try:
                await ev(f"(()=>{{S.course='{cid}';S.graded=[];QUEUE.length=0;delete $('#modal').dataset.locked;closeModal(true);go('courses')}})()");await pg.wait_for_timeout(150)
                await pg.click('[data-act=wpr_open]');await pg.wait_for_selector('[data-act=wpr_go]')
                await pg.click('[data-act=wpr_go]');await pg.wait_for_selector('.wprob .wq')
                pts=await ev("WP.cur.pts")
                if not await pg.query_selector('[data-act=wpr_show]'):wbad.append((cid,'no self-mark button'));continue
                await pg.click('[data-act=wpr_show]');await pg.wait_for_selector('#wpmark')
                await pg.fill('#wpmark',str(pts+1));await pg.click('[data-act=wpr_save]')
                if await pg.query_selector('[data-act=wpr_go] >> text=Next problem'):wbad.append((cid,'accepted a mark above the total'));continue
                await pg.fill('#wpmark','1.5');await pg.click('[data-act=wpr_save]');await pg.wait_for_selector('text=Next problem')
                g=await ev("S.graded[0]")
                if not(g and g.get('c')==cid and g.get('s')==1.5 and g.get('t')==pts and g.get('self') and g.get('practice')):wbad.append((cid,g))
                if await ev("document.documentElement.scrollWidth>innerWidth"):wbad.append((cid,'horizontal scroll'))
                await pg.click('[data-act=wpr_go]');await pg.wait_for_selector('.wprob .wq');await pg.click('[data-act=wpr_pick]');await pg.click('[data-act=wpr_exit]');await pg.wait_for_selector('.course-h')
            except Exception as e:wbad.append((cid,str(e)[:120]))
        print('written practice failures',wbad)
        await b.close()
        ok=not bad and not lbad and not vbad and not dbad and not wbad and not errs
        print('page errors',errs[:5]);print('RESULT','ALL PASSED' if ok else 'FAILED');return ok
ok=asyncio.run(main());web.terminate();sys.exit(0 if ok else 1)
