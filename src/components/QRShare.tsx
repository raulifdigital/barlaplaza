import React, { useState, useEffect } from 'react';
import { QrCode, Share2, Copy, Check, ExternalLink } from 'lucide-react';

export default function QRShare() {
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState('');

  useEffect(() => {
    // Get the current URL or fall back to development/production app URL
    const url = window.location.href;
    setCurrentUrl(url);
  }, []);

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=140-59-46&data=${encodeURIComponent(currentUrl || 'https://barlaplaza.sedella')}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Carta Digital - Bar La Plaza (Sedella)',
          text: 'Escanea esta carta para ver el menú digital, pedir online y usar la tarjeta de fidelización.',
          url: currentUrl,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="bg-white rounded-[24px] p-6 shadow-xs border border-[#E2D6C5] flex flex-col items-center text-center">
      <div className="w-12 h-12 rounded-full bg-[#FAF9F7] flex items-center justify-center mb-3">
        <QrCode className="w-6 h-6 text-[#8C3B2E]" />
      </div>

      <h3 className="text-lg font-serif font-bold text-[#2D2A26]">Comparte la Carta</h3>
      <p className="text-xs text-[#7D756D] mt-1 max-w-sm">
        Muestra este código QR o comparte el enlace para que otros clientes de la mesa puedan ver la carta y pedir.
      </p>

      {/* QR Display */}
      <div className="my-5 p-4 bg-[#FAF9F7] rounded-2xl border border-[#F0EBE4] flex items-center justify-center">
        <div className="bg-white p-3 rounded-xl shadow-xs">
          <img
            src={qrImageUrl}
            alt="Código QR de Bar La Plaza Sedella"
            className="w-48 h-48"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      {/* Copy and share buttons */}
      <div className="flex gap-2 w-full justify-center">
        <button
          onClick={handleCopyLink}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E2D6C5] text-xs font-bold text-[#2D2A26] bg-white hover:bg-[#FAF9F7] active:bg-[#EAE1D6] transition-all cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-600 animate-scale" />
              <span>Copiado</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-gray-550" />
              <span>Copiar Enlace</span>
            </>
          )}
        </button>

        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#8C3B2E] hover:bg-[#a64536] active:bg-[#732f25] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
        >
          <Share2 className="w-4 h-4" />
          <span>Compartir</span>
        </button>
      </div>

      <div className="mt-4 flex items-center gap-1 text-xs text-[#8C3B2E] font-bold uppercase tracking-wider">
        <span>Mesa Vinculada: Autodetectada</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </div>
    </div>
  );
}
