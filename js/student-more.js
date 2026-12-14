/* English Skills Practice — localhost mockup: student progress, offline downloads (Android) and settings. */
(() => {
  const { S, ui, esc, icon, pct, fmtDate, D, pending, pkgKey, validatedIn, skillStats, liveAttempts, SKILL_ICON, views: V } = window.APP;
  function attemptsChart(vals) {
    if (vals.length < 2) return '<p class="small muted">Practice speaking at least twice to see your scores side by side.</p>';
    return `<div class="attempts" role="img" aria-label="Speaking scores on a 0 to 100 scale">${vals.map((v, n) => `<i class="${v < 80 ? 'low' : ''}" style="height:${Math.max(3, v)}%;animation-delay:${n * 0.03}s" title="${v}"></i>`).join('')}<span class="line" style="bottom:80%"><span>80 clear</span></span></div>
      <div class="row between tiny muted"><span>Oldest</span><span class="num">Latest ${vals[vals.length - 1]} of 100</span></div>`;
  }
  function practiceDays(a) {
    const days = new Set(a.map((x) => new Date(x.at).toDateString())), t = new Date();
    const cells = Array.from({ length: 14 }, (_, i) => { const d = new Date(t); d.setDate(t.getDate() - 13 + i); return d; });
    return `<div class="days" role="img" aria-label="Days you practiced in the last 14 days: ${cells.filter((d) => days.has(d.toDateString())).length}">${cells.map((d) => `<i class="${days.has(d.toDateString()) ? 'on' : ''}" title="${d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}"></i>`).join('')}</div>
      <div class="row between tiny muted"><span>2 weeks ago</span><span>${cells.filter((d) => days.has(d.toDateString())).length} of 14 days</span><span>Today</span></div>`;
  }
  function improvedWords(a) {
    const first = {}, out = [];
    a.filter((x) => x.skill === 'speaking').forEach((x) => { if (x.score < 80) first[x.label] = true; else if (first[x.label] && !out.includes(x.label)) out.push(x.label); });
    return out;
  }
  function progressView() {
    const a = liveAttempts();
    const better = improvedWords(a);
    const sp = a.filter((x) => x.skill === 'speaking').slice(-12).map((x) => x.score);
    return `<div class="stack screen" style="gap:20px">
      <div class="stack" style="gap:6px"><h1 class="h1">Your progress</h1><p class="muted">Private to you. No ranking or leaderboard; instructors see only anonymous summaries of at least 10 learners.</p></div>
      <div class="grid kpis">
        <div class="card kpi"><b>${a.length}</b><span class="small muted">items practiced</span></div>
        <div class="card kpi"><b>${pct(a.filter((x) => x.ok).length, a.length)}%</b><span class="small muted">correct overall</span></div>
        <div class="card kpi"><b>${Object.keys(S.practice).length}</b><span class="small muted">practice words</span></div>
        ${S.platform === 'android' ? `<div class="card kpi"><b>${pending()}</b><span class="small muted">waiting to sync</span></div>` : ''}
      </div>
      <div class="grid two">
        <div class="card stack"><h2 class="h3">By skill</h2>
          ${['speaking', 'listening', 'reading', 'writing'].map((k) => { const s = skillStats(k); return `<div class="stack" style="gap:6px"><div class="row between small"><span class="row" style="gap:8px">${icon(SKILL_ICON[k], 16)}<b>${D.SKILLS[k].name}</b></span><span class="muted">${s.n ? `${s.acc}% of ${s.n}` : 'Not started'}</span></div><div class="bar"><i style="width:${s.acc}%"></i></div></div>`; }).join('')}
        </div>
        <div class="card stack"><h2 class="h3">Speaking scores</h2>${attemptsChart(sp)}</div>
      </div>
      <div class="grid two">
        <div class="card stack"><h2 class="h3">Practice days</h2>${practiceDays(a)}</div>
        <div class="card stack"><h2 class="h3">Words you improved</h2>${better.length ? `<div class="row" style="gap:6px;flex-wrap:wrap">${better.slice(-12).map((w) => `<span class="chip ok">${icon('check', 12)} ${esc(w)}</span>`).join('')}</div><p class="tiny muted">Words you once mispronounced and later said clearly.</p>` : '<p class="small muted">When a word you mispronounced scores 80 or more later, it appears here.</p>'}</div>
      </div>
      <div class="stack"><h2 class="h3">History</h2>
      ${S.attempts.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Skill</th><th>Item</th><th class="r">Result</th><th>Status</th></tr></thead><tbody>
        ${S.attempts.slice().reverse().slice(0, 30).map((x) => `<tr><td>${fmtDate(x.at)}</td><td>${D.SKILLS[x.skill].name}</td><td>${esc(x.label)}</td>
          <td class="r">${x.skill === 'speaking' ? x.score : x.ok ? 'Correct' : 'Incorrect'}</td>
          <td>${x.voided ? `<span class="chip bad" title="${esc(x.voidReason)}">Voided</span>` : x.synced ? '<span class="chip ok">Synced</span>' : '<span class="chip warn">Pending</span>'}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="card empty">Your history starts after your first activity. Each item shows the date, the result and whether it has synced.</div>'}</div>
    </div>`;
  }
  function downloadsView() {
    const n = pending();
    return `<div class="stack screen" style="gap:20px">
      <div class="stack" style="gap:6px"><h1 class="h1">Offline downloads</h1><p class="muted">Save topics to practice without internet. Results wait on this device and sync when you reconnect.</p></div>
      <div class="card row between"><div class="row">${icon('refresh')}<div><b>${n ? `${n} record${n > 1 ? 's' : ''} waiting to sync` : 'All records synchronized'}</b><div class="small muted">${S.offline ? 'You are offline.' : 'Connected.'}</div></div></div>
        <button class="btn small" data-act="sync" ${!n || S.offline ? 'disabled' : ''}>Synchronize now</button></div>
      ${S.user?.shared ? '<div class="fb bad">Shared-device mode is on, so downloads and offline records are turned off on this device. Change this in Settings if this is your own device.</div>' : ''}
      ${['listening', 'reading', 'writing', 'speaking'].map((k) => `<div class="stack" style="gap:10px"><h2 class="h3 row" style="gap:8px">${icon(SKILL_ICON[k], 18)} ${D.SKILLS[k].name}</h2>
        ${k === 'speaking' ? '<p class="small muted">Model audio can be saved, but pronunciation feedback needs internet.</p>' : ''}
        <div class="table-wrap"><table style="min-width:0"><tbody>${Object.entries(D.TOPICS).map(([t, info]) => {
          const key = pkgKey(k, t), n2 = validatedIn(k, t).length, dl = S.downloads[key], prog = ui.dl && ui.dl[key];
          return `<tr><td style="width:40%"><b>${info.name}</b><div class="tiny muted">${n2} items, about ${Math.max(1, n2 * 3)} KB</div></td>
            <td>${prog != null ? `<div class="bar"><i style="width:${prog}%"></i></div>` : dl ? `<span class="chip ok">${icon('check', 12)} Ready offline</span>` : '<span class="small muted">Not saved</span>'}</td>
            <td style="text-align:right">${dl ? `<button class="btn small danger" data-act="dlRemove" data-v="${key}">Remove</button>` : `<button class="btn small" data-act="dl" data-v="${key}" ${S.offline || prog != null || S.user?.shared ? 'disabled' : ''}>${icon('download', 16)} Download</button>`}</td></tr>`;
        }).join('')}</tbody></table></div></div>`).join('')}
    </div>`;
  }
  function settingsView() {
    const u = S.user || {};
    const sw = (act, on, label, help) => `<label class="check" style="justify-content:space-between;align-items:center;gap:16px"><span><b>${label}</b><br><span class="small muted">${help}</span></span><input type="checkbox" class="switch" data-act="${act}" ${on ? 'checked' : ''}></label>`;
    return `<div class="stack screen" style="gap:18px;max-width:720px">
      <h1 class="h1">Settings</h1>
      <div class="card stack"><h2 class="h3">Profile</h2>
        <div class="grid two" style="gap:10px"><div><div class="tiny muted">Name</div><b>${esc(u.name)}</b></div><div><div class="tiny muted">Email</div><b>${esc(u.email)}</b></div><div><div class="tiny muted">Program</div><b>${esc(u.program || '—')}</b></div></div></div>
      <div class="card stack"><h2 class="h3 row" style="gap:8px">${icon('shield', 18)} Privacy</h2>
        ${sw('voiceConsent', u.voiceConsent, 'Voice consent for speaking practice', 'Your voice is sent to the speech service only while you record. You can replay your own recording right after an attempt; it stays on this device and is deleted when you move on. Raw audio is never stored on the server.')}
        <div class="divider"></div>
        ${sw('shared', u.shared, 'Shared or laboratory device', S.platform === 'android' ? 'Turns off offline downloads and offline records on this device. Sign out when you finish.' : 'Reminds you to sign out and keeps nothing on this computer after you do.')}
      </div>
      <div class="card stack"><h2 class="h3">Display and sound</h2>
        ${sw('big', S.big, 'Larger text', 'Increases text and button size.')}
        <div class="divider"></div>
        ${sw('motion', S.motion, 'Animations', 'Turn off motion effects such as confetti and the recording pulse.')}
        <div class="divider"></div>
        ${sw('sound', S.sound !== false, 'Sounds', 'Short sounds for right and wrong answers, the microphone turning on and off, and finishing an activity.')}
        <div class="divider"></div>
        <div class="row between" style="gap:16px;flex-wrap:wrap"><span><b>Accent</b><br><span class="small muted">The voice you hear and the pronunciation check always use the same accent.${S.accent === 'gb' ? ' Mockup: British uses your device\'s UK voice.' : ''}</span></span>
          <div class="row" role="group" aria-label="Accent" style="gap:8px">${[['us', 'American'], ['gb', 'British']].map(([v, l]) => `<button class="btn small ${S.accent === v ? 'primary' : ''}" data-act="accent" data-v="${v}" aria-pressed="${S.accent === v}">${l}</button>`).join('')}</div></div>
        <div class="divider"></div>
        <div class="row between" style="gap:16px;flex-wrap:wrap"><span><b>Model voice</b><br><span class="small muted">The voice that reads listening items, speaking models and word meanings. Demo American voices by ElevenLabs.</span></span>
          <div class="row" role="group" aria-label="Model voice" style="gap:8px">${[['female', 'Female'], ['male', 'Male']].map(([v, l]) => `<button class="btn small ${S.voice === v ? 'primary' : ''}" data-act="voice" data-v="${v}" aria-pressed="${S.voice === v}">${l}</button>`).join('')}</div></div>
      </div>
      <div class="card stack"><h2 class="h3">Device check</h2><p class="small muted">Run the microphone, speaker and connection check again.</p><div><button class="btn" data-act="go" data-v="setup">${icon('mic', 18)} Check my device</button></div></div>
      <div><button class="btn danger" data-act="signOut">${icon('logout', 18)} Sign out</button></div>
    </div>`;
  }

  Object.assign(V, { progress: progressView, downloads: downloadsView, settings: settingsView });
})();
