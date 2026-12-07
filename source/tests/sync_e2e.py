# Two devices, one account: sign up, adopt, live changes, offline on both, merge, no double counting, token refresh, backups.
import asyncio,subprocess,time,json,urllib.request,sys
from playwright.async_api import async_playwright
import os,tempfile
APP=os.environ.get('APP_DIR','/home/claude/margin-app');CHROME=os.environ.get('CHROME','/usr/bin/google-chrome');QA=os.environ.get('QA_DIR',tempfile.gettempdir());MOCK='http://127.0.0.1:8899'
web=subprocess.Popen(['python3','-m','http.server','8814','-d',APP],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
mock=subprocess.Popen(['python3',os.path.join(os.path.dirname(os.path.abspath(__file__)),'mock_supabase.py'),'8899']);time.sleep(1.2)
ctl=lambda q='':json.loads(urllib.request.urlopen(MOCK+'/__ctl?'+q).read())
FAIL=[]
def check(c,msg):
    print(('PASS ' if c else 'FAIL ')+msg)
    if not c:FAIL.append(msg)
async def device(b,name):
    ctx=await b.new_context(viewport={'width':390,'height':844})
    await ctx.add_init_script(f"localStorage.setItem('margin_sb_url','{MOCK}')")
    pg=await ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    await pg.goto('http://localhost:8814/');await pg.wait_for_timeout(1500)
    await pg.evaluate("S.v4seen=true;S.seenVer=APP_VER;closeModal(true)");pg.ctx=ctx;pg.name=name;return pg
async def sync(pg):await pg.evaluate("sbSync('quiet')");await pg.wait_for_timeout(300);await pg.evaluate("new Promise(r=>{const t=setInterval(()=>{if(!SB.busy){clearInterval(t);r()}},50)})")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        A=await device(b,'phone');B=await device(b,'mac')
        # Phone already has progress; it creates the account
        await A.evaluate("S.xp=340;S.stats.ans=50;S.srs['m135_div']={box:2,due:Date.now()+9e7,h:[[Date.now(),1]]};save()")
        await A.evaluate("settings()");await A.wait_for_timeout(300)
        await A.evaluate("document.querySelector('[data-act=sbacct]').click()");await A.wait_for_timeout(200)
        await A.evaluate("document.querySelector('[data-act=sbacct][data-id=up]').click()");await A.wait_for_timeout(200)
        await A.fill('#sbemail','aryan@example.com');await A.fill('#sbpw','secret123');await A.evaluate("document.querySelector('[data-act=sbgo]').click()");await A.wait_for_timeout(1500)
        st=ctl();row=list(st['progress'].values())[0] if st['progress'] else None
        check(row and row['doc']['xp']==340,'phone progress uploaded on sign-up')
        # Mac is empty: signs in and adopts
        await B.evaluate("document.querySelector('[data-act=close]')&&closeModal(true);sbAccountModal('in')");await B.fill('#sbemail','aryan@example.com');await B.fill('#sbpw','secret123')
        await B.evaluate("document.querySelector('[data-act=sbgo]').click()");await B.wait_for_timeout(1500)
        check(await B.evaluate("S.xp")==340 and await B.evaluate("!!S.srs.m135_div"),'empty Mac adopts the account progress')
        # live change on Mac shows up on phone
        await B.evaluate("S.xp+=30;S.stats.ans+=3;save()");await sync(B);await sync(A)
        check(await A.evaluate("S.xp")==370,'Mac change appears on phone (370)')
        # both offline, both study
        ctl('down=1')
        await A.evaluate("S.xp+=20;S.stats.ans+=2;S.srs['chem_mole']={box:1,due:1,h:[[1,1]]};save()");await sync(A)
        await B.evaluate("S.xp+=50;S.stats.ans+=5;S.srs['phys_kin']={box:1,due:2,h:[[2,0]]};S.mistakes.push({nk:'m137_rules',at:Date.now(),q:{prompt:'p',options:[{key:'a',html:'1'},{key:'b',html:'2'}],answer:'a'}});save()");await sync(B)
        check(await A.evaluate("SB.state")=='offline' or await A.evaluate("SB.state")=='error','phone shows offline status while server is down: '+await A.evaluate("SB.state"))
        ctl('down=0')
        for _ in range(2):
            await sync(A);await sync(B)
        xa,xb=await A.evaluate("S.xp"),await B.evaluate("S.xp")
        check(xa==440 and xb==440,f'offline work from both devices merged, nothing lost or doubled (phone {xa}, Mac {xb}, expected 440)')
        check(await A.evaluate("!!S.srs.chem_mole&&!!S.srs.phys_kin") and await B.evaluate("!!S.srs.chem_mole&&!!S.srs.phys_kin"),'topic progress from both devices kept')
        check(await A.evaluate("S.stats.ans")==60,'answer counts merged (60): '+str(await A.evaluate("S.stats.ans")))
        # repeated syncs don't change anything
        for _ in range(3):await sync(A);await sync(B)
        check(await A.evaluate("S.xp")==440 and ctl()['progress'][list(ctl()['progress'])[0]]['doc']['xp']==440,'repeat syncs are idempotent')
        # expired access token -> refresh
        ctl('expire=1');await A.evaluate("S.xp+=5;save()");await sync(A)
        check(await A.evaluate("SB.state")=='ok' and list(ctl()['progress'].values())[0]['doc']['xp']==445,'expired token refreshes and sync continues')
        # restart the app: still signed in, still synced
        await A.reload();await A.wait_for_timeout(1800)
        check(await A.evaluate("sbActive()") and await A.evaluate("S.xp")==445,'after relaunch the phone is still signed in with 445 XP')
        # backups
        check(ctl()['backups']>=1,'a cloud backup was written')
        await A.evaluate("settings()");await A.wait_for_timeout(300)
        txt=await A.evaluate("document.body.innerText")
        check('Signed in as aryan@example.com' in txt,'Settings shows the account and status')
        await A.screenshot(path=os.path.join(QA,'sync_settings.png'),full_page=True)
        check(not A.errs and not B.errs,'no page errors '+str(A.errs+B.errs))
        await b.close()
asyncio.run(main());web.terminate();mock.terminate()
print('RESULT',('FAILED '+str(len(FAIL))) if FAIL else 'ALL PASSED');sys.exit(1 if FAIL else 0)
