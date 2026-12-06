export const demoAdventures = [
  { id: "snack", title: "Make a snack", category: "Everyday Skills", icon: "🥝", detail: "Choose a snack you like and prepare a little treat." },
  { id: "hello", title: "Practice a hello", category: "Communication", icon: "👋", detail: "Try a friendly hello in a way that feels like you." },
  { id: "colors", title: "Make a color picture", category: "Creativity", icon: "🎨", detail: "Pick some colors and make something all your own." },
  { id: "nature", title: "Spot something growing", category: "Exploration", icon: "🌿", detail: "Look around for a tiny sign of nature nearby." },
] as const;

export type AdventureId = typeof demoAdventures[number]["id"];
