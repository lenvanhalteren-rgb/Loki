const gamesEl = document.getElementById('games');
const messageEl = document.getElementById('message');
const searchEl = document.getElementById('search');
const countEl = document.getElementById('game-count');

let allGames = [];
let coverVersion = Date.now();

function formatTitle(rawName = '') {
  return rawName
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function createFallback(title) {
  const fallback = document.createElement('div');
  fallback.className = 'cover-fallback';
  fallback.textContent = (title[0] || '?').toUpperCase();
  return fallback;
}

function withCacheBust(url, version) {
  if (!url) return null;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}v=${encodeURIComponent(version)}`;
}

function resolveCover(game) {
  if (game.thumbnail || game.thumb || game.image || game.cover) {
    return game.thumbnail || game.thumb || game.image || game.cover;
  }
  const rawPath = (game.url || game.path || '').replace(/\/index\.html$/i, '').replace(/\/+$/, '');
  return rawPath ? `${rawPath}/cover.jpg` : null;
}

function renderGames(list) {
  gamesEl.innerHTML = '';

  if (countEl) {
    countEl.textContent = list.length ? `${list.length}` : '';
  }

  if (!list.length) {
    messageEl.textContent = allGames.length
      ? 'Kein passendes Spiel gefunden.'
      : 'Noch keine Spiele in games.json gefunden.';
    messageEl.style.display = 'block';
    return;
  }

  messageEl.style.display = 'none';

  for (const game of list) {
    const title = game.title || formatTitle(game.name || game.path);
    const url = game.url || game.path;
    const thumbSrc = resolveCover(game);

    const card = document.createElement('a');
    card.className = 'game-card';
    card.href = url;

    if (thumbSrc) {
      const version = game.updatedAt || game.version || coverVersion;
      const img = document.createElement('img');
      img.className = 'game-thumb';
      img.src = withCacheBust(thumbSrc, version);
      img.alt = title;
      img.loading = 'lazy';
      img.onerror = () => img.replaceWith(createFallback(title));
      card.appendChild(img);
    } else {
      card.appendChild(createFallback(title));
    }

    const nameSpan = document.createElement('span');
    nameSpan.className = 'game-title';
    nameSpan.textContent = title;

    card.appendChild(nameSpan);
    gamesEl.appendChild(card);
  }
}

async function init() {
  try {
    const res = await fetch(`./games.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    coverVersion = data.updatedAt || Date.now();
    allGames = Array.isArray(data) ? data : (data.games || []);
    renderGames(allGames);
  } catch (err) {
    messageEl.textContent =
      'Spieleliste konnte nicht geladen werden. Prüfe, ob games.json existiert und die GitHub Action durchgelaufen ist.';
    messageEl.style.display = 'block';
  }
}

searchEl?.addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  if (!q) {
    renderGames(allGames);
    return;
  }
  const filtered = allGames.filter((game) => {
    const title = (game.title || formatTitle(game.name || game.path || '')).toLowerCase();
    return title.includes(q);
  });
  renderGames(filtered);
});

init();
