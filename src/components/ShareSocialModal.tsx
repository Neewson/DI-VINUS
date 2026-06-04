import React, { useState } from "react";
import { Share2, Copy, Check, MessageSquare, Facebook, Twitter, Send, Bookmark, Heart } from "lucide-react";
import { GeneratedArt } from "../types";

interface ShareSocialModalProps {
  art: GeneratedArt;
  onClose?: () => void;
}

export default function ShareSocialModal({ art, onClose }: ShareSocialModalProps) {
  const [copied, setCopied] = useState(false);

  const verseText = art.verse ? `"${art.verse.text}" (${art.verse.reference})` : "";
  const shareMessage = `Olha que linda essa arte sagrada que criei usando Inteligência Artificial!\n\n🔹 ${verseText}\n\nE você, quer criar suas próprias artes bíblicas de graça? Acesse o Gerador de Arte Bíblica IA! ✨🙏`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Falha ao copiar:", err);
    }
  };

  // URL Encode for deep links
  const encodedText = encodeURIComponent(shareMessage);
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://google.com")}`;

  return (
    <div id="share-modal" className="border-t border-amber-100 bg-amber-50/50 p-4 rounded-b-2xl mt-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 text-amber-900 font-semibold text-sm">
          <Share2 className="w-4 h-4 text-amber-600" />
          <span>Compartilhar nas Redes Sociais</span>
        </div>
        {onClose && (
          <button 
            onClick={onClose} 
            className="text-amber-700 hover:text-amber-900 text-xs font-semibold px-2 py-1 rounded bg-amber-100/50 hover:bg-amber-100 transition"
          >
            Fechar
          </button>
        )}
      </div>

      <p className="text-stone-600 text-xs mb-3">
        Sua arte está pronta! Escolha uma rede ou copie o versículo formatado para colar na legenda do Instagram ou TikTok.
      </p>

      {/* Sharing Grid */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        <a
          id="share-whatsapp"
          href={whatsappUrl}
          target="_blank"
          referrerPolicy="no-referrer"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center p-2 rounded-xl bg-green-50 hover:bg-green-100 border border-green-200 transition text-green-700"
        >
          <MessageSquare className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">WhatsApp</span>
        </a>

        <a
          id="share-twitter"
          href={twitterUrl}
          target="_blank"
          referrerPolicy="no-referrer"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center p-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 transition text-sky-700"
        >
          <Twitter className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">Twitter / X</span>
        </a>

        <a
          id="share-fb"
          href={facebookUrl}
          target="_blank"
          referrerPolicy="no-referrer"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center p-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 transition text-blue-700"
        >
          <Facebook className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">Facebook</span>
        </a>

        <button
          id="share-copy-custom"
          onClick={handleCopyLink}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition border text-amber-700 ${
            copied
              ? "bg-green-50 border-green-300 text-green-700"
              : "bg-amber-100/50 hover:bg-amber-150 border-amber-200"
          }`}
        >
          {copied ? <Check className="w-5 h-5 mb-1 text-green-600" /> : <Copy className="w-5 h-5 mb-1" />}
          <span className="text-[10px] font-medium">{copied ? "Copiado!" : "Copiar Texto"}</span>
        </button>
      </div>

      <div className="bg-amber-100/30 p-2.5 rounded-lg border border-amber-200/50">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-bold text-amber-800 tracking-wider uppercase">Sugestão de Legenda (Cópia Direta):</span>
          <span className="text-[9px] text-stone-500 font-mono">Pronto para Instagram/TikTok</span>
        </div>
        <p className="text-[11px] text-stone-700 italic line-clamp-2">
          {shareMessage}
        </p>
      </div>
    </div>
  );
}
