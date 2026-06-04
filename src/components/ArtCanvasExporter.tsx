import React, { useRef, useState } from "react";
import { Download, Loader2, Sparkles, Check } from "lucide-react";
import { GeneratedArt } from "../types";

interface ArtCanvasExporterProps {
  art: GeneratedArt;
  onDownloaded?: () => void;
}

export default function ArtCanvasExporter({ art, onDownloaded }: ArtCanvasExporterProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleDownload = async () => {
    if (!art.imageUrl) return;
    setIsExporting(true);

    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not get canvas context");

      const img = new Image();
      // Enable CORS for fallback Unsplash templates
      if (art.imageUrl.startsWith("http")) {
        img.crossOrigin = "anonymous";
      }
      
      img.src = art.imageUrl;

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Erro ao carregar imagem para renderização do canvas."));
      });

      // Define internal size (EXQUISITE ULTRA HD RESOLUTION: 4K for absolute elite crispness)
      let scaleWidth = 2400;
      let scaleHeight = 2400;

      if (art.aspectRatioId === "retrato") {
        scaleWidth = 2160; 
        scaleHeight = 3840; // 4K Portrait
      } else if (art.aspectRatioId === "paisagem") {
        scaleWidth = 3840; 
        scaleHeight = 2160; // 4K Landscape
      } else if (art.aspectRatioId === "retrato_classico") {
        scaleWidth = 2400;
        scaleHeight = 3200; // 3:4 High Quality
      }

      canvas.width = scaleWidth;
      canvas.height = scaleHeight;

      // Disable shadow for image drawing to prevent pixelated underglows
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      // 1. Draw base background image using professional "object-fit: cover" mathematics
      const imgRatio = img.width / img.height;
      const canvasRatio = scaleWidth / scaleHeight;
      let sWidth = img.width;
      let sHeight = img.height;
      let sx = 0;
      let sy = 0;

      if (imgRatio > canvasRatio) {
        // Image is wider than canvas ratio
        sWidth = img.height * canvasRatio;
        sHeight = img.height;
        sx = (img.width - sWidth) / 2;
        sy = 0;
      } else {
        // Image is taller than canvas ratio
        sWidth = img.width;
        sHeight = img.width / canvasRatio;
        sx = 0;
        sy = (img.height - sHeight) / 2;
      }

      // Enable extreme quality image smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Draw the fitted background onto the 4K canvas
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, scaleWidth, scaleHeight);

      // Replicate the CSS brightness(0.92) filter exactly by drawing a dark black transparency layer
      ctx.fillStyle = "rgba(0, 0, 0, 0.08)"; // 1 - 0.92 = 0.08 darkness
      ctx.fillRect(0, 0, scaleWidth, scaleHeight);

      // 2. Extract Config
      const { overlayConfig, verse } = art;

      // Calculate width of preview card to scale fonts/paddings proportionally
      let width_preview = 340;
      if (art.aspectRatioId === "quadrado") {
        width_preview = 290;
      } else if (art.aspectRatioId === "retrato") {
        width_preview = 210;
      }

      if (verse && overlayConfig.position !== "hidden") {
        // Draw matched modern gradient overlays as they appear on the web UI (entire width and full frame)
        if (overlayConfig.position === "bottom") {
          const grad = ctx.createLinearGradient(0, scaleHeight, 0, 0); // bottom to top
          grad.addColorStop(0, `rgba(0, 0, 0, ${0.90 * overlayConfig.opacity})`);
          grad.addColorStop(0.5, `rgba(0, 0, 0, ${0.45 * overlayConfig.opacity})`);
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, scaleWidth, scaleHeight);
        } else if (overlayConfig.position === "top") {
          const grad = ctx.createLinearGradient(0, 0, 0, scaleHeight); // top to bottom
          grad.addColorStop(0, `rgba(0, 0, 0, ${0.90 * overlayConfig.opacity})`);
          grad.addColorStop(0.5, `rgba(0, 0, 0, ${0.45 * overlayConfig.opacity})`);
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, scaleWidth, scaleHeight);
        } else if (overlayConfig.position === "center") {
          ctx.fillStyle = `rgba(0, 0, 0, ${0.50 * overlayConfig.opacity})`;
          ctx.fillRect(0, 0, scaleWidth, scaleHeight);
        }

        // Apply elegant decorative scalable border mimicking CSS inset perfectly
        if (overlayConfig.overlayStyle === "classic") {
          // border-2 border-amber-500/40 (rgb for amber-500 is 245, 158, 11)
          ctx.strokeStyle = "rgba(245, 158, 11, 0.4)";
          const borderInset = Math.floor((8 / width_preview) * scaleWidth); // inset-2
          const borderWidth = Math.max(1, Math.floor((2 / width_preview) * scaleWidth));
          ctx.lineWidth = borderWidth;
          ctx.strokeRect(borderInset, borderInset, scaleWidth - borderInset * 2, scaleHeight - borderInset * 2);
        } else if (overlayConfig.overlayStyle === "modern") {
          // border border-white/30
          ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
          const borderInset = Math.floor((6 / width_preview) * scaleWidth); // inset-1.5
          const borderWidth = Math.max(1, Math.floor((1 / width_preview) * scaleWidth));
          ctx.lineWidth = borderWidth;
          ctx.strokeRect(borderInset, borderInset, scaleWidth - borderInset * 2, scaleHeight - borderInset * 2);
        }

        // Setup font styles matching website custom Google Web Fonts
        let fontName = "'Cormorant Garamond', Georgia, serif"; // default
        if (overlayConfig.fontFamily === "sans") {
          fontName = "'Inter', system-ui, sans-serif";
        } else if (overlayConfig.fontFamily === "mono") {
          fontName = "'JetBrains Mono', monospace";
        } else if (overlayConfig.fontFamily === "playfair") {
          fontName = "'Cormorant Garamond', Georgia, serif"; // map to Cormorant Garamond italic to match getPreviewFontStyleClass
        }

        // Elegant style settings
        const isItalic = overlayConfig.fontFamily === "playfair";
        const fontStylePrefix = isItalic ? "italic" : "normal";
        const textWeight = overlayConfig.fontFamily === "sans" ? "500" : "400"; // Medium Weight for Elegant Cormorant/Inter presentation
        
        // Exact pixel-perfect text size calculation scaled from preview
        const fontSize_preview = Math.max(10, Math.floor(overlayConfig.textSize * 0.22));
        const textFontSize = Math.floor((fontSize_preview / width_preview) * scaleWidth);
        const verseText = `"${verse.text}"`;
        const verseReference = verse.reference.toUpperCase();

        // Configure Context Text Properties
        ctx.textAlign = "center";
        ctx.fillStyle = overlayConfig.textColor || "#FFFFFF";

        // Setup a beautiful soft high-density shadow for amazing text visibility on bright spots
        if (overlayConfig.textShadow) {
          ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
          ctx.shadowBlur = Math.max(4, Math.floor((10 / width_preview) * scaleWidth)); // 10px on screen
          ctx.shadowOffsetX = Math.max(1, Math.floor((1 / width_preview) * scaleWidth));  // 1px on screen
          ctx.shadowOffsetY = Math.max(1, Math.floor((1 / width_preview) * scaleWidth));  // 1px on screen
        } else {
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        }

        // Wrap text first into an array of lines to measure absolute height
        const getWrappedLines = (context: CanvasRenderingContext2D, textToWrap: string, maxWidth: number) => {
          const words = textToWrap.split(" ");
          let currentLine = "";
          const linesList: string[] = [];

          for (let n = 0; n < words.length; n++) {
            const testLine = currentLine + words[n] + " ";
            const metrics = context.measureText(testLine);
            if (metrics.width > maxWidth && n > 0) {
              linesList.push(currentLine.trim());
              currentLine = words[n] + " ";
            } else {
              currentLine = testLine;
            }
          }
          linesList.push(currentLine.trim());
          return linesList;
        };

        const paddingX = Math.floor((16 / width_preview) * scaleWidth); // pb-4 px-4 corresponding ratio
        const maxTextWidth = scaleWidth - paddingX * 2;
        const textLineHeight = textFontSize * 1.62; // leading-relaxed is ~1.62

        // Apply font style properties once to context for accurate wrapping measurement
        ctx.font = `${fontStylePrefix} ${textWeight} ${textFontSize}px ${fontName}`;
        
        // Compute wrapped lines and height block
        const wrappedLines = getWrappedLines(ctx, verseText, maxTextWidth);
        const refFontSize = Math.floor(textFontSize * 0.72); // match proportional reference size
        const refMargin = textFontSize * 0.55; // mt-1.5 proportional margin top
        const totalTextHeight = (wrappedLines.length - 1) * textLineHeight + refMargin + refFontSize;

        // Custom scaled paddings matching CSS pb-8 or pt-8 relative offsets (32px on screen)
        const verticalPadding = Math.floor((32 / width_preview) * scaleWidth);

        // High Design Auto-alignment Y positions matching preview rendering exactly
        let textYStart = 0;
        if (overlayConfig.position === "top") {
          textYStart = verticalPadding + textFontSize;
        } else if (overlayConfig.position === "center") {
          textYStart = (scaleHeight - totalTextHeight) / 2 + textFontSize;
        } else {
          // Bottom aligned position (pb-8)
          textYStart = scaleHeight - verticalPadding - totalTextHeight + textFontSize;
        }

        // 1. Draw each wrapped line with supreme text layout tracking
        let activeY = textYStart;
        for (let i = 0; i < wrappedLines.length; i++) {
          ctx.fillText(wrappedLines[i], scaleWidth / 2, activeY);
          if (i < wrappedLines.length - 1) {
            activeY += textLineHeight;
          }
        }

        // 2. Draw styled authorative reference
        ctx.font = `bold ${refFontSize}px 'Inter', system-ui, sans-serif`; // font-sans bold uppercase matches UI
        
        // Draw reference with slightly less shadow blur and matching gold/reference color in UI
        if (overlayConfig.textShadow) {
          ctx.shadowBlur = Math.max(2, Math.floor((4 / width_preview) * scaleWidth));
        }

        ctx.fillStyle = overlayConfig.textColor === "#FFFFFF" || !overlayConfig.textColor 
          ? "#EAB308" // exact #EAB308 golden yellow matches tailwind yellow-500 or amber-500/yellow
          : overlayConfig.textColor;

        ctx.fillText(verseReference, scaleWidth / 2, activeY + refMargin);
      }

      // 3. Export Data URL using extreme format fidelity
      const mimeType = art.format === "jpeg" ? "image/jpeg" : "image/png";
      const quality = art.format === "jpeg" ? 0.95 : undefined; // Elite JPEG quality (95%)
      const downloadUrl = canvas.toDataURL(mimeType, quality);

      // 4. Download file
      const link = document.createElement("a");
      const filename = `arte_biblica_${art.theme.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.${art.format}`;
      link.download = filename;
      link.href = downloadUrl;
      link.click();

      setDownloadSuccess(true);
      if (onDownloaded) onDownloaded();
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error("Erro durante exportador canvas:", err);
      alert("Ocorreu um erro ao converter a arte. Tente baixar sem overlays ou utilize outra resolução.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div id={`exporter-${art.id}`} className="mt-3">
      <button
        id={`btn-download-${art.id}`}
        onClick={handleDownload}
        disabled={isExporting}
        className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 shadow-md ${
          downloadSuccess
            ? "bg-green-600 text-white hover:bg-green-700"
            : "bg-amber-600 text-white hover:bg-amber-700 hover:shadow-lg active:scale-95"
        }`}
      >
        {isExporting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-amber-100" />
            <span>Processando Arte em Alta Resolução...</span>
          </>
        ) : downloadSuccess ? (
          <>
            <Check className="w-4 h-4" />
            <span>Arte Salva com Sucesso!</span>
          </>
        ) : (
          <>
            <Download className="w-4 h-4" />
            <span>Baixar Arte para Galeria ({art.format.toUpperCase()})</span>
          </>
        )}
      </button>
    </div>
  );
}
