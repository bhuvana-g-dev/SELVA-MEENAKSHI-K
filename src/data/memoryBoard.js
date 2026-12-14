// ============================================================
// MEMORY BOARD DATA  (Page 4 — Our Little Corner)
// ============================================================
//
// How to add your files:
//
//  1. HER FAVOURITE SONG  ──  save the audio file as:
//     public/audio/fav-song.mp3
//     Cover art: public/audio/fav-cover.jpg (already set)
//
//  2. YOUR SUNO SONG  ──  already placed at:
//     public/audio/suno-song.mp3
//
//  3. YOUR VOICE NOTE  ──  save your recording as:
//     public/audio/voice-note.mp3
//
//  4. SURPRISE LETTER  ──  edit the `poem` array below.
// ============================================================

export const memoryCards = [
  {
    id: "sunflower",
    type: "sunflower",
    icon: "🌻",
    title: "My Sunflower",
    subtitle: "because that's what you are to me 🌻",
    hint: "tap to bloom 🌻",
    glowColor: "#F4A900",
    glowRgba: "rgba(244, 169, 0, 0.4)",
    bgFrom: "#fffde0",
    bgTo: "#fff8c0",
    borderColor: "rgba(244, 169, 0, 0.35)",
    badgeColor: "#F4A900",
    badgeLabel: "SUNFLOWER",
    // ▼ Shown one by one when she taps a sunflower in the 3D garden. Edit freely.
    gardenMessages: [
      "you're my sunflower 🌻",
      "always turning towards you ☀️",
      "you make ordinary days golden ✨",
    ],
  },

  {
    id: "fav-song",
    type: "audio",
    icon: "💿",
    title: "Her Favourite Song",
    subtitle: "the one that always makes me think of you 🎵",
    hint: "tap to listen 💿",
    glowColor: "#E17497",
    glowRgba: "rgba(225, 116, 151, 0.4)",
    bgFrom: "#fce4ec",
    bgTo: "#fbe1eb",
    borderColor: "rgba(225, 116, 151, 0.3)",
    badgeColor: "#E17497",
    badgeLabel: "HER SONG",
    // ▼ Place at public/audio/fav-song.mp3
    src: "/audio/fav-song.mp3",
    coverArt: "/audio/fav-cover.jpg",
    artistLabel: "Her favourite song 💗 played just for her",
  },
  {
    id: "suno-song",
    type: "audio",
    icon: "🎵",
    title: "A Song I Made For You",
    subtitle: "written from my heart, sung just for you ✨",
    hint: "tap to hear it 🎵",
    glowColor: "#A98DD1",
    glowRgba: "rgba(169, 141, 209, 0.4)",
    bgFrom: "#f3e8ff",
    bgTo: "#ede4f8",
    borderColor: "rgba(169, 141, 209, 0.3)",
    badgeColor: "#A98DD1",
    badgeLabel: "MY SONG",
    src: "/audio/suno-song.mp3",
    coverArt: "/audio/suno-cover.jpg",
    artistLabel: "Made with Suno AI 🎵 — just for Selva ❤️",
  },
  {
    id: "voice-note",
    type: "audio",
    icon: "🎙️",
    title: "My Voice Note",
    subtitle: "something I really wanted you to hear 💭",
    hint: "tap to listen 🔊",
    glowColor: "#E17497",
    glowRgba: "rgba(225, 116, 151, 0.4)",
    bgFrom: "#fce4ec",
    bgTo: "#fbe1eb",
    borderColor: "rgba(225, 116, 151, 0.3)",
    badgeColor: "#E17497",
    badgeLabel: "VOICE",
    // ▼ Place your voice recording at public/audio/voice-note.mp3
    src: "/audio/voice-note.mp3",
    artistLabel: "Recorded by Bhuvana, just for Selva ❤️",
  },
  {
    id: "sweet-letter",
    type: "letter",
    icon: "💌",
    title: "A Little Letter",
    subtitle: "sealed with all my love 💛",
    hint: "tap to open 💛",
    glowColor: "#D9A857",
    glowRgba: "rgba(217, 168, 87, 0.35)",
    bgFrom: "#fffde7",
    bgTo: "#fff8e1",
    borderColor: "rgba(217, 168, 87, 0.3)",
    badgeColor: "#D9A857",
    badgeLabel: "FOR YOU",
    // ▼ Edit this poem / letter any time
    poem: [
      "Some days I find myself smiling for no reason,",
      "and then I remember — it's always because of you.",
      "",
      "You make the ordinary feel like something worth keeping.",
      "You make quiet moments feel like enough.",
      "",
      "I don't always know how to say these things out loud,",
      "so I wrote them here, where I could be sure",
      "you'd find them.",
      "",
      "You are, quite simply, my favourite kind of forever.",
      "",
      "— Bhuvana ❤️",
    ],
  },
  {
    id: "walk-together",
    type: "game",
    icon: "👭",
    title: "Walk With Me",
    subtitle: "a tiny 3D walk, just the two of us 🌸",
    hint: "tap to play 🎮",
    glowColor: "#5FB88F",
    glowRgba: "rgba(95, 184, 143, 0.35)",
    bgFrom: "#e8f8ef",
    bgTo: "#d9f2e5",
    borderColor: "rgba(95, 184, 143, 0.35)",
    badgeColor: "#5FB88F",
    badgeLabel: "GAME",
  },
];
