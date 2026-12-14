/* English Skills Practice — localhost mockup: administrator and validator screens (web only). */
(() => {
  const { S, ui, save, render, esc, icon, toast, norm, pct, fmtDate, itemLabel, actions: A, views: V, D } = window.APP;
  const STATUS = {
    draft: ['Draft', ''],
    'needs-validation': ['Needs validation', 'warn'],
    validated: ['Validated', 'ok'],
    returned: ['Returned', 'bad']
  };
  const chip = (s) => `<span class="chip ${STATUS[s][1]}">${STATUS[s][0]}</span>`;
  const aiTag = (i) => (i.aiDraft ? ' <span class="chip ai" title="Drafted with AI assistance; check facts, answers and wording">AI draft</span>' : '');
  const today = () => new Date().toISOString().slice(0, 10);
  const log = (what) => { S.audit.unshift({ at: new Date().toISOString(), who: S.user?.name || 'Administrator', what }); };

  /* ---------- content manager ---------- */
  function editor() {
    const e = ui.edit; if (!e) return '';
    const typeFields = {
      speaking: `<div class="field"><label class="lbl" for="ed-text">Word or sentence to say</label><input id="ed-text" class="input" data-model="edit.text" value="${esc(e.text)}"></div>`,
      listening: `<div class="field"><label class="lbl" for="ed-text">Audio text (played with text-to-speech)</label><input id="ed-text" class="input" data-model="edit.text" value="${esc(e.text)}"></div>`,
      reading: `<div class="field"><label class="lbl" for="ed-p">Passage</label><textarea id="ed-p" class="input" data-model="edit.passage">${esc(e.passage)}</textarea></div>
        <div class="field"><label class="lbl" for="ed-q">Question</label><input id="ed-q" class="input" data-model="edit.q" value="${esc(e.q)}"></div>
        ${[0, 1, 2].map((i) => `<div class="field"><label class="lbl" for="ed-o${i}">Option ${String.fromCharCode(65 + i)}${i === Number(e.a || 0) ? ' (correct)' : ''}</label><input id="ed-o${i}" class="input" data-model="edit.opts.${i}" value="${esc((e.opts || [])[i])}"></div>`).join('')}
        <div class="field"><label class="lbl" for="ed-lvl">Comprehension level</label><select id="ed-lvl" class="input" data-model="edit.lvl">${Object.entries(D.COMPREHENSION).map(([k, v]) => `<option value="${k}" ${(e.lvl || 'literal') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div class="field"><label class="lbl" for="ed-a">Correct option</label><select id="ed-a" class="input" data-model="edit.a">${[0, 1, 2].map((i) => `<option value="${i}" ${Number(e.a || 0) === i ? 'selected' : ''}>${String.fromCharCode(65 + i)}</option>`).join('')}</select></div>`,
      writing: `<div class="field"><label class="lbl" for="ed-type">Activity type</label><select id="ed-type" class="input" data-model="edit.type" data-act="edType"><option value="blank" ${e.type === 'blank' ? 'selected' : ''}>Missing word</option><option value="arrange" ${e.type === 'arrange' ? 'selected' : ''}>Arrange the words</option><option value="fix" ${e.type === 'fix' ? 'selected' : ''}>Fix the sentence</option><option value="free" ${e.type === 'free' ? 'selected' : ''}>Free writing (typed or handwritten)</option></select></div>
        ${e.type === 'free' ? `<div class="field"><label class="lbl" for="ed-pr">Writing prompt</label><textarea id="ed-pr" class="input" data-model="edit.prompt">${esc(e.prompt)}</textarea></div>
          <div class="field"><label class="lbl" for="ed-min">Minimum words</label><input id="ed-min" class="input" type="number" min="5" data-model="edit.min" value="${esc(e.min || 30)}"></div>`
        : e.type === 'arrange' ? `<div class="field"><label class="lbl" for="ed-s">Correct sentence (students see the words shuffled)</label><input id="ed-s" class="input" data-model="edit.sentence" value="${esc(e.sentence)}"></div>`
        : e.type === 'fix' ? `<div class="field"><label class="lbl" for="ed-w">Sentence with one error</label><input id="ed-w" class="input" data-model="edit.wrong" value="${esc(e.wrong)}"></div>
          <div class="field"><label class="lbl" for="ed-ans">Correct sentence</label><input id="ed-ans" class="input" data-model="edit.answer" value="${esc(e.answer)}"></div>`
        : `<div class="grid two" style="gap:10px"><div class="field"><label class="lbl" for="ed-b">Text before the blank</label><input id="ed-b" class="input" data-model="edit.before" value="${esc(e.before)}"></div>
          <div class="field"><label class="lbl" for="ed-af">Text after the blank</label><input id="ed-af" class="input" data-model="edit.after" value="${esc(e.after)}"></div></div>
          <div class="field"><label class="lbl" for="ed-ans">Accepted answers (comma-separated)</label><input id="ed-ans" class="input" data-model="edit.answer" value="${esc(e.answer)}"></div>
          <div class="field"><label class="lbl" for="ed-h">Hint</label><input id="ed-h" class="input" data-model="edit.hint" value="${esc(e.hint)}"></div>`}`
    };
    return `<div class="card stack editor" style="gap:14px">
      <div class="row between"><h2 class="h2">${e.id ? 'Edit item ' + esc(e.id) : 'New item'}</h2><button class="iconbtn" data-act="edClose" aria-label="Close">${icon('x', 18)}</button></div>
      <div class="grid two" style="gap:10px">
        <div class="field"><label class="lbl" for="ed-sk">Skill</label><select id="ed-sk" class="input" data-model="edit.skill" data-act="edType" ${e.id ? 'disabled' : ''}>${Object.entries(D.SKILLS).map(([k, s]) => `<option value="${k}" ${e.skill === k ? 'selected' : ''}>${s.name}</option>`).join('')}</select></div>
        <div class="field"><label class="lbl" for="ed-tp">Topic</label><select id="ed-tp" class="input" data-model="edit.topic">${Object.entries(D.TOPICS).map(([k, t]) => `<option value="${k}" ${e.topic === k ? 'selected' : ''}>${t.name}</option>`).join('')}</select></div>
        <div class="field"><label class="lbl" for="ed-cr">Course lesson</label><select id="ed-cr" class="input" data-model="edit.course"><option value="" ${D.courseKey(e) === '' ? 'selected' : ''}>None (supplementary)</option>${Object.entries(D.COURSES).map(([k, c]) => `<option value="${k}" ${D.courseKey(e) === k ? 'selected' : ''}>${c.course} · ${c.when}: ${c.lesson}</option>`).join('')}</select></div>
        <div class="field"><label class="lbl" for="ed-df">Difficulty (validator rating)</label><select id="ed-df" class="input" data-model="edit.diff">${[['-1', 'Easy'], ['0', 'Medium'], ['1', 'Hard']].map(([v, l]) => `<option value="${v}" ${String(e.diff ?? { words: -1, vocabulary: 0, sentences: 1 }[e.topic] ?? 0) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      </div>
      ${typeFields[e.skill]}
      ${e.skill === 'reading' || e.skill === 'writing' ? `<div class="field"><label class="lbl" for="ed-why">Explanation shown after answering</label><textarea id="ed-why" class="input" data-model="edit.why">${esc(e.why)}</textarea></div>` : ''}
      ${e.id && e.status === 'validated' ? '<p class="small muted">Saving changes sends this item back to the validation queue. Students keep seeing the validated version until it is approved again.</p>' : ''}
      <div class="row"><button class="btn primary" data-act="edSave" data-v="needs-validation">Submit for validation</button><button class="btn" data-act="edSave" data-v="draft">Save as draft</button></div>
    </div>`;
  }
  V['admin-content'] = () => {
    const f = ui.filter || 'all';
    const counts = { all: S.items.length };
    S.items.forEach((i) => { counts[i.status] = (counts[i.status] || 0) + 1; });
    const sk = ui.skillFilter || 'all';
    const cf = ui.courseFilter || 'all';
    const inCourse = (i) => { const c = D.courseOf(i); return cf === 'all' || (cf === 'none' ? !c : c && c.course === cf); };
    const rows = S.items.filter((i) => (f === 'all' || i.status === f) && (sk === 'all' || i.skill === sk) && inCourse(i));
    return `<div class="stack screen" style="gap:18px">
      <div class="row between"><div class="stack" style="gap:6px"><h1 class="h1">Content</h1><p class="muted">Practice items for all four skills. Only validated items reach students.</p></div>
        <div class="row" style="gap:8px"><button class="btn" data-act="impOpen">${icon('upload', 18)} Import from spreadsheet</button><button class="btn primary" data-act="edNew">${icon('plus', 18)} New item</button></div></div>
      ${importer()}
      ${editor()}
      <div class="row between">
        <div class="tabs" role="group" aria-label="Status">${['all', 'validated', 'needs-validation', 'returned', 'draft'].map((s) => `<button data-act="filter" data-v="${s}" aria-pressed="${f === s}">${s === 'all' ? 'All' : STATUS[s][0]} <span class="muted">${counts[s] || 0}</span></button>`).join('')}</div>
        <select class="input" style="width:auto;min-height:40px" data-act="skillFilter" aria-label="Skill"><option value="all">All skills</option>${Object.entries(D.SKILLS).map(([k, s]) => `<option value="${k}" ${sk === k ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
        <select class="input" style="width:auto;min-height:40px" data-act="courseFilter" aria-label="Course">${[['all', 'All courses'], ['IRS 1', 'IRS 1'], ['IRS 2', 'IRS 2'], ['GEC 1', 'GEC 1'], ['none', 'Not linked']].map(([v, l]) => `<option value="${v}" ${cf === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </div>
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>Skill</th><th>Topic</th><th>Course</th><th>Item</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>
        ${rows.map((i) => `<tr><td class="muted">${i.id}</td><td>${D.SKILLS[i.skill].name}</td><td>${D.TOPICS[i.topic].name}</td><td class="small">${(() => { const c = D.courseOf(i); return c ? esc(c.course + ' · ' + c.lesson) : '<span class="muted">—</span>'; })()}</td><td style="max-width:360px">${esc(itemLabel(i))}${aiTag(i)}${i.comment ? `<div class="tiny" style="color:var(--bad-ink)">Validator: ${esc(i.comment)}</div>` : ''}</td><td>${chip(i.status)}</td><td class="muted">${i.updated}</td>
          <td><button class="btn small" data-act="edOpen" data-v="${i.id}">Edit</button></td></tr>`).join('') || '<tr><td colspan="8" class="empty">No items match this filter.</td></tr>'}
      </tbody></table></div>
    </div>`;
  };
  const blankEdit = (skill) => ({ skill, topic: 'words', type: 'blank', text: '', passage: '', q: '', opts: ['', '', ''], a: 0, before: '', after: '', answer: '', hint: '', sentence: '', wrong: '', why: '' });
  Object.assign(A, {
    filter: (el) => { ui.filter = el.dataset.v; render(true); },
    skillFilter: () => {},
    courseFilter: () => {},
    edNew: () => { ui.imp = null; ui.edit = blankEdit('speaking'); render(true); },
    edOpen: (el) => {
      const it = S.items.find((i) => i.id === el.dataset.v);
      ui.edit = Object.assign(blankEdit(it.skill), JSON.parse(JSON.stringify(it)), { answer: (it.answers || []).join(', ') });
      render();
    },
    edClose: () => { ui.edit = null; render(true); },
    edType: () => {},
    edSave: (el) => {
      const e = ui.edit, status = el.dataset.v;
      const need = { speaking: e.text, listening: e.text, reading: e.passage && e.q && e.opts.every(Boolean), writing: e.type === 'free' ? e.prompt : e.type === 'arrange' ? e.sentence : e.type === 'fix' ? e.wrong && e.answer : e.before && e.answer };
      if (!need[e.skill]) { toast('Please fill in the required fields.'); return; }
      const out = { skill: e.skill, topic: e.topic, status, comment: '', updated: today(), diff: Number(e.diff ?? { words: -1, vocabulary: 0, sentences: 1 }[e.topic] ?? 0), course: D.courseKey(e) };
      if (e.skill === 'speaking' || e.skill === 'listening') out.text = e.text.trim();
      if (e.skill === 'reading') Object.assign(out, { passage: e.passage.trim(), q: e.q.trim(), opts: e.opts.map((o) => o.trim()), a: Number(e.a), why: e.why, lvl: e.lvl || 'literal' });
      if (e.skill === 'writing') {
        Object.assign(out, { type: e.type, why: e.why });
        if (e.type === 'free') Object.assign(out, { prompt: e.prompt.trim(), min: Math.max(5, Number(e.min) || 30) });
        else if (e.type === 'arrange') out.sentence = e.sentence.trim();
        else if (e.type === 'fix') Object.assign(out, { wrong: e.wrong.trim(), correct: e.answer.trim(), answers: [norm(e.answer)] });
        else Object.assign(out, { before: e.before.trim(), after: e.after.trim(), hint: e.hint, answers: e.answer.split(',').map(norm).filter(Boolean) });
      }
      if (e.id) {
        const it = S.items.find((i) => i.id === e.id);
        if (it.status === 'validated' && status !== 'validated') {
          // keep the validated version live; store the revision as a new pending item
          const nid = e.id + '-r' + Date.now().toString(36).slice(-3);
          S.items.push(Object.assign({ id: nid, revises: e.id }, out));
          log(`Submitted a revision of ${e.id} as ${nid}`);
        } else { Object.assign(it, out); log(`Edited ${e.id} (${STATUS[status][0]})`); }
      } else {
        const nid = 'it' + String(S.items.length + 1).padStart(3, '0') + Date.now().toString(36).slice(-2);
        S.items.push(Object.assign({ id: nid }, out)); log(`Created ${nid} (${STATUS[status][0]})`);
      }
      ui.edit = null; save(); render(); toast(status === 'draft' ? 'Saved as draft.' : 'Sent to the validation queue.');
    }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.act === 'skillFilter') { ui.skillFilter = el.value; render(true); }
    if (el.dataset.act === 'courseFilter') { ui.courseFilter = el.value; render(true); }
    if (el.dataset.act === 'edType') { setTimeout(() => render(true), 0); }
  });

  /* ---------- bulk import with automatic checks ---------- */
  const COLS = ['skill', 'topic', 'type', 'text', 'before', 'after', 'answers', 'hint', 'sentence', 'wrong', 'passage', 'question', 'option_a', 'option_b', 'option_c', 'correct_option', 'explanation', 'source'];
  const BLOCKED = ['damn', 'stupid', 'idiot', 'shut up']; // sample list; the content team sets the real one
  const TEMPLATE_ROWS = [
    { skill: 'speaking', topic: 'vocabulary', text: 'firewall', source: 'manual' },
    { skill: 'speaking', topic: 'sentences', text: 'I can explain how our system stores user data.', source: 'ai-draft' },
    { skill: 'listening', topic: 'sentences', text: 'Save your work before the power goes out.' },
    { skill: 'reading', topic: 'sentences', passage: 'The lab opens at seven. Students must log in with their own accounts.', question: 'When does the lab open?', option_a: 'At six', option_b: 'At seven', option_c: 'At eight', correct_option: 'B', explanation: 'The first sentence says the lab opens at seven.' },
    { skill: 'writing', topic: 'sentences', type: 'blank', before: 'They', after: 'their project last week.', answers: 'finished|completed', hint: 'finish (past tense)', explanation: 'Last week is past time, so the verb is in the past tense.' },
    { skill: 'writing', topic: 'sentences', type: 'arrange', sentence: 'The printer is out of paper.', explanation: 'Subject + verb + complement.' },
    { skill: 'writing', topic: 'words', type: 'fix', wrong: 'Please seperate the files.', answers: 'Please separate the files.', explanation: 'The correct spelling is separate.' }
  ];
  const csvCell = (v) => (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
  function parseCSV(text) {
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim() !== ''));
  }
  const nWords = (t) => norm(t).split(' ').filter(Boolean).length;
  function checkRow(r, seen) {
    const p = [], g = (k) => (r[k] || '').trim();
    const skill = g('skill').toLowerCase(), topic = g('topic').toLowerCase(), type = (g('type') || 'blank').toLowerCase();
    if (!D.SKILLS[skill]) p.push(`Unknown skill "${g('skill') || '(empty)'}"`);
    if (!D.TOPICS[topic]) p.push(`Unknown topic "${g('topic') || '(empty)'}"`);
    let item = null;
    if (skill === 'speaking' || skill === 'listening') {
      const lim = skill === 'speaking' ? 12 : 15;
      if (!g('text')) p.push('Missing text'); else if (nWords(g('text')) > lim) p.push(`Too long for ${skill} practice (over ${lim} words)`);
      item = { text: g('text') };
    } else if (skill === 'reading') {
      ['passage', 'question', 'option_a', 'option_b', 'option_c'].forEach((k) => { if (!g(k)) p.push('Missing ' + k.replace('_', ' ')); });
      const co = g('correct_option').toUpperCase();
      if (!['A', 'B', 'C'].includes(co)) p.push('Correct option must be A, B or C');
      if (nWords(g('passage')) > 120) p.push('Passage is over 120 words');
      item = { passage: g('passage'), q: g('question'), opts: [g('option_a'), g('option_b'), g('option_c')], a: 'ABC'.indexOf(co), why: g('explanation') };
    } else if (skill === 'writing') {
      if (type === 'blank') {
        if (!g('before') && !g('after')) p.push('Missing sentence text around the blank');
        if (!g('answers')) p.push('Missing answer');
        item = { type, before: g('before'), after: g('after'), answers: g('answers').split('|').map(norm).filter(Boolean), hint: g('hint'), why: g('explanation') };
      } else if (type === 'arrange') {
        if (nWords(g('sentence')) < 3) p.push('Sentence to arrange needs at least 3 words');
        item = { type, sentence: g('sentence'), why: g('explanation') };
      } else if (type === 'fix') {
        if (!g('wrong')) p.push('Missing sentence with the error');
        if (!g('answers')) p.push('Missing corrected sentence');
        else if (norm(g('answers')) === norm(g('wrong'))) p.push('Corrected sentence is the same as the error sentence');
        item = { type, wrong: g('wrong'), correct: g('answers'), answers: [norm(g('answers'))], why: g('explanation') };
      } else p.push(`Unknown writing type "${g('type')}" (use blank, arrange or fix)`);
    }
    const all = COLS.map(g).join(' ').toLowerCase();
    const bad = BLOCKED.find((w) => new RegExp('\\b' + w + '\\b').test(all));
    if (bad) p.push(`Contains a blocked word ("${bad}")`);
    if (!item) return { problems: p, item: null, label: g('text') || g('question') || g('sentence') || g('wrong') || '(empty row)' };
    const src = g('source').toLowerCase();
    if (src && !['manual', 'ai-draft'].includes(src)) p.push(`Unknown source "${g('source')}" (use manual or ai-draft)`);
    if (src === 'ai-draft') item.aiDraft = true;
    const full = Object.assign({ skill, topic }, item), label = itemLabel(full), key = skill + '|' + norm(label);
    if (S.items.some((i) => i.skill === skill && norm(itemLabel(i)) === norm(label))) p.push('Already exists in the content list');
    else if (seen.has(key)) p.push('Duplicate of an earlier row in this file');
    seen.add(key);
    return { problems: p, item: full, label };
  }
  function importer() {
    const im = ui.imp; if (!im) return '';
    if (!im.rows) {
      return `<div class="card stack editor" style="gap:14px">
        <div class="row between"><h2 class="h2">Import from spreadsheet</h2><button class="iconbtn" data-act="impClose" aria-label="Close">${icon('x', 18)}</button></div>
        <ol class="small" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px">
          <li>Download the template. It has one example row for each skill and activity type.</li>
          <li>Add one row per item. In Excel, save the file as CSV (File, Save As, CSV).</li>
          <li>Choose the file. The system checks every row before anything is saved.</li>
          <li>If a row was drafted with AI help, put <b>ai-draft</b> in the source column. Validators see it marked and check it carefully.</li>
        </ol>
        <div class="row"><button class="btn" data-act="impTemplate">${icon('download', 18)} Download template</button></div>
        <div class="field"><label class="lbl" for="imp-file">CSV file</label><input id="imp-file" class="input" type="file" accept=".csv,text/csv"></div>
        ${im.error ? `<div class="fb bad">${esc(im.error)}</div>` : ''}
        <p class="small muted">Checks: required fields, valid skill and topic, duplicates, activity format, length, and blocked words. Rows that pass go to the validation queue; nothing reaches students until a validator approves it.</p>
      </div>`;
    }
    const ok = im.rows.filter((r) => !r.problems.length), bad = im.rows.filter((r) => r.problems.length);
    return `<div class="card stack editor" style="gap:14px">
      <div class="row between"><h2 class="h2">Import check: ${esc(im.name)}</h2><button class="iconbtn" data-act="impClose" aria-label="Close">${icon('x', 18)}</button></div>
      <p><b>${ok.length}</b> row${ok.length === 1 ? '' : 's'} ready to import. <b>${bad.length}</b> row${bad.length === 1 ? '' : 's'} need${bad.length === 1 ? 's' : ''} fixing and will not be imported.</p>
      <div class="table-wrap"><table><thead><tr><th>Row</th><th>Skill</th><th>Topic</th><th>Item</th><th>Check</th></tr></thead><tbody>
        ${im.rows.map((r) => `<tr><td class="muted">${r.n}</td><td>${esc(r.skill)}</td><td>${esc(r.topic)}</td><td style="max-width:340px">${esc(r.label)}${r.item && r.item.aiDraft ? ' <span class="chip ai">AI draft</span>' : ''}</td>
          <td>${r.problems.length ? `<span class="chip bad">${icon('x', 12)} Fix</span><div class="tiny" style="color:var(--bad)">${r.problems.map(esc).join('<br>')}</div>` : `<span class="chip ok">${icon('check', 12)} Ready</span>`}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="row"><button class="btn primary" data-act="impSend" ${ok.length ? '' : 'disabled'}>Send ${ok.length} item${ok.length === 1 ? '' : 's'} to the validation queue</button><button class="btn" data-act="impReset">Choose another file</button></div>
    </div>`;
  }
  function readImport(file) {
    const fr = new FileReader();
    fr.onload = () => {
      const rows = parseCSV(String(fr.result).replace(/^\uFEFF/, ''));
      const head = (rows.shift() || []).map((h) => h.trim().toLowerCase());
      if (!head.includes('skill') || !head.includes('topic')) { ui.imp = { error: 'This file does not match the template. The first row must contain the column names, including skill and topic.' }; render(true); return; }
      const seen = new Set();
      ui.imp = { name: file.name, rows: rows.map((cells, i) => {
        const r = {}; head.forEach((h, j) => { r[h] = cells[j] || ''; });
        const c = checkRow(r, seen);
        return { n: i + 2, skill: r.skill, topic: r.topic, label: c.label, problems: c.problems, item: c.item };
      }) };
      render(true);
    };
    fr.readAsText(file);
  }
  document.addEventListener('change', (e) => { if (e.target.id === 'imp-file' && e.target.files[0]) readImport(e.target.files[0]); });
  Object.assign(A, {
    impOpen: () => { ui.edit = null; ui.imp = {}; render(true); },
    impClose: () => { ui.imp = null; render(true); },
    impReset: () => { ui.imp = {}; render(true); },
    impTemplate: () => {
      const lines = [COLS.join(',')].concat(TEMPLATE_ROWS.map((r) => COLS.map((c) => csvCell(r[c] || '')).join(',')));
      const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv' }));
      const a = document.createElement('a'); a.href = url; a.download = 'practice-items-template.csv'; a.click(); URL.revokeObjectURL(url);
    },
    impSend: () => {
      const ok = ui.imp.rows.filter((r) => !r.problems.length);
      ok.forEach((r, i) => S.items.push(Object.assign({ id: 'im' + Date.now().toString(36).slice(-4) + i, status: 'needs-validation', comment: '', updated: today() }, r.item)));
      log(`Imported ${ok.length} item${ok.length === 1 ? '' : 's'} from ${ui.imp.name} (sent to validation)`);
      ui.imp = null; ui.filter = 'needs-validation'; save(); render(true); toast(`${ok.length} item${ok.length === 1 ? '' : 's'} sent to the validation queue.`);
    }
  });

  /* ---------- validation queue ---------- */
  function preview(it) {
    if (it.skill === 'reading') return `<p class="small">${esc(it.passage)}</p><p><b>${esc(it.q)}</b></p><ol type="A" class="small" style="margin:0;padding-left:20px">${it.opts.map((o, i) => `<li>${esc(o)}${i === it.a ? ' <span class="chip ok">answer</span>' : ''}</li>`).join('')}</ol>`;
    if (it.skill === 'writing') {
      if (it.type === 'free') return `<p><b>Free writing:</b> ${esc(it.prompt)}</p><p class="small muted">At least ${it.min} words. No answer key; the grammar checker gives explanations.</p>`;
      if (it.type === 'arrange') return `<p><b>Arrange:</b> ${esc(it.sentence)}</p>`;
      if (it.type === 'fix') return `<p><b>Error sentence:</b> ${esc(it.wrong)}</p><p class="small">Accepted: ${esc(it.answers.join(' / '))}</p>`;
      return `<p class="disp" style="font-size:20px">${esc(it.before)} <span class="blank">${esc(it.answers[0])}</span> ${esc(it.after)}</p><p class="small muted">Hint: ${esc(it.hint)}</p>`;
    }
    return `<p class="disp" style="font-size:24px;font-weight:700">${esc(it.text)}</p><button class="btn small" data-act="say" data-w="${esc(it.text)}">${icon('volume', 16)} Hear model audio</button>`;
  }
  V['admin-review'] = () => {
    const q = S.items.filter((i) => i.status === 'needs-validation');
    const r = ui.rev || (ui.rev = {});
    return `<div class="stack screen" style="gap:18px">
      <div class="stack" style="gap:6px"><h1 class="h1">Validation queue</h1><p class="muted">English validators check each item before students can see it. Approve only when all three criteria are met; otherwise return it with a comment.</p></div>
      ${q.length ? q.map((it) => {
        const c = r[it.id] || (r[it.id] = { rel: false, acc: false, clr: false, note: '' });
        return `<div class="card stack" style="gap:14px">
          <div class="row between"><div class="row" style="gap:8px"><span class="chip">${D.SKILLS[it.skill].name}</span><span class="chip">${D.TOPICS[it.topic].name}</span><span class="tiny muted">${it.id}${it.revises ? ', revision of ' + it.revises : ''}</span>${aiTag(it)}</div>${chip(it.status)}</div>
          ${it.aiDraft ? '<div class="fb" style="background:var(--cloth-wash)"><b>Drafted with AI assistance.</b> Check that the answer key, explanation and English are correct before approving.</div>' : ''}
          <div class="stack" style="gap:8px">${preview(it)}${it.why ? `<p class="small muted">Explanation: ${esc(it.why)}</p>` : ''}</div>
          <div class="divider"></div>
          <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">
            ${[['rel', 'Relevant to course competencies'], ['acc', 'Answer key and language are accurate'], ['clr', 'Clear for CCS students']].map(([k, l]) => `<label class="check"><input type="checkbox" data-model="rev.${it.id}.${k}" ${c[k] ? 'checked' : ''}><span>${l}</span></label>`).join('')}
          </div>
          <div class="field"><label class="lbl" for="n-${it.id}">Comment to the content team</label><textarea id="n-${it.id}" class="input" data-model="rev.${it.id}.note" placeholder="Required when returning an item">${esc(c.note)}</textarea></div>
          <div class="row"><button class="btn primary" data-act="approve" data-v="${it.id}">${icon('check', 18)} Approve</button><button class="btn danger" data-act="returnItem" data-v="${it.id}">Return with comment</button></div>
        </div>`;
      }).join('') : `<div class="card empty">${icon('clipboard', 28)}<p>The queue is empty. New and edited items appear here.</p></div>`}
    </div>`;
  };
  Object.assign(A, {
    approve: (el) => {
      const id = el.dataset.v, c = ui.rev[id];
      if (!(c.rel && c.acc && c.clr)) { toast('Tick all three criteria before approving.'); return; }
      const it = S.items.find((i) => i.id === id);
      if (it.revises) { const old = S.items.find((i) => i.id === it.revises); if (old) Object.assign(old, it, { id: old.id, revises: undefined, status: 'validated', updated: today(), comment: '' }); S.items = S.items.filter((i) => i.id !== id); }
      else Object.assign(it, { status: 'validated', comment: '', updated: today() });
      log(`Approved ${id}`); save(); render(true); toast('Approved. Students can now see this item.');
    },
    returnItem: (el) => {
      const id = el.dataset.v, c = ui.rev[id];
      if (!c.note || !c.note.trim()) { toast('Add a comment explaining what to change.'); return; }
      Object.assign(S.items.find((i) => i.id === id), { status: 'returned', comment: c.note.trim(), updated: today() });
      log(`Returned ${id}: ${c.note.trim()}`); save(); render(true); toast('Returned to the content team.');
    }
  });

  /* ---------- pronunciation feedback check (Objective 6) ---------- */
  function stats(rows) {
    const maj = (v) => (v.filter((x) => x === 'flag').length >= 2 ? 'flag' : 'ok');
    const n = rows.length; if (!n) return null;
    const agree = rows.filter((r) => r.api === maj(r.v)).length;
    const pa = rows.filter((r) => r.api === 'flag').length / n, pm = rows.filter((r) => maj(r.v) === 'flag').length / n;
    const po = agree / n, pe = pa * pm + (1 - pa) * (1 - pm);
    const kappa = pe === 1 ? 1 : (po - pe) / (1 - pe);
    return { n, agree, po, kappa, maj };
  }
  const judge = (v) => (v === 'flag' ? `<span class="chip bad">${icon('x', 12)} Error</span>` : `<span class="chip ok">${icon('check', 12)} Correct</span>`);
  V['admin-pron'] = () => {
    const rows = S.checks, s = stats(rows);
    return `<div class="stack screen" style="gap:18px">
      <div class="stack" style="gap:6px"><h1 class="h1">Pronunciation feedback check</h1>
        <p class="muted">Compares the speech API's word-level result with three English validators' judgments on the same test recordings (Objective 6). “Error” means the word was judged mispronounced. Student recordings are not used.</p></div>
      <div class="grid kpis">
        <div class="card kpi"><b>${s.n}</b><span class="small muted">test recordings</span></div>
        <div class="card kpi"><b>${s.agree} / ${s.n}</b><span class="small muted">API agrees with validator majority</span></div>
        <div class="card kpi"><b>${Math.round(s.po * 100)}%</b><span class="small muted">percent agreement</span></div>
        <div class="card kpi"><b>${s.kappa.toFixed(2)}</b><span class="small muted">Cohen's kappa (API vs majority)</span></div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Recording</th><th>Target</th><th>Speaker</th><th>Speech API</th><th>Validator 1</th><th>Validator 2</th><th>Validator 3</th><th>Majority</th><th>Agree</th></tr></thead><tbody>
        ${rows.map((r, ri) => {
          const m = s.maj(r.v), ok = m === r.api;
          return `<tr><td class="muted">${r.id}</td><td><b>${esc(r.target)}</b></td><td style="white-space:nowrap">${esc(r.speaker)}</td><td>${judge(r.api)}</td>
            ${r.v.map((v, vi) => `<td><button class="chipbtn" data-act="flip" data-r="${ri}" data-i="${vi}" title="Click to change">${judge(v)}</button></td>`).join('')}
            <td>${judge(m)}</td><td>${ok ? `<span class="chip ok">${icon('check', 12)} Yes</span>` : `<span class="chip warn">No</span>`}</td></tr>`;
        }).join('')}
      </tbody></table></div>
      <div class="row"><button class="btn" data-act="exportChecks">${icon('download', 18)} Export CSV</button><span class="small muted">Click a validator cell to change the judgment. Agreement updates immediately.</span></div>
    </div>`;
  };
  Object.assign(A, {
    flip: (el) => { const r = S.checks[Number(el.dataset.r)], i = Number(el.dataset.i); r.v[i] = r.v[i] === 'flag' ? 'ok' : 'flag'; save(); render(true); },
    exportChecks: () => {
      const s = stats(S.checks);
      const lines = [['recording', 'target', 'speaker', 'api', 'v1', 'v2', 'v3', 'majority', 'agree'].join(',')]
        .concat(S.checks.map((r) => [r.id, r.target, r.speaker, r.api, ...r.v, s.maj(r.v), s.maj(r.v) === r.api ? 1 : 0].join(',')));
      const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
      const a = document.createElement('a'); a.href = url; a.download = 'pronunciation-check.csv'; a.click(); URL.revokeObjectURL(url);
    }
  });

  /* ---------- learner records ---------- */
  V['admin-records'] = () => {
    const rows = S.attempts.slice().reverse();
    return `<div class="stack screen" style="gap:18px">
      <div class="stack" style="gap:6px"><h1 class="h1">Learner records</h1><p class="muted">Practice records of all learners. Erroneous records can be voided with a reason; the original is kept and the action is logged.</p></div>
      ${rows.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Learner</th><th>Skill</th><th>Item</th><th>Result</th><th>Status</th><th></th></tr></thead><tbody>
        ${rows.map((x) => `<tr><td>${fmtDate(x.at)}</td><td>${esc(x.user || 'Student')}</td><td>${D.SKILLS[x.skill].name}</td><td>${esc(x.label)}</td><td>${x.skill === 'speaking' ? x.score + '%' : x.ok ? 'Correct' : 'Incorrect'}</td>
          <td>${x.voided ? `<span class="chip bad">Voided</span><div class="tiny muted">${esc(x.voidReason)}</div>` : x.synced ? '<span class="chip ok">Synced</span>' : '<span class="chip warn">Pending</span>'}</td>
          <td>${x.voided ? '' : ui.voiding === x.id
            ? `<div class="row" style="gap:6px;flex-wrap:nowrap"><input class="input" style="min-height:38px;min-width:180px" data-model="voidReason" placeholder="Reason" aria-label="Reason for voiding"><button class="btn small danger" data-act="voidDo" data-v="${x.id}">Void</button><button class="btn small ghost" data-act="voidCancel">Cancel</button></div>`
            : `<button class="btn small" data-act="voidAsk" data-v="${x.id}">Void</button>`}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="card empty">Practice records appear here once students finish an item.</div>'}
      <div class="stack"><h2 class="h3">Audit log</h2>
        ${S.audit.length ? `<div class="card stack" style="gap:8px">${S.audit.slice(0, 20).map((l) => `<div class="small"><span class="muted">${fmtDate(l.at)}</span>&ensp;<b>${esc(l.who)}</b>&ensp;${esc(l.what)}</div>`).join('')}</div>` : '<p class="small muted">Approvals, returned items, imports and voided records are listed here with who did them and when.</p>'}
      </div>
    </div>`;
  };
  V['admin-errors'] = () => {
    const SE = D.SAMPLE_ERRORS;
    const live = {}; S.attempts.filter((a) => !a.voided && a.skill === 'speaking' && !a.ok).forEach((a) => {
      const it = S.items.find((i) => i.id === a.itemId); const target = it ? it.text : a.label;
      const heard = norm(a.answer).split(' ');
      target.replace(/[.,!?]/g, '').split(/\s+/).forEach((w) => { if (!heard.includes(norm(w))) live[w] = (live[w] || 0) + 1; });
    });
    // Count distinct learners with non-voided records; the report needs at least 10.
    const learners = new Set(S.attempts.filter((a) => !a.voided).map((a) => a.user || '')).size;
    const MIN = 10, enough = learners >= MIN, example = !enough && ui.errSrc === 'example';
    const words = example ? SE.words : Object.entries(live).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const writing = example ? SE.writing : [];
    const max = Math.max(1, ...words.map((w) => w[1]), ...writing.map((w) => w[1]));
    const ranks = (list, wide) => `<div class="rank${wide ? ' wide' : ''}">${list.map(([t, n], k) => `<span class="term">${esc(t)}</span><span class="len" style="width:${Math.round((n / max) * 100)}%;animation-delay:${k * 0.04}s"></span><b>${n}</b>`).join('')}</div>`;
    const head = `<div class="stack" style="gap:6px"><h1 class="h1">Common errors</h1><p class="muted" style="max-width:70ch">The words and writing patterns CCS students most often get wrong, combined across learners with no names. Instructors can use it to decide what to teach next.</p></div>`;
    if (!enough && !example) {
      return `<div class="stack screen" style="gap:22px">${head}
        <div class="card empty stack" style="gap:10px"><b>Not enough records yet</b><span class="small muted">${learners} of ${MIN} learners have records. The report appears once at least ${MIN} learners have practiced, so no one can be identified.</span>
        <div><button class="btn small" data-act="errSrc" data-v="example">Show example layout</button></div></div></div>`;
    }
    return `<div class="stack screen" style="gap:22px">${head}
      <div class="row between"><span class="small muted">${example ? 'Example layout with made-up figures; no student data has been collected.' : 'Shown only when at least 10 learners have records. No names are included.'}</span>
        ${example ? '<button class="btn small" data-act="errSrc" data-v="">Hide example</button>' : `<span class="small muted num">${learners} learners</span>`}</div>
      <div class="grid two">
        <section class="stack"><div class="section-h"><h2 class="h3">Most mispronounced words</h2><span class="small muted">times flagged</span></div>
          ${words.length ? ranks(words) : '<p class="small muted">No speaking errors recorded yet.</p>'}</section>
        <section class="stack"><div class="section-h"><h2 class="h3">Most missed writing patterns</h2><span class="small muted">times missed</span></div>
          ${writing.length ? ranks(writing, true) : '<p class="small muted">Writing patterns appear once the content team tags writing items with the pattern they test.</p>'}</section>
      </div>
      <p class="small muted">Counts use one fixed scale so the bars in both lists compare directly.</p>
    </div>`;
  };
  Object.assign(A, {
    errSrc: (el) => { ui.errSrc = el.dataset.v; render(true); },
    voidAsk: (el) => { ui.voiding = el.dataset.v; ui.voidReason = ''; render(true); },
    voidCancel: () => { ui.voiding = null; render(true); },
    voidDo: (el) => {
      if (!ui.voidReason || !ui.voidReason.trim()) { toast('Enter a reason before voiding.'); return; }
      const x = S.attempts.find((a) => a.id === el.dataset.v);
      Object.assign(x, { voided: true, voidReason: ui.voidReason.trim() });
      log(`Voided record ${x.id} (${x.label}): ${x.voidReason}`);
      ui.voiding = null; save(); render(true); toast('Record voided. The original is kept.');
    }
  });
})();
