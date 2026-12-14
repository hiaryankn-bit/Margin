from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(service_workers='block')
    errors=[]
    p.on('pageerror', lambda e: errors.append(e))
    p.route('**/*', lambda r:r.fulfill(path=str(Path(__file__).resolve().parents[2]/'index.html'),content_type='text/html') if r.request.url=='https://margin.invalid/' else r.abort())
    p.goto('https://margin.invalid/')
    p.set_default_timeout(4000)
    p.evaluate("""closeModal(true);
function sampleDay() {
  S = DEF();
  Object.assign(S, {name:'Alex', xp:1260, dailyMin:45, streak:7, bestStreak:7, lastDay:dayStr(),
    course:'m135', myCourses:['m135','m137','chem','phys'], labsAdded:1, v4seen:true, seenVer:APP_VER,
    muted:true, appearance:'paper', lastBackup:Date.now()});
  ensureDaily();
  [25,40,30,55,35,45,15].forEach((m,i) => {
    S.hist[dayStr(dayOffset(i-6))] = {ms:m*60000, q:m, c:Math.round(m*.8), xp:m*3};
  });
  S.myCourses.forEach((id,i) => {
    const nodes = allNodes(id);
    nodes.slice(0, Math.round(nodes.length * [.65,.46,.75,.32][i])).forEach((n,j) => {
      S.stars[n.key] = j%4===2 ? 2 : 3;
      S.lessonSeen[n.key] = 1;
      const h = j%4===2 ? [1,0,1,1] : [1,1,1,1,1,1];
      S.srs[n.key] = { h, m:h.map(()=>8), box:4, due:today()+6,
        attemptIds:h.map((_,k)=>(Date.now()-(h.length-k)*86400000)+'-demo') };
    });
  });
  S.exams = [['chem','Chemistry midterm',3],['m137','Calculus final',6]].map(([course,title,days])=>({
    id:course+'demo',course,title,date:dayStr(dayOffset(days)),worlds:[CREG[course].worlds[0].key],kind:'test'
  }));
  ['chem','m137','phys'].forEach((id,i) => {
    const k = allNodes(id)[i ? 2 : 0].key;
    S.srs[k].due = today()-[4,2,1][i];
    Object.assign(lp(k),{n:6,c:5,msN:6,ms:[8,12,10][i]*60000});
  });
  // Generate questions once using the real mixed-exam engine.
  mockClear();
  startMock('mixed','m135');
  RD.t0 -= 12*60000;
  RD.deadline -= 12*60000;
  RD.log = RD.queue.slice(0,6).map((q,i)=>({q,ok:i!==2,key:i===2?'':q.answer,assisted:false,ms:120000}));
  RD.i = 6;
  RD.draft = null;
  mockPersist();
  clearInterval(MOCKT);
  save();
}
sampleDay();go('today')""")
    p.emulate_media(reduced_motion='reduce')
    for width,height in [(1440,900),(390,844),(320,700),(768,1024),(900,800),(1024,768)]:
        p.set_viewport_size(dict(width=width,height=height))
        for theme in ['paper','graphite']:
            for view in ['today','courses']:
                p.evaluate(f"S.appearance='{theme}';go('today')")
                if view=='courses':
                    p.locator('[data-act=nav][data-id=courses]:visible').first.click()
                    assert p.locator('.ui-course').count()==4
                else:
                    assert '30 min left' in p.locator('.ui-plan').inner_text()
                    assert 'NaN' not in p.locator('.ui-plan').inner_text()
                p.evaluate("document.fonts.ready.then(()=>true)")
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    print('layouts passed')
    def click(selector):
        p.locator(selector+':visible').first.click()
    click('[data-ui=theme]')
    assert p.evaluate("S.appearance==='paper'")
    click('.ui-course[data-id=chem]')
    assert p.evaluate("S.course==='chem'")
    click('[data-ui=overview]')
    click('[data-act=nav][data-id=today]')
    p.keyboard.press('Control+k')
    p.fill('#ui-query','limits')
    assert p.locator("[data-ui=hit]").count() > 0
    p.keyboard.press('Enter')
    assert p.evaluate("S.course==='m137' || S.course==='m135'")
    p.evaluate("go('today')")
    click('[data-ui=budget]')
    click('[data-ui=set][data-id="30"]')
    assert p.evaluate('S.dailyMin===30')
    click('[data-ui=budget]')
    click('[data-ui=set][data-id="45"]')
    click('.ui-feature [data-act=mockresume]')
    assert p.evaluate("RD.i===6 && RD.log.length===6 && !VIEW.main")
    p.evaluate("clearInterval(MOCKT);go('today')")
    click('[data-ui=options]')
    click('[data-act=mockdiscard]')
    assert p.evaluate('!mockSaved()')
    click('.ui-feature [data-act=plango]')
    assert p.evaluate("!VIEW.main")
    assert not errors, str(errors)[:500]
    print('interactions passed')
    b.close()
