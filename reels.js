/* ==========================================================================
   TERRA PRODUCTION — ПРОСТОЙ ФАЙЛ НАСТРОЕК И СПИСКА ВИДЕО
   ==========================================================================
   КАК ДОБАВИТЬ НОВОЕ ВИДЕО:
   1. Скопируй любой блок { ... }, вставь в нужное место (порядок в списке = порядок на сайте).
   2. В поле youtube вставь ЛЮБУЮ ссылку с YouTube целиком (или просто 11 символов ID).
   3. Выбери size (размер карточки в сетке):
      - "large"  -> 1 на всю ширину экрана (большая)
      - "medium" -> 2 в ряд (средняя)
      - "small"  -> 3 в ряд (компактная, как на главной YouTube)
   4. Если ролик ещё не вышел:
      - status: "IN PRODUCTION"
      - youtube: ""
      - customThumb: "картинка.jpg" (если хочешь показать свою превьюшку)
      - clickable: false (чтобы карточка не открывалась по клику)
   5. Чтобы временно скрыть ролик с сайта, не удаляя его: поставь hidden: true
   ========================================================================== */

window.SITE_CONFIG = {
  email: "mrtir.media@gmail.com",
  discordTag: "terra_production",
  youtubeUrl: "https://www.youtube.com/@Terra_Production",
  assets: {
    sky: "bg-sky.png",
    citadel: "bg-citadel.png",
    foreground: "bg-foreground.png"
  }
};

window.PORTFOLIO_REELS = [
  {
    id: "overworld-vs-nether",
    size: "large",
    categories: ["smp"],
    title: "Unstable SMP: Nether Invasion | Parrot Movie",
    genre: "ACTION / FACTION WAR",
    duration: "01:40",
    aspect: "2.39:1",
    status: "RELEASED",
    youtube: "https://youtu.be/JHJ6e3elSmQ",
    customThumb: "",
    clickable: true,
    hidden: false,
    objective:
      "Condensed multiple Unstable SMP arc videos into a single high-stakes trailer—moving from world-building across two dimensions into a sudden ambush, blackout pause, and full-scale war.",
    craft: ["Multi-Video Cutdown", "Music & Pacing", "Dialogue Selection", "Dramatic Timing"]
  },
  {
    id: "stellaris",
    size: "medium",
    categories: ["game"],
    title: "Stellaris // Rise & Fall (Concept Trailer)",
    genre: "SCI-FI / GRAND STRATEGY",
    duration: "01:56",
    aspect: "2.39:1",
    status: "RELEASED",
    youtube: "https://youtu.be/dz25MnTa6zg",
    customThumb: "",
    clickable: true,
    hidden: false,
    objective:
      "Re-edited footage from multiple Stellaris expansion trailers into one unified sci-fi narrative—weaving voiceovers and sweeping orchestral momentum from utopia and hubris into galactic collapse.",
    craft: ["Trailer Mashup", "Score-Driven Pacing", "VO Weaving", "Sci-Fi Concept Cut"]
  },
   {
    id: "end-vs-nether",
    size: "medium",
    categories: ["smp"],
    title: "If End VS Nether Was a Movie | Unstable SMP",
    genre: "ACTION / FACTION WAR",
    duration: "01:35",
    aspect: "2.39:1",
    status: "RELEASED",
    youtube: "https://youtu.be/A9oA2TuVNFM",
    customThumb: "",
    clickable: true,
    hidden: false,
    objective:
      "Condensed multiple Unstable SMP arc videos into a single high-stakes trailer—moving from world-building across three dimensions into a sudden ambush, blackout pause, and full-scale war.",
    craft: ["Multi-Video Cutdown", "Music & Pacing", "Dialogue Selection", "Dramatic Timing"]
  },
  {
    id: "the-forge",
    size: "medium",
    categories: ["smp"],
    title: "Unstable SMP: The Forge | Wemmbu Trailer",
    genre: "DARK FANTASY / UNDERWORLD ARC",
    duration: "01:16",
    aspect: "2.39:1",
    status: "RELEASED",
    youtube: "https://youtu.be/g8-aBs6t8NE",
    customThumb: "",
    clickable: true,
    hidden: false,
    objective:
      "Cut from Wemmbu's Underworld episode into an ominous dark-fantasy trailer—following his descent into the Forge, forgotten statues of banned players, and a confrontation with Agyl set to brooding tension.",
    craft: ["Single-Episode Cut", "Atmosphere & Tension", "Dialogue Selection", "Music & Pacing"]
  },
  {
    id: "rise-of-null",
    size: "medium",
    categories: ["smp"],
    title: "Unstable SMP: The RISE OF NULL (Spoke POV)",
    genre: "CINEMATIC TEASER / LORE",
    duration: "01:22",
    aspect: "16:9",
    status: "RELEASED",
    youtube: "https://youtu.be/DUpmCjnaeJo",
    customThumb: "",
    clickable: true,
    hidden: false,
    objective:
      "Built around escalating confrontation and mystery across the Purgatory and End Civilization arcs—pairing sharp character lines with heavy music hits and impactful title breaks.",
    craft: ["Arc Condensation", "Tension Pacing", "Beat-Hit Timing", "Narrative Teaser"]
  }
   
];
