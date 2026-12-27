let letters = Array.isArray(window.LETTERS) ? window.LETTERS : [];
let backgroundMusic = typeof window.LETTERS_MUSIC === 'string' ? window.LETTERS_MUSIC : '';
const musicInput = document.querySelector('#background-music');
const musicStatus = document.querySelector('#music-status');
if (backgroundMusic) musicStatus.textContent = 'Background music is already included. Choose another file to replace it.';
musicInput.addEventListener('change', () => {
  const file = musicInput.files && musicInput.files[0];
  if (!file) return;
  if (!file.type.startsWith('audio/')) { alert('Please choose an audio file.'); musicInput.value = ''; return; }
  const reader = new FileReader();
  reader.onload = () => { backgroundMusic = reader.result; musicStatus.textContent = `${file.name} is ready. Export letters-data.js to include it in your website.`; };
  reader.onerror = () => alert('Could not read this audio file.');
  reader.readAsDataURL(file);
});
const form = document.querySelector('#letter-form');
const byId = id => document.getElementById(id);
const value = id => byId(id).value.trim();

async function loadInitial() {
  if (!letters.length) {
    try {
      const response = await fetch('letters.json');
      if (response.ok) letters = await response.json();
    } catch { /* Use the embedded collection when opened directly as a file. */ }
  }
  letters.sort((a,b) => Number(b.week) - Number(a.week));
  byId('week').value = String(Math.max(0, ...letters.map(item => Number(item.week) || 0)) + 1);
  renderEntries();
}
function renderEntries() {
  byId('count').textContent = `${letters.length} ${letters.length === 1 ? 'letter' : 'letters'}`;
  byId('entries').innerHTML = letters.map((item,index) => `<div class="entry-row"><div><strong>Week ${escapeHtml(item.week)} — ${escapeHtml(item.title)}</strong><small>${escapeHtml(item.date)}</small></div><button type="button" data-remove="${index}">Remove</button></div>`).join('') || '<p class="hint">No letters yet. Add your first one above.</p>';
  byId('entries').querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
    if (confirm('Remove this letter from the export?')) { letters.splice(Number(button.dataset.remove),1); renderEntries(); }
  }));
}
function escapeHtml(text='') { return String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function imageAsDataUrl(fileInput) {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return '';
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  const source = await new Promise((resolve,reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
  const img = await new Promise((resolve,reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = source; });
  const scale = Math.min(1, 1500 / img.width);
  const canvas = document.createElement('canvas'); canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',0.82);
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('[type="submit"]'); button.disabled = true; button.textContent = 'Preparing your letter...';
  try {
    const moments = [];
    const image1 = await imageAsDataUrl(byId('photo1'));
    const image2 = await imageAsDataUrl(byId('photo2'));
    if (image1 || value('caption1')) moments.push({image:image1,caption:value('caption1')});
    if (image2 || value('caption2')) moments.push({image:image2,caption:value('caption2')});
    const letter = {
      week: String(Number(value('week'))).padStart(2,'0'), date:value('date'), title:value('title'), subtitle:value('subtitle'),
      cover:await imageAsDataUrl(byId('cover')), recap:value('recap'), moments,
      reminded:value('reminded'), thought:value('thought'), song:value('song'), songUrl:value('songUrl'), secret:value('secret')
    };
    letters = letters.filter(item => String(item.week).replace(/^0+/,'') !== String(Number(letter.week)));
    letters.push(letter); letters.sort((a,b) => Number(b.week)-Number(a.week));
    renderEntries();
    form.reset(); byId('week').value = String(Math.max(0,...letters.map(item=>Number(item.week)||0))+1);
    alert('Your letter has been added to this editor. Download letters.json to publish it.');
  } catch(error) { alert(error.message || 'Something went wrong while preparing the images.'); }
  finally { button.disabled = false; button.textContent = "Add this week's letter"; }
});
byId('download').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(letters,null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href=url; link.download='letters.json'; link.click(); URL.revokeObjectURL(url);
});
byId('import').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return;
  try { const parsed = JSON.parse(await file.text()); if (!Array.isArray(parsed)) throw new Error('The file must contain a list of letters.'); letters=parsed; letters.sort((a,b)=>Number(b.week)-Number(a.week)); renderEntries(); byId('week').value=String(Math.max(0,...letters.map(item=>Number(item.week)||0))+1); alert('Letters imported successfully.'); }
  catch(error) { alert(`Could not import this file: ${error.message}`); }
  event.target.value='';
});
loadInitial();

byId('download-js').addEventListener('click', () => {
  const source = 'window.LETTERS = ' + JSON.stringify(letters, null, 2) + ';\nwindow.LETTERS_MUSIC = ' + JSON.stringify(backgroundMusic) + ';\n';
  const blob = new Blob([source], {type:'text/javascript'});
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href=url; link.download='letters-data.js'; link.click(); URL.revokeObjectURL(url);
});
