/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Palette, 
  Grid, 
  Brush, 
  Camera, 
  Layers, 
  Crown, 
  PenTool, 
  Feather, 
  Minus, 
  Sun, 
  Plus, 
  Compass, 
  Cloud, 
  Star, 
  Download, 
  Loader2, 
  Check, 
  Share2, 
  Bookmark, 
  Heart, 
  Trash2, 
  Image as ImageIcon, 
  BookOpen, 
  Sliders, 
  HelpCircle, 
  RefreshCw, 
  Info,
  ChevronRight,
  ExternalLink
} from "lucide-react";

import { BibleVerse, ArtStyle, AspectRatioOption, ThematicElement, TextOverlayConfig, GeneratedArt } from "./types";
import { PRESET_THEMES, PRESET_VERSES, PRESET_STYLES, PRESET_ELEMENTS, ASPECT_RATIOS, getRandomThemeFallback } from "./presets";
import ArtCanvasExporter from "./components/ArtCanvasExporter";
import ShareSocialModal from "./components/ShareSocialModal";

const DEFAULT_OVERLAY: TextOverlayConfig = {
  fontFamily: "playfair",
  textColor: "#FFFFFF",
  textSize: 55,
  position: "bottom",
  textShadow: true,
  boxBackground: false,
  opacity: 0.8,
  overlayStyle: "classic",
};

export default function App() {
  // Config States
  const [prompt, setPrompt] = useState("");
  const [selectedTheme, setSelectedTheme] = useState(PRESET_THEMES[0]);
  const [selectedStyle, setSelectedStyle] = useState(PRESET_STYLES[0]);
  const [selectedAspect, setSelectedAspect] = useState(ASPECT_RATIOS[0]);
  const [selectedElement, setSelectedElement] = useState(PRESET_ELEMENTS[0]);
  const [format, setFormat] = useState<"png" | "jpeg">("png");

  // Custom Styles & Themes Configurations for Unlimited Creation
  const [customStylePrompt, setCustomStylePrompt] = useState("");
  const [customThemeName, setCustomThemeName] = useState("");
  const [customThemeKeywords, setCustomThemeKeywords] = useState("");

  // Upload States
  const [imageSource, setImageSource] = useState<"generator" | "upload">("generator");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Verse States
  const [selectedVerse, setSelectedVerse] = useState<BibleVerse>(PRESET_VERSES["fe"][0]);
  const [customVerseText, setCustomVerseText] = useState("");
  const [customVerseRef, setCustomVerseRef] = useState("");
  const [aiThemeInput, setAiThemeInput] = useState("");
  const [suggestedVerses, setSuggestedVerses] = useState<BibleVerse[]>([]);
  const [isLoadingVerses, setIsLoadingVerses] = useState(false);

  // Text Styling States
  const [overlayStyle, setOverlayStyle] = useState<TextOverlayConfig>(DEFAULT_OVERLAY);

  // Status & App State
  const [isLoadingArt, setIsLoadingArt] = useState(false);
  const [currentArt, setCurrentArt] = useState<GeneratedArt | null>(null);
  const [history, setHistory] = useState<GeneratedArt[]>([]);
  const [apiStatusMessage, setApiStatusMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"criar" | "galeria" | "historico">("criar");
  const [likedArts, setLikedArts] = useState<Record<string, boolean>>({});
  const [activeShareId, setActiveShareId] = useState<string | null>(null);

  // UI helpers
  const [isCustomVerseMode, setIsCustomVerseMode] = useState(false);

  // Reactive synchronization of overlayStyle and verse to currentArt AND history listing
  useEffect(() => {
    if (!currentArt) return;

    const activeVerse: BibleVerse = isCustomVerseMode
      ? { text: customVerseText.trim() || "O Senhor é Deus.", reference: customVerseRef.trim() || "Bíblia Sagrada" }
      : selectedVerse;

    const hasVerseChanged = currentArt.verse?.text !== activeVerse.text || currentArt.verse?.reference !== activeVerse.reference;
    const hasOverlayChanged = JSON.stringify(currentArt.overlayConfig) !== JSON.stringify(overlayStyle);

    if (hasVerseChanged || hasOverlayChanged) {
      // 1. Update current actively rendered art
      setCurrentArt(prev => {
        if (!prev) return null;
        return {
          ...prev,
          verse: activeVerse,
          overlayConfig: { ...overlayStyle }
        };
      });

      // 2. Sync this adjustment into localized history list instantly
      setHistory(prevHistory => {
        const updated = prevHistory.map(item => {
          if (item.id === currentArt.id) {
            return {
              ...item,
              verse: activeVerse,
              overlayConfig: { ...overlayStyle }
            };
          }
          return item;
        });
        localStorage.setItem("biblical_art_history", JSON.stringify(updated));
        return updated;
      });
    }
  }, [overlayStyle, selectedVerse, customVerseText, customVerseRef, isCustomVerseMode, currentArt?.id]);

  // Initial Load & Sync with LocalStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem("biblical_art_history");
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setHistory(parsed);
        if (parsed.length > 0) {
          setCurrentArt(parsed[0]);
        }
      } catch (e) {
        console.error("Erro ao ler historico:", e);
      }
    }
    const savedLikes = localStorage.getItem("biblical_art_likes");
    if (savedLikes) {
      try {
        setLikedArts(JSON.parse(savedLikes));
      } catch (e) {}
    }
  }, []);

  // Update localized storage
  const saveToHistory = (newArt: GeneratedArt) => {
    const updated = [newArt, ...history].slice(0, 40); // cap at 40
    setHistory(updated);
    localStorage.setItem("biblical_art_history", JSON.stringify(updated));
  };

  const deleteFromHistory = (id: string) => {
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem("biblical_art_history", JSON.stringify(updated));
    if (currentArt?.id === id) {
      setCurrentArt(updated.length > 0 ? updated[0] : null);
    }
  };

  const toggleLike = (id: string) => {
    const freshLikes = { ...likedArts, [id]: !likedArts[id] };
    setLikedArts(freshLikes);
    localStorage.setItem("biblical_art_likes", JSON.stringify(freshLikes));
  };

  // Quick select pre-existing preset verses when changing categories
  const handleThemeChange = (themeId: string) => {
    const matches = PRESET_THEMES.find(t => t.id === themeId);
    if (matches) {
      setSelectedTheme(matches);
      const versesForTheme = PRESET_VERSES[themeId] || PRESET_VERSES["fe"];
      if (versesForTheme && versesForTheme.length > 0) {
        setSelectedVerse(versesForTheme[0]);
      }
    }
  };

  // Request suggested verses from backend (Gemini 3.5-flash)
  const handleSuggestVerses = async () => {
    const query = aiThemeInput.trim() || selectedTheme.name;
    setIsLoadingVerses(true);
    setApiStatusMessage(null);

    try {
      const response = await fetch("/api/suggest-verses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: query }),
      });

      const data = await response.json();
      if (data.success && data.verses?.length > 0) {
        setSuggestedVerses(data.verses);
        setSelectedVerse(data.verses[0]);
        setIsCustomVerseMode(false);
      } else {
        throw new Error(data.error || "Formato de sugestão inválido.");
      }
    } catch (err: any) {
      console.warn("Utilizando catálogo fallback de versículos:", err);
      // fallback categories in presets
      const backup = PRESET_VERSES[selectedTheme.id] || PRESET_VERSES["fe"];
      setSuggestedVerses(backup);
      setSelectedVerse(backup[0]);
      setApiStatusMessage("Sugestão inteligente indisponível temporariamente. Carregados versículos curados da categoria.");
    } finally {
      setIsLoadingVerses(false);
    }
  };

  // Generate Image from pipeline (backend calls gemini-2.5-flash-image)
  const handleGenerateArt = async () => {
    if (imageSource === "upload") {
      setApiStatusMessage(null);
      let finalVerse: BibleVerse = selectedVerse;
      if (isCustomVerseMode) {
        finalVerse = {
          text: customVerseText.trim() || "O Senhor é Deus.",
          reference: customVerseRef.trim() || "Bíblia Sagrada",
        };
      }

      const updatedUploadArt: GeneratedArt = {
        id: `upload-${Date.now()}`,
        prompt: `Imagem Pessoal de Fundo`,
        theme: "Upload Personalizado",
        styleId: "custom",
        aspectRatioId: selectedAspect.id,
        format: format,
        verse: finalVerse,
        thematicElementId: "nenhum",
        imageUrl: uploadedImage || "",
        createdAt: new Date().toLocaleDateString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        overlayConfig: { ...overlayStyle },
      };

      setCurrentArt(updatedUploadArt);
      saveToHistory(updatedUploadArt);
      setApiStatusMessage("A sua foto de upload com as personalizações bíblicas foi salva nas suas Coleções locais!");
      return;
    }

    setIsLoadingArt(true);
    setApiStatusMessage(null);
    setImageSource("generator"); // Reset to generator when running AI composition

    // Determine target verse
    let finalVerse: BibleVerse = selectedVerse;
    if (isCustomVerseMode) {
      finalVerse = {
        text: customVerseText.trim() || "O Senhor é Deus.",
        reference: customVerseRef.trim() || "Bíblia Sagrada",
      };
    }

    const styleNameUsed = selectedStyle.id === "custom"
      ? (customStylePrompt.trim() || "Estilo Personalizado")
      : selectedStyle.name;

    const themeNameUsed = selectedTheme.id === "custom"
      ? (customThemeName.trim() || "Tema Personalizado")
      : selectedTheme.name;

    const customKeywordsUsed = selectedTheme.id === "custom"
      ? (customThemeKeywords.trim() || "faith, holy, path")
      : "";

    const basePrompt = prompt.trim() || 
      (selectedTheme.id === "custom" ? `Cena divina subliminar com tema sobre ${themeNameUsed}` : `${selectedTheme.description}`);

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: basePrompt,
          aspectRatio: selectedAspect.ratio,
          styleName: styleNameUsed,
          elementAddition: selectedElement.promptAddition,
          themeId: selectedTheme.id,
          customKeywords: customKeywordsUsed,
          themeId_custom: selectedTheme.id,
        }),
      });

      const data = await response.json();

      if (data.success && data.imageUrl) {
        // Create generated art item
        const newArt: GeneratedArt = {
          id: `art-${Date.now()}`,
          prompt: basePrompt,
          theme: themeNameUsed,
          styleId: selectedStyle.id,
          aspectRatioId: selectedAspect.id,
          format: format,
          verse: finalVerse,
          thematicElementId: selectedElement.id,
          imageUrl: data.imageUrl,
          createdAt: new Date().toLocaleDateString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
          overlayConfig: { ...overlayStyle },
        };

        setCurrentArt(newArt);
        saveToHistory(newArt);
        setActiveTab("criar");

        if (data.isFallback) {
          setApiStatusMessage(
            "Limites de cota da API Gemini atingidos. Ativamos a composição artística automática em alta resolução a partir do acervo estético sagrado do nosso portal!"
          );
        }
      } else {
        // Handle gracefully using fallback images
        throw new Error(data.error || "Ocorreu um erro ao processar a geração.");
      }
    } catch (err: any) {
      console.warn("Usando motor estético local assistido por repositório:", err);
      
      // Fallback generator renders high quality biblical themed photography
      const fallbackUrl = getRandomThemeFallback(selectedTheme.id);
      
      const debugArt: GeneratedArt = {
        id: `art-fallback-${Date.now()}`,
        prompt: basePrompt,
        theme: themeNameUsed,
        styleId: selectedStyle.id,
        aspectRatioId: selectedAspect.id,
        format: format,
        verse: finalVerse,
        thematicElementId: selectedElement.id,
        imageUrl: fallbackUrl,
        createdAt: new Date().toLocaleDateString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        overlayConfig: { ...overlayStyle },
      };

      setCurrentArt(debugArt);
      saveToHistory(debugArt);
      setApiStatusMessage(
        "A composição artística automática foi ativada usando imagens temáticas com o seu versículo devido a limitações temporárias de cota."
      );
    } finally {
      setIsLoadingArt(false);
    }
  };

  // Handle uploaded image as a direct sacred backdrop source
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setApiStatusMessage("Apenas arquivos de imagem (JPG, PNG, WEBP, etc.) são suportados.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      setUploadedImage(base64Url);
      setImageSource("upload");

      // Build instant local canvas item from user's uploaded picture
      let finalVerse: BibleVerse = selectedVerse;
      if (isCustomVerseMode) {
        finalVerse = {
          text: customVerseText.trim() || "O Senhor é Deus.",
          reference: customVerseRef.trim() || "Bíblia Sagrada",
        };
      }

      const uploadArt: GeneratedArt = {
        id: `upload-${Date.now()}`,
        prompt: `Imagem Pessoal de Fundo: ${file.name}`,
        theme: "Upload Personalizado",
        styleId: "custom",
        aspectRatioId: selectedAspect.id,
        format: format,
        verse: finalVerse,
        thematicElementId: "nenhum",
        imageUrl: base64Url,
        createdAt: new Date().toLocaleDateString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        overlayConfig: { ...overlayStyle },
      };

      setCurrentArt(uploadArt);
      saveToHistory(uploadArt);
      setActiveTab("criar");
      setApiStatusMessage(`Sua imagem "${file.name}" foi importada com sucesso! Você já pode editar o texto e personalizações acima dela em tempo real.`);
    };
    reader.readAsDataURL(file);
  };

  // Preset styles with appropriate icon resolver
  const getStyleIcon = (iconName: string) => {
    switch (iconName) {
      case "Sparkles": return <Sparkles className="w-4 h-4 text-emerald-600" />;
      case "Palette": return <Palette className="w-4 h-4 text-rose-500" />;
      case "Grid": return <Grid className="w-4 h-4 text-indigo-500" />;
      case "Brush": return <Brush className="w-4 h-4 text-amber-500" />;
      case "Camera": return <Camera className="w-4 h-4 text-sky-500" />;
      case "Layers": return <Layers className="w-4 h-4 text-teal-500" />;
      case "Crown": return <Crown className="w-4 h-4 text-violet-500" />;
      case "PenTool": return <PenTool className="w-4 h-4 text-purple-500" />;
      case "Feather": return <Feather className="w-4 h-4 text-yellow-500" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  // Preset items element icon resolver
  const getElementIcon = (iconName: string) => {
    switch (iconName) {
      case "Minus": return <Minus className="w-4 h-4 text-stone-400" />;
      case "Sun": return <Sun className="w-4 h-4 text-amber-500" />;
      case "Plus": return <Plus className="w-4 h-4 text-amber-900" />;
      case "Compass": return <Compass className="w-4 h-4 text-emerald-500" />;
      case "Cloud": return <Cloud className="w-4 h-4 text-sky-400" />;
      case "Star": return <Star className="w-4 h-4 text-indigo-400" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  // Dynamic preview style generation
  const getPreviewFontStyleClass = () => {
    if (overlayStyle.fontFamily === "playfair") return "font-serif-biblical italic";
    if (overlayStyle.fontFamily === "serif") return "font-serif-biblical";
    if (overlayStyle.fontFamily === "mono") return "font-mono";
    return "font-sans";
  };

  return (
    <div className="min-h-screen text-slate-100 selection:bg-amber-500/30 selection:text-amber-200 bg-[#020617] relative overflow-x-hidden">
      {/* Animated Mesh Background Elements */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-blue-500/10 rounded-full blur-[160px] pointer-events-none"></div>

      {/* HEADER DIVINE BRANDED */}
      <header className="border-b border-white/10 backdrop-blur-md bg-white/5 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 to-indigo-600 flex items-center justify-center text-white shadow-md animate-pulse">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 id="app-title" className="font-display text-lg font-bold tracking-tight text-white/95 flex items-center gap-2">
                DI VINUS <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-sans font-medium tracking-normal border border-amber-500/20">Estúdio Bíblico</span>
              </h1>
              <p className="text-slate-400 text-[10px] sm:text-xs">
                Criação e diagramação de artes sagradas com inteligência artificial
              </p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center gap-1.5 bg-white/5 p-1.5 rounded-xl border border-white/10 backdrop-blur-xl">
            <button
              id="tab-criar"
              onClick={() => { setActiveTab("criar"); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
                activeTab === "criar"
                  ? "bg-white/10 border border-white/25 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Estúdio de Criação
            </button>
            <button
              id="tab-historico"
              onClick={() => { setActiveTab("historico"); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 relative ${
                activeTab === "historico"
                  ? "bg-white/10 border border-white/25 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Minhas Coleções
              {history.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 font-bold rounded-full w-4 h-4 text-[9px] flex items-center justify-center">
                  {history.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* INNER NOTIFICATION BANNER IF APP STATUS EXISTS */}
      {apiStatusMessage && (
        <div id="api-warning-banner" className="bg-amber-500/10 border-b border-amber-500/20 text-amber-300 px-4 py-2.5 text-xs text-center backdrop-blur-md relative z-10">
          <div className="max-w-4xl mx-auto flex items-center justify-center gap-2">
            <Info className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{apiStatusMessage}</span>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "criar" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* COLUMN LEFT: CONTROLS (7/12 width on large screens) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* PANEL 1: DESCRIPTION AND THEME */}
              <section id="panel-concept" className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-sm relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-white/95 text-sm tracking-wide">1. Conceito Espiritual & Tema</h2>
                    <p className="text-slate-400 text-[11px]">Selecione uma atmosfera, faça upload de uma foto própria ou digite descrição personalizada</p>
                  </div>
                </div>

                {/* Background Source Chooser */}
                <span className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Fonte da Arte de Fundo:</span>
                <div className="flex bg-slate-950/60 p-1 rounded-xl border border-white/5 mb-4 select-none">
                  <button
                    id="src-select-generator"
                    type="button"
                    onClick={() => setImageSource("generator")}
                    className={`flex-1 py-1.5 text-center rounded-lg text-xs font-semibold cursor-pointer transition duration-300 ${
                      imageSource === "generator"
                        ? "bg-amber-500 text-slate-950 font-bold shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    ✦ Composição Inteligente (IA/Acervo)
                  </button>
                  <button
                    id="src-select-upload"
                    type="button"
                    onClick={() => setImageSource("upload")}
                    className={`flex-1 py-1.5 text-center rounded-lg text-xs font-semibold cursor-pointer transition duration-300 ${
                      imageSource === "upload"
                        ? "bg-amber-500 text-slate-950 font-bold shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    📁 Upload de Imagem Pessoal
                  </button>
                </div>

                {imageSource === "upload" ? (
                  <div className="space-y-4">
                    <div className="border border-dashed border-white/20 hover:border-amber-500/50 bg-[#0c1024]/60 rounded-xl p-5 text-center transition cursor-pointer relative group">
                      <input
                        id="image-file-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-105 transition duration-300">
                          <Download className="w-5 h-5 rotate-180" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-200">Arraste sua imagem ou clique aqui</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Suporta formatos JPEG, PNG, WEBP e outros</p>
                        </div>
                      </div>
                    </div>
                    
                    {uploadedImage && (
                      <div className="bg-white/5 p-3 rounded-lg border border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={uploadedImage}
                            alt="Uploaded background preview"
                            className="w-10 h-10 rounded object-cover border border-white/20 shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-white block truncate">Sua Imagem de Fundo</span>
                            <span className="text-[10px] text-emerald-400 font-semibold block">Pronta no Visualizador</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedImage(null);
                            setImageSource("generator");
                            setApiStatusMessage("Removido e alterado para modo de composição generativa.");
                          }}
                          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-[9px] px-2 py-1 rounded transition cursor-pointer"
                        >
                          Limpar
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Preset Themes Select */}
                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Selecione uma Atmosfera Mestra:</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                      {PRESET_THEMES.map((theme) => (
                        <button
                          id={`theme-btn-${theme.id}`}
                          key={theme.id}
                          onClick={() => handleThemeChange(theme.id)}
                          className={`p-2.5 rounded-xl text-left border transition text-xs flex flex-col justify-between h-20 transition-all duration-300 cursor-pointer ${
                            selectedTheme.id === theme.id
                              ? "bg-amber-500 border-amber-400 text-slate-950 font-semibold shadow-lg shadow-amber-500/10"
                              : "bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
                          }`}
                        >
                          <span className={`font-semibold block truncate w-full ${selectedTheme.id === theme.id ? "text-slate-950" : "text-white/90"}`}>{theme.name}</span>
                          <span className={`text-[9px] line-clamp-2 leading-relaxed ${selectedTheme.id === theme.id ? "text-slate-900 font-medium" : "text-slate-400"}`}>{theme.description}</span>
                        </button>
                      ))}
                    </div>

                    {/* Theme parameters config for custom selections */}
                    {selectedTheme.id === "custom" && (
                      <div className="mb-4 p-3.5 bg-slate-900/45 border border-amber-500/25 rounded-xl space-y-2.5">
                        <span className="text-[10px] font-bold text-amber-400 block uppercase tracking-wider">Atmosfera Personalizada:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-450 text-slate-400 uppercase">Qual o título da Atmosfera?</label>
                            <input
                              id="custom-theme-name"
                              type="text"
                              value={customThemeName}
                              onChange={(e) => setCustomThemeName(e.target.value)}
                              placeholder="Ex: Aliança, Arca de Noé, Família"
                              className="w-full mt-1 p-2 bg-slate-950 border border-white/10 rounded-lg text-xs text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-slate-450 text-slate-400 uppercase">Palavras-chave de busca (Unsplash):</label>
                            <input
                              id="custom-theme-keywords"
                              type="text"
                              value={customThemeKeywords}
                              onChange={(e) => setCustomThemeKeywords(e.target.value)}
                              placeholder="Ex: rainbow, clouds, dove, olive, ark"
                              className="w-full mt-1 p-2 bg-slate-950 border border-white/10 rounded-lg text-xs text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Custom description prompt */}
                    <div className="mt-3">
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Descrição Detalhada do Cenário (Opcional):</label>
                        <span className="text-[10px] text-slate-500">Em português ou inglês</span>
                      </div>
                      <textarea
                        id="art-prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={`Ex: Uma trilha iluminada de ouro subindo uma montanha com sol da manhã reluzindo... (Deixe vazio para usar a descrição padrão: "${selectedTheme.description}")`}
                        className="w-full min-h-[70px] p-3 text-xs bg-slate-900/50 border border-white/10 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500/50 placeholder:text-slate-600 text-slate-200 leading-relaxed focus:bg-slate-900/80 resize-y"
                      />
                    </div>
                  </>
                )}
              </section>

              {/* PANEL 2: STYLES AND ASPECTS */}
              <section id="panel-format" className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-sm relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Palette className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-white/95 text-sm tracking-wide">2. Customização Física & Estilo</h2>
                    <p className="text-slate-400 text-[11px]">Defina o estilo estético, resolução, proporção e formato final das artes</p>
                  </div>
                </div>

                {/* Styles selection */}
                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Estilo Artístico:</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PRESET_STYLES.map((style) => (
                      <button
                        id={`style-btn-${style.id}`}
                        key={style.id}
                        onClick={() => setSelectedStyle(style)}
                        className={`p-2 rounded-xl text-left border transition text-xs flex items-center gap-2 duration-300 cursor-pointer ${
                          selectedStyle.id === style.id
                            ? "bg-amber-500 text-slate-950 font-semibold border-amber-500 shadow-md shadow-amber-500/10"
                            : "bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
                        }`}
                      >
                        <div className={`shrink-0 whitespace-nowrap slot-icon ${selectedStyle.id === style.id ? "brightness-0" : ""}`}>
                          {getStyleIcon(style.icon)}
                        </div>
                        <div className="min-w-0">
                          <span className={`block text-[11px] font-semibold truncate ${selectedStyle.id === style.id ? "text-slate-950" : "text-white/90"}`}>{style.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Infinite Custom Art Style instructions */}
                  {selectedStyle.id === "custom" && (
                    <div className="mt-3.5 p-3.5 bg-slate-900/40 border border-amber-500/25 rounded-xl">
                      <label className="block text-[10px] font-bold text-amber-400 uppercase tracking-wider">Descreva o Estilo de Desenho (Modelos Ilimitados!):</label>
                      <input
                        id="custom-style-prompt"
                        type="text"
                        value={customStylePrompt}
                        onChange={(e) => setCustomStylePrompt(e.target.value)}
                        placeholder="Ex: Pintura a Óleo Espessa de Van Gogh, Arte Neon Futurista Cyberpunk, Afresco Barroco clássico"
                        className="w-full mt-1.5 p-2 bg-slate-950 border border-white/10 rounded-lg text-xs text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                      />
                      <span className="text-[10px] text-slate-500 block mt-1.5">
                        A Inteligência Artificial vai fundir este tema e estilo ao gerar os desenhos de fundo. Sinta-se livre para ser totalmente criativo!
                      </span>
                    </div>
                  )}
                </div>

                {/* Aspect Ratios & Formats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Resolution selection */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Formato / Proporção:</label>
                    <div className="space-y-1.5">
                      {ASPECT_RATIOS.map((item) => (
                        <button
                          id={`aspect-btn-${item.id}`}
                          key={item.id}
                          onClick={() => setSelectedAspect(item)}
                          className={`w-full p-2.5 rounded-xl text-left border transition text-xs flex items-center justify-between duration-300 cursor-pointer ${
                            selectedAspect.id === item.id
                              ? "bg-amber-500 text-slate-950 font-semibold border-amber-500 shadow-sm"
                              : "bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
                          }`}
                        >
                          <span className={`font-semibold block ${selectedAspect.id === item.id ? "text-slate-950" : "text-white/90"}`}>{item.name}</span>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${selectedAspect.id === item.id ? "bg-slate-950/20 text-slate-950 font-bold" : "bg-white/10 text-slate-400"}`}>
                            {item.ratio}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Supplemental Elements */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Elemento Bíblico Temático:</label>
                    <div className="space-y-1.5">
                      {PRESET_ELEMENTS.map((element) => (
                        <button
                          id={`element-btn-${element.id}`}
                          key={element.id}
                          onClick={() => setSelectedElement(element)}
                          className={`w-full p-2.5 rounded-xl text-left border transition text-xs flex items-center justify-between duration-300 cursor-pointer ${
                            selectedElement.id === element.id
                              ? "bg-amber-500 text-slate-950 font-semibold border-amber-500 shadow-sm"
                              : "bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <div className={selectedElement.id === element.id ? "brightness-0" : ""}>
                              {getElementIcon(element.icon)}
                            </div>
                            <span className={`font-semibold truncate ${selectedElement.id === element.id ? "text-slate-950" : "text-white/90"}`}>{element.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Output file format select */}
                <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between">
                  <div className="text-[11px] text-slate-400">
                    Sua arte será empacotada no formato selecionado pronto para downloads
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-lg border border-white/10">
                    <button
                      id="format-png"
                      onClick={() => setFormat("png")}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition cursor-pointer ${
                        format === "png" ? "bg-white/10 text-white border border-white/10 shadow-sm" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      PNG
                    </button>
                    <button
                      id="format-jpeg"
                      onClick={() => setFormat("jpeg")}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition cursor-pointer ${
                        format === "jpeg" ? "bg-white/10 text-white border border-white/10 shadow-sm" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      JPEG
                    </button>
                  </div>
                </div>
              </section>

              {/* PANEL 3: BIBLE VERSES overlay option */}
              <section id="panel-verses" className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-sm relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-white/95 text-sm tracking-wide">3. Escolha do Versículo Sagrado</h2>
                      <p className="text-slate-400 text-[11px]">Incorpore ou altere o versículo bíblico chave no seu design</p>
                    </div>
                  </div>
                  {/* Selector Custom vs System */}
                  <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/10">
                    <button
                      id="verse-preset-mode"
                      onClick={() => setIsCustomVerseMode(false)}
                      className={`px-2 py-1 text-[10px] font-semibold rounded-md cursor-pointer transition ${
                        !isCustomVerseMode ? "bg-white/10 text-white border border-white/10 shadow-xs" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Sugestor / Presets
                    </button>
                    <button
                      id="verse-custom-mode"
                      onClick={() => setIsCustomVerseMode(true)}
                      className={`px-2 py-1 text-[10px] font-semibold rounded-md cursor-pointer transition ${
                        isCustomVerseMode ? "bg-white/10 text-white border border-white/10 shadow-xs" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Digitar Versículo
                    </button>
                  </div>
                </div>

                {!isCustomVerseMode ? (
                  <div className="space-y-4">
                    {/* IA verse generation trigger */}
                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex flex-col sm:flex-row items-center gap-3 justify-between">
                      <div className="text-left">
                        <span className="text-[11px] font-bold text-amber-400 block">Sugerir com Inteligência Artificial</span>
                        <span className="text-[10px] text-slate-400">Gere versículos customizados para o seu tema atual</span>
                      </div>
                      <div className="flex w-full sm:w-auto items-center gap-1.5 font-sans">
                        <input
                          id="ai-verse-theme"
                          type="text"
                          value={aiThemeInput}
                          onChange={(e) => setAiThemeInput(e.target.value)}
                          placeholder={`Tema ex: "${selectedTheme.name}"`}
                          className="px-2.5 py-1.5 text-xs bg-slate-900/50 border border-white/10 rounded-lg focus:outline-hidden w-full sm:w-36 text-slate-200"
                        />
                        <button
                          id="btn-suggest-verses"
                          onClick={handleSuggestVerses}
                          disabled={isLoadingVerses}
                          className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 text-xs font-semibold px-3 py-1.5 rounded-md transition shrink-0 flex items-center gap-1 cursor-pointer"
                        >
                          {isLoadingVerses ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3.5 h-3.5" />
                          )}
                          <span>Sugerir</span>
                        </button>
                      </div>
                    </div>

                    {/* Verses List Selection */}
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-1.5">Carregados Recentes:</span>
                      <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                        {(suggestedVerses.length > 0 ? suggestedVerses : (PRESET_VERSES[selectedTheme.id] || PRESET_VERSES["fe"])).map((item, index) => (
                          <button
                            id={`verse-${index}`}
                            key={index}
                            onClick={() => setSelectedVerse(item)}
                            className={`w-full p-2.5 rounded-xl border text-left transition duration-300 cursor-pointer ${
                              selectedVerse.text === item.text
                                ? "bg-amber-500 border-amber-500 text-slate-950 font-medium"
                                : "bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
                            }`}
                          >
                            <p className={`text-[11px] italic font-serif-biblical leading-relaxed font-semibold line-clamp-2 ${selectedVerse.text === item.text ? "text-slate-950" : "text-white/90"}`}>
                              "{item.text}"
                            </p>
                            <span className={`block text-[9px] font-bold tracking-wide uppercase mt-1 font-sans ${selectedVerse.text === item.text ? "text-slate-950/80" : "text-amber-400"}`}>
                              {item.reference}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Custom input fields */
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Texto do Versículo:</label>
                      <textarea
                        id="custom-verse-text"
                        value={customVerseText}
                        onChange={(e) => setCustomVerseText(e.target.value)}
                        placeholder="Ex: 'O Senhor é o meu pastor, nada me faltará.'"
                        className="w-full p-2.5 text-xs bg-slate-900/50 border border-white/10 rounded-xl focus:outline-hidden text-slate-200"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Referência Exata (Livro, Capítulo, Versículo):</label>
                      <input
                        id="custom-verse-ref"
                        type="text"
                        value={customVerseRef}
                        onChange={(e) => setCustomVerseRef(e.target.value)}
                        placeholder="Ex: Salmos 23:1"
                        className="w-full p-2.5 text-xs bg-slate-900/50 border border-white/10 rounded-xl focus:outline-hidden text-slate-200"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* PANEL 4: TEXT CUSTOMIZATION & POSITIONING */}
              <section id="panel-text-design" className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-sm relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Sliders className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-white/95 text-sm tracking-wide">4. Tipografia & Layout do Versículo</h2>
                    <p className="text-slate-400 text-[11px]">Adapte a apresentação visual e sombras da escrita bíblica</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Position overlay select */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Posição na Imagem:</label>
                    <div className="grid grid-cols-3 gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
                      <button
                        id="position-top"
                        onClick={() => setOverlayStyle(o => ({ ...o, position: "top" }))}
                        className={`py-1 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer ${
                          overlayStyle.position === "top" ? "bg-white/10 text-white shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Topo
                      </button>
                      <button
                        id="position-center"
                        onClick={() => setOverlayStyle(o => ({ ...o, position: "center" }))}
                        className={`py-1 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer ${
                          overlayStyle.position === "center" ? "bg-white/10 text-white shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Centro
                      </button>
                      <button
                        id="position-bottom"
                        onClick={() => setOverlayStyle(o => ({ ...o, position: "bottom" }))}
                        className={`py-1 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer ${
                          overlayStyle.position === "bottom" ? "bg-white/10 text-white shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Rodapé
                      </button>
                    </div>
                  </div>

                  {/* Fonts family selection */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Estilo da Fonte:</label>
                    <div className="grid grid-cols-4 gap-1">
                      {[
                        { id: "playfair", label: "Cinzel" },
                        { id: "serif", label: "Cormorant" },
                        { id: "sans", label: "Moderna" },
                        { id: "mono", label: "Espiritual" }
                      ].map((fn) => (
                        <button
                          id={`font-${fn.id}`}
                          key={fn.id}
                          onClick={() => setOverlayStyle(o => ({ ...o, fontFamily: fn.id as any }))}
                          className={`py-1 rounded-lg text-[10px] font-semibold text-center border transition cursor-pointer ${
                            overlayStyle.fontFamily === fn.id
                              ? "bg-amber-500 border-amber-500 text-slate-950 font-bold"
                              : "bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          {fn.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font color picker presets */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Cor do Texto:</label>
                    <div className="flex items-center gap-1.5 py-1">
                      {[
                        { code: "#FFFFFF", name: "Branco" },
                        { code: "#FEF08A", name: "Amarelo" },
                        { code: "#FDE68A", name: "Dourado" },
                        { code: "#F5F5F4", name: "Marfim" },
                        { code: "#1C1917", name: "Pedra" },
                      ].map((color) => (
                        <button
                          id={`color-${color.name}`}
                          key={color.code}
                          onClick={() => setOverlayStyle(o => ({ ...o, textColor: color.code }))}
                          className={`w-6 h-6 rounded-full border border-white/20 transition relative shrink-0 cursor-pointer ${
                            overlayStyle.textColor === color.code ? "ring-2 ring-amber-500 scale-110" : "hover:scale-105"
                          }`}
                          style={{ backgroundColor: color.code }}
                          title={color.name}
                        >
                          {overlayStyle.textColor === color.code && (
                            <span className={`absolute inset-0 flex items-center justify-center text-[8px] font-bold ${color.code === "#1C1917" ? "text-white" : "text-slate-950"}`}>✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Border Decorative Overlay selection */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Moldura Ornamentada:</label>
                    <div className="grid grid-cols-3 gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
                      <button
                        id="border-classic"
                        onClick={() => setOverlayStyle(o => ({ ...o, overlayStyle: "classic" }))}
                        className={`py-1 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer ${
                          overlayStyle.overlayStyle === "classic" ? "bg-white/10 text-white shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Dourada
                      </button>
                      <button
                        id="border-modern"
                        onClick={() => setOverlayStyle(o => ({ ...o, overlayStyle: "modern" }))}
                        className={`py-1 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer ${
                          overlayStyle.overlayStyle === "modern" ? "bg-white/10 text-white shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Fina Branca
                      </button>
                      <button
                        id="border-minimal"
                        onClick={() => setOverlayStyle(o => ({ ...o, overlayStyle: "minimal" }))}
                        className={`py-1 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer ${
                          overlayStyle.overlayStyle === "minimal" ? "bg-white/10 text-white shadow-xs" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Sem Borda
                      </button>
                    </div>
                  </div>

                  {/* Text size custom slider */}
                  <div className="sm:col-span-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tamanho do Versículo:</span>
                      <span className="text-[10px] font-mono font-semibold text-amber-400">{overlayStyle.textSize}%</span>
                    </div>
                    <input
                      id="text-size-slider"
                      type="range"
                      min="35"
                      max="110"
                      value={overlayStyle.textSize}
                      onChange={(e) => setOverlayStyle(o => ({ ...o, textSize: Number(e.target.value) }))}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-500 mb-2"
                    />
                  </div>

                  {/* Gradient shadow backing toggle */}
                  <div className="sm:col-span-2 flex items-center justify-between py-2 border-t border-white/10">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Proteger Texto com Sombras Profundas:</span>
                    <button
                      id="shadow-toggle"
                      onClick={() => setOverlayStyle(o => ({ ...o, textShadow: !o.textShadow }))}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                        overlayStyle.textShadow ? "bg-amber-500" : "bg-white/10"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          overlayStyle.textShadow ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </section>

              {/* ACTION GENERATOR SUBMIT BUTTON */}
              <button
                id="btn-generate-art"
                onClick={handleGenerateArt}
                disabled={isLoadingArt || (imageSource === "upload" && !uploadedImage)}
                className={`w-full py-4 px-6 rounded-2xl font-display font-semibold transition-all duration-300 shadow-lg flex items-center justify-center gap-3 active:scale-[0.98] cursor-pointer ${
                  isLoadingArt
                    ? "bg-slate-800 text-slate-400 cursor-not-allowed border border-white/5"
                    : imageSource === "upload" && !uploadedImage
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5 shadow-none"
                      : "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:from-amber-400 hover:to-amber-500 hover:shadow-amber-500/20 hover:shadow-2xl hover:-translate-y-0.5"
                }`}
              >
                {isLoadingArt ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                    <span className="text-amber-500 font-bold">Inspirando Artistas Celestiais...</span>
                  </>
                ) : imageSource === "upload" ? (
                  !uploadedImage ? (
                    <>
                      <Info className="w-5 h-5 text-slate-500" />
                      <span>Faça Upload de uma Foto Primeiro</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5 text-slate-950" />
                      <span>Salvar Esta Composição Personalizada</span>
                    </>
                  )
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-slate-950" />
                    <span>Criar Composição Sagrada Completa</span>
                  </>
                )}
              </button>

            </div>

            {/* COLUMN RIGHT: PREVIEW CARD AND SOCIAL HUB (5/12 width) */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              
              {/* SACRED ART PREVIEW FRAME CARD */}
              <div id="art-visualizer" className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl overflow-hidden shadow-lg relative z-10">
                <div className="bg-white/5 px-4 py-3 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white/95 uppercase tracking-widest">Painel de Visualização Real</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Resolvido: {selectedAspect.ratio}</span>
                </div>

                {/* DYNAMIC CANVAS PREVIEW FRAME */}
                <div className="bg-slate-950/30 p-4 border-b border-white/10 flex items-center justify-center min-h-[360px]">
                  {currentArt ? (
                    <div 
                      id="studio-canvas"
                      className="relative rounded-2xl overflow-hidden shadow-md max-w-full mx-auto transition-all duration-300 border border-white/10 bg-slate-900 text-white flex flex-col justify-between"
                      style={{
                        aspectRatio: selectedAspect.ratio === "1:1" ? "1/1" : selectedAspect.ratio === "9:16" ? "9/16" : selectedAspect.ratio === "16:9" ? "16/9" : "3/4",
                        width: selectedAspect.ratio === "1:1" ? "290px" : selectedAspect.ratio === "9:16" ? "210px" : "340px",
                        height: selectedAspect.ratio === "9:16" ? "370px" : undefined
                      }}
                    >
                      {/* Image Source background */}
                      <img
                        id="render-preview-image"
                        src={currentArt.imageUrl}
                        alt="Preview de Arte"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-300"
                        style={{ filter: "brightness(0.92)" }}
                      />

                      {/* Classic Frame Borders Ornamented */}
                      {overlayStyle.overlayStyle === "classic" && (
                        <div className="absolute inset-2 border-2 border-amber-500/40 rounded-xl pointer-events-none z-10" />
                      )}
                      {overlayStyle.overlayStyle === "modern" && (
                        <div className="absolute inset-1.5 border border-white/30 rounded pointer-events-none z-10" />
                      )}

                      {/* Text Layout Overlays inside constraints */}
                      {overlayStyle.position !== "hidden" && currentArt.verse && (
                        <div 
                          className={`absolute inset-0 px-4 py-5 flex flex-col z-10 pointer-events-none transition-all duration-300 ${
                            overlayStyle.position === "bottom" 
                              ? "bg-linear-to-t from-black/90 via-black/45 to-transparent justify-end pb-8" 
                              : overlayStyle.position === "top"
                              ? "bg-linear-to-b from-black/90 via-black/45 to-transparent justify-start pt-8"
                              : "bg-black/50 justify-center"
                          }`}
                        >
                          <div className="text-center w-full">
                            {/* Bible text line */}
                            <p 
                              className={`leading-relaxed tracking-wide ${getPreviewFontStyleClass()}`}
                              style={{ 
                                color: overlayStyle.textColor,
                                textShadow: overlayStyle.textShadow ? "1px 1px 10px rgba(0,0,0,0.95)" : "none",
                                fontSize: `${Math.max(10, Math.floor(overlayStyle.textSize * 0.22))}px`,
                              }}
                            >
                              "{currentArt.verse.text}"
                            </p>

                            {/* Reference Text */}
                            <span 
                              className="block uppercase tracking-wider font-semibold text-[8px] mt-1.5 font-sans"
                              style={{ 
                                color: overlayStyle.textColor === "#FFFFFF" ? "#EAB308" : overlayStyle.textColor,
                                textShadow: overlayStyle.textShadow ? "1px 1px 4px rgba(0,0,0,0.9)" : "none"
                              }}
                            >
                              {currentArt.verse.reference}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Header quick metadata overlay tag */}
                      <span className="absolute top-2.5 left-2.5 z-20 bg-slate-950/85 border border-white/10 text-[8px] px-2 py-0.5 rounded font-mono uppercase tracking-wider text-white">
                        {selectedStyle.name}
                      </span>
                    </div>
                  ) : (
                    <div id="art-placeholder" className="text-center p-8 max-w-xs flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4 border border-amber-500/20">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <span className="text-xs font-bold text-white/90 block mb-1">Ainda não há arte ativa</span>
                      <p className="text-[11px] text-slate-400 leading-relaxed text-center leading-normal">
                        Escolha um tema ou versículo na coluna lateral e clique no botão para gerar sua primeira obra sacra espiritual do dia.
                      </p>
                    </div>
                  )}
                </div>

                {/* ACTIVE TOOLS RIG FOR DOWNLOADS AND ATTACHED SAVES */}
                {currentArt && (
                  <div className="p-4 bg-white/5 space-y-3">
                    <div className="flex items-center justify-between text-xs border-b border-white/10 pb-3">
                      <div className="text-slate-400">
                        Criada em: <b className="text-white">{currentArt.createdAt}</b> • Estilo: <b className="text-white">{PRESET_STYLES.find(s => s.id === currentArt.styleId)?.name}</b>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          id={`like-btn-${currentArt.id}`}
                          onClick={() => toggleLike(currentArt.id)}
                          className={`p-1.5 rounded-lg border cursor-pointer transition ${
                            likedArts[currentArt.id]
                              ? "bg-red-500/25 border-red-500/40 text-red-400"
                              : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                          }`}
                          title="Curtir Coleção"
                        >
                          <Heart className="w-4 h-4" fill={likedArts[currentArt.id] ? "currentColor" : "none"} />
                        </button>
                        <button
                          id={`trigger-share-${currentArt.id}`}
                          onClick={() => {
                            setActiveShareId(activeShareId === currentArt.id ? null : currentArt.id);
                          }}
                          className={`p-1.5 rounded-lg border cursor-pointer transition ${
                            activeShareId === currentArt.id
                              ? "bg-amber-500/25 border-amber-500/45 text-amber-400"
                              : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                          }`}
                          title="Compartilhar"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Integrated Art Exporter Component */}
                    <ArtCanvasExporter 
                      art={{...currentArt, overlayConfig: overlayStyle}} 
                      onDownloaded={() => {}} 
                    />

                    {/* Conditional Share Hub Overlay */}
                    {activeShareId === currentArt.id && (
                      <ShareSocialModal 
                        art={currentArt} 
                        onClose={() => setActiveShareId(null)} 
                      />
                    )}
                  </div>
                )}
              </div>

              {/* CARD PREVIEW TIP OR RESOURCE INFO BIBLICA */}
              <div id="art-tip-panel" className="bg-white/5 border border-white/10 backdrop-blur-xl p-4 rounded-2xl text-[11px] text-slate-400 leading-relaxed relative z-10">
                <span className="font-bold text-amber-400 uppercase tracking-widest block mb-1">Como criar artes deslumbrantes?</span>
                <p>
                  As imagens são geradas perfeitamente alinhadas com o versículo. Ao selecionar um tema ou digitar uma descrição espiritual, os algoritmos criam o plano de fundo. Na finalização, nosso renderizador compila os textos e bordas em cima da arte, sem cortes ou pixelamento.
                </p>
              </div>

            </div>

          </div>
        ) : (
          /* HISTÓRICO TAB VIEW (Grid of saved arts from localStorage) */
          <div id="collections-view" className="space-y-6 relative z-10">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display font-bold text-white text-xl tracking-tight">Minha Coleção Privada</h2>
                <p className="text-slate-400 text-xs mt-1">
                  Todas as suas artes bíblicas salvas localmente neste navegador ({history.length} obras registradas)
                </p>
              </div>
              {history.length > 0 && (
                <button
                  id="btn-wipe-history"
                  onClick={() => {
                    if (confirm("Tem certeza que deseja apagar todas as obras de arte da sua coleção?")) {
                      localStorage.removeItem("biblical_art_history");
                      setHistory([]);
                      setCurrentArt(null);
                    }
                  }}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 text-xs px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
                >
                  Limpar Toda Coleção
                </button>
              )}
            </div>

            {history.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {history.map((art) => (
                  <div
                    id={`card-history-${art.id}`}
                    key={art.id}
                    className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition duration-300 flex flex-col justify-between"
                  >
                    {/* Visual Preview */}
                    <div className="relative bg-slate-950/40 flex items-center justify-center overflow-hidden h-64">
                      <img
                        src={art.imageUrl}
                        alt="Histórico"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover z-0"
                      />
                      
                      {/* Integrated styled Overlay of the verse if chosen */}
                      {art.overlayConfig?.position !== "hidden" && art.verse && (
                        <div 
                          className={`absolute inset-0 z-10 p-3 pointer-events-none flex flex-col transition-all duration-300 ${
                            (art.overlayConfig?.position || "bottom") === "bottom" 
                              ? "bg-linear-to-t from-black/90 via-black/40 to-transparent justify-end pb-5" 
                              : (art.overlayConfig?.position || "bottom") === "top"
                              ? "bg-linear-to-b from-black/90 via-black/40 to-transparent justify-start pt-5"
                              : "bg-black/50 justify-center"
                          }`}
                        >
                          <p className="text-[10px] text-white/95 italic font-serif-biblical line-clamp-3 text-center">
                            "{art.verse.text}"
                          </p>
                          <span className="block text-[8px] text-amber-400 font-bold tracking-wide uppercase text-center mt-1 font-sans">
                            {art.verse.reference}
                          </span>
                        </div>
                      )}

                      {/* Header style badge */}
                      <span className="absolute top-2 left-2 z-20 bg-slate-900/80 border border-white/10 text-white text-[8px] px-1.5 py-0.5 rounded font-mono uppercase">
                        {PRESET_STYLES.find(s => s.id === art.styleId)?.name || "Estilo"}
                      </span>
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-3.5 bg-slate-900/20 space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-550 text-slate-400 block">{art.createdAt}</span>
                        <span className="text-[11px] font-bold text-white block truncate">{art.prompt}</span>
                      </div>

                      {/* Tools & utilities */}
                      <div className="flex items-center gap-1.5 pt-2 border-t border-white/10 justify-between">
                        <button
                          id={`select-art-active-${art.id}`}
                          onClick={() => {
                            setCurrentArt(art);
                            if (art.overlayConfig) {
                              setOverlayStyle(art.overlayConfig);
                            }
                            if (art.verse) {
                              setSelectedVerse(art.verse);
                              setCustomVerseText(art.verse.text);
                              setCustomVerseRef(art.verse.reference);
                            }
                            
                            const styleOption = PRESET_STYLES.find(s => s.id === art.styleId);
                            if (styleOption) {
                              setSelectedStyle(styleOption);
                            }
                            
                            const aspectOption = ASPECT_RATIOS.find(a => a.id === art.aspectRatioId);
                            if (aspectOption) {
                              setSelectedAspect(aspectOption);
                            }

                            if (art.id.startsWith("upload")) {
                              setImageSource("upload");
                              setUploadedImage(art.imageUrl);
                            } else {
                              setImageSource("generator");
                            }

                            setActiveTab("criar");
                          }}
                          className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 font-bold px-3 py-1.5 rounded-lg text-[10px] transition flex items-center gap-1 cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>Editar / Ver</span>
                        </button>

                        <div className="flex gap-1.5">
                          <button
                            id={`like-card-btn-${art.id}`}
                            onClick={() => toggleLike(art.id)}
                            className={`p-1.5 rounded-lg border cursor-pointer transition ${
                              likedArts[art.id]
                                ? "bg-red-500/15 border-red-500/20 text-red-400"
                                : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                            }`}
                          >
                            <Heart className="w-3.5 h-3.5" fill={likedArts[art.id] ? "currentColor" : "none"} />
                          </button>
                          
                          <button
                            id={`delete-card-${art.id}`}
                            onClick={() => deleteFromHistory(art.id)}
                            className="bg-white/5 hover:bg-red-500/15 border border-white/10 p-1.5 rounded-lg text-red-400 transition hover:border-red-500/20 cursor-pointer"
                            title="Apagar da Coleção"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Exporter integration inside collections list */}
                      <ArtCanvasExporter art={art} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div id="no-collections" className="text-center py-20 max-w-sm mx-auto">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-amber-500 mx-auto mb-4">
                  <Bookmark className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-white text-sm mb-1">Coleção Vazia</h3>
                <p className="text-slate-400 text-xs leading-relaxed mb-4">
                  Você ainda não gerou ou editou nenhuma arte bíblica neste navegador. Acesse o Estúdio e inicie seu design!
                </p>
                <button
                  id="tab-redirect-criar"
                  onClick={() => setActiveTab("criar")}
                  className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
                >
                  Ir para Estúdio de Criação
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950/20 border-t border-white/10 mt-14 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <p className="font-display font-semibold text-white text-sm tracking-wide">
            DI VI N U S • ARTE E FÉ
          </p>
          <p className="text-slate-400 text-xs max-w-md mx-auto">
            Uma fusão entre arte clássica cristã e tecnologia generativa por inteligência artificial para inspirar vidas e edificar lares.
          </p>
          <div className="text-[10px] text-slate-500 font-mono">
            © 2026 Divinus Studio. Desenvolvido para inspirar e semear sentimentos fraternos à luz da fé.
          </div>
        </div>
      </footer>
    </div>
  );
}
