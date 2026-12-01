const API_KEY = "YOUR_NEW_API_KEY";

const FOLDER_ID = "1DaPC4TC__FDOBD1WtdgFL6soo7bCX-t2";



const songList = document.getElementById("song-list");

const player = document.getElementById("main-player");

const title = document.getElementById("current-song-title");

const artist = document.getElementById("player-artist");

const playBtn = document.getElementById("play-pause");

const progress = document.getElementById("progress-bar");

const nextBtn = document.getElementById("next-btn");

const prevBtn = document.getElementById("prev-btn");



let songs = [];

let currentIndex = -1;



function setStatus(message) {

  songList.innerHTML = `<li class="status">${message}</li>`;

}



function getSongName(fileName) {

  return fileName.replace(/\.[^/.]+$/, "");

}



function setPlayingState(isPlaying) {

  playBtn.textContent = isPlaying ? "Pause" : "Play";

  document.body.classList.toggle("paused", !isPlaying);

}



async function loadSongs() {

  try {

    setStatus("Syncing your music...");



    const query = [

      `'${FOLDER_ID}' in parents`,

      "mimeType contains 'audio/'",

      "trashed = false",

    ].join(" and ");



    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)&orderBy=name&key=${API_KEY}`;



    const res = await fetch(url);

    const data = await res.json();



    if (!res.ok) {

      throw new Error(data.error?.message || "Unable to fetch songs");

    }



    songs = Array.isArray(data.files) ? data.files : [];



    if (songs.length === 0) {

      setStatus("No songs found");

      return;

    }



    songList.innerHTML = "";



    songs.forEach((file, index) => {

      const li = document.createElement("li");

      li.className = "song-item";

      li.textContent = getSongName(file.name);

      li.addEventListener("click", () => playSong(index));

      songList.appendChild(li);

    });



    playSong(0);

  } catch (error) {

    console.error(error);



    const message = API_KEY === "YOUR_NEW_API_KEY"

      ? "Add your Google Drive API key in script.js"

      : "Failed to load songs";



    setStatus(message);

  }

}



function playSong(index) {

  const file = songs[index];



  if (!file) {

    return;

  }



  currentIndex = index;

  player.src = `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media&key=${API_KEY}`;

  title.textContent = getSongName(file.name);

  artist.textContent = "Google Drive";

  progress.value = 0;



  document.querySelectorAll(".song-item").forEach((el) => el.classList.remove("active"));

  songList.children[index]?.classList.add("active");



  player

    .play()

    .then(() => setPlayingState(true))

    .catch((error) => {

      console.error("Playback could not start automatically:", error);

      setPlayingState(false);

    });

}



playBtn.addEventListener("click", () => {

  if (!player.src && songs.length > 0) {

    playSong(currentIndex >= 0 ? currentIndex : 0);

    return;

  }



  if (player.paused) {

    player.play().then(() => setPlayingState(true)).catch(console.error);

    return;

  }



  player.pause();

  setPlayingState(false);

});



nextBtn.addEventListener("click", () => {

  if (songs.length === 0) {

    return;

  }



  const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % songs.length : 0;

  playSong(nextIndex);

});



prevBtn.addEventListener("click", () => {

  if (songs.length === 0) {

    return;

  }



  const prevIndex = currentIndex >= 0

    ? (currentIndex - 1 + songs.length) % songs.length

    : songs.length - 1;



  playSong(prevIndex);

});



player.addEventListener("timeupdate", () => {

  if (!player.duration) {

    return;

  }



  progress.value = (player.currentTime / player.duration) * 100;

});



progress.addEventListener("input", () => {

  if (!player.duration) {

    return;

  }



  player.currentTime = (Number(progress.value) / 100) * player.duration;

});



player.addEventListener("play", () => setPlayingState(true));

player.addEventListener("pause", () => setPlayingState(false));

player.addEventListener("ended", () => nextBtn.click());



setPlayingState(false);

loadSongs();