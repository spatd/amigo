import type { SkillDefinition } from "./types";

export const backpackItems: Record<string, string[]> = {
  School: ["📚 Book", "📓 Notebook", "✏️ Pencil", "💧 Water bottle", "🍎 Snack"],
  Walk: ["💧 Water bottle", "🧢 Hat", "🧥 Jacket", "🧻 Tissue"],
  "Short trip": ["👕 Change of clothes", "🪥 Toothbrush", "📖 Something to read", "💧 Water bottle", "🧸 Comfort item"],
};

export const packBackpackSkill: SkillDefinition = {
  id: "pack-backpack", title: "Pack My Backpack", category: "Everyday Skills",
  objective: "Choose what you need and pack it in a backpack for an outing.",
  prerequisites: ["A backpack and a place to set it"], safetyNotes: ["Ask a grown-up if an item is heavy, breakable, or unsafe to pack."],
  reflectionChoices: ["I did it myself.", "I did it with a little help.", "I needed help.", "I want to try again."],
  steps: [
    { id: "ready", title: "Get ready", instruction: "Find your backpack. Put it somewhere that feels comfortable for you.", action: "Find your backpack and place it where you can reach it.", media: { video: "/lessons/pack-backpack.mp4", illustration: "🎒", explanation: "A table, chair, or floor can be a good packing spot." }, hint: "Where do you usually keep your backpack?", alternatives: ["Ask someone to bring the backpack", "Point to a comfortable place"] },
    { id: "check", title: "Check what you need", instruction: "Choose where you are going. We can look at the list together.", action: "Pick an outing and look over the items.", media: { video: "/lessons/pack-backpack.mp4", illustration: "🗒️", explanation: "Different outings can need different things." }, hint: "Think about where you are going and how long you will be out.", alternatives: ["Ask someone what you might need", "Choose just one item to start"] },
    { id: "find", title: "Find your things", instruction: "Look for the things on your list. It is okay to ask for help.", action: "Find one item from your list.", media: { video: "/lessons/pack-backpack.mp4", illustration: "🔎", explanation: "You can find one thing at a time and check it off." }, hint: "Which item could be easiest to find first?", alternatives: ["Ask someone to help find an item", "Gather items in one place"] },
    { id: "pack", title: "Put things inside", instruction: "Put your things into the backpack, one at a time.", action: "Pack one item in a spot that works for you.", media: { video: "/lessons/pack-backpack.mp4", illustration: "🧺", explanation: "Bigger things can go in first. There is no one right way." }, hint: "Could a larger item fit in the main pocket?", alternatives: ["Ask for help opening the backpack", "Hand items to someone to place inside"] },
    { id: "review", title: "Check your backpack", instruction: "Look at the list again. See if anything else would be helpful.", action: "Review the list and your backpack.", media: { video: "/lessons/pack-backpack.mp4", illustration: "✅", explanation: "A final look can help you feel ready." }, hint: "Which item on the list have you not looked for yet?", alternatives: ["Ask someone to check with you", "Point to items that are already packed"] },
    { id: "ready-again", title: "You're ready!", instruction: "You practiced packing. Choose what feels right next.", action: "Choose to check again or finish.", media: { video: "/lessons/pack-backpack.mp4", illustration: "🌟", explanation: "Learning can include help, breaks, and trying again." }, hint: "How did packing feel for you?", alternatives: ["Take a break", "Ask someone to finish together"] },
  ],
};
