
/* =====================================================
   MANABEATS — TELUGU MUSIC DISCOVERY PLATFORM
   Stage 04: JavaScript Functionality
===================================================== */


/* ================= DOM ELEMENTS ================= */

const elements = {
    menuToggle: document.getElementById("menuToggle"),
    navLinks: document.getElementById("navLinks"),

    searchToggle: document.getElementById("searchToggle"),
    searchForm: document.getElementById("searchForm"),
    songSearch: document.getElementById("songSearch"),

    moodGrid: document.getElementById("moodGrid"),

    trendingSongs: document.getElementById("trendingSongs"),
    recommendedSongs: document.getElementById("recommendedSongs"),
    favoriteSongs: document.getElementById("favoriteSongs"),

    surpriseBtn: document.getElementById("surpriseBtn"),
    createPlaylistBtn: document.getElementById("createPlaylistBtn"),
    playlistGrid: document.getElementById("playlistGrid"),

    playerSongTitle: document.getElementById("playerSongTitle"),
    playerSongArtist: document.getElementById("playerSongArtist"),
    playPauseBtn: document.getElementById("playPauseBtn"),
    previousBtn: document.getElementById("previousBtn"),
    nextBtn: document.getElementById("nextBtn"),
    progressBar: document.getElementById("progressBar"),
    currentTime: document.getElementById("currentTime"),
    duration: document.getElementById("duration"),

    currentYear: document.getElementById("currentYear")
};


/* ================= STORAGE KEYS ================= */

const STORAGE_KEYS = {
    mood: "manabeats_selected_mood",
    favorites: "manabeats_favorites",
    playlists: "manabeats_playlists"
};


/* ================= APPLICATION STATE ================= */

const state = {
    songs: [],
    selectedMood: loadFromStorage(STORAGE_KEYS.mood, ""),
    favorites: loadFromStorage(STORAGE_KEYS.favorites, []),
    playlists: loadFromStorage(STORAGE_KEYS.playlists, []),

    currentSongIndex: -1,
    currentAudio: null,
    isPlaying: false,
    searchTerm: ""
};


/* ================= LOCAL STORAGE ================= */

function loadFromStorage(key, fallback) {

    try {
        const storedValue = localStorage.getItem(key);

        if (storedValue === null) {
            return fallback;
        }

        const parsedValue = JSON.parse(storedValue);

        return parsedValue ?? fallback;

    } catch (error) {
        console.error("Local Storage read error:", error);
        return fallback;
    }
}


function saveToStorage(key, value) {

    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;

    } catch (error) {
        console.error("Local Storage save error:", error);

        showNotification(
            "Unable to save data. Check your browser storage.",
            "error"
        );

        return false;
    }
}


/* ================= NOTIFICATIONS ================= */

function showNotification(message, type = "success") {

    let notification = document.getElementById("manaNotification");

    if (!notification) {

        notification = document.createElement("div");

        notification.id = "manaNotification";
        notification.className = "mana-notification";

        notification.setAttribute("role", "status");
        notification.setAttribute("aria-live", "polite");

        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.dataset.type = type;

    notification.classList.add("show");

    clearTimeout(showNotification.timeout);

    showNotification.timeout = setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}


/* ================= CURRENT YEAR ================= */

function updateCurrentYear() {

    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear();
    }
}


/* ================= MOBILE NAVIGATION ================= */

function closeMobileMenu() {

    if (!elements.navLinks || !elements.menuToggle) return;

    elements.navLinks.classList.remove("show");

    elements.menuToggle.setAttribute("aria-expanded", "false");

    const icon = elements.menuToggle.querySelector("i");

    if (icon) {
        icon.classList.remove("fa-xmark");
        icon.classList.add("fa-bars");
    }
}


function toggleMobileMenu() {

    if (!elements.navLinks || !elements.menuToggle) return;

    const isOpen = elements.navLinks.classList.toggle("show");

    elements.menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    const icon = elements.menuToggle.querySelector("i");

    if (icon) {
        icon.classList.toggle("fa-bars", !isOpen);
        icon.classList.toggle("fa-xmark", isOpen);
    }
}


if (elements.menuToggle) {
    elements.menuToggle.addEventListener("click", toggleMobileMenu);
}


if (elements.navLinks) {

    elements.navLinks.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", () => {

            elements.navLinks.querySelectorAll(".nav-link").forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");

            closeMobileMenu();
        });
    });
}


/* ================= SEARCH ================= */

if (elements.searchToggle && elements.songSearch) {

    elements.searchToggle.addEventListener("click", () => {

        elements.songSearch.focus();

        document.getElementById("home")?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
}


if (elements.searchForm && elements.songSearch) {

    elements.searchForm.addEventListener("submit", event => {

        event.preventDefault();

        const searchTerm = elements.songSearch.value.trim();

        if (!searchTerm) {

            showNotification(
                "Please enter a song, movie or singer name.",
                "error"
            );

            elements.songSearch.focus();
            return;
        }

        state.searchTerm = searchTerm;

        // The song catalogue will be connected in Stage 05.
        const results = searchSongs(searchTerm);

        if (state.songs.length === 0) {

            showNotification(
                "Song database will be connected in Stage 05."
            );

            console.log("Search requested:", searchTerm);
            return;
        }

        renderSongCollection(elements.trendingSongs, results);

        document.getElementById("trending")?.scrollIntoView({
            behavior: "smooth"
        });

        showNotification(
            `${results.length} matching song(s) found.`
        );
    });
}


/* ================= SONG SEARCH LOGIC ================= */

function searchSongs(query) {

    const normalizedQuery = query.toLowerCase();

    return state.songs.filter(song => {

        const searchableFields = [
            song.title,
            song.movie,
            song.singer,
            song.musicDirector
        ];

        return searchableFields.some(field =>
            String(field || "")
                .toLowerCase()
                .includes(normalizedQuery)
        );
    });
}


/* ================= MOOD SELECTION ================= */

function selectMood(mood) {

    state.selectedMood = mood;

    const saved = saveToStorage(
        STORAGE_KEYS.mood,
        mood
    );

    if (!saved) return;

    document.querySelectorAll(".mood-card").forEach(card => {

        const selected = card.dataset.mood === mood;

        card.classList.toggle("active", selected);

        card.setAttribute("aria-pressed", String(selected));
    });

    if (state.songs.length > 0) {

        const moodSongs = state.songs.filter(song =>
            Array.isArray(song.moods) &&
            song.moods.includes(mood)
        );

        renderSongCollection(elements.recommendedSongs, moodSongs);

    } else {

        showNotification(
            `${mood} mood selected. Songs will be matched in Stage 05.`
        );
    }
}


if (elements.moodGrid) {

    elements.moodGrid.querySelectorAll(".mood-card").forEach(card => {

        card.setAttribute("aria-pressed", "false");

        card.addEventListener("click", () => {

            const mood = card.dataset.mood;

            if (mood) {
                selectMood(mood);
            }
        });
    });
}


/* ================= SONG COLLECTION RENDERING ================= */

/*
Expected song structure for Stage 05:

{
    id: 1,
    title: "Example Song",
    movie: "Example Movie",
    singer: "Example Singer",
    musicDirector: "Example Composer",
    cover: "image-url",
    audioUrl: "audio-url",
    moods: ["Love", "Relax"]
}
*/

function renderSongCollection(container, songs) {

    if (!container) return;

    if (!songs.length) {

        container.innerHTML = `
            <p class="empty-message">
                No matching songs found.
            </p>
        `;

        return;
    }

    container.innerHTML = songs.map(song => {

        const favorite = isFavorite(song.id);

        const cover = song.cover || "";

        return `
            <article class="song-card">

                <img
                    class="song-cover"
                    src="${escapeHTML(cover)}"
                    alt="${escapeHTML(song.title)}"
                    loading="lazy"
                >

                <div class="song-info">

                    <h3 class="song-title">
                        ${escapeHTML(song.title)}
                    </h3>

                    <p class="song-artist">
                        ${escapeHTML(song.singer || "Unknown Singer")}
                    </p>

                    <div class="song-actions">

                        <button
                            class="song-play-btn"
                            data-action="play"
                            data-song-id="${escapeHTML(song.id)}"
                            aria-label="Play ${escapeHTML(song.title)}"
                        >
                            <i class="fa-solid fa-play"></i>
                        </button>

                        <button
                            class="favorite-btn ${favorite ? "active" : ""}"
                            data-action="favorite"
                            data-song-id="${escapeHTML(song.id)}"
                            aria-label="Toggle favourite"
                        >
                            <i class="fa-solid fa-heart"></i>
                        </button>

                    </div>

                </div>

            </article>
        `;

    }).join("");
}


/* ================= HTML ESCAPING ================= */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


/* ================= FAVOURITES ================= */

function isFavorite(songId) {

    return state.favorites.some(
        song => String(song.id) === String(songId)
    );
}


function toggleFavorite(songId) {

    const song = state.songs.find(
        item => String(item.id) === String(songId)
    );

    if (!song) {
        showNotification("Song information is unavailable.", "error");
        return;
    }

    const previousFavorites = [...state.favorites];

    if (isFavorite(songId)) {

        state.favorites = state.favorites.filter(
            item => String(item.id) !== String(songId)
        );

        showNotification("Removed from favourites.");

    } else {

        state.favorites.push(song);

        showNotification("Added to your favourites.");
    }

    if (!saveToStorage(STORAGE_KEYS.favorites, state.favorites)) {

        state.favorites = previousFavorites;
        return;
    }

    renderSongCollection(elements.favoriteSongs, state.favorites);

    refreshRenderedCollections();
}


function refreshRenderedCollections() {

    if (elements.trendingSongs) {
        renderSongCollection(
            elements.trendingSongs,
            getTrendingSongs()
        );
    }

    if (elements.recommendedSongs && state.selectedMood) {

        const recommended = state.songs.filter(song =>
            Array.isArray(song.moods) &&
            song.moods.includes(state.selectedMood)
        );

        renderSongCollection(elements.recommendedSongs, recommended);
    }
}


/* ================= SONG CARD EVENTS ================= */

document.addEventListener("click", event => {

    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const songId = actionButton.dataset.songId;
    const action = actionButton.dataset.action;

    if (!songId) return;

    if (action === "favorite") {
        toggleFavorite(songId);
    }

    if (action === "play") {
        playSongById(songId);
    }
});


/* ================= TRENDING SONGS ================= */

function getTrendingSongs() {

    return state.songs.filter(song => song.trending === true);
}


/* ================= MUSIC PLAYER ================= */

function formatTime(seconds) {

    if (!Number.isFinite(seconds) || seconds < 0) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}


function updatePlayButton(isPlaying) {

    if (!elements.playPauseBtn) return;

    const icon = elements.playPauseBtn.querySelector("i");

    if (icon) {

        icon.classList.toggle("fa-play", !isPlaying);
        icon.classList.toggle("fa-pause", isPlaying);
    }

    elements.playPauseBtn.setAttribute(
        "aria-label",
        isPlaying ? "Pause song" : "Play song"
    );
}


function updatePlayerSongInfo(song) {

    if (elements.playerSongTitle) {
        elements.playerSongTitle.textContent = song.title;
    }

    if (elements.playerSongArtist) {
        elements.playerSongArtist.textContent =
            song.singer || "Unknown Singer";
    }
}


function playSongById(songId) {

    const index = state.songs.findIndex(
        song => String(song.id) === String(songId)
    );

    if (index === -1) {
        showNotification("Song not found.", "error");
        return;
    }

    playSong(index);
}


function playSong(index) {

    const song = state.songs[index];

    if (!song) return;

    if (!song.audioUrl) {

        showNotification(
            "Audio source is not available for this song.",
            "error"
        );

        return;
    }

    if (state.currentAudio) {
        state.currentAudio.pause();
        state.currentAudio = null;
    }

    state.currentSongIndex = index;

    const audio = new Audio(song.audioUrl);

    state.currentAudio = audio;

    updatePlayerSongInfo(song);

    audio.addEventListener("loadedmetadata", () => {

        if (state.currentAudio !== audio) return;

        if (elements.duration) {
            elements.duration.textContent = formatTime(audio.duration);
        }

        if (elements.progressBar) {
            elements.progressBar.value = 0;
        }
    });

    audio.addEventListener("timeupdate", () => {

        if (state.currentAudio !== audio) return;

        if (elements.currentTime) {
            elements.currentTime.textContent = formatTime(audio.currentTime);
        }

        if (elements.progressBar && Number.isFinite(audio.duration)) {

            const progress = audio.duration > 0
                ? (audio.currentTime / audio.duration) * 100
                : 0;

            elements.progressBar.value = progress;
        }
    });

    audio.addEventListener("ended", playNextSong);

    audio.addEventListener("error", () => {

        if (state.currentAudio !== audio) return;

        state.isPlaying = false;
        updatePlayButton(false);

        showNotification(
            "Unable to play this audio source.",
            "error"
        );
    });

    audio.play()
        .then(() => {

            if (state.currentAudio !== audio) return;

            state.isPlaying = true;
            updatePlayButton(true);

        })
        .catch(error => {

            console.error("Audio playback error:", error);

            if (state.currentAudio !== audio) return;

            state.isPlaying = false;
            updatePlayButton(false);

            showNotification(
                "Playback failed. Check the audio source.",
                "error"
            );
        });
}


function togglePlayback() {

    const audio = state.currentAudio;

    if (!audio) {

        showNotification(
            "Select a song with an available audio source first."
        );

        return;
    }

    if (audio.paused) {

        audio.play()
            .then(() => {

                state.isPlaying = true;
                updatePlayButton(true);

            })
            .catch(() => {
                showNotification("Unable to resume playback.", "error");
            });

    } else {

        audio.pause();

        state.isPlaying = false;
        updatePlayButton(false);
    }
}


function playNextSong() {

    if (!state.songs.length) return;

    const nextIndex = (state.currentSongIndex + 1) % state.songs.length;

    playSong(nextIndex);
}


function playPreviousSong() {

    if (!state.songs.length) return;

    const previousIndex =
        (state.currentSongIndex - 1 + state.songs.length) %
        state.songs.length;

    playSong(previousIndex);
}


if (elements.playPauseBtn) {
    elements.playPauseBtn.addEventListener("click", togglePlayback);
}

if (elements.nextBtn) {
    elements.nextBtn.addEventListener("click", playNextSong);
}

if (elements.previousBtn) {
    elements.previousBtn.addEventListener("click", playPreviousSong);
}


/* ================= PLAYER SEEKING ================= */

if (elements.progressBar) {

    elements.progressBar.addEventListener("input", () => {

        const audio = state.currentAudio;

        if (!audio || !Number.isFinite(audio.duration)) return;

        const percentage = Number(elements.progressBar.value);

        audio.currentTime = (percentage / 100) * audio.duration;
    });
}


/* ================= SURPRISE ME ================= */

if (elements.surpriseBtn) {

    elements.surpriseBtn.addEventListener("click", () => {

        if (!state.songs.length) {

            showNotification(
                "Song recommendations will be available after the database is added."
            );

            return;
        }

        const randomIndex = Math.floor(
            Math.random() * state.songs.length
        );

        const randomSong = state.songs[randomIndex];

        showNotification(`Surprise! ${randomSong.title}`);

        if (randomSong.audioUrl) {
            playSong(randomIndex);
        }
    });
}


/* ================= PLAYLIST MANAGEMENT ================= */

function renderPlaylists() {

    if (!elements.playlistGrid) return;

    if (!state.playlists.length) {

        elements.playlistGrid.innerHTML = `
            <p class="empty-message">
                <i class="fa-solid fa-compact-disc"></i>
                Your playlists will appear here.
            </p>
        `;

        return;
    }

    elements.playlistGrid.innerHTML = state.playlists.map(playlist => {

        return `
            <article class="playlist-card">

                <div class="playlist-artwork">
                    <i class="fa-solid fa-music"></i>
                </div>

                <div>
                    <h3 class="playlist-name">
                        ${escapeHTML(playlist.name)}
                    </h3>

                    <p class="playlist-count">
                        ${playlist.songIds.length} song(s)
                    </p>

                    <button
                        class="playlist-delete-btn"
                        data-action="delete-playlist"
                        data-playlist-id="${escapeHTML(playlist.id)}"
                        aria-label="Delete playlist"
                    >
                        Delete
                    </button>
                </div>

            </article>
        `;

    }).join("");
}


function createPlaylist() {

    const name = prompt("Enter your new playlist name:");

    if (name === null) return;

    const cleanName = name.trim();

    if (!cleanName) {
        showNotification("Please enter a playlist name.", "error");
        return;
    }

    const duplicate = state.playlists.some(
        playlist => playlist.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (duplicate) {
        showNotification("A playlist with this name already exists.", "error");
        return;
    }

    const playlist = {
        id: `playlist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: cleanName,
        songIds: [],
        createdAt: new Date().toISOString()
    };

    state.playlists.push(playlist);

    if (!saveToStorage(STORAGE_KEYS.playlists, state.playlists)) {
        state.playlists.pop();
        return;
    }

    renderPlaylists();

    showNotification(`${cleanName} playlist created.`);
}


function deletePlaylist(playlistId) {

    const previousPlaylists = [...state.playlists];

    state.playlists = state.playlists.filter(
        playlist => playlist.id !== playlistId
    );

    if (!saveToStorage(STORAGE_KEYS.playlists, state.playlists)) {

        state.playlists = previousPlaylists;
        return;
    }

    renderPlaylists();

    showNotification("Playlist deleted.");
}


if (elements.createPlaylistBtn) {

    elements.createPlaylistBtn.addEventListener(
        "click",
        createPlaylist
    );
}


document.addEventListener("click", event => {

    const deleteButton = event.target.closest(
        '[data-action="delete-playlist"]'
    );

    if (!deleteButton) return;

    const playlistId = deleteButton.dataset.playlistId;

    if (!playlistId) return;

    const confirmed = confirm("Are you sure you want to delete this playlist?");

    if (confirmed) {
        deletePlaylist(playlistId);
    }
});


/* ================= RESTORE SAVED SETTINGS ================= */

function restoreSavedMood() {

    if (!state.selectedMood) return;

    const savedCard = document.querySelector(
        `.mood-card[data-mood="${CSS.escape(state.selectedMood)}"]`
    );

    if (savedCard) {
        savedCard.classList.add("active");
        savedCard.setAttribute("aria-pressed", "true");
    }
}


function restoreFavorites() {

    renderSongCollection(
        elements.favoriteSongs,
        state.favorites
    );
}


/* ================= INITIALIZATION ================= */

function initializeManaBeats() {

    updateCurrentYear();

    restoreSavedMood();

    restoreFavorites();

    renderPlaylists();

    updatePlayButton(false);

    console.log("ManaBeats initialized successfully.");

    console.log("Selected mood:", state.selectedMood || "None");

    console.log("Saved favourites:", state.favorites.length);

    console.log("Saved playlists:", state.playlists.length);

    console.log(
        "Song database will be connected in Stage 05."
    );
}


/* ================= START APPLICATION ================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeManaBeats
);
