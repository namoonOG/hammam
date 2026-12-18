// Фоновое видео доступно всему скрипту, включая регулятор громкости.
const background = document.querySelector('.animated-background');

// Случайный фон: при следующем открытии выбирается другое видео.
// У каждого фона есть постер: он виден, пока грузится видео, а на телефонах,
// при экономии трафика и отключённых анимациях заменяет видео полностью.
if (background) {
  const backgrounds = [
    { video: 'media/backgrounds/background-1.mp4', poster: 'media/backgrounds/posters/background-1.jpg' },
    { video: 'media/backgrounds/background-2.mp4', poster: 'media/backgrounds/posters/background-2.jpg' },
    { video: 'media/backgrounds/background-3.mp4', poster: 'media/backgrounds/posters/background-3.jpg' },
    { video: 'media/backgrounds/background-4.mp4', poster: 'media/backgrounds/posters/background-4.jpg' },
    { video: 'media/backgrounds/background-5.mp4', poster: 'media/backgrounds/posters/background-5.jpg' },
    { video: 'media/backgrounds/background-6.mp4', poster: 'media/backgrounds/posters/background-6.jpg' },
    { video: 'media/backgrounds/background-7.mp4', poster: 'media/backgrounds/posters/background-7.jpg' },
    { video: 'media/backgrounds/background-8.mp4', poster: 'media/backgrounds/posters/background-8.jpg' },
    { video: 'media/backgrounds/background-9.mp4', poster: 'media/backgrounds/posters/background-9.jpg' },
    { video: 'media/backgrounds/background-10.mp4', poster: 'media/backgrounds/posters/background-10.jpg' }
  ];
  let previous = '';
  try { previous = localStorage.getItem('hammamPreviousBackground') || ''; } catch (error) {}
  const choices = backgrounds.filter(item => item.video !== previous);
  const selected = choices[Math.floor(Math.random() * choices.length)] || backgrounds[0];
  try { localStorage.setItem('hammamPreviousBackground', selected.video); } catch (error) {}
  background.poster = selected.poster;

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const slowConnection = Boolean(connection && (connection.saveData || /(^|-)2g$|3g$/.test(connection.effectiveType || '')));
  const staticOnly = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || window.matchMedia('(max-width: 700px)').matches
    || slowConnection;

  if (staticOnly) {
    // Вместо видео остаётся только постер, а регулятор звука фона скрывается.
    document.documentElement.classList.add('has-static-background');
  } else {
    background.src = selected.video;
    background.load();
    const playPromise = background.play();
    if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
  }
}

const tabs = Array.from(document.querySelectorAll('.tab'));
const pages = document.querySelectorAll('.page');
const tabList = document.querySelector('.tabs');
const memeVideos = () => Array.from(document.querySelectorAll('#page-music video'));

function selectTab(tab) {
  const target = tab.dataset.page;
  tabs.forEach(item => {
    const isActive = item === tab;
    item.classList.toggle('active', isActive);
    item.setAttribute('aria-selected', String(isActive));
    item.tabIndex = isActive ? 0 : -1;
  });
  pages.forEach(page => page.classList.toggle('active', page.id === `page-${target}`));
  // Скрытые вкладки не должны продолжать воспроизводить видео со звуком.
  if (target !== 'music') memeVideos().forEach(video => video.pause());
}

tabs.forEach(tab => tab.addEventListener('click', () => selectTab(tab)));

if (tabList) {
  tabList.addEventListener('keydown', event => {
    const current = tabs.indexOf(document.activeElement);
    if (current === -1) return;
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
}

const audio = document.getElementById('audio');
const playButton = document.getElementById('play');
const progress = document.getElementById('progress');
const volume = document.getElementById('volume');
const title = document.getElementById('current-title');
const artist = document.getElementById('current-artist');
const currentTime = document.getElementById('current-time');
const duration = document.getElementById('duration');
const player = document.querySelector('.player');
const playlistToggle = document.getElementById('playlist-toggle');
const playlistPanel = document.getElementById('playlist-panel');
const playlistTracks = document.getElementById('playlist-tracks');
const playlistCount = document.getElementById('playlist-count');

// Отдельная громкость MP3-плеера (не влияет на фоновое видео).
audio.volume = Number(volume.value);
volume.addEventListener('input', () => {
  audio.volume = Number(volume.value);
});

// Плейлист: файлы из папки music. Имена файлов — латиницей, чтобы ссылки
// одинаково работали на GitHub Pages, Windows, Linux и macOS.
const tracks = [
  { name: '911', artist: 'Серега Пират', duration: '2:15', file: 'music/911.mp3' },
  { name: 'Апельсин', artist: 'Серега Пират', duration: '2:53', file: 'music/apelsin.mp3' },
  { name: 'в аквапарке', artist: 'Серега Пират', duration: '2:33', file: 'music/v-akvaparke.mp3' },
  { name: 'всем на меня наплевать', artist: 'Серега Пират', duration: '3:02', file: 'music/vsem-na-menya-naplevat.mp3' },
  { name: 'Извини, сегодня праздник', artist: 'Серега Пират', duration: '3:15', file: 'music/izvini-segodnya-prazdnik.mp3' },
  { name: 'Мой байк', artist: 'Серега Пират', duration: '2:55', file: 'music/moy-bayk.mp3' },
  { name: 'Мутанты из канализации', artist: 'Серега Пират', duration: '2:31', file: 'music/mutanty-iz-kanalizatsii.mp3' },
  { name: 'Наталия', artist: 'Серега Пират', duration: '3:24', file: 'music/nataliya.mp3' },
  { name: 'ну где моя нога', artist: 'Серега Пират', duration: '2:10', file: 'music/nu-gde-moya-noga.mp3' },
  { name: 'Минер', artist: 'Серега Пират', duration: '3:47', file: 'music/serega-pirat-miner.mp3' },
  { name: 'Минус Трон', artist: 'Серега Пират', duration: '1:55', file: 'music/serega-pirat-minus-tron.mp3' },
  { name: 'Что', artist: 'Серега Пират', duration: '1:51', file: 'music/serega-pirat-chto.mp3' },
  { name: 'современный ковбой', artist: 'Серега Пират', duration: '2:51', file: 'music/sovremennyy-kovboy.mp3' }
];
tracks.sort((a, b) => a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' }));
let currentIndex = -1;
const formatTime = seconds => Number.isFinite(seconds) ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}` : '0:00';

function renderPlaylist() {
  if (!playlistTracks) return;
  playlistTracks.textContent = '';
  tracks.forEach((track, index) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'track';
    item.dataset.index = String(index);
    item.setAttribute('aria-label', track.duration ? `${track.name}, ${track.duration}` : track.name);

    const number = document.createElement('span');
    number.className = 'track-number';
    number.textContent = String(index + 1).padStart(2, '0');

    const label = document.createElement('span');
    label.className = 'track-label';
    label.textContent = track.name;

    const indicator = document.createElement('span');
    indicator.className = 'track-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.innerHTML = '<i></i><i></i><i></i>';

    item.append(number, label);
    if (track.duration) {
      const length = document.createElement('span');
      length.className = 'track-duration';
      length.textContent = track.duration;
      item.append(length);
    }
    item.append(indicator);
    item.addEventListener('click', () => loadTrack(index, true));
    playlistTracks.append(item);
  });

  if (playlistCount) {
    const mod10 = tracks.length % 10;
    const mod100 = tracks.length % 100;
    const word = mod10 === 1 && mod100 !== 11 ? 'трек'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'трека'
      : 'треков';
    playlistCount.textContent = `${tracks.length} ${word}`;
  }
}

function updatePlaylistSelection() {
  if (!playlistTracks) return;
  playlistTracks.querySelectorAll('.track').forEach((item, index) => {
    const selected = index === currentIndex;
    item.classList.toggle('selected', selected);
    if (selected) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  // Если плейлист открыт, список сам подкручивается к выбранному треку.
  if (playlistPanel && !playlistPanel.hidden) {
    const current = playlistTracks.querySelector('.track.selected');
    if (current) current.scrollIntoView({ block: 'nearest' });
  }
}

function setPlaylistOpen(open) {
  if (!playlistPanel || !playlistToggle) return;
  playlistPanel.hidden = !open;
  playlistToggle.setAttribute('aria-expanded', String(open));
  if (open) {
    const current = playlistTracks && playlistTracks.querySelector('.track.selected');
    if (current) current.scrollIntoView({ block: 'nearest' });
  }
}

// Media Session: название трека и кнопки управления на экране блокировки/в наушниках.
const coverArtUrl = new URL('images/avatar.jpg', window.location.href).href;

function updateMediaSession(track) {
  if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.name,
    artist: track.artist || 'MP3',
    album: '.namoon',
    artwork: [{ src: coverArtUrl, sizes: '420x420', type: 'image/jpeg' }]
  });
}

function setMediaSessionState(state) {
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = state;
}

function updateMediaSessionPosition() {
  if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setPositionState !== 'function') return;
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  try {
    navigator.mediaSession.setPositionState({
      duration: audio.duration,
      playbackRate: audio.playbackRate || 1,
      position: Math.min(Math.max(audio.currentTime, 0), audio.duration)
    });
  } catch (error) {}
}

function stepTrack(delta) {
  if (!tracks.length) return;
  const next = currentIndex === -1
    ? (delta > 0 ? 0 : tracks.length - 1)
    : (currentIndex + delta + tracks.length) % tracks.length;
  loadTrack(next, true);
}

function loadTrack(index, autoplay = false) {
  if (index < 0 || index >= tracks.length) return;
  currentIndex = index;
  const track = tracks[index];
  audio.src = track.src || track.file;
  title.textContent = track.name;
  artist.textContent = track.artist || 'MP3';
  updatePlaylistSelection();
  updateMediaSession(track);
  audio.load();
  if (autoplay) {
    audio.play().catch(error => {
      console.warn('Не удалось запустить аудио:', error);
      artist.textContent = 'Нажми ▶, чтобы начать';
    });
  } else {
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', 'Воспроизвести');
  }
}

audio.addEventListener('error', () => {
  if (currentIndex === -1) return;
  artist.textContent = 'Не удалось загрузить файл';
  player.classList.remove('is-playing');
  playButton.textContent = '▶';
  playButton.setAttribute('aria-label', 'Воспроизвести');
});

playButton.addEventListener('click', () => {
  if (currentIndex === -1 && tracks.length) loadTrack(0);
  if (currentIndex === -1) return;
  if (audio.paused) audio.play().catch(error => console.warn('Не удалось запустить аудио:', error));
  else audio.pause();
});
document.getElementById('prev').addEventListener('click', () => stepTrack(-1));
document.getElementById('next').addEventListener('click', () => stepTrack(1));
audio.addEventListener('play', () => {
  playButton.textContent = 'Ⅱ';
  playButton.setAttribute('aria-label', 'Пауза');
  player.classList.add('is-playing');
  setMediaSessionState('playing');
  memeVideos().forEach(video => video.pause());
});
audio.addEventListener('pause', () => {
  playButton.textContent = '▶';
  playButton.setAttribute('aria-label', 'Воспроизвести');
  player.classList.remove('is-playing');
  setMediaSessionState('paused');
  updateMediaSessionPosition();
});
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  progress.value = audio.currentTime / audio.duration * 100;
  currentTime.textContent = formatTime(audio.currentTime);
});
audio.addEventListener('loadedmetadata', () => {
  duration.textContent = formatTime(audio.duration);
  progress.value = 0;
  updateMediaSessionPosition();
});
audio.addEventListener('seeked', updateMediaSessionPosition);
audio.addEventListener('ended', () => {
  if (tracks.length) loadTrack((currentIndex + 1) % tracks.length, true);
});
progress.addEventListener('input', () => {
  if (audio.duration) audio.currentTime = Number(progress.value) / 100 * audio.duration;
});

// Кнопка и всплывающая панель плейлиста.
if (playlistToggle && playlistPanel) {
  renderPlaylist();
  playlistToggle.addEventListener('click', () => setPlaylistOpen(playlistPanel.hidden));
  document.addEventListener('click', event => {
    if (playlistPanel.hidden) return;
    if (playlistPanel.contains(event.target) || playlistToggle.contains(event.target)) return;
    setPlaylistOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !playlistPanel.hidden) {
      setPlaylistOpen(false);
      playlistToggle.focus();
    }
  });
}

// Управление плеером с экрана блокировки и кнопок на наушниках.
if ('mediaSession' in navigator) {
  const setHandler = (action, handler) => {
    try { navigator.mediaSession.setActionHandler(action, handler); } catch (error) {}
  };
  setHandler('play', () => audio.play().catch(error => console.warn('Не удалось запустить аудио:', error)));
  setHandler('pause', () => audio.pause());
  setHandler('previoustrack', () => stepTrack(-1));
  setHandler('nexttrack', () => stepTrack(1));
  setHandler('seekbackward', details => {
    audio.currentTime = Math.max(0, audio.currentTime - ((details && details.seekOffset) || 10));
  });
  setHandler('seekforward', details => {
    audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + ((details && details.seekOffset) || 10));
  });
  setHandler('seekto', details => {
    if (details && typeof details.seekTime === 'number') audio.currentTime = details.seekTime;
  });
}
// Плавающий регулятор управляет звуковой дорожкой выбранного фонового видео.
const floatingVolumeButton = document.getElementById('floating-volume-button');
const floatingVolumePanel = document.getElementById('floating-volume-panel');
const floatingVolumeSlider = document.getElementById('floating-volume-slider');
const floatingVolumeValue = document.getElementById('floating-volume-value');
let backgroundVolume = 0.8;

try {
  const storedVolume = localStorage.getItem('hammamBackgroundVolume');
  if (storedVolume !== null && Number.isFinite(Number(storedVolume))) {
    backgroundVolume = Math.min(1, Math.max(0, Number(storedVolume)));
  }
} catch (error) {}

function updateBackgroundVolume(value, enableSound = true) {
  const normalized = Math.min(1, Math.max(0, Number(value)));
  backgroundVolume = normalized;
  background.volume = normalized;

  if (enableSound && normalized > 0) {
    background.muted = false;
    const playPromise = background.play();
    if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
  } else if (normalized === 0) {
    background.muted = true;
  }

  floatingVolumeSlider.value = String(normalized);
  floatingVolumeValue.textContent = `${Math.round(normalized * 100)}%`;
  floatingVolumeButton.textContent = background.muted ? '♫' : '🔊';
  floatingVolumeButton.classList.toggle('is-muted', background.muted);
  floatingVolumeButton.setAttribute('aria-label', background.muted ? 'Включить звук фонового видео' : 'Выключить звук фонового видео');
  try { localStorage.setItem('hammamBackgroundVolume', String(normalized)); } catch (error) {}
}

floatingVolumeSlider.addEventListener('input', () => updateBackgroundVolume(floatingVolumeSlider.value, true));

floatingVolumeButton.addEventListener('click', () => {
  const isOpen = !floatingVolumePanel.hidden;
  floatingVolumePanel.hidden = isOpen;
  floatingVolumeButton.setAttribute('aria-expanded', String(!isOpen));

  // Первый клик включает звук после разрешённого браузером действия пользователя.
  // Повторные клики только открывают и закрывают ползунок, не выключая звук.
  if (background.muted && backgroundVolume > 0) {
    updateBackgroundVolume(backgroundVolume, true);
  }
});

background.volume = backgroundVolume;
background.muted = true; // Автовоспроизведение запускается без звука до первого клика.
floatingVolumeSlider.value = String(backgroundVolume);
floatingVolumeValue.textContent = `${Math.round(backgroundVolume * 100)}%`;
floatingVolumeButton.textContent = '♫';
floatingVolumeButton.classList.add('is-muted');

// Кастомные элементы управления видео в «Топе мемов» и «Хороших мемах».
document.querySelectorAll('.meme-place, .good-meme').forEach(card => {
  const video = card.querySelector('video');
  const play = card.querySelector('.meme-control-play');
  const bigPlay = card.querySelector('.meme-big-play');
  const seek = card.querySelector('.meme-seek');
  const time = card.querySelector('.meme-time');
  const mute = card.querySelector('.meme-mute');
  if (!video || !play || !seek || !time || !mute) return;

  const formatVideoTime = value => {
    if (!Number.isFinite(value)) return '0:00';
    return `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
  };
  const togglePlay = () => {
    if (video.paused) video.play().catch(error => console.warn('Не удалось запустить видео:', error));
    else video.pause();
  };
  play.addEventListener('click', togglePlay);
  bigPlay.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);
  video.addEventListener('play', () => {
    memeVideos().forEach(other => { if (other !== video) other.pause(); });
    card.classList.add('is-playing');
    play.textContent = 'Ⅱ';
    play.setAttribute('aria-label', 'Пауза');
  });
  video.addEventListener('pause', () => {
    card.classList.remove('is-playing');
    play.textContent = '▶';
    play.setAttribute('aria-label', 'Воспроизвести');
  });
  video.addEventListener('timeupdate', () => {
    if (video.duration) seek.value = String(video.currentTime / video.duration * 100);
    time.textContent = `${formatVideoTime(video.currentTime)} / ${formatVideoTime(video.duration)}`;
  });
  video.addEventListener('loadedmetadata', () => {
    time.textContent = `0:00 / ${formatVideoTime(video.duration)}`;
  });
  seek.addEventListener('input', () => {
    if (video.duration) video.currentTime = Number(seek.value) / 100 * video.duration;
  });
  mute.addEventListener('click', () => {
    video.muted = !video.muted;
    mute.textContent = video.muted ? '×' : '♫';
    mute.setAttribute('aria-label', video.muted ? 'Включить звук' : 'Выключить звук');
  });
});
