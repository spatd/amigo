export type JourneyActivity = { id: string; title: string; icon: string; detail: string; skillId?: string };
export type Journey = { id: string; title: string; icon: string; color: string; description: string; activities: JourneyActivity[] };

// Activities are invitations, not milestones. Children can open any activity.
export const journeys: Journey[] = [
  { id: "self-care", title: "Taking care of me", icon: "🌼", color: "peach", description: "Little ways to feel ready and comfortable.", activities: [
    { id: "weather-clothes", title: "Choose clothes for today", icon: "🧥", detail: "Look outside together and choose what feels right." },
    { id: "get-dressed", title: "Get dressed", icon: "👕", detail: "Choose one clothing item to put on." },
    { id: "teeth", title: "Brush my teeth", icon: "🪥", detail: "Practice getting a toothbrush ready." },
    { id: "hands", title: "Wash my hands", icon: "🫧", detail: "Explore the steps for clean hands." },
    { id: "pack-backpack", title: "Pack my backpack", icon: "🎒", detail: "Choose what to bring for school, a walk, or a trip.", skillId: "pack-backpack" },
  ] },
  { id: "going-out", title: "Getting ready to go out", icon: "🧭", color: "mint", description: "Get ready for a place you choose.", activities: [
    { id: "choose-belongings", title: "Choose what to bring", icon: "🧸", detail: "Pick a few things for where you are going." },
    { id: "pack-backpack-out", title: "Pack my backpack", icon: "🎒", detail: "Choose what to bring for school, a walk, or a trip.", skillId: "pack-backpack" },
    { id: "ready-check", title: "Check if I’m ready", icon: "✅", detail: "Look at your things with someone you trust." },
    { id: "walk", title: "Get ready for a walk", icon: "🌳", detail: "Think about what might help on a walk." },
  ] },
  { id: "communication", title: "Sharing what I need", icon: "💬", color: "lavender", description: "There are many ways to let someone know.", activities: [
    { id: "want", title: "Show what I want", icon: "💛", detail: "Point, choose, sign, or say what you would like." },
    { id: "two-options", title: "Choose between two things", icon: "🍎", detail: "Pick the one that feels right for you." },
    { id: "ask-help", title: "Ask someone for help", icon: "🤝", detail: "Practice letting a trusted person know you need help." },
    { id: "break", title: "Say I need a break", icon: "🌿", detail: "Choose a way to show you would like to pause." },
  ] },
  { id: "decisions", title: "Everyday choices", icon: "✨", color: "blue", description: "Small choices, made in your own way.", activities: [
    { id: "choose-food", title: "Choose something to eat", icon: "🍓", detail: "Choose from options that work for you." },
    { id: "organize", title: "Organize my things", icon: "🧺", detail: "Choose where one of your things belongs." },
    { id: "first", title: "Choose what to do first", icon: "🧩", detail: "Pick one thing to start with." },
    { id: "need-help", title: "Notice when I need help", icon: "🫶", detail: "Check in with yourself and choose what would help." },
  ] },
];
