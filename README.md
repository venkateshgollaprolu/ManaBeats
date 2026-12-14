# 🎵 ManaBeats — Feel Every Beat. Discover Every Song.

A modern, responsive Telugu music discovery platform built using **HTML, CSS, and JavaScript**. Explore Telugu songs, discover music by mood, browse movie soundtracks, find singers and music directors, save favourites, and create personalized playlists.

## 🌟 Project Overview

ManaBeats is a frontend music discovery application designed to make exploring Telugu music simple and enjoyable.

The platform provides a centralized catalogue of Telugu songs with mood-based discovery, search functionality, artist exploration, favourites management, and personalized playlists.

## ✨ Features

### 🎧 Music Discovery
- Browse trending Telugu songs.
- Explore songs from different Telugu movies.
- Discover songs by singers.
- Explore music directors and their compositions.
- View song details including movie, singer, music director, lyricist, genre, and release year.

### 💜 Mood-Based Recommendations
Discover music based on six moods:

- ❤️ Love
- 😊 Happy
- 🥺 Sad
- 🔥 Energetic
- 🌹 Romantic
- 🌙 Relax

### 🔍 Song Search
- Search by song title.
- Search by movie name.
- Search by singer.
- Search by music director.

### ❤️ Favourites
- Add songs to favourites.
- Remove songs from favourites.
- Preserve saved favourites using browser Local Storage.

### 📂 Personal Playlists
- Create personalized playlists.
- Add songs to playlists.
- View playlist songs.
- Delete playlists.
- Save playlists using browser Local Storage.

### 🎼 Music Player
- Play and pause songs.
- Navigate to previous and next songs.
- Track playback progress.
- Seek through available audio.
- Display current song information.

*Playback requires valid, legally usable audio URLs. The starter catalogue does not include hosted audio files.*

### 📱 Responsive Design
- Modern dark-themed interface.
- Purple and violet accent colours.
- Responsive desktop, tablet, and mobile layouts.
- Interactive cards and navigation.
- Mobile-friendly music player.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| JSON | Song catalogue |
| Local Storage | Favourites and playlists |
| Fetch API | Loading the song catalogue |
| Font Awesome | Interface icons |
| Google Fonts | Typography |

## 📸 Screenshots

Add your actual application screenshots to the `screenshots/` folder using these filenames.

### Homepage
![ManaBeats Homepage](screenshots/Homepage.png)

### Trending Songs
![Trending Songs](screenshots/Trending.png)

### Mood-Based Discovery
![Mood Discovery](screenshots/Moods.png)

### Movie Collections
![Movie Collections](screenshots/Movies.png)

### Favourites
![Favourites](screenshots/Favourites.png)

### Playlists
![Playlists](screenshots/Playlists.png)

### Mobile View
![Mobile View](screenshots/Mobile_View.png)

## 📁 Project Structure

```text
ManaBeats/
│
├── index.html
├── style.css
├── script.js
├── songs.json
│
├── screenshots/
│   ├── Homepage.png
│   ├── Trending.png
│   ├── Moods.png
│   ├── Movies.png
│   ├── Favourites.png
│   ├── Playlists.png
│   └── Mobile_View.png
│
└── README.md
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/venkateshgollaprolu/ManaBeats.git
```

### 2. Open the Project Folder

```bash
cd ManaBeats
```

### 3. Run the Application

Open the project using a local HTTP server or deploy it through GitHub Pages.

The application uses `fetch()` to load `songs.json`, so running it through HTTP is recommended instead of opening `index.html` directly using the `file://` protocol.

## 📊 Song Catalogue

The project uses a local JSON dataset to organize music information.

Each song record contains:

- Song ID
- Song title
- Movie name
- Singer
- Music director
- Lyricist
- Release year
- Genre
- Mood categories
- Cover image URL
- Audio URL
- Trending status

The catalogue can be expanded by adding additional valid song records to `songs.json`.

## 💾 Data Persistence

ManaBeats uses browser Local Storage to preserve:

- Selected mood
- Favourite songs
- Created playlists
- Playlist song selections

This is a frontend-only application and does not require a database or user account.

## 🌐 Deployment

ManaBeats can be deployed using **GitHub Pages**.

1. Open the repository on GitHub.
2. Navigate to **Settings**.
3. Select **Pages**.
4. Under Build and deployment, select **Deploy from a branch**.
5. Choose the `main` branch.
6. Select the `/ (root)` folder.
7. Click **Save**.
8. Open the published website after GitHub Pages completes deployment.

## 🎯 Learning Outcomes

Through this project, the following development concepts are demonstrated:

- Semantic HTML structure.
- Responsive web design.
- CSS Grid and Flexbox.
- JavaScript DOM manipulation.
- Event handling and event delegation.
- Fetch API and JSON data handling.
- Array methods and filtering.
- Browser Local Storage.
- HTML audio playback.
- Git and GitHub repository management.
- Static website deployment.

## 🔮 Future Improvements

- Add verified song cover images.
- Integrate legitimate audio playback sources.
- Add more Telugu movie soundtracks.
- Introduce genre-based filtering.
- Add advanced sorting and filtering.
- Improve playlist management.
- Add dedicated song and artist detail pages.

## 👨‍💻 Developer

**Venky**

BSc Computer Science Student | Web Development Learner

- GitHub: [@venkateshgollaprolu](https://github.com/venkateshgollaprolu)

## 📄 License

This project is created for educational and portfolio purposes.

---

**ManaBeats — Feel Every Beat. Discover Every Song.** 🎶
