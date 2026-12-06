import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AMIGO — growing at your own pace",
  description: "A supportive space for children to explore goals, practice everyday skills, and celebrate their own progress.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
