/* ── 이서와 하얀 토끼의 용기 · Interactive Storybook ── */

const TOTAL_PAGES = 10;
let currentPage = 1;
let currentAudio = null;
let currentPlayingPage = 0;
let currentVoiceId = 'r0I7eNFxP7ISSGHmsV34'; // 기본: 아빠 목소리

/* Cover → Book */
function startBook() {
  document.getElementById('cover').classList.add('hidden');
  const book = document.getElementById('book');
  book.classList.add('active');
  buildDots();
  showPage(1);
  createSparkles(8);
}

/* Build progress dots */
function buildDots() {
  const container = document.getElementById('dots');
  container.innerHTML = '';
  for (let i = 1; i <= TOTAL_PAGES; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot' + (i === 1 ? ' active' : '');
    dot.dataset.page = i;
    dot.onclick = () => goToPage(i);
    container.appendChild(dot);
  }
}

/* Navigate pages */
function changePage(dir) {
  const next = currentPage + dir;
  if (next < 1 || next > TOTAL_PAGES) return;
  goToPage(next);
}

function goToPage(n) {
  stopAudio();
  currentPage = n;
  showPage(n);
  createSparkles(5);
}

function showPage(n) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.querySelector(`.page[data-page="${n}"]`);
  if (target) {
    target.classList.add('active');
    target.style.animation = 'none';
    target.offsetHeight; // reflow
    target.style.animation = '';
  }

  // Update nav
  document.getElementById('prevBtn').disabled = n === 1;
  document.getElementById('nextBtn').disabled = n === TOTAL_PAGES;
  document.getElementById('pageIndicator').textContent = `${n} / ${TOTAL_PAGES}`;

  // Update dots
  document.querySelectorAll('.dot').forEach(d => {
    const dp = parseInt(d.dataset.page);
    d.classList.toggle('active', dp === n);
    if (dp <= n) d.classList.add('visited');
  });
}

/* Audio — voice-aware paths: audio/{voiceId}/pageNN.mp3 */
function toggleAudio(page) {
  const btn = document.querySelector(`.page[data-page="${page}"] .audio-btn`);

  if (currentPlayingPage === page && currentAudio && !currentAudio.paused) {
    stopAudio();
    return;
  }

  stopAudio();

  const audioPath = `audio/${currentVoiceId}/page${String(page).padStart(2, '0')}.mp3`;
  currentAudio = new Audio(audioPath);
  currentPlayingPage = page;

  btn.classList.add('playing');
  btn.querySelector('.icon').textContent = '⏸️';

  currentAudio.play().catch(() => {
    btn.classList.remove('playing');
    btn.querySelector('.icon').textContent = '🔊';
  });

  currentAudio.onended = () => {
    btn.classList.remove('playing');
    btn.querySelector('.icon').textContent = '🔊';
    currentPlayingPage = 0;
  };
}

function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  document.querySelectorAll('.audio-btn').forEach(b => {
    b.classList.remove('playing');
    b.querySelector('.icon').textContent = '🔊';
  });
  currentPlayingPage = 0;
}

/* Voice selector */
document.getElementById('voiceSelect').addEventListener('change', (e) => {
  const newVoice = e.target.value;
  if (newVoice === currentVoiceId) return;
  stopAudio();
  currentVoiceId = newVoice;
  const name = e.target.options[e.target.selectedIndex].text;
  const status = document.getElementById('voiceStatus');
  if (status) {
    status.textContent = `✿ ${name}`;
    setTimeout(() => { status.textContent = ''; }, 2000);
  }
});

/* Sparkle effects */
function createSparkles(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const s = document.createElement('div');
      s.className = 'sparkle';
      s.style.left = Math.random() * window.innerWidth + 'px';
      s.style.top = Math.random() * window.innerHeight + 'px';
      s.style.width = s.style.height = (4 + Math.random() * 6) + 'px';
      s.style.background = ['#f5c542', '#f8c8dc', '#c9b1ff', '#b5ead7'][Math.floor(Math.random() * 4)];
      document.body.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }, i * 150);
  }
}

/* Keyboard navigation */
document.addEventListener('keydown', e => {
  if (document.getElementById('cover').classList.contains('hidden')) {
    if (e.key === 'ArrowRight' || e.key === ' ') changePage(1);
    else if (e.key === 'ArrowLeft') changePage(-1);
  } else if (e.key === 'Enter' || e.key === ' ') {
    startBook();
  }
});

/* Swipe support */
let touchStartX = 0;
document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
document.addEventListener('touchend', e => {
  if (!document.getElementById('book').classList.contains('active')) return;
  const diff = touchStartX - e.changedTouches[0].screenX;
  if (Math.abs(diff) > 60) changePage(diff > 0 ? 1 : -1);
}, { passive: true });
