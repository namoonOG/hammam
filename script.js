// Случайный фон: при следующем открытии выбирается другое видео.
(() => {
  const background = document.querySelector('.animated-background');
  if (!background) return;
  const backgrounds = [
    'media/backgrounds/background-1.mp4',
    'media/backgrounds/background-2.mp4',
    'media/backgrounds/background-3.mp4',
    'media/backgrounds/background-4.mp4',
    'media/backgrounds/background-5.mp4'
  ];
  let previous = '';
  try { previous = localStorage.getItem('hammamPreviousBackground') || ''; } catch (error) {}
  const choices = backgrounds.filter(file => file !== previous);
  const selected = choices[Math.floor(Math.random() * choices.length)] || backgrounds[0];
  try { localStorage.setItem('hammamPreviousBackground', selected); } catch (error) {}
  background.src = selected;
  background.load();
  const playPromise = background.play();
  if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
})();

const tabs = document.querySelectorAll('.tab');
const pages = document.querySelectorAll('.page');
tabs.forEach(tab => tab.addEventListener('click', () => {
  const target = tab.dataset.page;
  tabs.forEach(item => item.classList.toggle('active', item === tab));
  pages.forEach(page => page.classList.toggle('active', page.id === `page-${target}`));
}));

const audio = document.getElementById('audio');
const list = document.getElementById('track-list');
const playButton = document.getElementById('play');
const progress = document.getElementById('progress');
const volume = document.getElementById('volume');
const title = document.getElementById('current-title');
const artist = document.getElementById('current-artist');
const currentTime = document.getElementById('current-time');
const duration = document.getElementById('duration');
const player = document.querySelector('.player');

// Плейлист: новые MP3-файлы из папки music. Старый трек удалён.
const tracks = [
  {
    "name": "911",
    "artist": "Серега Пират",
    "file": "music/911.mp3"
  },
  {
    "name": "Апельсин",
    "artist": "Серега Пират",
    "file": "music/Апельсин.mp3"
  },
  {
    "name": "в аквапарке",
    "artist": "Серега Пират",
    "file": "music/в аквапарке.mp3"
  },
  {
    "name": "всем на меня наплевать",
    "artist": "Серега Пират",
    "file": "music/всем на меня наплевать.mp3"
  },
  {
    "name": "Извини, сегодня праздник",
    "artist": "Серега Пират",
    "file": "music/Извини, сегодня праздник.mp3"
  },
  {
    "name": "Мой байк",
    "artist": "Серега Пират",
    "file": "music/Мой байк.mp3"
  },
  {
    "name": "Мутанты из канализации",
    "artist": "Серега Пират",
    "file": "music/Мутанты из канализации.mp3"
  },
  {
    "name": "Наталия",
    "artist": "Серега Пират",
    "file": "music/Наталия.mp3"
  },
  {
    "name": "ну где моя нога",
    "artist": "Серега Пират",
    "file": "music/ну где моя нога.mp3"
  },
  {
    "name": "Минер",
    "artist": "Серега Пират",
    "file": "music/Серега Пират - Минер.mp3"
  },
  {
    "name": "Минус Трон",
    "artist": "Серега Пират",
    "file": "music/Серега Пират - Минус Трон.mp3"
  },
  {
    "name": "Что",
    "artist": "Серега Пират",
    "file": "music/Серега Пират - Что.mp3"
  },
  {
    "name": "современный ковбой",
    "artist": "Серега Пират",
    "file": "music/современный ковбой.mp3"
  }
];
let currentIndex = -1;
const formatTime = seconds => Number.isFinite(seconds) ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}` : '0:00';

function renderTracks() {
  list.innerHTML = '';
  tracks.forEach((track, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `track${index === currentIndex ? ' selected' : ''}`;
    button.innerHTML = `<span class="track-number">${String(index + 1).padStart(2, '0')}</span><span class="track-label"></span><span class="track-indicator" aria-hidden="true"><i></i><i></i><i></i></span>`;
    button.querySelector('.track-label').textContent = track.name;
    button.addEventListener('click', () => loadTrack(index, true));
    list.appendChild(button);
  });
}

function loadTrack(index, autoplay = false) {
  if (index < 0 || index >= tracks.length) return;
  currentIndex = index;
  const track = tracks[index];
  audio.src = track.src || track.file;
  title.textContent = track.name;
  artist.textContent = track.artist || 'MP3';
  renderTracks();
  audio.load();
  if (autoplay) audio.play().catch(error => console.warn('Не удалось запустить аудио:', error));
  else playButton.textContent = '▶';
}

playButton.addEventListener('click', () => {
  if (currentIndex === -1 && tracks.length) loadTrack(0);
  if (currentIndex === -1) return;
  if (audio.paused) audio.play().catch(error => console.warn('Не удалось запустить аудио:', error));
  else audio.pause();
});
document.getElementById('prev').addEventListener('click', () => {
  if (tracks.length) loadTrack((currentIndex - 1 + tracks.length) % tracks.length, true);
});
document.getElementById('next').addEventListener('click', () => {
  if (tracks.length) loadTrack((currentIndex + 1) % tracks.length, true);
});
audio.addEventListener('play', () => {
  playButton.textContent = 'Ⅱ';
  playButton.setAttribute('aria-label', 'Пауза');
  player.classList.add('is-playing');
  renderTracks();
});
audio.addEventListener('pause', () => {
  playButton.textContent = '▶';
  playButton.setAttribute('aria-label', 'Воспроизвести');
  player.classList.remove('is-playing');
  renderTracks();
});
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  progress.value = audio.currentTime / audio.duration * 100;
  currentTime.textContent = formatTime(audio.currentTime);
});
audio.addEventListener('loadedmetadata', () => {
  duration.textContent = formatTime(audio.duration);
  progress.value = 0;
});
audio.addEventListener('ended', () => {
  if (tracks.length) loadTrack((currentIndex + 1) % tracks.length, true);
});
progress.addEventListener('input', () => {
  if (audio.duration) audio.currentTime = Number(progress.value) / 100 * audio.duration;
});
volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
audio.volume = Number(volume.value);
renderTracks();
