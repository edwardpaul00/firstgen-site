
/* FG_FREE_AI_AR_V1 */
(function(){
const fab = document.getElementById('fgAiArFab');
const drawer = document.getElementById('fgAiDrawer');
const closeBtn = document.getElementById('fgAiClose');
const log = document.getElementById('fgAiLog');
const form = document.getElementById('fgAiForm');
const input = document.getElementById('fgAiInput');
const arBtn = document.getElementById('fgStartArBtn');
const arModal = document.getElementById('fgArModal');
const arClose = document.getElementById('fgArClose');
const arVideo = document.getElementById('fgArVideo');
if (!fab || !drawer || !log) return;
let stream = null;
const reply = (who, text) => {
const p = document.createElement('div');
p.style.marginBottom = '8px';
p.innerHTML = '<b>' + who + ':</b> ' + text;
log.appendChild(p);
log.scrollTop = log.scrollHeight;
};
const localAnswer = (q) => {
const s = q.toLowerCase();
if (s.includes('price') || s.includes('cost')) return 'Mnemba Diving $150, Safari Blue $100, Vanishing Island $95, Nungwi Dhow $60, Jozani/Spice $30, Salaam Cave $20.';
if (s.includes('ar') || s.includes('camera')) return 'Tap "Camera AR Preview" above to launch the live overlay.';
return 'Karibu! Ask about Zanzibar tours, 7-Night Escape, or Marine Research-no API key required.';
};
fab.addEventListener('click', () => {
const open = drawer.style.display === 'block';
drawer.style.display = open ? 'none' : 'block';
if (!open && !log.children.length) reply('AI', 'Free local concierge ready. Ask anything or launch AR.');
});
closeBtn?.addEventListener('click', () => { drawer.style.display = 'none'; });
form?.addEventListener('submit', (e) => {
e.preventDefault();
const q = (input?.value || '').trim();
if (!q) return;
reply('You', q);
reply('AI', localAnswer(q));
input.value = '';
});
arBtn?.addEventListener('click', async () => {
if (!arModal) return;
arModal.style.display = 'flex';
try {
  if (navigator.mediaDevices?.getUserMedia) {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    if (arVideo) arVideo.srcObject = stream;
  }
} catch (_) {}
});
arClose?.addEventListener('click', () => {
if (arModal) arModal.style.display = 'none';
stream?.getTracks().forEach(t => t.stop());
stream = null;
});
})();
/* ================= FIRST GEN AI CONCIERGE - CLEAN WORKING VERSION ================= */
(function(){
  const WA_NUM = '255743303781';
  const KEY_STORE = 'fg_gemini_api_key_v3';
  const drawer = document.getElementById('aiDrawer');
  const openBtn = document.getElementById('openAiChat');
  if (!drawer || !openBtn) { console.warn('AI widget elements missing'); return; }
  const closeBtn = document.getElementById('closeAiChat');
  const keyBtn = document.getElementById('toggleAiKey');
  const keyBar = document.getElementById('aiKeyBar');
  const keyInput = document.getElementById('geminiKeyInput');
  const saveKeyBtn = document.getElementById('saveGeminiKey');
  const messagesEl = document.getElementById('aiMessages');
  const form = document.getElementById('aiChatForm');
  const input = document.getElementById('aiChatInput');
  const statusEl = document.getElementById('aiStatusText');
  const saveReqBtn = document.getElementById('aiSaveRequestBtn');
  const waBtn = document.getElementById('aiSendWaBtn');
  const moodGrid = document.getElementById('aiMoodGrid');
  const hobbyGrid = document.getElementById('aiHobbyGrid');
  const travelersSel = document.getElementById('aiPkgTravelers');
  const daysSel = document.getElementById('aiPkgDays');
  const buildBtn = document.getElementById('aiBuildPackageBtn');
  const history = [];
  let lastAssistantText = '';
  let lastPackage = null;
  const bState = { mood:'romantic', hobbies:['dhow'], travelers:2, days:3 };
  const CATALOG = [
    { id:'mnemba-dive', name:'Diving at Mnemba Island', price:150, dur:'Half day', loc:'Mnemba', tags:['underwater','diving','snorkel','luxury','research'], why:'Reef drop-off, turtles and clear water.' },
    { id:'kayak-drone', name:'Kayak Experience with Drone Photography', price:70, dur:'30 min', loc:'Kendwa', tags:['adventure','drone','romantic','family'], why:'Transparent kayak with aerial drone video.' },
    { id:'vanishing-island', name:'Vanishing Island Tour', price:95, dur:'Full day', loc:'Pungume-Kizimkazi', tags:['underwater','snorkel','romantic','family','dhow'], why:'Sandbank that appears and disappears with the tide.' },
    { id:'salaam-cave', name:'Salaam Cave', price:20, dur:'1-2 hrs', loc:'Kizimkazi Dimbani', tags:['nature','cave','budget','culture'], why:'Sunlit limestone cave pool hike.' },
    { id:'nungwi-dhow', name:'Nungwi Cultural Village & Sunset Dhow', price:60, dur:'5 hrs', loc:'Nungwi', tags:['romantic','dhow','culture','family','budget'], why:'Village walk + traditional sunset dhow.' },
    { id:'kendwa-jetski', name:'Kendwa Jetski Adventure with Drone', price:90, dur:'15 min', loc:'Kendwa', tags:['adventure','drone','luxury'], why:'High-speed jet ski filmed by drone.' },
    { id:'prison-island', name:'Prison Island Tour', price:65, dur:'2-3 hrs', loc:'Prison Island', tags:['tortoise','family','culture','romantic'], why:'Giant Aldabra tortoises & historic island.' },
    { id:'spice-farm', name:'Spice Farm Tour', price:30, dur:'2 hrs', loc:'Kidichi', tags:['culture','family','budget','nature'], why:'Cloves, vanilla, cinnamon tasting.' },
    { id:'jozani', name:'Jozani Chwaka Bay National Park', price:30, dur:'1-2 hrs', loc:'Jozani', tags:['forest','nature','family','budget','research'], why:'Red colobus monkeys & mangrove boardwalk.' },
    { id:'safari-blue', name:'Safari Blue Kwale Island', price:100, dur:'Full day', loc:'Fumba', tags:['dhow','snorkel','family','adventure','underwater'], why:'Full-day dhow, snorkel reef & seafood lunch.' },
    { id:'mnemba-dolphin', name:'Mnemba Dolphin Trip', price:65, dur:'Half day', loc:'Mnemba', tags:['dolphin','family','underwater','snorkel'], why:'Wild dolphin search + snorkel.' }
  ];
  const MOODS = {
    romantic:['romantic','dhow','snorkel','tortoise'],
    underwater:['underwater','diving','snorkel','dolphin'],
    adventure:['adventure','drone','dhow','snorkel'],
    culture:['culture','dhow','tortoise','forest'],
    family:['family','tortoise','dolphin','snorkel'],
    luxury:['luxury','diving','adventure','romantic'],
    nature:['nature','forest','cave','diving'],
    budget:['budget','culture','cave','forest']
  };
  function addMsg(role, text, meta){
    const d = document.createElement('div');
    d.className = 'ai-msg ' + (role === 'user' ? 'user' : 'bot');
    if (role !== 'user' && meta){
      const m = document.createElement('div'); m.className = 'ai-msg-meta'; m.textContent = meta; d.appendChild(m);
    }
    const p = document.createElement('div'); p.textContent = text; d.appendChild(p);
    messagesEl.appendChild(d); messagesEl.scrollTop = messagesEl.scrollHeight;
    if (role !== 'user') lastAssistantText = text;
    history.push({ role: role === 'user' ? 'user' : 'model', text });
  }
  function buildLocalPkg(){
    const tags = new Set([...(MOODS[bState.mood]||[]), ...bState.hobbies]);
    const scored = CATALOG.map(t => {
      let s = 0; (t.tags||[]).forEach(x => { if (tags.has(x)) s += 4; });
      if (bState.mood === 'budget' && t.price <= 60) s += 3;
      if (bState.mood === 'luxury' && t.price >= 80) s += 2;
      return { t, s };
    }).sort((a,b) => b.s - a.s);
    const chosen = [], used = new Set();
    for (const x of scored){
      if (chosen.length >= Math.min(bState.days, 4)) break;
      if (used.has(x.t.id)) continue;
      used.add(x.t.id);
      chosen.push(x.t);
    }
    const perPerson = chosen.reduce((s,x) => s + x.price, 0);
    const total = perPerson * bState.travelers;
    return {
      mood: bState.mood,
      days: bState.days,
      travelers: bState.travelers,
      chosen,
      perPerson,
      total,
      hotel: bState.mood === 'budget' ? '3★ Beach Hotel (TZS 5,000,000)' : bState.mood === 'luxury' ? '5★ Suite/Villa (TZS 9,700,000)' : '4★ Beachfront (TZS 6,500,000)'
    };
  }
  function renderPkgCard(pkg){
    lastPackage = pkg;
    const card = document.createElement('div');
    card.className = 'ai-pkg-card';
    const daysHtml = pkg.chosen.map((t,i) =>
      '<div class="ai-pkg-day"><b>Day ' + (i+1) + ' · ' + t.dur + ' · ' + t.loc + '</b>' +
      t.name + ' - $' + t.price + '/person<span class="why">Why: ' + t.why + '</span></div>'
    ).join('');
    card.innerHTML =
      '<div class="ai-pkg-top"><div><div class="ai-pkg-kicker">FIRST GEN AI PACKAGE</div>' +
      '<h4>' + pkg.days + '-Day ' + pkg.mood + ' Itinerary</h4></div>' +
      '<span class="ai-pkg-badge">' + pkg.travelers + ' guest' + (pkg.travelers>1?'s':'') + '</span></div>' +
      '<div class="ai-pkg-meta"><span>🎯 ' + pkg.mood + '</span><span>⏱ ' + pkg.days + ' days</span><span>🏨 ' + pkg.hotel + '</span></div>' +
      daysHtml +
      '<div class="ai-pkg-total"><span>Est. tours total</span><span>$' + pkg.total + ' ($' + pkg.perPerson + '/pp)</span></div>' +
      '<div class="ai-pkg-actions">' +
        '<button type="button" class="primary" data-pkg-save="1">Save Package</button>' +
        '<button type="button" class="wa" data-pkg-wa="1">Send on WhatsApp</button>' +
      '</div>';
    messagesEl.appendChild(card);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    lastAssistantText = 'Custom ' + pkg.days + '-day ' + pkg.mood + ' package for ' + pkg.travelers + ' guests. Estimated tours: $' + pkg.total + ' ($' + pkg.perPerson + '/pp).';
    history.push({ role:'model', text:lastAssistantText });
    card.querySelector('[data-pkg-save]')?.addEventListener('click', () => savePkg(pkg));
    card.querySelector('[data-pkg-wa]')?.addEventListener('click', () => waPkg(pkg));
  }
  function savePkg(pkg){
    const rec = {
      ref: 'FG-2026-' + String(1001 + Math.floor(Math.random()*8000)),
      createdAt: new Date().toISOString(),
      status: 'New',
      division: 'tourism',
      name: 'AI Package Guest',
      service: 'AI Package: ' + pkg.days + '-Day ' + pkg.mood,
      itemName: pkg.chosen.map(x => x.name).join(' + '),
      estimate: '$' + pkg.total + ' (' + pkg.travelers + ' guests)',
      details: lastAssistantText
    };
    try {
      const key = 'fg_shared_requests_v2';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.unshift(rec);
      localStorage.setItem(key, JSON.stringify(list));
    } catch(e){}
    if (typeof toast === 'function') toast('✓ Package saved: ' + rec.ref);
  }
  function waPkg(pkg){
    const lines = pkg.chosen.map((t,i) => (i+1) + '. ' + t.name + ' ($' + t.price + '/pp, ' + t.dur + ')').join('\n');
    const msg = 'Hello First Gen AI Concierge 👋\n\nI would like to book this package:\nMood: ' + pkg.mood + '\nTravelers: ' + pkg.travelers + '\nDays: ' + pkg.days + '\n\n' + lines + '\n\nEstimated: $' + pkg.total + ' ($' + pkg.perPerson + '/pp)\n\nPlease confirm availability.';
    window.open('https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg), '_blank');
  }
  function localBrain(q){
    const t = q.toLowerCase();
    if (t.includes('7-night') || t.includes('honeymoon') || t.includes('escape')) return '7-Night Zanzibar Escape for 2:\n• 3★ TZS 5,000,000 (~USD 1,900)\n• 4★ TZS 6,500,000 (~USD 2,500)\n• 5★ TZS 9,700,000 (~USD 3,700)\nIncludes ZNZ Airport pickup, shuttles, drone film, spice jar, taarab dhow, sealed letter, kangas, coffee, henna, rooftop dinner.';
    if (t.includes('research') || t.includes('gis') || t.includes('survey')) return 'First Gen Research & Consultancy offers 9 services: Marine Research, GIS & Remote Sensing, Environmental Monitoring, Fisheries, Fieldwork, Data Analysis, Sustainable Projects, Training, M&E.';
    if (t.includes('mnemba') || t.includes('dive')) return 'Diving at Mnemba Island - $150/person (half day). Includes boat transfer, guide, tanks & weights, fruit and water.';
    if (t.includes('3d') || t.includes('map')) return 'The 3D Unguja Visual Journey is Coming Soon - satellite preview is live under "3D Map Soon".';
    return 'Karibu First Gen 🌊 Pick a Mood & Hobbies above and tap "✨ Build My Package", or ask about tours, the 7-Night Escape, or Marine Research.';
  }
  async function askGemini(text){
    const key = (localStorage.getItem(KEY_STORE) || '').trim();
    if (!key) return null;
    try {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + encodeURIComponent(key);
      const res = await fetch(url, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          systemInstruction:{ parts:[{ text:'You are First Gen AI Concierge for First Gen Company Limited, Zanzibar. Help with tours (Mnemba Diving $150, Safari Blue $100, Vanishing Island $95, Kendwa Jetski $90, Kayak Drone $70, Prison Island $65, Mnemba Dolphin $65, Nungwi Dhow $60, Jozani/Spice $30, Salaam Cave $20), 7-Night Escape (TZS 5M/6.5M/9.7M), Marine Research, and 3D Map Coming Soon. WhatsApp +255 743 303 781.' }] },
          contents: [{ role:'user', parts:[{ text }] }]
        })
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.map(p=>p.text).filter(Boolean).join('\n') || null;
    } catch(e){ return null; }
  }
  async function handleUser(text){
    const clean = (text||'').trim(); if (!clean) return;
    addMsg('user', clean); input.value = '';
    const t = clean.toLowerCase();
    if (t.includes('dive') || t.includes('snorkel')) bState.mood = 'underwater';
    if (t.includes('drone') || t.includes('jet') || t.includes('kayak')) bState.mood = 'adventure';
    if (t.includes('romantic') || t.includes('honeymoon')) bState.mood = 'romantic';
    if (t.includes('family')) bState.mood = 'family';
    if (t.includes('budget')) bState.mood = 'budget';
    if (/package|itinerary|plan|\d+\s*day/i.test(t)){
      const pkg = buildLocalPkg(); renderPkgCard(pkg);
      const gem = await askGemini(clean);
      if (gem) addMsg('bot', gem, 'Gemini AI');
      return;
    }
    const gem = await askGemini(clean);
    if (gem) addMsg('bot', gem, 'Gemini AI');
    else addMsg('bot', localBrain(clean), 'First Gen Local Brain');
  }
  function openAi(){
    drawer.classList.add('open'); document.body.style.overflow='hidden';
    if (!messagesEl.children.length) addMsg('bot', 'Karibu First Gen 🌊 Pick a Mood & Hobbies above and tap "✨ Build My Package", or ask me about tours, 7-Night Escape, or Research.', 'First Gen AI Concierge');
  }
  function closeAi(){ drawer.classList.remove('open'); document.body.style.overflow=''; }
  openBtn.addEventListener('click', openAi);
  document.querySelectorAll('[data-ai-open="1"]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); openAi(); }));
  if (closeBtn) closeBtn.addEventListener('click', closeAi);
  drawer.addEventListener('click', e => { if (e.target === drawer) closeAi(); });
  if (keyBtn) keyBtn.addEventListener('click', () => { keyBar.classList.toggle('show'); if (keyInput) keyInput.value = localStorage.getItem(KEY_STORE)||''; });
  if (saveKeyBtn) saveKeyBtn.addEventListener('click', () => {
    const v = (keyInput?.value||'').trim();
    if (v) localStorage.setItem(KEY_STORE, v); else localStorage.removeItem(KEY_STORE);
    keyBar.classList.remove('show');
    if (statusEl) statusEl.textContent = v ? 'Gemini API key saved ✓' : 'Local brain active';
  });
  if (moodGrid) moodGrid.addEventListener('click', e => {
    const b = e.target.closest('[data-mood]'); if (!b) return;
    bState.mood = b.dataset.mood;
    moodGrid.querySelectorAll('.ai-tag-btn').forEach(x => x.classList.toggle('active', x===b));
  });
  if (hobbyGrid) hobbyGrid.addEventListener('click', e => {
    const b = e.target.closest('[data-hobby]'); if (!b) return;
    const k = b.dataset.hobby, i = bState.hobbies.indexOf(k);
    if (i>=0) bState.hobbies.splice(i,1); else bState.hobbies.push(k);
    b.classList.toggle('active');
  });
  if (travelersSel) travelersSel.addEventListener('change', () => bState.travelers = parseInt(travelersSel.value,10)||2);
  if (daysSel) daysSel.addEventListener('change', () => bState.days = parseInt(daysSel.value,10)||3);
  function triggerBuild(){
    bState.travelers = parseInt(travelersSel?.value,10)||2;
    bState.days = parseInt(daysSel?.value,10)||3;
    addMsg('user', 'Build a ' + bState.days + '-day ' + bState.mood + ' package for ' + bState.travelers + ' people');
    renderPkgCard(buildLocalPkg());
  }
  if (buildBtn) buildBtn.addEventListener('click', triggerBuild);
  document.querySelectorAll('[data-ai-build="1"]').forEach(b => b.addEventListener('click', triggerBuild));
  document.querySelectorAll('#aiQuickChips .ai-chip:not([data-ai-build])').forEach(b => b.addEventListener('click', () => handleUser(b.dataset.aiPrompt || b.textContent)));
  if (form) form.addEventListener('submit', e => { e.preventDefault(); handleUser(input.value); });
  if (saveReqBtn) saveReqBtn.addEventListener('click', () => { if (lastPackage) savePkg(lastPackage); });
  if (waBtn) waBtn.addEventListener('click', () => { if (lastPackage) waPkg(lastPackage); else window.open('https://wa.me/'+WA_NUM,'_blank'); });
})();