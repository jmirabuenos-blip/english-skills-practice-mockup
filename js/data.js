// Sample content for the mockup. Every item is placeholder material written for
// demonstration; the English validators replace and approve the real items.
window.DATA = (() => {
  const SKILLS = {
    speaking: { name: 'Speaking', desc: 'Say it aloud and get pronunciation feedback' },
    listening: { name: 'Listening', desc: 'Hear audio and type what you heard' },
    reading: { name: 'Reading', desc: 'Read short passages and answer' },
    writing: { name: 'Writing', desc: 'Build sentences by typing' }
  };
  const TOPICS = {
    words: { name: 'Words', desc: 'Everyday words that are often mispronounced or misspelled' },
    vocabulary: { name: 'Vocabulary', desc: 'Computing terms used in CCS courses' },
    sentences: { name: 'Sentences', desc: 'Short, complete sentences' }
  };

  // Course links, from the IRS 1 course outline (AY 2024-2025, 1st sem), the IRS 2 course outline (AY 2024-2025, 2nd sem) and the GEC 1 syllabus (AY 2024-2025, 2nd sem).
  // Items without a matching lesson stay unlinked (supplementary practice).
  const COURSES = {
    sounds: { course: 'IRS 1', lesson: 'Vowel and consonant sounds', when: 'Semi-final' },
    stress: { course: 'IRS 1', lesson: 'Word stress', when: 'Semi-final' },
    oral: { course: 'IRS 2', lesson: 'Oral reading fluency', when: 'Midterm' },
    listen: { course: 'IRS 2', lesson: 'Listening in communication', when: 'Prelim' },
    read: { course: 'IRS 2', lesson: 'Levels of reading comprehension', when: 'Midterm' },
    sva: { course: 'GEC 1', lesson: 'Subject–verb agreement', when: 'Week 2' },
    resume: { course: 'GEC 1', lesson: 'Résumé and cover letter', when: 'Week 13' },
    interview: { course: 'GEC 1', lesson: 'Interview questions', when: 'Week 13' }
  };
  const DEFAULT_COURSE = { speaking: 'oral', listening: 'listen', reading: 'read', writing: '' };
  const SPEAKING_COURSE = { words: 'sounds', vocabulary: 'stress', sentences: 'oral' };
  const courseKey = (it) => (it.course !== undefined ? it.course : (it.skill === 'speaking' ? SPEAKING_COURSE[it.topic] : DEFAULT_COURSE[it.skill]) || '');
  const courseOf = (it) => COURSES[courseKey(it)] || null;

  let n = 0;
  const id = () => 'it' + String(++n).padStart(3, '0');
  const mk = (skill, topic, status, extra) => Object.assign({ id: id(), skill, topic, status, comment: '', updated: '2026-12-01' }, extra);

  const items = [
    // Speaking
    ...['comfortable', 'schedule', 'vegetable', 'February', 'island'].map((t) => mk('speaking', 'words', 'validated', { text: t })),
    ...['algorithm', 'database', 'efficient', 'hardware', 'cache'].map((t) => mk('speaking', 'vocabulary', 'validated', { text: t })),
    ...['Please restart the computer.', 'She checks her email every morning.', 'The program saved my file.', 'Our group will present on Friday.', 'Can you repeat the question?'].map((t) => mk('speaking', 'sentences', 'validated', { text: t })),
    // Listening
    ...['keyboard', 'thought', 'world', 'through'].map((t) => mk('listening', 'words', 'validated', { text: t })),
    ...['network', 'password', 'software', 'variable'].map((t) => mk('listening', 'vocabulary', 'validated', { text: t })),
    ...['Turn off the monitor before you leave.', 'The deadline is next Monday.', 'I forgot to save my work.', 'Send the file to our instructor.'].map((t) => mk('listening', 'sentences', 'validated', { text: t })),
    // Reading
    mk('reading', 'words', 'validated', { passage: 'Ana borrowed a charger from her classmate because her laptop battery was almost empty. She thanked him and promised to return it after class.', lvl: 'literal', q: 'Why did Ana borrow a charger?', opts: ['Her laptop was running out of power', 'She lost her laptop', 'Her classmate asked her to'], a: 0, why: 'The passage says her laptop battery was almost empty.' }),
    mk('reading', 'words', 'validated', { passage: 'Ana borrowed a charger from her classmate because her laptop battery was almost empty. She thanked him and promised to return it after class.', lvl: 'literal', q: 'When will Ana give the charger back?', opts: ['The next day', 'Once class is over', 'Before class starts'], a: 1, why: 'She promised to return it after class.' }),
    mk('reading', 'vocabulary', 'validated', { passage: 'Mika saves her files to a cloud drive every night. One morning her laptop would not start, but she opened her report from the library computer and submitted it on time.', lvl: 'literal', q: 'Where did Mika open her report?', opts: ['At home', 'On a computer in the library', 'On her phone'], a: 1, why: 'The passage says she opened it from the library computer.' }),
    mk('reading', 'vocabulary', 'validated', { passage: 'Mika saves her files to a cloud drive every night. One morning her laptop would not start, but she opened her report from the library computer and submitted it on time.', lvl: 'inferential', q: 'Why could she still submit on time?', opts: ['She kept copies of her files online', 'Her laptop was repaired', 'A friend sent the report'], a: 0, why: 'Her files were on a cloud drive, so they were available on another computer.' }),
    mk('reading', 'sentences', 'validated', { passage: 'Before the system goes live, the team tests every feature. If a test fails, the programmer fixes the bug and the tester runs the test again.', lvl: 'literal', q: 'What happens after a test fails?', opts: ['The system goes live', 'The programmer corrects the error', 'The team skips the feature'], a: 1, why: 'If a test fails, the programmer fixes the bug and the test is run again.' }),
    mk('reading', 'sentences', 'needs-validation', { aiDraft: true, passage: 'Before the system goes live, the team tests every feature. If a test fails, the programmer fixes the bug and the tester runs the test again.', lvl: 'literal', q: 'Who runs the test again?', opts: ['The tester', 'The programmer', 'The users'], a: 0, why: 'The tester runs the test again after the fix.' }),
    // Writing
    mk('writing', 'words', 'validated', { type: 'blank', before: 'I need a new', after: 'for my laptop.', answers: ['charger'], hint: 'it gives power to a device (c _ _ _ _ _ _)', why: 'A charger supplies power to a device.' }),
    mk('writing', 'words', 'validated', { type: 'blank', before: 'Please', after: 'your name on the form.', answers: ['write'], hint: 'to put words on paper (w _ _ _ _)', why: 'Write is the correct spelling of the verb (not "right").' }),
    mk('writing', 'words', 'validated', { type: 'fix', wrong: 'I recieved your message.', correct: 'I received your message.', answers: ['i received your message'], why: 'Received follows the rule "i before e, except after c".' }),
    mk('writing', 'vocabulary', 'validated', { type: 'blank', before: 'Data is stored in a', after: '.', answers: ['database'], hint: 'an organized collection of data', why: 'A database is an organized collection of data.' }),
    mk('writing', 'vocabulary', 'validated', { type: 'blank', before: 'A step-by-step procedure for solving a problem is an', after: '.', answers: ['algorithm'], hint: 'a - l - g ...', why: 'An algorithm is a step-by-step procedure.' }),
    mk('writing', 'vocabulary', 'draft', { type: 'arrange', sentence: 'The server stores our files.', why: 'Subject (The server) + verb (stores) + object (our files).' }),
    mk('writing', 'sentences', 'validated', { type: 'blank', before: 'She', after: 'to school every day.', answers: ['goes'], hint: 'go (present tense)', why: 'With he/she/it, a present-tense verb takes -s or -es: she goes.', course: 'sva' }),
    mk('writing', 'sentences', 'validated', { type: 'arrange', sentence: 'We submitted the project yesterday.', why: 'English sentences usually follow subject + verb + object, with time at the end.' }),
    mk('writing', 'sentences', 'validated', { type: 'fix', wrong: 'He go to the lab every Monday.', correct: 'He goes to the lab every Monday.', answers: ['he goes to the lab every monday'], why: 'He is third person singular, so the verb is goes.', course: 'sva' }),
    mk('writing', 'sentences', 'returned', { type: 'blank', before: 'My laptop is faster', after: 'yours.', answers: ['than'], hint: 'comparison word', why: 'Comparisons such as faster use than.', comment: 'Add a second example of then vs than in the explanation.' }),
    // Career English (sample): interview and capstone-presentation lines
    mk('speaking', 'sentences', 'validated', { text: 'I am applying for the junior developer position.', career: true, course: 'interview' }),
    mk('speaking', 'sentences', 'validated', { text: 'Our capstone project helps students book laboratory schedules.', career: true }),
    mk('listening', 'sentences', 'validated', { text: 'Thank you for the opportunity to present our system.', career: true }),
    mk('writing', 'sentences', 'validated', { type: 'blank', before: 'I have experience', after: 'web applications.', answers: ['building', 'developing', 'creating'], hint: 'verb + -ing (b _ _ _ _ _ _ _)', why: 'After "experience", use the -ing form of the verb: experience building.', career: true , course: 'resume' }),
    mk('speaking', 'sentences', 'needs-validation', { text: 'My strongest skill is debugging database queries.', career: true, aiDraft: true, course: 'interview' }),
    // Added later at the end so earlier item ids stay the same: hard everyday words.
    ...['rendezvous', 'entrepreneur', 'hierarchy', 'epitome', 'water', 'people'].map((t) => mk('speaking', 'words', 'validated', { text: t })),
    // Hard reading passages, also added at the end to keep earlier ids.
    mk('reading', 'words', 'validated', { diff: 1, passage: 'Although the developer had anticipated a minor delay, the unexpected outage lasted nearly three hours. Consequently, the team postponed the deployment and notified every client about the revised schedule.', lvl: 'inferential', q: 'Why was the deployment postponed?', opts: ['A service interruption took much longer than expected', 'A client cancelled the project', 'The developer was absent'], a: 0, why: 'The passage says the outage lasted nearly three hours, so the team postponed the deployment.' }),
    mk('reading', 'vocabulary', 'validated', { diff: 1, passage: 'To mitigate the risk of data breaches, the company implemented two-factor authentication, which requires users to verify their identity through a second device before accessing sensitive records.', lvl: 'inferential', q: 'In the passage, what does "mitigate" most likely mean?', opts: ['To reduce', 'To ignore', 'To increase'], a: 0, why: 'Two-factor authentication lowers the risk, so "mitigate" means to reduce.' }),
    mk('reading', 'sentences', 'validated', { diff: 1, passage: 'The committee did not reject the proposal outright; rather, it requested further evidence that the system would remain reliable under heavy usage before granting final approval.', lvl: 'inferential', q: 'What did the committee do?', opts: ['It rejected the proposal', 'It wanted proof of reliability before deciding', 'It approved the proposal immediately'], a: 1, why: 'The passage says it did not reject the proposal but requested further evidence first.' }),
    // Added for the panel's comments, at the end to keep earlier ids: a critical-level reading item
    // and short free-writing tasks (typed, or handwritten on paper and photographed).
    mk('reading', 'vocabulary', 'validated', { diff: 0, lvl: 'critical', passage: 'Mika saves her files to a cloud drive every night. One morning her laptop would not start, but she opened her report from the library computer and submitted it on time.', q: 'Which advice does the passage best support?', opts: ['Keep a backup of important work', 'Use library computers instead of laptops', 'Submit reports a day early'], a: 0, why: 'Her backup let her finish on time; the passage does not compare computers or deadlines.' }),
    mk('writing', 'sentences', 'validated', { type: 'free', diff: 0, prompt: 'In 3 to 5 sentences, describe a school project you worked on and one problem your group solved.', min: 30, why: 'Free writing has no single right answer. Read the grammar check, fix what you agree with, and try again.' }),
    mk('writing', 'vocabulary', 'validated', { type: 'free', diff: 1, prompt: 'In 3 to 5 sentences, explain why a company should back up its database. Use the words server and password.', min: 35, why: 'Free writing has no single right answer. Read the grammar check, fix what you agree with, and try again.' }),
    mk('writing', 'words', 'validated', { type: 'free', diff: -1, prompt: 'In 2 or 3 sentences, describe the device you use most for studying.', min: 15, why: 'Free writing has no single right answer. Read the grammar check, fix what you agree with, and try again.' }),
  ];
  // Sample validator difficulty ratings (Easy -1, Medium 0, Hard 1), mixed within each skill and topic
  // so a learner who chooses a level still finds items. Validators set the real rating per item.
  // Word items: rated by how hard the word itself is to say or spell (sample ratings; validators decide).
  const RATED = { island: -1, water: -1, people: -1, keyboard: -1, hardware: -1, database: -1, password: -1, network: -1,
    schedule: 0, vegetable: 0, comfortable: 0, efficient: 0, algorithm: 0, world: 0, thought: 0, software: 0,
    February: 0, rendezvous: 1, hierarchy: 1, epitome: 1, entrepreneur: 1, cache: 1, through: 1, variable: 1 };
  items.forEach((it) => { if (it.diff === undefined && it.text && RATED[it.text] !== undefined) it.diff = RATED[it.text]; });
  const seen = {};
  items.forEach((it) => { if (it.diff === undefined) { const g = it.skill + '|' + it.topic; seen[g] = (seen[g] || 0) + 1; it.diff = [-1, 0, 1][(seen[g] - 1) % 3]; } });
  const LEVELS = { easy: { name: 'Easy', b: -1 }, medium: { name: 'Medium', b: 0 }, hard: { name: 'Hard', b: 1 } };
  const levelOf = (it) => (it.diff == null ? null : it.diff <= -0.5 ? 'easy' : it.diff >= 0.5 ? 'hard' : 'medium');

  // Dictionary entries for word items (sample respellings in a simple dictionary style; validators confirm).
  const DICT = {
    hierarchy: { syl: 'hi·er·ar·chy', pr: '/ˈhī-ə-ˌrär-kē/', pos: 'noun', def: 'A system in which people or things are ranked one above another.', tip: 'Four syllables: HY-uh-rahr-kee.' },
    epitome: { syl: 'e·pit·o·me', pr: '/i-ˈpi-tə-mē/', pos: 'noun', def: 'A perfect example of something.', tip: 'Four syllables, ending in "mee": ih-PIT-uh-mee.' },
    rendezvous: { syl: 'ren·dez·vous', pr: '/ˈrän-di-ˌvü/', pos: 'noun', def: 'A planned meeting at an agreed time and place.', tip: 'The z and the final s are silent: RAHN-day-voo.' },
    entrepreneur: { syl: 'en·tre·pre·neur', pr: '/ˌän-trə-prə-ˈnər/', pos: 'noun', def: 'A person who starts and runs a business.', tip: 'Stress the last syllable: ahn-truh-pruh-NUR.' },
    comfortable: { syl: 'com·fort·able', pr: '/ˈkəmf-tər-bəl/', pos: 'adjective', def: 'Feeling relaxed and free from pain or worry.', tip: 'Three syllables, not four: KUMF-ter-bul.' },
    schedule: { syl: 'sched·ule', pr: '/ˈske-jül/', pos: 'noun', def: 'A plan that lists times for activities.', tip: 'Starts with a "sk" sound: SKEH-jool.' },
    vegetable: { syl: 'veg·e·ta·ble', pr: '/ˈvej-tə-bəl/', pos: 'noun', def: 'A plant or part of a plant eaten as food.', tip: 'Usually three syllables: VEJ-tuh-bul.' },
    february: { syl: 'Feb·ru·ary', pr: '/ˈfe-byə-ˌwer-ē/', pos: 'noun', def: 'The second month of the year.', tip: 'Stress the first syllable: FEB-yoo-wer-ee.' },
    island: { syl: 'is·land', pr: '/ˈī-lənd/', pos: 'noun', def: 'Land with water all around it.', tip: 'The "s" is silent: EYE-lund.' },
    algorithm: { syl: 'al·go·rithm', pr: '/ˈal-gə-ˌri-thəm/', pos: 'noun', def: 'A step-by-step set of instructions for solving a problem.', tip: 'Ends like "rhythm": AL-guh-rih-thum.' },
    database: { syl: 'da·ta·base', pr: '/ˈdā-tə-ˌbās/', pos: 'noun', def: 'An organized collection of data stored in a computer.', tip: 'Stress the first syllable: DAY-tuh-base.' },
    efficient: { syl: 'ef·fi·cient', pr: '/i-ˈfi-shənt/', pos: 'adjective', def: 'Working well without wasting time or effort.', tip: 'The "ci" sounds like "sh": ih-FISH-unt.' },
    hardware: { syl: 'hard·ware', pr: '/ˈhärd-ˌwer/', pos: 'noun', def: 'The physical parts of a computer.', tip: 'Two clear parts: HARD-wair.' },
    cache: { syl: 'cache', pr: '/ˈkash/', pos: 'noun', def: 'Fast storage that keeps data the computer may need again.', tip: 'One syllable, said like "cash", not "catch-ay".' },
    keyboard: { syl: 'key·board', pr: '/ˈkē-ˌbȯrd/', pos: 'noun', def: 'The set of keys used to type on a computer.', tip: 'KEE-bord.' },
    thought: { syl: 'thought', pr: '/ˈthȯt/', pos: 'noun', def: 'An idea or opinion.', tip: 'Start with a soft "th" (tongue between teeth), not "t".' },
    world: { syl: 'world', pr: '/ˈwərld/', pos: 'noun', def: 'The earth and all the people on it.', tip: 'One syllable; keep the "r" and "l" together.' },
    through: { syl: 'through', pr: '/ˈthrü/', pos: 'preposition', def: 'From one side or end to the other.', tip: 'Soft "th" then "roo": THROO.' },
    network: { syl: 'net·work', pr: '/ˈnet-ˌwərk/', pos: 'noun', def: 'Computers connected so they can share data.', tip: 'NET-wurk.' },
    password: { syl: 'pass·word', pr: '/ˈpas-ˌwərd/', pos: 'noun', def: 'A secret word used to sign in.', tip: 'PASS-wurd; the "w" is said.' },
    software: { syl: 'soft·ware', pr: '/ˈsȯft-ˌwer/', pos: 'noun', def: 'Programs that run on a computer.', tip: 'SOFT-wair.' },
    variable: { syl: 'var·i·able', pr: '/ˈver-ē-ə-bəl/', pos: 'noun', def: 'A named value in a program that can change.', tip: 'Four syllables: VAIR-ee-uh-bul.' }
  };

  // Common-errors report: made-up figures, shown only behind "Show example layout". No student data exists yet.
  const SAMPLE_ERRORS = {
    learners: 34,
    words: [['cache', 14], ['February', 12], ['algorithm', 9], ['comfortable', 8], ['efficient', 6], ['vegetable', 5], ['schedule', 4]],
    writing: [['Subject–verb agreement (she go → she goes)', 11], ['Spelling of received / receive', 7], ['Word order in sentences', 5], ['then / than', 3]]
  };

  const GLOSSARY = {
    cloud: 'Storage or services on the internet instead of your own device.',
    drive: 'A place where files are stored.',
    laptop: 'A portable computer.',
    charger: 'A device that supplies power to a battery.',
    battery: 'The part that stores power in a device.',
    system: 'A set of programs that work together.',
    feature: 'A function of a program, such as login or search.',
    bug: 'An error in a program.',
    programmer: 'A person who writes code.',
    tester: 'A person who checks that software works.',
    report: 'A written document about a topic.'
  };

  // Pronunciation-feedback check (Objective 6). SAMPLE rows only, to show the screen.
  const CHECKS = [
    { id: 'R01', target: 'comfortable', speaker: 'Researcher 1', api: 'ok', v: ['ok', 'ok', 'ok'] },
    { id: 'R02', target: 'comfortable', speaker: 'Researcher 2', api: 'flag', v: ['flag', 'flag', 'ok'] },
    { id: 'R03', target: 'schedule', speaker: 'Researcher 1', api: 'ok', v: ['ok', 'ok', 'ok'] },
    { id: 'R04', target: 'vegetable', speaker: 'Researcher 2', api: 'flag', v: ['flag', 'flag', 'flag'] },
    { id: 'R05', target: 'algorithm', speaker: 'Researcher 3', api: 'ok', v: ['flag', 'ok', 'flag'] },
    { id: 'R06', target: 'efficient', speaker: 'Researcher 4', api: 'flag', v: ['flag', 'ok', 'flag'] },
    { id: 'R07', target: 'cache', speaker: 'Researcher 4', api: 'flag', v: ['ok', 'ok', 'ok'] },
    { id: 'R08', target: 'island', speaker: 'Researcher 5', api: 'ok', v: ['ok', 'ok', 'ok'] }
  ];

  // Reading comprehension levels (IRS 2: Levels of reading comprehension).
  const COMPREHENSION = { literal: 'Literal', inferential: 'Inferential', critical: 'Critical' };
  return { COMPREHENSION, LEVELS, levelOf, COURSES, courseKey, courseOf, SKILLS, TOPICS, items, GLOSSARY, CHECKS, DICT, SAMPLE_ERRORS };
})();
