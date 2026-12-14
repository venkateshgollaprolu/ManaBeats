
/* ============================================================
   MANABEATS — TELUGU MUSIC DISCOVERY PLATFORM
   Final Consolidated JavaScript
   ============================================================

   FEATURES
   1. Mobile navigation
   2. Song database loading
   3. Song search
   4. Mood-based recommendations
   5. Trending songs
   6. Movie discovery
   7. Singer discovery
   8. Music director discovery
   9. Favourites with Local Storage
   10. Playlist creation and management
   11. HTML audio player
   12. Previous / Next / Play / Pause / Seek
   13. Surprise Me
   14. Responsive interaction support

   REQUIRED FILE:
   songs.json (repository root)
   ============================================================ */


/* ============================================================
   1. CONFIGURATION
   ============================================================ */

const CONFIG = {
    databaseURL: "./songs.json",
    trendingLimit: 6,
    recommendationLimit: 6
};


/* ============================================================
   2. DOM ELEMENTS
   ============================================================ */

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

    movieGrid: document.getElementById("movieGrid"),
    singerGrid: document.getElementById("singerGrid"),
    directorGrid: document.getElementById("directorGrid"),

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


/* ============================================================
   3. LOCAL STORAGE CONFIGURATION
   ============================================================ */

const STORAGE_KEYS = {
    mood: "manabeats_selected_mood",
    favorites: "manabeats_favorites",
    playlists: "manabeats_playlists"
};


function loadFromStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        return JSON.parse(value) ?? fallback;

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
            "Unable to save data in this browser.",
            "error"
        );

        return false;
    }
}


/* ============================================================
   4. APPLICATION STATE
   ============================================================ */

const state = {
    songs: [],

    selectedMood: loadFromStorage(
        STORAGE_KEYS.mood,
        ""
    ),

    favorites: loadFromStorage(
        STORAGE_KEYS.favorites,
        []
    ),

    playlists: loadFromStorage(
        STORAGE_KEYS.playlists,
        []
    ),

    currentSongIndex: -1,
    currentAudio: null,
    isPlaying: false,

    searchTerm: "",
    currentView: "trending",
    currentPlaylistId: null
};


/* ============================================================
   5. NOTIFICATION SYSTEM
   ============================================================ */

function showNotification(message, type = "success") {
    let notification = document.getElementById(
        "manaNotification"
    );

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


/* ============================================================
   6. HTML ESCAPING AND SAFE URL HANDLING
   ============================================================ */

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


function safeMediaURL(value) {
    if (!value) return "";

    try {
        const url = new URL(value, window.location.href);

        if (
            url.protocol === "https:" ||
            url.protocol === "http:"
        ) {
            return url.href;
        }

        return "";

    } catch {
        return "";
    }
}


/* ============================================================
   7. GENERAL UTILITIES
   ============================================================ */

function updateCurrentYear() {
    if (elements.currentYear) {
        elements.currentYear.textContent =
            new Date().getFullYear();
    }
}


function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}


function getSongById(songId) {
    return state.songs.find(
        song => String(song.id) === String(songId)
    );
}


/* ============================================================
   8. MOBILE NAVIGATION
   ============================================================ */

function closeMobileMenu() {
    if (!elements.navLinks || !elements.menuToggle) return;

    elements.navLinks.classList.remove("show");

    elements.menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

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
    elements.menuToggle.addEventListener(
        "click",
        toggleMobileMenu
    );
}


if (elements.navLinks) {
    elements.navLinks.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            elements.navLinks.querySelectorAll(".nav-link")
                .forEach(item => item.classList.remove("active"));

            link.classList.add("active");

            closeMobileMenu();
        });
    });
}


/* ============================================================
   9. SEARCH FUNCTIONALITY
   ============================================================ */

if (elements.searchToggle && elements.songSearch) {
    elements.searchToggle.addEventListener("click", () => {
        document.getElementById("home")?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        elements.songSearch.focus();
    });
}


function searchSongs(query) {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return [];

    return state.songs.filter(song => {
        const searchableFields = [
            song.title,
            song.movie,
            song.singer,
            song.musicDirector,
            song.lyricist,
            song.genre,
            song.language,
            song.year
        ];

        return searchableFields.some(field =>
            String(field ?? "")
                .toLowerCase()
                .includes(normalizedQuery)
        );
    });
}


function performSearch(query) {
    const searchTerm = query.trim();

    if (!searchTerm) {
        showNotification(
            "Enter a song, movie or singer name.",
            "error"
        );

        elements.songSearch?.focus();
        return;
    }

    if (!state.songs.length) {
        showNotification(
            "Song catalogue is unavailable.",
            "error"
        );
        return;
    }

    state.searchTerm = searchTerm;
    state.currentView = "search";

    const results = searchSongs(searchTerm);

    renderSongCollection(
        elements.trendingSongs,
        results
    );

    document.getElementById("trending")?.scrollIntoView({
        behavior: "smooth"
    });

    showNotification(
        `${results.length} matching song(s) found.`
    );
}


if (elements.searchForm && elements.songSearch) {
    elements.searchForm.addEventListener("submit", event => {
        event.preventDefault();

        performSearch(elements.songSearch.value);
    });
}


/* ============================================================
   10. SONG DATABASE LOADER
   ============================================================ */

/*
EXPECTED songs.json STRUCTURE:

[
    {
        "id": 1,
        "title": "Song Name",
        "movie": "Movie Name",
        "singer": "Singer Name",
        "musicDirector": "Music Director",
        "lyricist": "Lyricist Name",
        "year": 2025,
        "genre": "Melody",
        "moods": ["Love", "Romantic"],
        "cover": "https://example.com/cover.jpg",
        "audioUrl": "https://example.com/audio.mp3",
        "trending": true
    }
]

cover and audioUrl are optional.
Use legitimate image and audio URLs.
*/


function validateSong(song) {
    return Boolean(
        song &&
        song.id !== undefined &&
        String(song.title || "").trim() &&
        String(song.movie || "").trim() &&
        String(song.singer || "").trim() &&
        String(song.musicDirector || "").trim() &&
        Array.isArray(song.moods)
    );
}


async function loadSongDatabase() {
    try {
        const response = await fetch(CONFIG.databaseURL, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(
                `Database request failed: ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error(
                "songs.json must contain an array."
            );
        }

        const validSongs = data.filter(validateSong);

        const ids = validSongs.map(song => String(song.id));

        if (new Set(ids).size !== ids.length) {
            throw new Error("Duplicate song IDs detected.");
        }

        if (validSongs.length !== data.length) {
            console.warn(
                "Some invalid song records were skipped."
            );
        }

        state.songs = validSongs;

        console.log(
            `ManaBeats database loaded: ${state.songs.length} songs.`
        );

        return true;

    } catch (error) {
        console.error("Song database error:", error);

        state.songs = [];

        showNotification(
            "Unable to load songs. Check songs.json.",
            "error"
        );

        return false;
    }
}


/* ============================================================
   11. SONG CARD RENDERING
   ============================================================ */

function isFavorite(songId) {
    return state.favorites.some(
        song => String(song.id) === String(songId)
    );
}


function renderSongCollection(container, songs) {
    if (!container) return;

    if (!songs.length) {
        container.innerHTML = `
            <p class="empty-message">
                <i class="fa-solid fa-music"></i>
                No matching songs found.
            </p>
        `;

        return;
    }

    container.innerHTML = songs.map(song => {
        const favorite = isFavorite(song.id);
        const cover = safeMediaURL(song.cover);

        const coverMarkup = cover
            ? `
                <img
                    class="song-cover"
                    src="${escapeHTML(cover)}"
                    alt="${escapeHTML(song.title)}"
                    loading="lazy"
                    onerror="this.style.display='none';this.nextElementSibling.hidden=false;"
                >

                <div class="song-cover song-cover-placeholder" hidden>
                    <i class="fa-solid fa-music"></i>
                </div>
            `
            : `
                <div class="song-cover song-cover-placeholder">
                    <i class="fa-solid fa-music"></i>
                </div>
            `;

        return `
            <article
                class="song-card"
                data-song-id="${escapeHTML(song.id)}">

                ${coverMarkup}

                <div class="song-info">

                    <h3 class="song-title">
                        ${escapeHTML(song.title)}
                    </h3>

                    <p class="song-artist">
                        ${escapeHTML(song.singer)}
                    </p>

                    <p class="song-meta">
                        ${escapeHTML(song.movie)}
                        ${song.year ? ` • ${escapeHTML(song.year)}` : ""}
                    </p>

                    <div class="song-actions">

                        <button
                            class="song-play-btn"
                            type="button"
                            data-action="play"
                            data-song-id="${escapeHTML(song.id)}"
                            aria-label="Play ${escapeHTML(song.title)}">

                            <i class="fa-solid fa-play"></i>

                        </button>

                        <button
                            class="favorite-btn ${favorite ? "active" : ""}"
                            type="button"
                            data-action="favorite"
                            data-song-id="${escapeHTML(song.id)}"
                            aria-label="Toggle favourite">

                            <i class="fa-solid fa-heart"></i>

                        </button>

                        <button
                            class="playlist-add-btn"
                            type="button"
                            data-action="add-to-playlist"
                            data-song-id="${escapeHTML(song.id)}"
                            aria-label="Add song to playlist"
                            title="Add to playlist">

                            <i class="fa-solid fa-plus"></i>

                        </button>

                    </div>

                </div>
            </article>
        `;
    }).join("");
}


/* ============================================================
   12. TRENDING SONGS
   ============================================================ */

function getTrendingSongs() {
    const trending = state.songs.filter(
        song => song.trending === true
    );

    return trending.length
        ? trending.slice(0, CONFIG.trendingLimit)
        : state.songs.slice(0, CONFIG.trendingLimit);
}


function renderTrendingSongs() {
    state.currentView = "trending";

    renderSongCollection(
        elements.trendingSongs,
        getTrendingSongs()
    );
}


/* ============================================================
   13. MOOD SELECTION AND RECOMMENDATIONS
   ============================================================ */

function updateMoodButtons() {
    document.querySelectorAll(".mood-card").forEach(card => {
        const selected =
            card.dataset.mood === state.selectedMood;

        card.classList.toggle("active", selected);

        card.setAttribute(
            "aria-pressed",
            String(selected)
        );
    });
}


function selectMood(mood) {
    const validMood = Array.from(
        document.querySelectorAll(".mood-card")
    ).some(card => card.dataset.mood === mood);

    if (!validMood) return;

    const previousMood = state.selectedMood;

    state.selectedMood = mood;

    if (!saveToStorage(STORAGE_KEYS.mood, mood)) {
        state.selectedMood = previousMood;
        return;
    }

    updateMoodButtons();

    const moodSongs = state.songs.filter(song =>
        song.moods.some(
            item => String(item).toLowerCase() === mood.toLowerCase()
        )
    );

    state.currentView = "mood";

    renderSongCollection(
        elements.recommendedSongs,
        moodSongs
    );

    document.getElementById("recommendations")?.scrollIntoView({
        behavior: "smooth"
    });

    showNotification(
        `${mood}: ${moodSongs.length} matching song(s).`
    );
}


if (elements.moodGrid) {
    elements.moodGrid.querySelectorAll(".mood-card")
        .forEach(card => {
            card.setAttribute("aria-pressed", "false");

            card.addEventListener("click", () => {
                const mood = card.dataset.mood;

                if (mood) selectMood(mood);
            });
        });
}


/* ============================================================
   14. MOVIE DISCOVERY
   ============================================================ */

function renderMovies() {
    if (!elements.movieGrid) return;

    const movies = [
        ...new Set(
            state.songs.map(song => song.movie).filter(Boolean)
        )
    ].sort();

    if (!movies.length) {
        elements.movieGrid.innerHTML = `
            <p class="empty-message">No movies available.</p>
        `;
        return;
    }

    elements.movieGrid.innerHTML = movies.map(movie => {
        const movieSongs = state.songs.filter(
            song => song.movie === movie
        );

        const year = movieSongs.find(song => song.year)?.year || "";

        return `
            <button
                class="movie-card"
                type="button"
                data-discovery-type="movie"
                data-discovery-value="${escapeHTML(movie)}">

                <div class="movie-cover">
                    <i class="fa-solid fa-film"></i>
                </div>

                <div class="movie-info">

                    <h3 class="movie-title">
                        ${escapeHTML(movie)}
                    </h3>

                    <p class="movie-year">
                        ${year ? escapeHTML(year) + " • " : ""}
                        ${movieSongs.length} song(s)
                    </p>

                </div>
            </button>
        `;
    }).join("");
}


/* ============================================================
   15. SINGER DISCOVERY
   ============================================================ */

function getUniqueSingers() {
    const singers = state.songs.flatMap(song =>
        String(song.singer || "")
            .split(",")
            .map(name => name.trim())
            .filter(Boolean)
    );

    return [...new Set(singers)].sort();
}


function renderSingers() {
    if (!elements.singerGrid) return;

    const singers = getUniqueSingers();

    if (!singers.length) {
        elements.singerGrid.innerHTML = `
            <p class="empty-message">No singers available.</p>
        `;
        return;
    }

    elements.singerGrid.innerHTML = singers.map(singer => `
        <button
            class="artist-card"
            type="button"
            data-discovery-type="singer"
            data-discovery-value="${escapeHTML(singer)}">

            <span class="artist-image">
                <i class="fa-solid fa-microphone"></i>
            </span>

            <span class="artist-name">
                ${escapeHTML(singer)}
            </span>

        </button>
    `).join("");
}


/* ============================================================
   16. MUSIC DIRECTOR DISCOVERY
   ============================================================ */

function renderMusicDirectors() {
    if (!elements.directorGrid) return;

    const directors = [
        ...new Set(
            state.songs
                .map(song => song.musicDirector)
                .filter(Boolean)
        )
    ].sort();

    if (!directors.length) {
        elements.directorGrid.innerHTML = `
            <p class="empty-message">
                No music directors available.
            </p>
        `;
        return;
    }

    elements.directorGrid.innerHTML = directors.map(director => `
        <button
            class="director-card"
            type="button"
            data-discovery-type="director"
            data-discovery-value="${escapeHTML(director)}">

            <span class="director-image">
                <i class="fa-solid fa-music"></i>
            </span>

            <span class="director-name">
                ${escapeHTML(director)}
            </span>

        </button>
    `).join("");
}


/* ============================================================
   17. DISCOVERY FILTER EVENTS
   ============================================================ */

document.addEventListener("click", event => {
    const card = event.target.closest("[data-discovery-type]");

    if (!card) return;

    const type = card.dataset.discoveryType;
    const value = card.dataset.discoveryValue;

    let results = [];

    if (type === "movie") {
        results = state.songs.filter(
            song => song.movie === value
        );
    }

    if (type === "singer") {
        results = state.songs.filter(song =>
            String(song.singer || "")
                .split(",")
                .map(name => name.trim())
                .includes(value)
        );
    }

    if (type === "director") {
        results = state.songs.filter(
            song => song.musicDirector === value
        );
    }

    state.currentView = "discovery";

    renderSongCollection(
        elements.trendingSongs,
        results
    );

    document.getElementById("trending")?.scrollIntoView({
        behavior: "smooth"
    });

    showNotification(
        `${results.length} song(s) found for ${value}.`
    );
});


/* ============================================================
   18. FAVOURITES MANAGEMENT
   ============================================================ */

function getFavoriteSongsFromDatabase() {
    const favoriteIds = state.favorites.map(
        song => String(song.id)
    );

    return state.songs.filter(song =>
        favoriteIds.includes(String(song.id))
    );
}


function restoreFavorites() {
    renderSongCollection(
        elements.favoriteSongs,
        getFavoriteSongsFromDatabase()
    );
}


function refreshRenderedCollections() {
    if (state.currentView === "trending") {
        renderTrendingSongs();
    }

    if (state.currentView === "search" && state.searchTerm) {
        renderSongCollection(
            elements.trendingSongs,
            searchSongs(state.searchTerm)
        );
    }

    if (state.currentView === "mood" && state.selectedMood) {
        renderSongCollection(
            elements.recommendedSongs,
            state.songs.filter(song =>
                song.moods.some(
                    mood => String(mood).toLowerCase() ===
                        state.selectedMood.toLowerCase()
                )
            )
        );
    }
}


function toggleFavorite(songId) {
    const song = getSongById(songId);

    if (!song) {
        showNotification("Song not found.", "error");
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

    restoreFavorites();
    refreshRenderedCollections();
}


/* ============================================================
   19. SONG CARD ACTION EVENTS
   ============================================================ */

document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const songId = button.dataset.songId;
    const playlistId = button.dataset.playlistId;

    if (action === "delete-playlist" && playlistId) {
        const confirmed = confirm(
            "Are you sure you want to delete this playlist?"
        );

        if (confirmed) {
            deletePlaylist(playlistId);
        }

        return;
    }

    if (action === "view-playlist" && playlistId) {
        viewPlaylist(playlistId);
        return;
    }

    if (!songId) return;

    if (action === "play") {
        playSongById(songId);
    }

    if (action === "favorite") {
        toggleFavorite(songId);
    }

    if (action === "add-to-playlist") {
        addSongToPlaylist(songId);
    }
});


/* ============================================================
   20. MUSIC PLAYER
   ============================================================ */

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


function resetPlayerProgress() {
    if (elements.progressBar) {
        elements.progressBar.value = 0;
    }

    if (elements.currentTime) {
        elements.currentTime.textContent = "0:00";
    }

    if (elements.duration) {
        elements.duration.textContent = "0:00";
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

    const audioURL = safeMediaURL(song.audioUrl);

    if (state.currentAudio) {
        state.currentAudio.pause();
        state.currentAudio = null;
    }

    state.currentSongIndex = index;
    state.isPlaying = false;

    updatePlayerSongInfo(song);
    updatePlayButton(false);
    resetPlayerProgress();

    if (!audioURL) {
        showNotification(
            "Audio source is not available for this song.",
            "error"
        );
        return;
    }

    const audio = new Audio(audioURL);

    state.currentAudio = audio;

    audio.preload = "metadata";

    audio.addEventListener("loadedmetadata", () => {
        if (state.currentAudio !== audio) return;

        if (elements.duration) {
            elements.duration.textContent =
                formatTime(audio.duration);
        }
    });

    audio.addEventListener("timeupdate", () => {
        if (state.currentAudio !== audio) return;

        if (elements.currentTime) {
            elements.currentTime.textContent =
                formatTime(audio.currentTime);
        }

        if (
            elements.progressBar &&
            Number.isFinite(audio.duration) &&
            audio.duration > 0
        ) {
            elements.progressBar.value =
                (audio.currentTime / audio.duration) * 100;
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
                "Playback failed. Check the audio URL.",
                "error"
            );
        });
}


function togglePlayback() {
    const audio = state.currentAudio;

    if (!audio) {
        showNotification(
            "Select a song with an available audio source first.",
            "error"
        );
        return;
    }

    if (audio.paused) {
        audio.play()
            .then(() => {
                state.isPlaying = true;
                updatePlayButton(true);
            })
            .catch(error => {
                console.error(error);

                showNotification(
                    "Unable to resume playback.",
                    "error"
                );
            });

    } else {
        audio.pause();

        state.isPlaying = false;
        updatePlayButton(false);
    }
}


function findNextPlayableSong(startIndex, direction) {
    const total = state.songs.length;

    if (!total) return -1;

    for (let step = 1; step <= total; step++) {
        const index =
            (startIndex + direction * step + total) % total;

        if (safeMediaURL(state.songs[index].audioUrl)) {
            return index;
        }
    }

    return -1;
}


function playNextSong() {
    if (!state.songs.length) return;

    const nextIndex = findNextPlayableSong(
        state.currentSongIndex,
        1
    );

    if (nextIndex === -1) {
        showNotification(
            "No playable audio sources are available.",
            "error"
        );
        return;
    }

    playSong(nextIndex);
}


function playPreviousSong() {
    if (!state.songs.length) return;

    const previousIndex = findNextPlayableSong(
        state.currentSongIndex,
        -1
    );

    if (previousIndex === -1) {
        showNotification(
            "No playable audio sources are available.",
            "error"
        );
        return;
    }

    playSong(previousIndex);
}


if (elements.playPauseBtn) {
    elements.playPauseBtn.addEventListener(
        "click",
        togglePlayback
    );
}


if (elements.nextBtn) {
    elements.nextBtn.addEventListener(
        "click",
        playNextSong
    );
}


if (elements.previousBtn) {
    elements.previousBtn.addEventListener(
        "click",
        playPreviousSong
    );
}


/* ============================================================
   21. PLAYER SEEKING
   ============================================================ */

if (elements.progressBar) {
    elements.progressBar.addEventListener("input", () => {
        const audio = state.currentAudio;

        if (!audio || !Number.isFinite(audio.duration)) {
            return;
        }

        const percentage = Number(elements.progressBar.value);

        audio.currentTime =
            (percentage / 100) * audio.duration;
    });
}


/* ============================================================
   22. SURPRISE ME
   ============================================================ */

if (elements.surpriseBtn) {
    elements.surpriseBtn.addEventListener("click", () => {
        if (!state.songs.length) {
            showNotification(
                "Song catalogue is not available.",
                "error"
            );
            return;
        }

        const randomIndex = Math.floor(
            Math.random() * state.songs.length
        );

        const randomSong = state.songs[randomIndex];

        showNotification(
            `Surprise! ${randomSong.title}`
        );

        playSong(randomIndex);
    });
}


/* ============================================================
   23. PLAYLIST MANAGEMENT
   ============================================================ */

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
        const songCount = Array.isArray(playlist.songIds)
            ? playlist.songIds.length
            : 0;

        return `
            <article class="playlist-card">

                <div class="playlist-artwork">
                    <i class="fa-solid fa-music"></i>
                </div>

                <div class="playlist-details">

                    <h3 class="playlist-name">
                        ${escapeHTML(playlist.name)}
                    </h3>

                    <p class="playlist-count">
                        ${songCount} song(s)
                    </p>

                    <button
                        class="playlist-view-btn"
                        type="button"
                        data-action="view-playlist"
                        data-playlist-id="${escapeHTML(playlist.id)}">

                        View Songs

                    </button>

                    <button
                        class="playlist-delete-btn"
                        type="button"
                        data-action="delete-playlist"
                        data-playlist-id="${escapeHTML(playlist.id)}">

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
        showNotification(
            "Please enter a playlist name.",
            "error"
        );
        return;
    }

    const duplicate = state.playlists.some(
        playlist =>
            playlist.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (duplicate) {
        showNotification(
            "A playlist with this name already exists.",
            "error"
        );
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
        playlist => String(playlist.id) !== String(playlistId)
    );

    if (!saveToStorage(STORAGE_KEYS.playlists, state.playlists)) {
        state.playlists = previousPlaylists;
        return;
    }

    if (String(state.currentPlaylistId) === String(playlistId)) {
        state.currentPlaylistId = null;
    }

    renderPlaylists();

    showNotification("Playlist deleted.");
}


function addSongToPlaylist(songId) {
    if (!state.playlists.length) {
        showNotification(
            "Create a playlist before adding songs.",
            "error"
        );
        return;
    }

    const song = getSongById(songId);

    if (!song) return;

    const choices = state.playlists
        .map((playlist, index) =>
            `${index + 1}. ${playlist.name}`
        )
        .join("\n");

    const selection = prompt(
        `Choose a playlist by number:\n\n${choices}`
    );

    if (selection === null) return;

    const selectedIndex = Number(selection) - 1;

    if (
        !Number.isInteger(selectedIndex) ||
        selectedIndex < 0 ||
        selectedIndex >= state.playlists.length
    ) {
        showNotification(
            "Invalid playlist selection.",
            "error"
        );
        return;
    }

    const playlist = state.playlists[selectedIndex];

    if (!Array.isArray(playlist.songIds)) {
        playlist.songIds = [];
    }

    const alreadyExists = playlist.songIds.some(
        id => String(id) === String(songId)
    );

    if (alreadyExists) {
        showNotification(
            "This song is already in the playlist.",
            "error"
        );
        return;
    }

    playlist.songIds.push(song.id);

    if (!saveToStorage(STORAGE_KEYS.playlists, state.playlists)) {
        playlist.songIds.pop();
        return;
    }

    renderPlaylists();

    showNotification(
        `Added ${song.title} to ${playlist.name}.`
    );
}


function viewPlaylist(playlistId) {
    const playlist = state.playlists.find(
        item => String(item.id) === String(playlistId)
    );

    if (!playlist) return;

    state.currentPlaylistId = playlist.id;

    const songs = state.songs.filter(song =>
        playlist.songIds.some(
            id => String(id) === String(song.id)
        )
    );

    state.currentView = "playlist";

    renderSongCollection(
        elements.recommendedSongs,
        songs
    );

    document.getElementById("recommendations")?.scrollIntoView({
        behavior: "smooth"
    });

    showNotification(
        `${playlist.name}: ${songs.length} song(s).`
    );
}


if (elements.createPlaylistBtn) {
    elements.createPlaylistBtn.addEventListener(
        "click",
        createPlaylist
    );
}


/* ============================================================
   24. RESTORE SAVED SETTINGS
   ============================================================ */

function normalizeSavedData() {
    if (!Array.isArray(state.favorites)) {
        state.favorites = [];
    }

    if (!Array.isArray(state.playlists)) {
        state.playlists = [];
    }

    state.playlists = state.playlists
        .filter(playlist =>
            playlist &&
            playlist.id &&
            playlist.name
        )
        .map(playlist => ({
            ...playlist,
            songIds: Array.isArray(playlist.songIds)
                ? playlist.songIds
                : []
        }));
}


function restoreSavedMood() {
    if (!state.selectedMood) return;

    const moodExists = Array.from(
        document.querySelectorAll(".mood-card")
    ).some(card =>
        card.dataset.mood === state.selectedMood
    );

    if (!moodExists) {
        state.selectedMood = "";

        saveToStorage(
            STORAGE_KEYS.mood,
            ""
        );

        return;
    }

    updateMoodButtons();

    const moodSongs = state.songs.filter(song =>
        song.moods.some(
            mood => String(mood).toLowerCase() ===
                state.selectedMood.toLowerCase()
        )
    );

    renderSongCollection(
        elements.recommendedSongs,
        moodSongs
    );
}


/* ============================================================
   25. INITIAL DATABASE RENDERING
   ============================================================ */

function renderDatabaseSections() {
    renderTrendingSongs();

    renderMovies();

    renderSingers();

    renderMusicDirectors();

    if (!state.selectedMood) {
        renderSongCollection(
            elements.recommendedSongs,
            state.songs.slice(
                0,
                CONFIG.recommendationLimit
            )
        );
    }

    restoreSavedMood();

    restoreFavorites();

    renderPlaylists();
}


/* ============================================================
   26. APPLICATION INITIALIZATION
   ============================================================ */

async function initializeManaBeats() {
    updateCurrentYear();

    normalizeSavedData();

    updatePlayButton(false);

    const databaseLoaded = await loadSongDatabase();

    if (databaseLoaded) {
        // Restore only favourites that still exist in songs.json.
        const favoriteIds = state.favorites.map(
            song => String(song.id)
        );

        state.favorites = state.songs.filter(song =>
            favoriteIds.includes(String(song.id))
        );

        saveToStorage(
            STORAGE_KEYS.favorites,
            state.favorites
        );

        // Remove invalid song IDs from playlists.
        const validSongIds = new Set(
            state.songs.map(song => String(song.id))
        );

        state.playlists.forEach(playlist => {
            playlist.songIds = playlist.songIds.filter(id =>
                validSongIds.has(String(id))
            );
        });

        saveToStorage(
            STORAGE_KEYS.playlists,
            state.playlists
        );

        renderDatabaseSections();

    } else {
        renderSongCollection(
            elements.trendingSongs,
            []
        );

        renderSongCollection(
            elements.recommendedSongs,
            []
        );

        renderSongCollection(
            elements.favoriteSongs,
            []
        );

        renderMovies();
        renderSingers();
        renderMusicDirectors();
        renderPlaylists();
    }

    console.log("--------------------------------");
    console.log("ManaBeats initialized.");
    console.log("Database loaded:", databaseLoaded);
    console.log("Total songs:", state.songs.length);
    console.log("Selected mood:", state.selectedMood || "None");
    console.log("Favourites:", state.favorites.length);
    console.log("Playlists:", state.playlists.length);
    console.log("--------------------------------");
}


/* ============================================================
   27. START APPLICATION
   ============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    initializeManaBeats
);
