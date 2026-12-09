/**
 * Everyday tasks for young children, grouped into units, each with a short
 * animated how-to "video" (a sequence of scenes) and an Ami coin reward.
 * Text lives in the i18n dictionaries under task.<id>, task.<id>.d and task.<id>.<step>.
 */

export type PropAnim =
  | "pop" | "bob" | "drip" | "scrub" | "bubbles" | "circle" | "slide" | "moveTo"
  | "pulse" | "shake" | "sparkle" | "tilt" | "grow" | "fall" | "wave";

export type Prop = {
  e: string;          // emoji glyph
  x: number; y: number; // centre, % of the stage
  size?: number;      // % of stage height (default 18)
  anim?: PropAnim;
  to?: [number, number]; // for moveTo: target centre in %
  delay?: number;     // seconds
};

export type Scene = { props: Prop[]; timer?: number }; // timer: seconds to count down on screen
export type Task = { id: string; icon: string; coins: number; scenes: Scene[] };
export type Unit = { id: "clean" | "room" | "ready" | "home"; icon: string; color: "mint" | "peach" | "lavender" | "blue"; tasks: Task[] };

export const UNITS: Unit[] = [
  { id: "clean", icon: "🫧", color: "mint", tasks: [
    { id: "wash-hands", icon: "🧼", coins: 40, scenes: [
      { props: [{ e: "🚰", x: 50, y: 20, size: 24, anim: "pop" }, { e: "💧", x: 50, y: 38, size: 9, anim: "drip" }, { e: "💧", x: 47, y: 38, size: 7, anim: "drip", delay: .5 }, { e: "🙌", x: 50, y: 72, size: 26, anim: "bob" }] },
      { props: [{ e: "🧴", x: 28, y: 46, size: 24, anim: "pulse" }, { e: "🙌", x: 58, y: 68, size: 26, anim: "bob" }, { e: "🫧", x: 58, y: 58, size: 8, anim: "bubbles" }] },
      { timer: 20, props: [{ e: "🙌", x: 46, y: 60, size: 30, anim: "scrub" }, { e: "🫧", x: 46, y: 52, size: 9, anim: "bubbles" }] },
      { props: [{ e: "🚰", x: 50, y: 20, size: 24 }, { e: "💧", x: 50, y: 38, size: 9, anim: "drip" }, { e: "💧", x: 53, y: 38, size: 8, anim: "drip", delay: .3 }, { e: "🙌", x: 50, y: 72, size: 26, anim: "scrub" }] },
      { props: [{ e: "🧻", x: 34, y: 52, size: 24, anim: "tilt" }, { e: "🤲", x: 62, y: 60, size: 26, anim: "bob" }, { e: "✨", x: 62, y: 40, size: 10, anim: "sparkle" }] },
    ] },
    { id: "brush-teeth", icon: "🪥", coins: 40, scenes: [
      { props: [{ e: "🪥", x: 44, y: 56, size: 30, anim: "slide" }, { e: "🫛", x: 66, y: 40, size: 12, anim: "pop", delay: .4 }] },
      { props: [{ e: "😁", x: 46, y: 50, size: 40, anim: "pop" }, { e: "🪥", x: 66, y: 40, size: 18, anim: "circle" }] },
      { props: [{ e: "😁", x: 46, y: 50, size: 40 }, { e: "🪥", x: 66, y: 62, size: 18, anim: "circle" }, { e: "⏱️", x: 84, y: 22, size: 14, anim: "pulse" }] },
      { props: [{ e: "🥛", x: 40, y: 54, size: 26, anim: "tilt" }, { e: "💦", x: 62, y: 58, size: 16, anim: "pulse" }] },
      { props: [{ e: "😁", x: 50, y: 50, size: 42, anim: "pop" }, { e: "✨", x: 50, y: 30, size: 12, anim: "sparkle" }] },
    ] },
    { id: "cough-sneeze", icon: "🤧", coins: 30, scenes: [
      { props: [{ e: "🤧", x: 50, y: 50, size: 38, anim: "shake" }] },
      { props: [{ e: "🤧", x: 40, y: 50, size: 30 }, { e: "💪", x: 60, y: 52, size: 28, anim: "slide" }] },
      { props: [{ e: "🧻", x: 30, y: 40, size: 20, anim: "moveTo", to: [68, 66] }, { e: "🗑️", x: 70, y: 70, size: 24 }] },
      { props: [{ e: "🧼", x: 40, y: 52, size: 24, anim: "pulse" }, { e: "🙌", x: 62, y: 62, size: 26, anim: "scrub" }, { e: "🫧", x: 62, y: 54, size: 8, anim: "bubbles" }] },
    ] },
  ] },
  { id: "room", icon: "🧸", color: "peach", tasks: [
    { id: "tidy-room", icon: "🧹", coins: 50, scenes: [
      { props: [{ e: "👀", x: 50, y: 22, size: 18, anim: "pulse" }, { e: "🧸", x: 22, y: 72, size: 18, anim: "bob" }, { e: "🚗", x: 50, y: 78, size: 16, anim: "bob", delay: .3 }, { e: "📚", x: 78, y: 70, size: 16, anim: "bob", delay: .6 }] },
      { props: [{ e: "🧸", x: 22, y: 68, size: 18, anim: "moveTo", to: [70, 58] }, { e: "🚗", x: 34, y: 78, size: 14, anim: "moveTo", to: [70, 58], delay: .9 }, { e: "📦", x: 72, y: 64, size: 26 }] },
      { props: [{ e: "📚", x: 26, y: 72, size: 18, anim: "moveTo", to: [70, 32] }, { e: "🗄️", x: 72, y: 46, size: 30 }] },
      { props: [{ e: "👕", x: 26, y: 70, size: 18, anim: "moveTo", to: [70, 60] }, { e: "🧦", x: 38, y: 78, size: 14, anim: "moveTo", to: [70, 60], delay: .8 }, { e: "🧺", x: 72, y: 66, size: 26 }] },
      { props: [{ e: "🏠", x: 50, y: 52, size: 36, anim: "pop" }, { e: "✨", x: 50, y: 30, size: 12, anim: "sparkle" }] },
    ] },
    { id: "make-bed", icon: "🛏️", coins: 40, scenes: [
      { props: [{ e: "🛏️", x: 50, y: 56, size: 40, anim: "wave" }] },
      { props: [{ e: "🛏️", x: 50, y: 60, size: 36 }, { e: "☁️", x: 36, y: 40, size: 18, anim: "pulse" }] },
      { props: [{ e: "🛏️", x: 50, y: 60, size: 36 }, { e: "🧸", x: 56, y: 14, size: 16, anim: "fall" }] },
      { props: [{ e: "🛏️", x: 50, y: 58, size: 38, anim: "pop" }, { e: "✨", x: 50, y: 32, size: 12, anim: "sparkle" }] },
    ] },
    { id: "laundry", icon: "🧺", coins: 30, scenes: [
      { props: [{ e: "👕", x: 38, y: 50, size: 24, anim: "pop" }, { e: "🧦", x: 60, y: 56, size: 18, anim: "pop", delay: .3 }] },
      { props: [{ e: "👕", x: 28, y: 40, size: 18, anim: "moveTo", to: [68, 62] }, { e: "🧦", x: 36, y: 50, size: 14, anim: "moveTo", to: [68, 62], delay: .8 }, { e: "🧺", x: 70, y: 68, size: 28 }] },
      { props: [{ e: "🧺", x: 50, y: 56, size: 34, anim: "pop" }, { e: "✨", x: 50, y: 32, size: 12, anim: "sparkle" }] },
    ] },
  ] },
  { id: "ready", icon: "🎒", color: "lavender", tasks: [
    { id: "get-dressed", icon: "👕", coins: 40, scenes: [
      { props: [{ e: "🩲", x: 38, y: 52, size: 22, anim: "pop" }, { e: "🧦", x: 62, y: 54, size: 22, anim: "pop", delay: .3 }] },
      { props: [{ e: "👖", x: 50, y: 54, size: 34, anim: "slide" }] },
      { props: [{ e: "👕", x: 46, y: 52, size: 32, anim: "pop" }, { e: "🏷️", x: 66, y: 30, size: 12, anim: "pulse" }] },
      { props: [{ e: "🪞", x: 42, y: 52, size: 32 }, { e: "😊", x: 64, y: 46, size: 22, anim: "bob" }, { e: "✨", x: 64, y: 26, size: 10, anim: "sparkle" }] },
    ] },
    { id: "shoes", icon: "👟", coins: 30, scenes: [
      { props: [{ e: "🪑", x: 50, y: 56, size: 36, anim: "pop" }] },
      { props: [{ e: "👟", x: 50, y: 62, size: 30, anim: "slide" }] },
      { props: [{ e: "👟", x: 50, y: 62, size: 30, anim: "pulse" }, { e: "✨", x: 58, y: 44, size: 10, anim: "sparkle" }] },
      { props: [{ e: "🚶", x: 50, y: 54, size: 34, anim: "slide" }] },
    ] },
    { id: "pack-backpack", icon: "🎒", coins: 50, scenes: [
      { props: [{ e: "📋", x: 44, y: 50, size: 30, anim: "pop" }, { e: "✅", x: 64, y: 40, size: 12, anim: "pop", delay: .6 }] },
      { props: [{ e: "📚", x: 24, y: 40, size: 16, anim: "moveTo", to: [66, 56] }, { e: "✏️", x: 30, y: 62, size: 14, anim: "moveTo", to: [66, 56], delay: .8 }, { e: "🎒", x: 68, y: 60, size: 30 }] },
      { props: [{ e: "🥤", x: 24, y: 44, size: 16, anim: "moveTo", to: [66, 56] }, { e: "🍎", x: 30, y: 64, size: 14, anim: "moveTo", to: [66, 56], delay: .8 }, { e: "🎒", x: 68, y: 60, size: 30 }] },
      { props: [{ e: "🎒", x: 50, y: 54, size: 38, anim: "pulse" }, { e: "✨", x: 50, y: 30, size: 12, anim: "sparkle" }] },
    ] },
  ] },
  { id: "home", icon: "🏡", color: "blue", tasks: [
    { id: "set-table", icon: "🍽️", coins: 40, scenes: [
      { props: [{ e: "🍽️", x: 28, y: 56, size: 20, anim: "pop" }, { e: "🍽️", x: 50, y: 56, size: 20, anim: "pop", delay: .3 }, { e: "🍽️", x: 72, y: 56, size: 20, anim: "pop", delay: .6 }] },
      { props: [{ e: "🍽️", x: 50, y: 56, size: 28 }, { e: "🥄", x: 30, y: 56, size: 18, anim: "slide" }, { e: "🍴", x: 70, y: 56, size: 18, anim: "slide", delay: .3 }] },
      { props: [{ e: "🍽️", x: 46, y: 58, size: 26 }, { e: "🥛", x: 70, y: 46, size: 18, anim: "pop" }, { e: "🧻", x: 26, y: 60, size: 14, anim: "pop", delay: .3 }] },
      { props: [{ e: "😋", x: 50, y: 52, size: 36, anim: "bob" }, { e: "✨", x: 50, y: 30, size: 12, anim: "sparkle" }] },
    ] },
    { id: "water-plant", icon: "🪴", coins: 30, scenes: [
      { props: [{ e: "🪴", x: 50, y: 60, size: 34 }, { e: "☝️", x: 66, y: 50, size: 16, anim: "bob" }] },
      { props: [{ e: "🫗", x: 50, y: 52, size: 32, anim: "tilt" }] },
      { props: [{ e: "🪴", x: 50, y: 66, size: 32 }, { e: "💧", x: 50, y: 30, size: 8, anim: "drip" }, { e: "💧", x: 46, y: 30, size: 7, anim: "drip", delay: .4 }] },
      { props: [{ e: "🌱", x: 50, y: 58, size: 30, anim: "grow" }, { e: "✨", x: 50, y: 30, size: 12, anim: "sparkle" }] },
    ] },
    { id: "ask-help", icon: "🤝", coins: 40, scenes: [
      { props: [{ e: "🤔", x: 50, y: 50, size: 38, anim: "tilt" }] },
      { props: [{ e: "🧒", x: 34, y: 56, size: 26 }, { e: "🧑", x: 66, y: 50, size: 30, anim: "slide" }] },
      { props: [{ e: "🧒", x: 34, y: 56, size: 26 }, { e: "💬", x: 52, y: 30, size: 18, anim: "pop" }, { e: "🧑", x: 68, y: 50, size: 30 }] },
      { props: [{ e: "🙏", x: 50, y: 52, size: 34, anim: "pulse" }, { e: "✨", x: 50, y: 30, size: 12, anim: "sparkle" }] },
    ] },
  ] },
];

export const ALL_TASKS: Task[] = UNITS.flatMap((u) => u.tasks);
export const taskById = (id: string) => ALL_TASKS.find((t) => t.id === id);
