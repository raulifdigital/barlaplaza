import React, { useState, useEffect } from 'react';
import { Lock, Unlock, ShieldAlert, KeyRound } from 'lucide-react';

interface KitchenPasscodeGateProps {
  onAuthorize: () => void;
}

export default function KitchenPasscodeGate({ onAuthorize }: KitchenPasscodeGateProps) {
  const [pin, setPin] = useState<string>('');
  const [errorCount, setErrorCount] = useState<number>(0);
  const [isErrorShake, setIsErrorShake] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const correctCode = '2026';

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPin('');
  };

  // Submit and check PIN
  useEffect(() => {
    if (pin.length === 4) {
      if (pin === correctCode) {
        onAuthorize();
      } else {
        // Trigger shake animation and error response
        setIsErrorShake(true);
        setErrorCount(prev => prev + 1);
        const timer = setTimeout(() => {
          setIsErrorShake(false);
          setPin('');
        }, 600);
        return () => clearTimeout(timer);
      }
    }
  }, [pin, onAuthorize]);

  return (
    <div className="max-w-md mx-auto my-8 px-4 flex flex-col items-center">
      {/* CARD BODY */}
      <div className={`w-full bg-white rounded-[32px] border border-[#E2D6C5] p-8 shadow-xs text-center relative overflow-hidden transition-all duration-300 ${
        isErrorShake ? 'animate-shake border-red-500' : ''
      }`}>
        
        {/* Decorative Circle accents */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#FAF6F2] rounded-full pointer-events-none opacity-60"></div>
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-[#EEF4EF] rounded-full pointer-events-none opacity-60"></div>

        {/* Brand visual header inside card */}
        <div className="relative z-10 flex flex-col items-center mb-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all duration-500 ${
            pin.length === 4 && pin === correctCode
              ? 'bg-[#4A5D4E]/10 border border-[#4A5D4E]/30 text-[#4A5D4E]'
              : isErrorShake
                ? 'bg-red-50 border border-red-200 text-red-650 animate-pulse'
                : 'bg-[#8C3B2E]/10 border border-[#8C3B2E]/20 text-[#8C3B2E]'
          }`}>
            {pin.length === 4 && pin === correctCode ? (
              <Unlock className="w-8 h-8" />
            ) : (
              <Lock className="w-8 h-8" />
            )}
          </div>

          <h3 className="text-xl font-serif font-bold text-[#2D2A26] tracking-tight">
            Acceso a Cocina
          </h3>
          <p className="text-xs text-[#7D756D] mt-2 max-w-xs leading-relaxed font-medium">
            Sección restringida al personal del Bar La Plaza. Por favor, introduce la clave de autorización.
          </p>
        </div>

        {/* PIN DOTS DISPLAY */}
        <div className="flex justify-center gap-4.5 my-6 relative z-10">
          {[0, 1, 2, 3].map((index) => {
            const hasDigit = index < pin.length;
            return (
              <div
                key={index}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  hasDigit
                    ? 'bg-[#8C3B2E] scale-125 shadow-xs'
                    : 'border-2 border-[#E2D6C5] bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {/* Numeric inputs fallback/visual for standard keyboards */}
        <div className="mb-4 relative z-10">
          <input
            type={showPassword ? "text" : "password"}
            maxLength={4}
            value={pin}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              if (val.length <= 4) setPin(val);
            }}
            placeholder="••••"
            className="w-32 text-center text-lg font-bold letter-widest border border-[#E2D6C5] rounded-xl px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#8C3B2E] text-[#2D2A26] bg-[#FAF9F7] tracking-widest placeholder-[#7D756D]/35"
          />
          <button 
            type="button" 
            onClick={() => setShowPassword(!showPassword)}
            className="text-[10px] text-[#7D756D] block mx-auto mt-2 hover:text-[#2D2A26] font-bold uppercase tracking-wider"
          >
            {showPassword ? "Ocultar" : "Mostrar código"}
          </button>
        </div>

        {/* ERROR MESSAGE IF ANY */}
        {errorCount > 0 && (
          <div className="text-xs font-bold text-red-700 bg-red-50 border border-red-100 rounded-xl p-2.5 relative z-10 flex items-center justify-center gap-1.5 animate-fade-in">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>Código incorrecto. Inténtalo de nuevo.</span>
          </div>
        )}

        {/* TACTILE ON-SCREEN KEYPAD (Waiter-friendly for cell phones!) */}
        <div className="grid grid-cols-3 gap-3.5 mt-8 max-w-[280px] mx-auto relative z-10">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              className="w-14 h-14 rounded-full border border-[#E2D6C5] bg-[#FAF9F7] active:bg-[#EAE1D6] hover:bg-white text-[#2D2A26] text-lg font-bold flex items-center justify-center transition-all cursor-pointer shadow-xs"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="w-14 h-14 rounded-full text-[10px] font-black uppercase tracking-wider text-[#7D756D] hover:text-red-700 active:bg-red-50 flex items-center justify-center transition-all cursor-pointer"
          >
            Borrar
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="w-14 h-14 rounded-full border border-[#E2D6C5] bg-[#FAF9F7] active:bg-[#EAE1D6] hover:bg-white text-[#2D2A26] text-lg font-bold flex items-center justify-center transition-all cursor-pointer shadow-xs"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="w-14 h-14 rounded-full text-[10px] font-black uppercase tracking-wider text-[#7D756D] hover:text-[#2D2A26] active:bg-[#FAF9F7] flex items-center justify-center transition-all cursor-pointer"
          >
            Retro
          </button>
        </div>

      </div>

      <div className="mt-4 flex items-center gap-1.5 text-[10px] text-[#7D756D] uppercase font-bold tracking-widest text-center">
        <KeyRound className="w-3.5 h-3.5" />
        <span>Si eres cliente, por favor vuelve a la carta</span>
      </div>
    </div>
  );
}
