export interface BibleVerse {
  text: string;
  reference: string;
}

export interface ArtStyle {
  id: string;
  name: string;
  promptAddition: string;
  description: string;
  icon: string;
}

export interface AspectRatioOption {
  id: string;
  name: string;
  ratio: "1:1" | "9:16" | "16:9" | "3:4";
  width: number;
  height: number;
  label: string;
}

export interface ThematicElement {
  id: string;
  name: string;
  promptAddition: string;
  description: string;
  icon: string;
}

export interface TextOverlayConfig {
  fontFamily: "serif" | "sans" | "mono" | "playfair";
  textColor: string;
  textSize: number;
  position: "top" | "center" | "bottom" | "hidden";
  textShadow: boolean;
  boxBackground: boolean;
  opacity: number;
  overlayStyle: "classic" | "minimal" | "modern" | "card";
}

export interface GeneratedArt {
  id: string;
  prompt: string;
  theme: string;
  styleId: string;
  aspectRatioId: string;
  format: "png" | "jpeg";
  verse: BibleVerse | null;
  thematicElementId: string;
  imageUrl: string; // base64 payload or placeholder URL
  createdAt: string;
  overlayConfig: TextOverlayConfig;
}
