// ================= EVENTS =================
const RC = { C: 'var(--faint)', R: '#3D7BD9', E: '#8E5BD0', L: 'var(--gold)' };
for (const k in RC) document.documentElement.style.setProperty('--rc-' + k, RC[k]);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.getAttribute('aria-disabled') === 'true') return;
  const a = b.dataset.act,
    id = b.dataset.id;
  ac();
  switch (a) {
    case 'nav':
      go(id);
      break;
    case 'course':
      S.course = id;
      save();
      go('courses');
      break;
    case 'world': {
      const rec = REG[recommended(S.course)].world.key,
        w = WREG[id];
      S.open[id] = !(S.open[id] ?? (id === rec || w.i === 0));
      save();
      const y = scrollY;
      go('courses');
      scrollTo(0, y);
      break;
    }
    case 'node':
      openNode(id);
      break;
    case 'practise':
      startRound('node', id, true);
      break;
    case 'start':
      startRound(b.dataset.type || 'node', id);
      break;
    case 'lesson':
      closeModal(true);
      lesson(id, false);
      break;
    case 'exstep':
      exStep();
      break;
    case 'exall':
      exStep(true);
      break;
    case 'lessondone':
      lessonDone(id);
      break;
    case 'lnext':
      lgo(LSN.page + 1);
      break;
    case 'lprev':
      lgo(LSN.page - 1);
      break;
    case 'lgo':
      lgo(+id);
      break;
    case 'lopt':
      lAnswer(b.dataset.k);
      break;
    case 'lchk':
      lChkNext();
      break;
    case 'lretry':
      LSN.chk = null;
      renderLesson();
      break;
    case 'lclose': {
      const k = LSN && LSN.k;
      LSN = null;
      if (k) go('courses');
      else go('today');
      break;
    }
    case 'sheetv':
      reviewSheet(id);
      break;
    case 'home2':
      go('courses');
      break;
    case 'print':
      print();
      break;
    case 'wboss': {
      const w = WREG[id];
      modal(
        `<div class="box-h"><span class="mark">${ic('trophy', 18)}</span><div><div class="t-label">${CREG[S.course].name}, ${esc(w.title)}</div><h2 class="t-title">Chapter test</h2></div><button class="icon-btn close" data-act="close" aria-label="Close">${ic('x')}</button></div><p style="margin:0;color:var(--ink-2);line-height:1.6">${w.nodes.length * ctPer(w)} questions: ${ctPer(w)} from each of the ${w.nodes.length} topics, in exam format, with no hints. Get ${ctPer(w) === 3 ? '2 of 3' : 'both'} right on a topic and you master it, so you can skip practising what you already know. Pass every topic for 60 XP and 10 gems.</p><div class="stack"><button class="btn btn-primary btn-lg btn-block" data-act="go" data-t="wboss" data-id="${id}">Begin test</button></div>`
      );
      break;
    }
    case 'final':
      if (!finalUnlocked(CREG[S.course])) {
        toast('Pass three chapter tests to unlock the course exam', 'lock');
        return;
      }
      startRound('final');
      break;
    case 'review':
      startRound('review');
      break;
    case 'sprint':
      startSprint();
      break;
    case 'fix':
      startRound('fix');
      break;
    case 'go': {
      const t = b.dataset.t;
      if (t === 'node' || t === 'wboss') startRound(t, id);
      else if (['final', 'review', 'fix'].includes(t)) startRound(t);
      else go('today');
      break;
    }
    case 'close':
      closeModal();
      break;
    case 'opt':
      answer(b.dataset.k);
      break;
    case 'selopt':
      selToggle(b);
      break;
    case 'selcheck':
      selCheck();
      break;
    case 'sopt':
      sAnswer(b.dataset.k);
      break;
    case 'typed':
      submitTyped();
      break;
    case 'cont':
      next();
      break;
    case 'hint':
      useHint();
      break;
    case 'fifty':
    case 'shield':
    case 'skip':
      usePup(a);
      break;
    case 'sol': {
      const s = $('#sol');
      if (s) {
        s.hidden = false;
        b.remove();
      }
      break;
    }
    case 'togglefocus':
      S.focus = !S.focus;
      save();
      if (RD && !RD.locked) renderQ();
      toast(S.focus ? 'Focus mode on' : 'Focus mode off', 'focus');
      break;
    case 'quit':
      modal(
        `<div class="box-h"><h2 class="t-title">End this round?</h2></div><p style="margin:0;color:var(--ink-2)">Answers so far still count toward mastery, but you won't get a result or reward for this round.</p><div class="stack" style="flex-direction:row;justify-content:flex-end"><button class="btn btn-secondary" data-act="close">Keep going</button><button class="btn btn-primary" data-act="home">End round</button></div>`
      );
      break;
    case 'home':
      closeModal(true);
      go('today');
      break;
    case 'openpending':
      openPending();
      break;
    case 'collect': {
      addXp(+b.dataset.x || 0);
      checkAch();
      checkQuests();
      save();
      if (b.dataset.more) {
        openPending();
      } else {
        closeModal(true);
        if (VIEW.main) go(VIEW.name);
        else {
          const r = document.querySelector('.reward.pulse');
          if (r) r.remove();
        }
      }
      if (QUEUE.length) setTimeout(flushQueue, 250);
      break;
    }
    case 'libtab':
      LIBTAB = id;
      go('library');
      break;
    case 'card':
      cardModal(id);
      break;
    case 'ink':
      S.ink = id;
      save();
      go('library');
      toast(`${INKS.find(x => x.id === id).n} ink in use`);
      break;
    case 'appear':
      if (!ownsTheme(id)) break;
      S.appearance = id;
      LIBTAB = 'appear';
      applyAppearance();
      save();
  if (b.dataset.stay) settings();
  else {
    closeModal();
    go('library');
  }
      break;
    case 'buy': {
      const P = { chestR: 30, freeze: 20, fifty: 5, shield: 8, skip: 4 }[id];
      if (S.gems < P) return;
      S.gems -= P;
      if (id === 'freeze') {
        if (S.freezes >= 2) {
          S.gems += P;
          return;
        }
        S.freezes++;
      } else if (id === 'chestR') {
        S.pendingChests.push('R');
        save();
        openPending();
        return;
      } else S.inv[id]++;
      save();
      go('library');
      toast('Added');
      break;
    }
    case 'level':
      levelModal();
      break;
    case 'settings':
      settings();
      break;
    case 'goal':
      S.goal = +id;
      save();
      if (VIEW.main) go(VIEW.name);
      settings();
      break;
    case 'tset':
      S[id] = !S[id];
      save();
      settings();
      break;
    case 'reset':
      settings(true);
      break;
    case 'xfer':
      transfer(id);
      break;
    case 'xcopy':
      xCopy();
      break;
    case 'remind':
      addReminder();
      break;
    case 'exams':
      EXF = null;
      exams();
      break;
    case 'guide':
      closeModal(true);
      examGuide(id);
      break;
    case 'flag':
      flagQ();
      break;
    case 'explain': {
      const q = RD && RD.queue[RD.i];
      if (q) {
        const w = document.querySelector('.opt.wrong');
        const pk = w ? w.dataset.k : null;
        askModal(
          q.nk,
          q,
          pk,
          pk && pk !== q.answer
            ? 'Explain this question step by step: why is the correct answer right, and where did my answer go wrong?'
            : 'Explain this question step by step, and why the correct answer is right.'
        );
      }
      break;
    }
    case 'lessonask':
      askModal(id, null, null, null);
      break;
    case 'notes':
      notesModal();
      break;
    case 'notedel':
      deleteDoc(id);
      break;
    case 'askclear':
      TUT.ctx = null;
      if (VIEW.main && VIEW.name === 'ask') go('ask');
      else {
        const c = document.querySelector('.ctxchip');
        if (c) c.remove();
      }
      break;
    case 'asksug':
      askSend(b.textContent);
      break;
    case 'aisettings':
      aiSettings();
      break;
    case 'mocks':
      mockModal(id);
      break;
    case 'learnpick':
      learnPick(id);
      break;
    case 'lnpick':
      learnPick(id);
      break;
    case 'learn':
      learnStart(id);
      break;
    case 'lnresume':
      learnResume();
      break;
    case 'lnexit':
      if (LN && LN.phase !== 'done') lnSave();
      lnExit();
      break;
    case 'lnopt':
      lnPick(id);
      break;
    case 'lnconf':
      lnConf(id);
      break;
    case 'lnmic':
      lnMic();
      break;
    case 'lnsubmit':
      if (!LN) break;
      if (LN.phase === 'measure') learnProbeDone();
      else learnTeachDone();
      break;
    case 'lnnext':
      learnNextProbe();
      break;
    case 'lnteach':
      learnTeach();
      break;
    case 'lnplanview':
      learnPlanView();
      break;
    case 'lnskip':
      lnSkip(id);
      break;
    case 'lnpractice': {
      const st = lnStore();
      st.practiceDue = today() + 2;
      save();
      LN = null;
      closeModal(true);
      startRound('blind');
      break;
    }
    case 'smsel':
      if (Date.now() - (SM.justDragged || 0) < 350) break;
      smSel(id);
      break;
    case 'smlab':
      SM.labels = !(SM.labels ?? (allNodes(S.course).length <= 24 || innerWidth > 700));
      smRender();
      break;
    case 'smzoom':
      smZoom(id);
      break;
    case 'ws':
      closeModal(true);
      wsOpen(id);
      break;
    case 'wstab':
      WS.tab = id;
      wsRender();
      break;
    case 'wsdeg':
      S.ws.deg = !S.ws.deg;
      MX_DEG = S.ws.deg;
      save();
      wsRender();
      break;
    case 'wskey':
      wsKey(id);
      break;
    case 'wsdel': {
      const w = S.ws;
      w.lines.splice(+id, 1);
      if (!w.lines.length) w.lines = [''];
      save();
      wsRender();
      break;
    }
    case 'wsadd':
      wsAdd();
      break;
    case 'wsdiff':
      wsDiff();
      break;
    case 'wstex':
      wsTex();
      break;
    case 'wsask':
      wsAsk();
      break;
    case 'wsclear':
      S.ws.lines = [''];
      save();
      wsRender();
      break;
    case 'wsex':
      S.ws.lines = WS_EX[+id].slice();
      save();
      wsRender();
      break;
    case 'wsfadd':
      S.ws.fns.push('');
      save();
      wsRender();
      break;
    case 'wsfdel':
      S.ws.fns.splice(+id, 1);
      if (!S.ws.fns.length) S.ws.fns = [''];
      save();
      wsRender();
      break;
    case 'wsdfn':
      S.ws.dfn = !S.ws.dfn;
      save();
      wsRender();
      break;
    case 'wszoom':
      wsZoom(id);
      break;
    case 'wspen':
      WS.pen = id;
      wsRender();
      break;
    case 'wscvclear':
      WS.ink = null;
      wsRender();
      break;
    case 'wscvsend':
      wsCanvasSend();
      break;
    case 'wsshare':
      wsShare();
      break;
    case 'pt':
      ptModal();
      break;
    case 'ptsel': {
      PTSEL = id;
      const box = $('#ptinfo');
      if (box) box.innerHTML = ptInfo(PTS[id]);
      document.querySelectorAll('.pt-c').forEach(c => c.classList.toggle('on', c.dataset.id === id));
      break;
    }
    case 'units':
      unitsModal();
      break;
    case 'uex': {
      const i = $('#uin');
      if (i) {
        i.value = b.textContent;
        uRun();
      }
      break;
    }
    case 'fbd':
      fbdModal();
      break;
    case 'fbdadd':
      fbdPreset(id);
      break;
    case 'fbddel':
      fbdState().F.splice(+id, 1);
      save();
      fbdModal();
      break;
    case 'fbdtilt':
      fbdState().tilt = !fbdState().tilt;
      save();
      fbdModal();
      break;
    case 'pj':
      pjModal();
      break;
    case 'tri':
      triModal();
      break;
    case 'trigo':
      triRun();
      break;
    case 'vs':
      vsModal();
      break;
    case 'vsmol':
      vsModal(id);
      break;
    case 'ed':
      edModal();
      break;
    case 'stoich':
      stoichRun();
      break;
    case 'lib':
      libModal(id);
      break;
    case 'libc':
      LIBC = id;
      libModal(id);
      break;
    case 'guided':
      closeModal(true);
      S.course = REG[id].course.id;
      startRound('guided', id);
      break;
    case 'focus':
      focusModal();
      break;
    case 'fsstart':
      fsStart();
      break;
    case 'fspwchange':
      fsPwChangeModal();
      break;
    case 'fsstop':
      fsStop(false);
      break;
    case 'fsobj': {
      const l = S.fsLog || [];
      if (l.length) l[l.length - 1].done = id === '1';
      save();
      closeModal();
      break;
    }
    case 'cal':
      calModal();
      break;
    case 'calm': {
      CALM.m += +id;
      if (CALM.m < 0) {
        CALM.m = 11;
        CALM.y--;
      }
      if (CALM.m > 11) {
        CALM.m = 0;
        CALM.y++;
      }
      calModal();
      break;
    }
    case 'calics':
      calIcs();
      break;
    case 'exkind':
      exFormRead();
      EXF.kind = id;
      exams();
      break;
    case 'ch':
      chModal(id);
      break;
    case 'chgo':
      chStart({ s: Math.floor(Math.random() * 2 ** 31), c: b.dataset.c, w: id, v: APP_VER });
      break;
    case 'chplay':
      try {
        chStart(b64d(id));
      } catch (e) {
        toast('That challenge couldn’t be opened');
      }
      break;
    case 'chshare':
      chShare(b64d(id));
      break;
    case 'diag':
      diagModal();
      break;
    case 'errclear':
      errClear();
      break;
    case 'syncsave':
      syncSave();
      break;
    case 'syncnow':
      flushCloud().then(() => {
        toast(cloudErr ? 'Couldn’t reach sync. Try again in a moment' : 'Synced', 'check');
        settings();
      });
      break;
    case 'doc':
      docModal(id);
      break;
    case 'doctool':
      docTool(b.dataset.d, id);
      break;
    case 'docredo':
      DOC_FORCE = true;
      docTool(b.dataset.d, id);
      break;
    case 'docplay':
      docPlay(id);
      break;
    case 'docshare':
      docShare(id);
      break;
    case 'docask':
      docAsk(id);
      break;
    case 'rec':
      recModal();
      break;
    case 'recgo':
      recToggle();
      break;
    case 'recsave':
      recSave();
      break;
    case 'recclear':
      REC.text = '';
      recModal();
      break;
    case 'fc':
      fcStart(id);
      break;
    case 'fcshow':
      if (FC) {
        FC.shown = true;
        fcRender();
      }
      break;
    case 'fcrate':
      fcRate(+id);
      break;
    case 'balancer':
      balancerModal();
      break;
    case 'mic':
      micToggle();
      break;
    case 'speak': {
      const m = TUT.msgs[+id];
      if (m && m.content) speakText(m.content);
      break;
    }
    case 'mockgo': {
      const sp = mockSpec(id, b.dataset.c || S.course, b.dataset.e);
      if (!b.dataset.ok && sp.mins >= 60) mockIntro(id, b.dataset.c || S.course, b.dataset.e);
      else startMock(id, b.dataset.c || S.course, b.dataset.e);
      break;
    }
    case 'finals':
      openFinals();
      break;
    case 'finadd':
      finAdd(b.dataset.c);
      break;
    case 'findel':
      S.exams = (S.exams || []).filter(e => e.id !== id);
      save();
      openFinals();
      break;
    case 'finmin':
      S.finMin = Number(id) || 180;
      save();
      openFinals();
      break;
    case 'wdone':
      RD.wstage = 'photo';
      writtenStage();
      break;
    case 'wskip':
      RD.wdone = true;
      mockEnd();
      break;
    case 'wmark':
      b.disabled = true;
      wMark();
      break;
    case 'wrm':
      (RD.wimgs[id] || []).splice(Number(b.dataset.j), 1);
      focusView(writtenHtml());
      break;
    case 'mockresume':
      resumeMock();
      break;
    case 'mockdiscard':
      mockClear();
      go('today');
      toast('Exam discarded');
      break;
    case 'mockfinish':
      modal(
        `<div class="box-h"><h2 class="t-title">Finish the exam now?</h2></div><p style="margin:0;color:var(--ink-2)">${RD && RD.mock ? RD.base - RD.log.length : 0} questions are unanswered and will count as wrong.</p><div class="stack" style="flex-direction:row;gap:8px"><button class="btn btn-ghost" data-act="close">Keep going</button><button class="btn btn-primary" data-act="mockdone">Finish and see report</button></div>`
      );
      break;
    case 'mockdone':
      closeModal(true);
      endRound();
      break;
    case 'conf': {
      if (!RD || !RD.lastQ) break;
      lpConf(RD.lastQ.nk, id, RD.lastOk);
      b.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
      break;
    }
    case 'errtag': {
      if (!RD || !RD.lastQ) break;
      lpErr(RD.lastQ.nk, id);
      b.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b));
      break;
    }
    case 'topic':
      topicSheet(id);
      break;
    case 'plango':
      closeModal(true);
      planGo(id, b.dataset.t);
      break;
    case 'cview':
      S.cview = id;
      save();
      go('courses');
      break;
    case 'dmin': {
      const o = [20, 30, 45, 60, 90, 120];
      S.dailyMin = o[(o.indexOf(S.dailyMin || 45) + 1) % o.length];
      save();
      if ($('#modal').classList.contains('show')) settings();
      else go('today');
      toast(`Plan set to ${S.dailyMin} min a day`, 'check');
      break;
    }
    case 'backups':
      backupsModal();
      break;
    case 'bkrestore':
      bkRestore(id);
      break;
    case 'bknow':
      lpBackup(true).then(() => {
        toast('Backed up', 'check');
        backupsModal();
      });
      break;
    case 'tmode':
      TUT.tmode = id;
      go('ask');
      break;
    case 'askalt':
      askAlt();
      break;
    case 'askmode':
      if (TUT.mode === 'grade') gradeRead();
      TUT.mode = id;
      go('ask');
      break;
    case 'gcourse':
      gradeRead();
      gradeState().course = id;
      go('ask');
      break;
    case 'gradesend':
      gradeSend();
      break;
    case 'gradenew': {
      const g = gradeState();
      g.res = null;
      g.q = '';
      g.outOf = '';
      go('ask');
      break;
    }
    case 'gradeask':
      gradeAsk();
      break;
    case 'aikeysave':
      aiKeySave();
      break;
    case 'aikeydel':
      aiKeyDel();
      break;
    case 'aitest':
      aiTest();
      break;
    case 'keyshow':
      keyShow(b);
      break;
    case 'keypaste':
      keyPaste();
      break;
    case 'attdel':
      attDel(id);
      break;
    case 'attnote':
      attNote(id);
      break;
    case 'flags':
      flags();
      break;
    case 'flagcopy':
      xCopy();
      break;
    case 'flagclear':
      S.flags = [];
      save();
      flags();
      break;
    case 'whatsnew':
      whatsNew();
      break;
    case 'excourse':
      exFormRead();
      EXF.course = id;
      EXF.worlds = [];
      exams();
      break;
    case 'exadd':
      exAdd();
      break;
    case 'exdel':
  S.exams = (S.exams || []).filter(e => e.id !== id);
  save();
  if (VIEW.main) go(VIEW.name);
  exams();
      break;
    case 'xshare':
      navigator
        .share({ title: 'Margin progress', text: encState() })
        .then(() => {
          S.lastBackup = Date.now();
          save();
          toast('Progress code shared', 'check');
        })
        .catch(() => {});
      break;
    case 'xcheck': {
      try {
        XFER = decState($('#xin').value);
        transfer('confirm');
      } catch (e) {
        transfer(
          'in',
          e.message.includes('Margin') || e.message.includes('code')
            ? e.message
            : 'That code couldn’t be read. Copy the whole thing and try again.'
        );
      }
      break;
    }
    case 'ximport': {
      const keep = S.muted;
      S = merge(XFER);
      S.v4seen = true;
      XFER = null;
      save();
      applyAppearance();
      closeModal(true);
      go('today');
      toast('Progress imported', 'check');
      break;
    }
    case 'reset2': {
      const keep = S.muted;
      S = DEF();
      S.muted = keep;
      S.v4seen = true;
      save();
      closeModal(true);
      go('today');
      break;
    }
    case 'welcome':
      welcomeDone();
      break;
    default:
      if (
        !(typeof sbAct === 'function' && sbAct(a, b)) &&
        !(typeof ccAct === 'function' && ccAct(a, b)) &&
        !(typeof wpAct === 'function' && wpAct(a, b)) &&
        typeof rdAct === 'function'
      )
        rdAct(a, b);
  }
});
document.addEventListener('keydown', e => {
  const mOpen = $('#modal').classList.contains('show');
  if (e.key === 'Escape') {
    if (mOpen) {
      if (!$('#modal').dataset.locked) closeModal();
      return;
    }
    if (RD && !RD.done) {
      document.querySelector('[data-act=quit]')?.click();
      return;
    }
    if (BZ) {
      go('today');
      return;
    }
    if (!VIEW.main) go('today');
    return;
  }
  if (mOpen) return;
  if (e.target.matches('input')) return;
  if ($('#sheet').classList.contains('show')) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      next();
    }
    return;
  }
  if (!VIEW.main && LSN && !RD && !BZ) {
    const onBtn = document.activeElement && document.activeElement.matches('button');
    const pg = LSN.pages[LSN.page];
    if (pg.id === 'check' && LSN.chk && !LSN.chk.done) {
      const kk = /^[1-9]$/.test(e.key) ? +e.key : 0;
      if (kk && LSN.chk.picked == null) {
        const o = [...document.querySelectorAll('[data-act=lopt]')][kk - 1];
        if (o) o.click();
        return;
      }
      if (e.key === 'Enter' && LSN.chk.picked != null && !onBtn) {
        e.preventDefault();
        lChkNext();
        return;
      }
    }
    if (e.key === 'ArrowRight') {
      const b = $('#lnext');
      if (b && b.dataset.act === 'lnext') {
        e.preventDefault();
        b.click();
      }
      return;
    }
    if (e.key === 'ArrowLeft') {
      if (LSN.page > 0) {
        e.preventDefault();
        lgo(LSN.page - 1);
      }
      return;
    }
    if (e.key === 'Enter' && !onBtn) {
      e.preventDefault();
      if (pg.id === 'ex' && document.querySelector('[data-act=exstep]')) {
        exStep();
        return;
      }
      const b = $('#lnext');
      if (b) b.click();
      return;
    }
    return;
  }
  if (RD && !RD.done && !RD.locked) {
    if (e.key === 'Enter' && RD.queue[RD.i] && RD.queue[RD.i].sel) {
      e.preventDefault();
      selCheck();
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      useHint();
      return;
    }
    if (e.key === 'f' || e.key === 'F') {
      document.querySelector('[data-act=togglefocus]')?.click();
      return;
    }
  }
  const k = /^[1-9]$/.test(e.key) ? +e.key : { a: 1, b: 2, c: 3, d: 4 }[e.key.toLowerCase()] || 0;
  if (k && ((RD && !RD.done && !RD.locked) || BZ)) {
    const sel = BZ ? '[data-act=sopt]' : '[data-act=opt],[data-act=selopt]';
    const o = [...document.querySelectorAll(sel)][k - 1];
    if (o && !o.disabled) o.click();
  }
});
