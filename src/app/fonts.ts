import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ui",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const fontVariables = `${sans.variable} ${mono.variable}`;
