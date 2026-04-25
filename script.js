// --- GLOBAL VARIABLES ---
let mainLibrarySongs = [];
let allSongs = [];
let currentSong = null;
let currentIndex = 0;
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let visualizer = null;

// --- FETCH SONGS ---
async function getSongsFromBackend() {
  try {
    const res = await fetch("http://localhost:3000/api/songs");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

// --- VISUALIZER ---
function startVisualizer() {
  if (visualizer) visualizer.classList.add("active");
}

function stopVisualizer() {
  if (visualizer) visualizer.classList.remove("active");
}

// --- FORMAT TIME ---
function formatTime(sec) {
  if (!sec || !isFinite(sec)) return "00:00";
  let m = Math.floor(sec / 60);
  let s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// --- FAVORITE TOGGLE ---
function toggleFavorite(song) {
  const index = favorites.findIndex(s => s.url === song.url);

  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(song);
  }

  localStorage.setItem("favorites", JSON.stringify(favorites));
}

// --- PLAY MUSIC ---
function playMusic(song, index = 0) {
  if (!song) return;

  currentIndex = index;

  if (currentSong) currentSong.pause();

  currentSong = new Audio(song.url);
  currentSong.volume = document.getElementById("volume")?.value || 1;

  currentSong.play().then(() => {
    document.getElementById("play").src = "./pauses.svg";
    startVisualizer();
  });

  document.querySelector(".songinfo").innerHTML =
    `${song.name} - ${song.artist}`;

  document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
  document.querySelector(".circle").style.left = "0%";

  currentSong.addEventListener("timeupdate", () => {
    if (currentSong.duration) {
      let percent = (currentSong.currentTime / currentSong.duration) * 100;

      document.querySelector(".songtime").innerHTML =
        `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}`;

      document.querySelector(".circle").style.left = percent + "%";
    }
  });

  currentSong.addEventListener("ended", () => {
    stopVisualizer();    
    playNextSong();
  });
}

// --- NEXT / PREVIOUS ---
function playNextSong() {
  if (allSongs.length === 0) return;
  currentIndex = (currentIndex + 1) % allSongs.length;
  playMusic(allSongs[currentIndex], currentIndex);
}

function playPreviousSong() {
  if (allSongs.length === 0) return;
  currentIndex =
    (currentIndex - 1 + allSongs.length) % allSongs.length;
  playMusic(allSongs[currentIndex], currentIndex);
}

function displaySongs(songs) {
  const songUl = document.querySelector(".songlist ul");

  songUl.innerHTML = "";

  songs.forEach(song => {
    const li = document.createElement("li");
    li.classList.add("musiclink");

    li.innerHTML = `
      <div class="info">
        <div>${song.name}</div>
        <div>${song.artist}</div>
      </div>
      <div class="playnow">
        <span>Play</span>
      </div>
    `;

    li.onclick = () => {
      allSongs = songs.map(s => s.url);
      playMusic(song.url);
    };

    songUl.appendChild(li);
  });
}``

// --- PLAYLIST MODAL ---
function showPlaylist(category, title) {
  const modal = document.getElementById("playlist-view");
  const list = modal.querySelector("ul");
  const heading = document.getElementById("modal-title");

  const playlistSongs = mainLibrarySongs.filter(
    s => s.category === category
  );

  heading.innerText = title;
  list.innerHTML = "";

  if (playlistSongs.length === 0) {
    list.innerHTML = "<li>No songs in this playlist</li>";
    modal.classList.add("active");
    return;
  }

  playlistSongs.forEach((song, index) => {
    let li = document.createElement("li");
    li.classList.add("playlist-item");

    const isFav = favorites.some(f => f.url === song.url);

    li.innerHTML = `
      <div class="playlist-left">
        <span>${index + 1}</span>
        <div>
          <div>${song.name}</div>
          <div style="font-size:12px;opacity:0.7">${song.artist}</div>
        </div>
      </div>

      <div class="playlist-right">
        <span class="duration">--:--</span>
        <button class="fav-btn">${isFav ? "❤️" : "🤍"}</button>
        <button class="play-btn">▶</button>
      </div>
    `;

    // --- LOAD DURATION ---
    const audio = new Audio(song.url);
    audio.addEventListener("loadedmetadata", () => {
      li.querySelector(".duration").innerText =
        formatTime(audio.duration);
    });

    // --- PLAY BUTTON ---
    li.querySelector(".play-btn").onclick = (e) => {
      e.stopPropagation();
      allSongs = playlistSongs;
      playMusic(song, index);
    };

    // --- FAVORITE BUTTON ---
    li.querySelector(".fav-btn").onclick = (e) => {
      e.stopPropagation();
      toggleFavorite(song);
      e.target.innerText =
        e.target.innerText === "❤️" ? "🤍" : "❤️";
    };

    // --- CLICK ROW ---
    li.onclick = () => {
      allSongs = playlistSongs;
      playMusic(song, index);
    };

    list.appendChild(li);
  });

  modal.classList.add("active");
}

// --- MAIN ---
async function main() {
  mainLibrarySongs = await getSongsFromBackend();
  allSongs = mainLibrarySongs;

  const ul = document.querySelector(".songlist ul");
  ul.innerHTML = "";

  mainLibrarySongs.forEach((song, index) => {
    let li = document.createElement("li");

    li.innerHTML = `
      <div>${song.name}</div>
      <div style="font-size:12px">${song.artist}</div>
    `;

    li.onclick = () => {
      allSongs = mainLibrarySongs;
      playMusic(song, index);
    };

    ul.appendChild(li);
  });

  // --- PLAYER BUTTONS ---
  const playBtn = document.getElementById("play");
  const nextBtn = document.getElementById("next");
  const prevBtn = document.getElementById("previous");
  visualizer = document.querySelector(".visualizer");

  playBtn.onclick = () => {
    if (!currentSong) {
      playMusic(allSongs[0], 0);
      return;
    }

    if (currentSong.paused) {
      currentSong.play();
      playBtn.src = "./pauses.svg";
      startVisualizer();   
    } else {
      currentSong.pause();
      playBtn.src = "./play-player.svg";
      stopVisualizer();    
  }
  };

  nextBtn.onclick = playNextSong;
  prevBtn.onclick = playPreviousSong;

  // --- SEEKBAR ---
  document.querySelector(".seekbar").onclick = e => {
    if (!currentSong) return;

    let percent = e.offsetX / e.target.getBoundingClientRect().width;
    currentSong.currentTime = percent * currentSong.duration;
  };

  // --- VOLUME CONTROL ---
  const volumeSlider = document.getElementById("volume");
  if (volumeSlider) {
    volumeSlider.oninput = () => {
      if (currentSong) currentSong.volume = volumeSlider.value;
    };
  }
  // --- SEARCH --- //
  const searchInput = document.getElementById("searchInput");

  searchInput.addEventListener("input", async () => {
    const query = searchInput.value.trim();

    if (query === "") {
    displaySongs(mainLibrarySongs);
    return;
    }

    try {
    const res = await fetch(`http://localhost:3000/api/search?q=${query}`);
    const songs = await res.json();

    displaySongs(songs);
    } catch (err) {
    console.error("Search error:", err);
    }
  });

  // --- MUTE BUTTON ---
  const muteBtn = document.getElementById("muteBtn");
  if (muteBtn) {
    muteBtn.onclick = () => {
      if (!currentSong) return;

      if (currentSong.volume > 0) {
        currentSong.volume = 0;
        muteBtn.innerText = "🔇";
      } else {
        currentSong.volume = 1;
        muteBtn.innerText = "🔊";
      }
    };
  }

  // --- THEME TOGGLE ---

  const toggleBtn = document.querySelector(".toggle-box");
  const toggleIcon = document.getElementById("toggleIcon");

  toggleBtn.addEventListener("click", () => {
    document.documentElement.classList.toggle("invert-mode");

    if (document.documentElement.classList.contains("invert-mode")) {
      toggleIcon.innerText = "🌙";
    } else {
      toggleIcon.innerText = "🌞";
    }
  });

  // --- PLAYLIST CARDS ---
  document.querySelector(".firstcard").onclick = () =>
    showPlaylist("sad", "Sad Songs");

  document.querySelector(".card:nth-child(2)").onclick = () =>
    showPlaylist("energy", "Energy");

  document.querySelector(".card:nth-child(3)").onclick = () =>
    showPlaylist("chill", "Chill");

  document.querySelector(".card:nth-child(4)").onclick = () =>
    showPlaylist("general", "All Songs");

  // --- CLOSE MODAL ---
  document.getElementById("modal-close-btn").onclick = () => {
    document.getElementById("playlist-view").classList.remove("active");
  };


}

// --- START ---
document.addEventListener("DOMContentLoaded", main);