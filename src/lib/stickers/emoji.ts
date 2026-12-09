/** Any emoji the data still carries maps to an illustrated sticker, so no emoji is ever shown. */
const FROM_EMOJI: Record<string, string> = {
  "🧼": "wash-hands", "🪥": "brush-teeth", "🤧": "cough-sneeze", "🧻": "cough-sneeze", "🧹": "tidy-room", "🛏": "make-bed", "🧺": "laundry", "👕": "get-dressed", "👟": "shoes",
  "🎒": "pack-backpack", "🍽": "set-table", "🍴": "set-table", "🪴": "water-plant", "🤝": "ask-help", "🫧": "unit-clean", "🧸": "unit-room", "🏡": "unit-home", "🏠": "unit-home",
  "🍎": "apple", "🥕": "carrot", "🍌": "banana", "🥛": "milk", "🥞": "pancakes", "🧁": "cupcake", "🥳": "party-hat", "🎀": "bow", "🌸": "flower", "🧢": "beanie", "🎧": "headphones",
  "👑": "crown", "👓": "glasses", "🕶": "star-glasses", "🧣": "scarf", "🚗": "toy-car", "🦖": "dino", "🛝": "park", "🎬": "cinema", "🍦": "ice-cream", "📚": "book", "🚲": "bike",
  "🦁": "zoo", "🍕": "pizza", "🎮": "game-time", "🏊": "swimming", "🫙": "coin-jar", "🧰": "chest", "⭐": "star", "🌟": "star", "★": "star", "🎁": "gift", "📖": "reading", "🌙": "bedtime",
  "🥱": "bedtime", "🥣": "cooking", "🗑": "trash-bin", "🐱": "pet-bowl", "🛍": "groceries", "🎉": "party", "🌿": "leaf", "👣": "footprints", "💬": "speech", "🔁": "repeat", "🔄": "repeat",
  "🔈": "speaker", "🔊": "speaker", "🖼": "picture", "🗺": "map", "🎛": "sliders", "🧩": "puzzle", "💛": "heart", "♡": "heart", "🫶": "heart", "❤": "heart", "✨": "sparkles", "✧": "sparkles",
  "🌍": "globe", "🌱": "sprout", "📍": "pin", "☀": "sun", "🌼": "daisy", "💡": "bulb", "🔐": "lock", "🔒": "lock", "♪": "music", "🎵": "music", "💃": "music", "🎨": "palette", "👋": "wave",
  "👏": "clap", "🙌": "hands-up", "👉": "point", "💭": "thought", "🌀": "swirl", "✅": "check", "🧥": "coat", "🧭": "compass", "🌳": "tree", "🍓": "strawberry", "🥝": "kiwi", "✏": "pencil",
  "💧": "drop", "📓": "notebook", "🗒": "notebook", "📋": "notebook", "🔎": "magnifier", "🏆": "trophy", "🏅": "medal", "🌈": "rainbow", "🎈": "balloon", "⏱": "hourglass", "⏳": "hourglass",
  "☁": "cloud", "🚀": "rocket", "⚽": "ball", "🖍": "crayons", "📷": "camera", "🪑": "chair", "🪀": "ball",
};

/** Sticker id for an emoji (variation selectors ignored); unknown ones become a star. */
export function stickerFor(emoji: string | undefined) {
  if (!emoji) return "star";
  return FROM_EMOJI[emoji.replace(/️/g, "")] ?? "star";
}
