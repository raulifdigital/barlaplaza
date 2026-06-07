import React from 'react';
import { Plus } from 'lucide-react';
import { MenuItem } from '../types';

interface MenuItemCardProps {
  key?: string;
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export default function MenuItemCard({ item, onSelect }: MenuItemCardProps) {
  // Get list of prices or standard price
  const basePrice = item.pricesByOption 
    ? Math.min(...Object.values(item.pricesByOption)) 
    : item.price;
  
  const hasOptions = !!item.pricesByOption;

  // Badge visual styles following Bento scheme
  const getBadgeStyle = (badge: string) => {
    const b = badge.toLowerCase();
    if (b.includes('picante')) return 'bg-[#FDF2F0] text-[#8C3B2E] border-[#F8D7DA]';
    if (b.includes('favorito') || b.includes('popular')) return 'bg-[#FDF6F0] text-[#D48C6F] border-[#F5E6D8]';
    if (b.includes('vegetariana')) return 'bg-[#EEF4EF] text-[#4A5D4E] border-[#D0E1D4]';
    if (b.includes('casero') || b.includes('sabor local') || b.includes('típico') || b.includes('recomendado')) {
      return 'bg-[#F1EDE9] text-[#7D756D] border-[#EAE1D6]';
    }
    return 'bg-[#FAF9F7] text-[#2D2A26] border-[#E2D6C5]';
  };

  return (
    <div 
      className="bg-white rounded-[24px] p-5 shadow-xs hover:shadow-md transition-all border border-[#FAF9F7] hover:border-[#E2D6C5] flex flex-col justify-between group active:scale-[0.99]"
      id={`item-${item.id}`}
    >
      <div>
        {/* Badges / Category Header */}
        <div className="flex justify-between items-start gap-2 mb-2">
          {item.badge ? (
            <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full border ${getBadgeStyle(item.badge)}`}>
              {item.badge}
            </span>
          ) : (
            <span className="text-[10px] text-[#7D756D] uppercase tracking-widest font-bold">
              {item.subCategory}
            </span>
          )}
          
          <span className="text-xs text-[#7D756D]/80 font-medium">
            {item.customizable && '🎒 Personalizable'}
          </span>
        </div>

        {/* Name and Description */}
        <h4 className="font-serif font-bold text-[#2D2A26] text-lg group-hover:text-[#8C3B2E] transition-colors leading-tight">
          {item.name}
        </h4>
        
        {item.description && (
          <p className="text-xs text-[#7D756D] mt-1.5 leading-relaxed">
            {item.description}
          </p>
        )}

        {/* Accompaniment description */}
        {item.accompaniment && (
          <div className="mt-2.5 bg-[#FAF9F7] rounded-xl p-2 border border-[#F0EBE4] text-[10px] text-[#7D756D] font-medium flex items-center gap-1.5">
            <span>🍟</span>
            <span>{item.accompaniment}</span>
          </div>
        )}
      </div>

      {/* Price and Add button */}
      <div className="mt-5 pt-3.5 border-t border-[#F0EBE4] flex items-center justify-between">
        <div>
          {hasOptions && (
            <span className="text-[10px] text-[#7D756D] block font-medium">Desde</span>
          )}
          <span className="text-xl font-serif font-bold text-[#2D2A26]">
            {basePrice.toFixed(2)}€
          </span>
          {hasOptions && (
            <span className="text-[10px] text-[#7D756D] font-medium ml-1">opciones</span>
          )}
        </div>

        <button
          onClick={() => onSelect(item)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#8C3B2E] hover:bg-[#a64536] active:bg-[#732f25] text-white text-xs font-bold transition-all cursor-pointer shadow-xs group-hover:scale-105"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Añadir</span>
        </button>
      </div>
    </div>
  );
}
