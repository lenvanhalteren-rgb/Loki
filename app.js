/*
  GameHub – automatische Erkennung über die öffentliche GitHub-API.
  Funktioniert mit GitHub Pages und einem PUBLIC Repository.
*/
const gamesRoot = "games";
const grid = document.getElementById("games");
const message = document.getElementById("message");
const count = document.getElementById("game-count");
const search = document.getElementById("search");

function getRepositoryInfo() {
  const host = location.hostname;
  const path = location.pathname.split("/").filter(Boolean);
  // GitHub Pages: username.github.io/repository/
  if (host.endsWith(".github.io")) {
    const owner = host.split(".")[0];
    const repo = path[0];
    if (owner && repo) return { owner, repo };
  }
  // Eigene lokale Vorschau: Werte hier eintragen.
  return { owner: "", repo: "" };
}

const repoInfo = getRepositoryInfo();

function niceName(folder) {
  return folder.replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function rawUrl(path) {
  return `https://raw.githubusercontent.com/${repoInfo.owner}/${repoInfo.repo}/main/${path.split("/").map(encodeURIComponent).join("/")}`;
}

function gameUrl(folder) {
  return `games/${encodeURIComponent(folder)}/index.html`;
}

function makeCard(game) {
  const a = document.createElement("a");
  a.className = "game-card";
  a.href = gameUrl(game.folder);
  a.setAttribute("aria-label", `${game.title} spielen`);

  const cover = document.createElement("div");
  cover.className = "cover-wrap";
  const img = document.createElement("img");
  img.src = game.cover;
  img.alt = `${game.title} Titelbild`;
  img.loading = "lazy";
  img.onerror = () => {
    cover.innerHTML = "";
    const fallback = document.createElement("div");
    fallback.className = "cover-fallback";
    fallback.textContent = game.title.slice(0, 1).toUpperCase();
    cover.appendChild(fallback);
  };
  cover.appendChild(img);

  const info = document.createElement("div");
  info.className = "game-info";
  const title = document.createElement("h3");
  title.textContent = game.title;
  const play = document.createElement("span");
  play.className = "play";
  play.textContent = "→";
  info.append(title, play);
  a.append(cover, info);
  return a;
}

let allGames = [];

function render() {
  const term = search.value.trim().toLocaleLowerCase("de");
  const filtered = allGames.filter(g => g.title.toLocaleLowerCase("de").includes(term));
  grid.replaceChildren();
  filtered.forEach(game => grid.appendChild(makeCard(game)));
  count.textContent = `(${filtered.length})`;
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = allGames.length ? "Keine passenden Spiele gefunden." : "Noch keine Spiele gefunden. Lade deinen ersten Spieleordner in /games hoch.";
    grid.appendChild(empty);
  }
}

async function loadGames() {
  if (!repoInfo.owner || !repoInfo.repo) {
    message.className = "message error";
    message.textContent = "Repository konnte nicht erkannt werden. Öffne die Website über deine GitHub-Pages-Adresse.";
    return;
  }
  try {
    const endpoint = `https://api.github.com/repos/${repoInfo.owner}/${repoInfo.repo}/contents/${gamesRoot}`;
    const response = await fetch(endpoint, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(response.status === 404 ? "Der Ordner /games wurde nicht gefunden oder das Repository ist nicht öffentlich." : `GitHub API Fehler (${response.status}).`);
    const entries = await response.json();
    const folders = entries.filter(item => item.type === "dir");
    const results = await Promise.all(folders.map(async folder => {
      const contentsResponse = await fetch(folder.url, { headers: { Accept: "application/vnd.github+json" } });
      if (!contentsResponse.ok) return null;
      const contents = await contentsResponse.json();
      const names = contents.filter(item => item.type === "file").map(item => item.name.toLowerCase());
      if (!names.includes("index.html")) return null;
      const coverName = ["cover.jpg", "cover.jpeg", "cover.png", "cover.webp"].find(name => names.includes(name));
      return {
        folder: folder.name,
        title: niceName(folder.name),
        cover: coverName ? rawUrl(`${gamesRoot}/${folder.name}/${coverName}`) : ""
      };
    }));
    allGames = results.filter(Boolean);
    message.hidden = true;
    render();
  } catch (error) {
    message.className = "message error";
    message.textContent = `${error.message} Prüfe, ob dein Repository öffentlich ist und der Ordner /games existiert.`;
  }
}

search.addEventListener("input", render);
loadGames();
