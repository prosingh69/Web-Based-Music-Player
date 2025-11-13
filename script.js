document.addEventListener("DOMContentLoaded", () => {
  const slider = document.getElementById("draggableCardSlider");
  let isDragging = false;
  let startX;
  let scrollLeft;
  slider.addEventListener("mousedown", (e) => {
    if (e.target.closest(".circularButton")) {
      return;
    }
    isDragging = true;
    slider.classList.add("dragging");
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
  });

  slider.addEventListener("mouseleave", () => {
    if (isDragging) {
      isDragging = false;
      slider.classList.remove("dragging");
    }
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
    slider.classList.remove("dragging");
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    e.preventDefault();

    const x = e.pageX - slider.offsetLeft;

    const walk = (x - startX) * 2;

    slider.scrollLeft = scrollLeft - walk;
  });

  slider.addEventListener("touchstart", (e) => {
    // Check if the touch was on the button
    if (e.target.closest(".circularButton")) {
      return;
    }

    isDragging = true;
    slider.classList.add("dragging");
    startX = e.touches[0].pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
  });

  document.addEventListener("touchend", () => {
    isDragging = false;
    slider.classList.remove("dragging");
  });

  document.addEventListener("touchmove", (e) => {
    if (!isDragging) return;

    const x = e.touches[0].pageX - slider.offsetLeft;
    const walk = (x - startX) * 2;
    slider.scrollLeft = scrollLeft - walk;
  });
});

// --- 1. Global Variables ---
let mainLibrarySongs = []; // Holds all songs from getSongs()
let allSongs = []; // This will be the *active* playlist
let currentSong = null;

/*
 * --- 2. Get Songs Function ---
 * Now accepts folderName AND jsonFileName arguments
 */
async function getSongs(folderName, jsonFileName) {
  if (!folderName || !jsonFileName) {
    console.error("Folder or JSON file name not provided to getSongs()");
    return [];
  }
  const songFolder = `/${folderName}`;
  const jsonURL = `${songFolder}/${jsonFileName}`;

  try {
    const response = await fetch(jsonURL);
    if (!response.ok) {
      console.error(
        `HTTP Error: ${response.status} - Could not fetch ${jsonURL}`
      );
      return [];
    }
    const filenames = await response.json();
    const fullSongURLs = filenames.map((name) => {
      const safeName = encodeURI(name);
      return `${songFolder}/${safeName}`;
    });
    return fullSongURLs;
  } catch (error) {
    console.error(`Failed to fetch or parse ${jsonURL}:`, error);
    return [];
  }
}

/**
 * --- HELPER FUNCTION ---
 * Converts seconds into a "mm:ss" time format.
 */
function formatTime(seconds) {
  if (isNaN(seconds) || seconds === 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  return `${formattedMinutes}:${formattedSeconds}`;
}

// --- Function to play the next song ---
function playNextSong() {
  if (allSongs.length === 0) return;

  let currentIndex = -1;
  if (currentSong) {
    const currentPath = new URL(currentSong.src).pathname;
    currentIndex = allSongs.indexOf(currentPath);
  }

  let nextIndex = currentIndex + 1;
  if (nextIndex >= allSongs.length || currentIndex === -1) {
    nextIndex = 0;
  }
  playMusic(allSongs[nextIndex]);
}

// --- Function to play the previous song ---
function playPreviousSong() {
  if (allSongs.length === 0) return;

  let currentIndex = -1;
  if (currentSong) {
    const currentPath = new URL(currentSong.src).pathname;
    currentIndex = allSongs.indexOf(currentPath);
  }

  let prevIndex = currentIndex - 1;
  if (prevIndex < 0 || currentIndex === -1) {
    prevIndex = allSongs.length - 1;
  }
  playMusic(allSongs[prevIndex]);
}

// --- playMusic function ---
function playMusic(songURL) {
  if (currentSong) {
    currentSong.pause();
    currentSong.removeEventListener("ended", playNextSong);
  }

  currentSong = new Audio(songURL);
  console.log("Playing:", songURL);
  currentSong.play();
  document.getElementById("play").src = "./pauses.svg";

  currentSong.addEventListener("ended", playNextSong);

  // 1. UPDATE THE SONG NAME
  let songName = decodeURI(songURL).split("/").pop().replaceAll(".mp3", "");
  document.querySelector(".songinfo").innerHTML = songName;

  // 2. RESET THE SONG TIME (initially)
  document.querySelector(".songtime").innerHTML = "00:00 / 00:00";

  // 3. RESET THE SEEKBAR CIRCLE
  document.querySelector(".circle").style.left = "0%";

  // 4. ADD TIMEUPDATE LISTENER
  currentSong.addEventListener("timeupdate", () => {
    if (currentSong.duration) {
      let currentTime = currentSong.currentTime;
      let duration = currentSong.duration;

      document.querySelector(".songtime").innerHTML = `${formatTime(
        currentTime
      )} / ${formatTime(duration)}`;

      let percent = (currentTime / duration) * 100;
      document.querySelector(".circle").style.left = percent + "%";
    }
  });

  currentSong.onerror = () => {
    console.error("Error: Could not play audio file.", songURL);
    currentSong = null;
    document.getElementById("play").src = "./play-player.svg";
  };
}

/*
 * --- 4. Main Function ---
 */
async function main() {
  console.log("Fetching song list...");
  mainLibrarySongs = await getSongs("songse", "songs.json");
  allSongs = mainLibrarySongs; // Set the main library as the default active playlist

  if (mainLibrarySongs.length === 0) {
    console.error("No songs were found. Check your songs.json file.");
    return;
  }

  console.log("✅ Songs loaded! Populating list...");
  let songUl = document.querySelector(".songlist ul");
  songUl.innerHTML = "";

  // This loop populates the LEFT panel (main library)
  for (const songURL of mainLibrarySongs) {
    let filename = decodeURI(songURL).split("/").pop();
    let cleanName = filename.replaceAll(".mp3", "");
    let parts = cleanName.split(" - ");
    let songName = parts[0];
    let artist = parts[1] ? parts[1] : "Unknown Artist";

    let li = document.createElement("li");
    li.classList.add("musiclink");
    li.innerHTML = `
      <img class="invert" src="./music.svg" alt="">
      <div class="info">
        <div class="n">${songName}</div>
        <div class="n">${artist}</div>
      </div>
      <div class="playnow">
        <span>Play Now</span>
        <img class="invert" src="play-player.svg" alt="">
      </div>
    `;
    li.dataset.songUrl = songURL;
    li.addEventListener("click", () => {
      allSongs = mainLibrarySongs; // Set active playlist to main library
      const urlToPlay = li.dataset.songUrl;
      playMusic(urlToPlay);
      document.querySelector(".left").style.left = "-100%";
    });
    songUl.appendChild(li);
  }

  // --- START: ADD EVENT LISTENERS FOR PLAYER BUTTONS ---
  const playBtn = document.getElementById("play");
  const previousBtn = document.getElementById("previous");
  const nextBtn = document.getElementById("next");

  // Load default song info (but don't play)
  if (mainLibrarySongs.length > 0) {
    let songName = decodeURI(mainLibrarySongs[0])
      .split("/")
      .pop()
      .replaceAll(".mp3", "");
    document.querySelector(".songinfo").innerHTML = songName;
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
  }

  // Add listener for the main PLAY button
  playBtn.addEventListener("click", () => {
    if (currentSong === null) {
      console.log("No song selected, playing default (first) song.");
      allSongs = mainLibrarySongs;
      playNextSong();
      return;
    }
    if (currentSong.paused) {
      currentSong.play();
      playBtn.src = "./pauses.svg";
    } else {
      currentSong.pause();
      playBtn.src = "./play-player.svg";
    }
  });

  nextBtn.addEventListener("click", () => {
    playNextSong();
  });

  previousBtn.addEventListener("click", () => {
    playPreviousSong();
  });

  // --- END: ADD EVENT LISTENERS ---

  // --- START: Playlist Modal Logic (Phase 2) ---

  // 1. Get the DOM elements
  const sadSongCard = document.querySelector(".card.firstcard");
  const playlistModal = document.getElementById("playlist-view");
  const closeModalBtn = document.getElementById("modal-close-btn");
  const modalTitle = document.getElementById("modal-title");
  const modalSongListUl = playlistModal.querySelector(".modal-songlist ul");

  // 2. Add listener to the "Sad Song" card
  sadSongCard.addEventListener("click", async (e) => {
    modalTitle.textContent = "Sad Songs!";
    modalSongListUl.innerHTML = "<li>Loading songs...</li>";
    playlistModal.classList.add("active");

    const sadSongURLs = await getSongs("songse", "sad-song.json");

    if (sadSongURLs.length === 0) {
      modalSongListUl.innerHTML = "<li>No songs found in this playlist.</li>";
      return;
    }

    // --- BUG FIX ---
    // We REMOVED 'allSongs = sadSongURLs;' from here.

    modalSongListUl.innerHTML = "";

    // Loop over the FETCHED songs
    for (const songURL of sadSongURLs) {
      let filename = decodeURI(songURL).split("/").pop();
      let cleanName = filename.replaceAll(".mp3", "");
      let parts = cleanName.split(" - ");
      let songName = parts[0];
      let artist = parts[1] ? parts[1] : "Unknown Artist";

      const li = document.createElement("li");
      li.classList.add("modal-song-item");
      li.innerHTML = `
        <img class="invert" src="./music.svg" alt="">
        <div class="info">
          <div class="n">${songName}</div>
          <div class="n">${artist}</div>
        </div>
        <div class="playnow">
          <span>Play Now</span>
          <img class="invert" src="play-player.svg" alt="">
        </div>
      `;

      // --- BUG FIX ---
      // We set 'allSongs' ONLY when the song is clicked.
      li.addEventListener("click", () => {
        allSongs = sadSongURLs; // Set active playlist
        playMusic(songURL); // Play the clicked song
      });

      modalSongListUl.appendChild(li);
    }
  });

  // 3. Add listener to the "X" close button
  closeModalBtn.addEventListener("click", () => {
    playlistModal.classList.remove("active");
  });

  // --- END: Playlist Modal Logic ---

  // --- SEEKBAR EVENT LISTENER ---
  const seekbar = document.querySelector(".seekbar");

  seekbar.addEventListener("click", (e) => {
    if (currentSong && currentSong.duration) {
      let seekbarWidth = seekbar.getBoundingClientRect().width;
      let clickX = e.offsetX;
      let percent = (clickX / seekbarWidth) * 100;
      let newTime = (currentSong.duration * percent) / 100;
      currentSong.currentTime = newTime;
      document.querySelector(".circle").style.left = percent + "%";
    }
  });

  // --- MENU LISTENERS ---
  document.querySelector(".menu").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  // --- NEW: Add listener for left panel close button ---
  document.getElementById("left-close-btn").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-100%";
  });

  // --- MODIFIED: Add click outside to close *both* menus ---
  document.addEventListener("click", (e) => {
    // --- Logic for Left Menu ---
    const leftMenu = document.querySelector(".left");
    if (leftMenu.style.left === "0") {
      if (
        !e.target.closest(".left") &&
        !e.target.closest(".menu") &&
        !e.target.closest("#left-close-btn")
      ) {
        leftMenu.style.left = "-100%";
      }
    }

    // --- Logic for Right Playlist Modal ---
    if (playlistModal.classList.contains("active")) {
      if (
        !e.target.closest(".playlist-modal") &&
        !e.target.closest(".card") &&
        !e.target.closest(".modal-close")
      ) {
        playlistModal.classList.remove("active");
      }
    }
  });

  // --- START: Add logic for "Energy Boost!" card ---

  const energyBoostCard = document.querySelector(".card:nth-child(2)");

  energyBoostCard.addEventListener("click", async (e) => {
    modalTitle.textContent = "Energy Boost!";
    modalSongListUl.innerHTML = "<li>Loading songs...</li>";
    playlistModal.classList.add("active");

    const energyBoostURLs = await getSongs("songse", "energy-boost.json");

    if (energyBoostURLs.length === 0) {
      modalSongListUl.innerHTML = "<li>No songs found in this playlist.</li>";
      return;
    }

    // --- BUG FIX ---
    // We REMOVED 'allSongs = energyBoostURLs;' from here.

    modalSongListUl.innerHTML = "";

    for (const songURL of energyBoostURLs) {
      let filename = decodeURI(songURL).split("/").pop();
      let cleanName = filename.replaceAll(".mp3", "");
      let parts = cleanName.split(" - ");
      let songName = parts[0];
      let artist = parts[1] ? parts[1] : "Unknown Artist";

      const li = document.createElement("li");
      li.classList.add("modal-song-item");
      li.innerHTML = `
        <img class="invert" src="./music.svg" alt="">
        <div class="info">
          <div class="n">${songName}</div>
          <div class="n">${artist}</div>
        </div>
        <div class="playnow">
          <span>Play Now</span>
          <img class="invert" src="play-player.svg" alt="">
        </div>
      `;

      // --- BUG FIX ---
      // We set 'allSongs' ONLY when the song is clicked.
      li.addEventListener("click", () => {
        allSongs = energyBoostURLs;
        playMusic(songURL);
      });

      modalSongListUl.appendChild(li);
    }
  });

  // --- START: Add logic for "Chill Vibes!" card ---

  const chillVibesCard = document.querySelector(".card:nth-child(3)");

  chillVibesCard.addEventListener("click", async (e) => {
    modalTitle.textContent = "Chill Vibes!";
    modalSongListUl.innerHTML = "<li>Loading songs...</li>";
    playlistModal.classList.add("active");

    const chillVibesURLs = await getSongs("songse", "chill-vibes.json");

    if (chillVibesURLs.length === 0) {
      modalSongListUl.innerHTML = "<li>No songs found in this playlist.</li>";
      return;
    }

    // --- BUG FIX ---
    // We REMOVED 'allSongs = chillVibesURLs;' from here.

    modalSongListUl.innerHTML = "";

    for (const songURL of chillVibesURLs) {
      let filename = decodeURI(songURL).split("/").pop();
      let cleanName = filename.replaceAll(".mp3", "");
      let parts = cleanName.split(" - ");
      let songName = parts[0];
      let artist = parts[1] ? parts[1] : "Unknown Artist";

      const li = document.createElement("li");
      li.classList.add("modal-song-item");
      li.innerHTML = `
        <img class="invert" src="./music.svg" alt="">
        <div class="info">
          <div class="n">${songName}</div>
          <div class="n">${artist}</div>
        </div>
        <div class="playnow">
          <span>Play Now</span>
          <img class="invert" src="play-player.svg" alt="">
        </div>
      `;

      // --- BUG FIX ---
      // We set 'allSongs' ONLY when the song is clicked.
      li.addEventListener("click", () => {
        allSongs = chillVibesURLs;
        playMusic(songURL);
      });

      modalSongListUl.appendChild(li);
    }
  });

  // --- END: Add logic for "Chill Vibes!" card ---

  // --- START: Add logic for "Road Trip!" card ---

  const roadTripCard = document.querySelector(".card:nth-child(4)");

  roadTripCard.addEventListener("click", async (e) => {
    modalTitle.textContent = "Road Trip!";
    modalSongListUl.innerHTML = "<li>Loading songs...</li>";
    playlistModal.classList.add("active");

    const roadTripURLs = await getSongs("songse", "road.json");

    if (roadTripURLs.length === 0) {
      modalSongListUl.innerHTML = "<li>No songs found in this playlist.</li>";
      return;
    }

    // --- BUG FIX ---
    // We REMOVED 'allSongs = roadTripURLs;' from here.

    modalSongListUl.innerHTML = "";

    for (const songURL of roadTripURLs) {
      let filename = decodeURI(songURL).split("/").pop();
      let cleanName = filename.replaceAll(".mp3", "");
      let parts = cleanName.split(" - ");
      let songName = parts[0];
      let artist = parts[1] ? parts[1] : "Unknown Artist";

      const li = document.createElement("li");
      li.classList.add("modal-song-item");
      li.innerHTML = `
        <img class="invert" src="./music.svg" alt="">
        <div class="info">
          <div class="n">${songName}</div>
          <div class="n">${artist}</div>
        </div>
        <div class="playnow">
          <span>Play Now</span>
          <img class="invert" src="play-player.svg" alt="">
        </div>
      `;

      // --- BUG FIX ---
      // We set 'allSongs' ONLY when the song is clicked.
      li.addEventListener("click", () => {
        allSongs = roadTripURLs;
        playMusic(songURL);
      });

      modalSongListUl.appendChild(li);
    }
  });

  // --- END: Add logic for "Road Trip!" card ---
} // This is the end of your main() function

// --- 5. Start the application ---
main();
