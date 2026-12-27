let letters = Array.isArray(window.LETTERS) ? window.LETTERS : [];
const card = document.querySelector('#letter-card');
const archive = document.querySelector('#archive-list');
const issueCount = document.querySelector('#issue-count');

function safe(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function photo(path, alt, className = '') {
  if (!path) return `<div class="photo-placeholder ${className}">${safe(alt)}</div>`;
  return `<img class="${className}" src="${safe(path)}" alt="${safe(alt)}" loading="lazy">`;
}
function renderLetter(index, scroll = false) {
  const letter = letters[index];
  if (!letter) return;
  issueCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(letters.length).padStart(2, '0')}`;
  const moments = (letter.moments || []).map(moment => `<figure class="moment">${photo(moment.image, moment.caption || 'A little moment') }<figcaption>${safe(moment.caption || '')}</figcaption></figure>`).join('');
  const song = letter.songUrl ? `<a class="song" href="${safe(letter.songUrl)}" target="_blank" rel="noopener">♫ <span>${safe(letter.song || 'Listen to this week’s song')}</span> ↗</a>` : `<div class="song">♫ <span>${safe(letter.song || 'No song this week')}</span></div>`;
  card.innerHTML = `
    <div class="letter-meta"><span>LETTER NO. ${safe(letter.week)}</span><span>${safe(letter.date)}</span></div>
    <h2 class="letter-title">${safe(letter.title)}</h2><p class="letter-subtitle">${safe(letter.subtitle || '')}</p>
    ${letter.cover ? photo(letter.cover, 'A photograph from this week', 'cover-photo') : ''}
    <div class="letter-body">
      <section class="entry"><h3>A little recap...</h3><p>${safe(letter.recap)}</p></section>
      ${(letter.moments || []).length ? `<section class="entry"><h3>Little moments</h3><div class="moments">${moments}</div></section>` : ''}
      ${letter.reminded ? `<section class="entry"><h3>Something that reminded me of you...</h3><p>${safe(letter.reminded)}</p></section>` : ''}
      ${letter.thought ? `<section class="entry"><h3>A random thought</h3><p class="quote">“${safe(letter.thought)}”</p></section>` : ''}
      ${letter.song ? `<section class="entry"><h3>Our song of the week</h3>${song}</section>` : ''}
      ${letter.secret ? `<section class="entry"><button class="secret-button" id="secret-button" type="button">✧ There's one more thing... (tap to reveal)</button><p class="secret-message" id="secret-message">${safe(letter.secret)}</p></section>` : ''}
    </div><div class="letter-ending"><div class="heart">♥</div><h3>Until next week.</h3><p>WITH LOVE, YOUR FRANDORY.</p></div>`;
  const secretButton = document.querySelector('#secret-button');
  if (secretButton) secretButton.addEventListener('click', () => document.querySelector('#secret-message').classList.toggle('visible'));
  archive.querySelectorAll('.archive-item').forEach((item, itemIndex) => item.classList.toggle('active', itemIndex === index));
  if (scroll) card.scrollIntoView({behavior:'smooth', block:'start'});
}
function renderArchive() {
  archive.innerHTML = letters.map((letter, index) => `<button class="archive-item ${index === 0 ? 'active' : ''}" type="button" data-index="${index}"><span><strong>Week No. ${safe(letter.week)} — ${safe(letter.title)}</strong><small>${safe(letter.date)}</small></span><span class="archive-arrow">↗</span></button>`).join('');
  archive.querySelectorAll('button').forEach(button => button.addEventListener('click', () => renderLetter(Number(button.dataset.index), true)));
}
async function init() {
  // letters-data.js is loaded as a regular script, so it works even when
  // index.html is opened directly with file:// (no fetch or file picker needed).
  if (!letters.length) {
    try {
      const response = await fetch('letters.json');
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) letters = data;
      }
    } catch (error) {
      console.warn('Could not load letters.json; using the embedded collection.', error);
    }
  }
  letters.sort((a, b) => Number(b.week) - Number(a.week));
  if (!letters.length) {
    card.innerHTML = '<p class="loading">A new letter will be here soon. ♥</p>';
    return;
  }
  renderArchive();
  renderLetter(0);
}
init();

const audio = document.querySelector('#background-audio');
const musicButton = document.querySelector('#music-button');
const backgroundMusic = typeof window.LETTERS_MUSIC === 'string' ? window.LETTERS_MUSIC : '';
if (backgroundMusic) {
  audio.src = backgroundMusic;
  musicButton.innerHTML = '♫ <span>play music</span>';
  musicButton.setAttribute('aria-label', 'Play background music');
} else {
  musicButton.innerHTML = '♫ <span>add music in admin</span>';
  musicButton.disabled = true;
  musicButton.title = 'Add a background music file in admin.html first';
}
musicButton.addEventListener('click', async () => {
  if (!backgroundMusic) return;
  if (audio.paused) {
    try { await audio.play(); musicButton.innerHTML = '♫ <span>pause music</span>'; }
    catch { musicButton.innerHTML = '♫ <span>tap to play</span>'; }
  } else {
    audio.pause();
    musicButton.innerHTML = '♫ <span>play music</span>';
  }
});
