import React, { useState, useEffect } from 'react';
import { Award, Plus, Trash2, CheckCircle, Beer, Sparkles, Gift } from 'lucide-react';
import { LoyaltyCard } from '../types';

export default function LoyaltyCardComponent() {
  const [loyalty, setLoyalty] = useState<LoyaltyCard>({
    id: '',
    clientName: 'Cliente Local',
    stampsCount: 0,
    completedCardsCount: 0,
    history: []
  });

  const [clientInputName, setClientInputName] = useState('');
  const [showConfig, setShowConfig] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('bar_la_plaza_loyalty');
    if (stored) {
      try {
        setLoyalty(JSON.parse(stored));
      } catch (e) {
        initializeCard();
      }
    } else {
      initializeCard();
    }
  }, []);

  const initializeCard = () => {
    const initial: LoyaltyCard = {
      id: Math.random().toString(36).substr(2, 9),
      clientName: 'Cliente La Plaza',
      stampsCount: 2, // Start with 2 free stamps as welcoming gift! Beautiful UX touch.
      completedCardsCount: 0,
      history: [
        { date: new Date().toLocaleDateString('es-ES'), stampsAdded: 2, reason: 'Regalo de Bienvenida' }
      ]
    };
    setLoyalty(initial);
    localStorage.setItem('bar_la_plaza_loyalty', JSON.stringify(initial));
    setClientInputName(initial.clientName);
  };

  const saveCardStat = (updated: LoyaltyCard) => {
    setLoyalty(updated);
    localStorage.setItem('bar_la_plaza_loyalty', JSON.stringify(updated));
  };

  const updateClientName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientInputName.trim()) return;
    const updated = {
      ...loyalty,
      clientName: clientInputName.trim()
    };
    saveCardStat(updated);
    setShowConfig(false);
  };

  const addStamp = () => {
    let rawCount = loyalty.stampsCount + 1;
    let completedInc = 0;
    let newCount = rawCount;

    if (rawCount >= 10) {
      completedInc = 1;
      newCount = 0;
    }

    const newHistory = [
      {
        date: new Date().toLocaleDateString('es-ES'),
        stampsAdded: 1,
        reason: completedInc > 0 ? '¡Tarjeta Completada!' : 'Sello acumulado por pedido'
      },
      ...loyalty.history
    ];

    const updated: LoyaltyCard = {
      ...loyalty,
      stampsCount: newCount,
      completedCardsCount: loyalty.completedCardsCount + completedInc,
      history: newHistory.slice(0, 5) // Keep last 5 actions
    };

    saveCardStat(updated);
  };

  const resetCard = () => {
    if (window.confirm('¿Seguro que quieres reiniciar tu tarjeta de puntos?')) {
      initializeCard();
    }
  };

  const claimReward = () => {
    if (loyalty.completedCardsCount <= 0) return;

    const newHistory = [
      {
        date: new Date().toLocaleDateString('es-ES'),
        stampsAdded: 0,
        reason: 'Premio Canjeado: Bebida/Tapa Gratis'
      },
      ...loyalty.history
    ];

    const updated: LoyaltyCard = {
      ...loyalty,
      completedCardsCount: loyalty.completedCardsCount - 1,
      history: newHistory.slice(0, 5)
    };

    saveCardStat(updated);
    alert('¡Felicidades! Disfruta de tu tapa o bebida gratuita de cortesía de Patry.');
  };

  // Stamp Icons list to make them adorable and premium
  const stampIcons = [
    '🍕', '🍺', '☕', '🍔', '🍟', '🍷', '🥖', '🦐', '🍕', '🎉'
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* CARD BODY */}
      <div className="relative overflow-hidden bg-[#4A5D4E] text-[#FAF9F7] rounded-[32px] p-6 shadow-lg border border-[#E2D6C5]/20">
        
        {/* Subtle decorative circles as in template design */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#5A6F5E] rounded-full opacity-50 pointer-events-none"></div>

        <div className="flex justify-between items-start z-10 relative">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 bg-[#D48C6F] rounded-full inline-block animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest text-[#EBE6E0] font-sans font-bold">
                Club La Plaza
              </span>
            </div>
            <h4 className="text-2xl font-bold font-serif italic tracking-tight text-[#FAF9F7]">
              Tu Tarjeta de Fidelidad
            </h4>
          </div>
          <div className="flex items-center gap-1.5 bg-[#EBE6E0] text-[#4A5D4E] px-3 py-1 rounded-full text-xs font-black shadow-xs">
            <Award className="w-3.5 h-3.5" />
            <span>{loyalty.clientName}</span>
          </div>
        </div>

        {/* 10 STAMPS GRID */}
        <div className="mt-6 mb-4 z-10 relative">
          <p className="text-xs text-[#FAF9F7]/80 font-medium mb-3">
            Sellos acumulados: <span className="text-[#D48C6F] font-bold text-sm tracking-wide">{loyalty.stampsCount} de 10</span>
          </p>
          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 10 }).map((_, index) => {
              const isStamped = index < loyalty.stampsCount;
              const isPromo = index === 9; // 10th stamp is promo
              return (
                <div
                  key={index}
                  className={`w-full aspect-square rounded-full flex items-center justify-center text-lg transition-all duration-300 relative ${
                    isStamped
                      ? 'bg-[#EBE6E0] text-[#4A5D4E] font-bold shadow-md scale-105 border-0'
                      : isPromo
                        ? 'border-2 border-dashed border-[#D48C6F] text-[#D48C6F] font-bold bg-[#4A5D4E]/40'
                        : 'border border-dashed border-[#718575] text-[#FAF9F7]/40 text-xs font-semibold bg-[#4A5D4E]/30'
                  }`}
                >
                  {isStamped ? (
                    <span className="animate-scale">{stampIcons[index]}</span>
                  ) : isPromo ? (
                    <span className="text-xs">🎁</span>
                  ) : (
                    <span>{index + 1}</span>
                  )}

                  {/* Stamp Ring effect */}
                  {isStamped && (
                    <div className="absolute inset-0 bg-transparent rounded-full border-2 border-white/20 animate-ping opacity-20 pointer-events-none" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Completed Cards count */}
        {loyalty.completedCardsCount > 0 && (
          <div className="bg-[#D48C6F]/20 border border-[#D48C6F]/40 rounded-2xl p-3.5 mt-4 flex items-center justify-between z-10 relative">
            <div className="flex items-center gap-2.5">
              <Gift className="w-5 h-5 text-[#D48C6F] animate-bounce" />
              <div>
                <p className="text-xs font-bold text-[#EBE6E0]">¡Tienes {loyalty.completedCardsCount} ración/bebida gratis!</p>
                <p className="text-[10px] text-[#EBE6E0]/70">Pídela al camarero mostrando esta pantalla.</p>
              </div>
            </div>
            <button
              onClick={claimReward}
              className="px-3 py-1.5 bg-[#FAF9F7] hover:bg-[#EBE6E0] text-[#4A5D4E] rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              Canjear
            </button>
          </div>
        )}

        {/* Footer info inside card */}
        <div className="mt-5 pt-4 border-t border-[#718575]/30 flex justify-between items-center text-[10px] text-[#EBE6E0]/80 z-10 relative">
          <span>SOCIO ID: {loyalty.id.toUpperCase()}</span>
          <span className="font-bold text-[#D48C6F] uppercase tracking-wider text-[9px]">Siguiente premio: Tapa gratis tras completar</span>
        </div>
      </div>

      {/* HOW IT WORKS DESCRIPTION & DEMO TOOL */}
      <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-6 shadow-xs">
        <h4 className="text-sm font-bold text-[#2D2A26] font-serif flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#8C3B2E]" />
          Club La Plaza • ¿Cómo funciona?
        </h4>
        <ul className="text-xs text-[#7D756D] mt-3 space-y-2 list-disc pl-4 leading-relaxed">
          <li>Por cada orden realizada a través de esta carta digital, recibes automáticamente <strong>1 Sello de Regalo 🎁</strong>.</li>
          <li>¡El bar te obsequia con <strong>2 sellos gratis</strong> al activar tu tarjeta por primera vez!</li>
          <li>Al completar los <strong>10 sellos</strong>, la tarjeta se reinicia y te otorga automáticamente 1 Premio de <strong>tapa o bebida totalmente gratis</strong>.</li>
          <li>Los datos están guardados en este dispositivo, por lo que nunca los perderás al escanear de nuevo el QR de la mesa.</li>
        </ul>

        {/* CONTROLS (Demo purposes so they can see and enjoy stamps adding up immediately) */}
        <div className="mt-6 pt-4 border-t border-[#F0EBE4] flex flex-wrap gap-2.5 justify-between items-center">
          <div className="text-[11px] text-[#7D756D] font-bold uppercase tracking-wider">Zona del Camarero (Demo):</div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="px-3 py-1.5 rounded-full text-xs font-bold border border-[#E2D6C5] text-[#2D2A26] bg-white hover:bg-[#FAF9F7] active:bg-[#EAE1D6] cursor-pointer transition-all"
            >
              Cambiar Nombre
            </button>
            <button
              onClick={addStamp}
              className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold bg-[#8C3B2E] hover:bg-[#a64536] text-white cursor-pointer active:scale-95 transition-transform"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir Sello</span>
            </button>
            <button
              onClick={resetCard}
              title="Reiniciar tarjeta"
              className="p-1.5 rounded-full text-red-600 hover:bg-red-55 cursor-pointer active:scale-95 transition-transform border border-red-100 bg-red-50/50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Change Name edit section */}
        {showConfig && (
          <form onSubmit={updateClientName} className="mt-3 p-3 bg-white rounded-2xl border border-[#E2D6C5] flex gap-2 animate-slide-down">
            <input
              type="text"
              value={clientInputName}
              onChange={(e) => setClientInputName(e.target.value)}
              className="flex-1 px-3 py-2 border border-[#E2D6C5] rounded-xl text-xs font-medium focus:outline-hidden focus:ring-1 focus:ring-[#8C3B2E] text-[#2D2A26]"
              placeholder="Escribe tu nombre de cliente"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#2D2A26] text-white text-xs font-bold rounded-xl hover:bg-[#1E1C1A]"
            >
              Guardar
            </button>
          </form>
        )}
      </div>

      {/* LOYALTY HISTORY */}
      {loyalty.history.length > 0 && (
        <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-5">
          <h5 className="text-xs font-bold text-[#2D2A26] uppercase tracking-wider mb-3">Historial Reciente</h5>
          <div className="space-y-2">
            {loyalty.history.map((h, i) => (
              <div key={i} className="flex justify-between items-center text-xs pb-2 border-b border-[#F0EBE4] last:border-0 last:pb-0">
                <div className="flex flex-col">
                  <span className="font-semibold text-[#2D2A26]">{h.reason}</span>
                  <span className="text-[10px] text-[#7D756D]">{h.date}</span>
                </div>
                <div className="flex items-center text-[#D48C6F] font-bold gap-0.5">
                  {h.stampsAdded > 0 ? `+${h.stampsAdded} sello(s)` : 'Canjeado'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
