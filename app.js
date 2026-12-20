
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