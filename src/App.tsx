import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, 
  X, 
  Plus, 
  Minus, 
  MapPin, 
  User, 
  CheckCircle, 
  MessageCircle, 
  QrCode, 
  Award, 
  ChefHat, 
  Heart, 
  Search, 
  Sparkles,
  UtensilsCrossed,
  Info
} from 'lucide-react';

import { MENU_ITEMS, TABLES } from './data';
import { MenuItem, OrderItem, Order } from './types';

// Import sub-components
import QRShare from './components/QRShare';
import LoyaltyCardComponent from './components/LoyaltyCardComponent';
import WaiterPanel from './components/WaiterPanel';
import MenuItemCard from './components/MenuItemCard';
import KitchenPasscodeGate from './components/KitchenPasscodeGate';

export default function App() {
  // Navigation active view state
  const [activeScreen, setActiveScreen] = useState<'menu' | 'loyalty' | 'qr' | 'waiter'>('menu');
  
  // Kitchen authorization state (Passcode: 2026)
  const [isKitchenAuthorized, setIsKitchenAuthorized] = useState(() => 
    localStorage.getItem('kitchen_authorized_2026') === 'true'
  );

  const handleAuthorizeKitchen = () => {
    localStorage.setItem('kitchen_authorized_2026', 'true');
    setIsKitchenAuthorized(true);
  };

  const handleLockKitchen = () => {
    localStorage.removeItem('kitchen_authorized_2026');
    setIsKitchenAuthorized(false);
  };
  
  // Menu filter States
  const [activeTab, setActiveTab] = useState<'all' | 'pizza' | 'cocina' | 'bebidas' | 'desayuno_cafe'>('all');
  const [subFilter, setSubFilter] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart state
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [showCartPanel, setShowCartPanel] = useState(false);
  // Load initial table number from URL parameter if present or default
  const [tableNumber, setTableNumber] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const m = params.get('mesa') || params.get('table');
    return m ? decodeURIComponent(m) : 'Terraza 1';
  });

  // Synchronize table parameter in URL address bar
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('mesa') !== tableNumber) {
        url.searchParams.set('mesa', tableNumber);
        window.history.replaceState({}, '', url.toString());
      }
    } catch (e) {
      console.warn('Could not update URL parameter:', e);
    }
  }, [tableNumber]);

  const [clientName, setClientName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  // Dialog customization modal state
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [customizeOption, setCustomizeOption] = useState<string>(''); // e.g. "Media ración"
  const [customizeExtras, setCustomizeExtras] = useState<string[]>([]);
  const [customizeNotes, setCustomizeNotes] = useState('');

  // Submit states
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  // Load client name from loyalty card if it exists
  useEffect(() => {
    const stored = localStorage.getItem('bar_la_plaza_loyalty');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.clientName && parsed.clientName !== 'Cliente Local' && parsed.clientName !== 'Cliente La Plaza') {
          setClientName(parsed.clientName);
        }
      } catch (e) {}
    }
  }, []);

  // Filter menu items based on tabs, search and sub-filters
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter(item => {
      // Search matching
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description?.toLowerCase().includes(query) || false;
        const matchesSub = item.subCategory?.toLowerCase().includes(query) || false;
        if (!matchesName && !matchesDesc && !matchesSub) return false;
      }

      // Tab category matching
      if (activeTab !== 'all' && item.category !== activeTab) return false;

      // Sub-category matching (for cocinas of Patry)
      if (activeTab === 'cocina' && subFilter !== 'todos') {
        const sub = item.subCategory?.toLowerCase() || '';
        if (subFilter === 'tapas' && !sub.includes('tapillas') && !sub.includes('entradas')) return false;
        if (subFilter === 'burgers' && !sub.includes('hamburguesas') && !sub.includes('camperos')) return false;
        if (subFilter === 'pinchos' && !sub.includes('pinchitos') && !sub.includes('prensaitos')) return false;
        if (subFilter === 'raciones' && !sub.includes('filetillos')) return false;
        if (subFilter === 'fritos' && !sub.includes('fritoleo') && !sub.includes('patatas')) return false;
      }

      return true;
    });
  }, [activeTab, subFilter, searchQuery]);

  // Set default option on item detail change
  useEffect(() => {
    if (selectedItem) {
      if (selectedItem.pricesByOption) {
        setCustomizeOption(Object.keys(selectedItem.pricesByOption)[0]);
      } else {
        setCustomizeOption('');
      }
      setCustomizeExtras([]);
      setCustomizeNotes('');
    }
  }, [selectedItem]);

  // Calculate Subtotal and quantities
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Add Item handler
  const handleOpenItemDetail = (item: MenuItem) => {
    setSelectedItem(item);
  };

  const handleAddExtraToggle = (extraName: string) => {
    setCustomizeExtras(prev => 
      prev.includes(extraName) 
        ? prev.filter(e => e !== extraName) 
        : [...prev, extraName]
    );
  };

  const handleConfirmAddToCart = () => {
    if (!selectedItem) return;

    let itemPrice = selectedItem.price;
    let optionLabel = '';

    // If options exist
    if (selectedItem.pricesByOption && customizeOption) {
      itemPrice = selectedItem.pricesByOption[customizeOption];
      optionLabel = customizeOption;
    }

    // Extras addition
    let extraCosts = 0;
    const itemExtrasLabels: string[] = [];
    
    if (customizeExtras.length > 0) {
      customizeExtras.forEach(ext => {
        if (ext === 'Ingrediente extra') {
          extraCosts += 0.50;
          itemExtrasLabels.push('Ingrediente extra (+0.50€)');
        }
        if (ext === 'Salsa extra') {
          extraCosts += 0.30;
          itemExtrasLabels.push('Salsa extra (+0.30€)');
        }
        if (ext === 'Para llevar') {
          extraCosts += 0.20;
          itemExtrasLabels.push('Llevar vaso (+0.20€)');
        }
        if (ext === 'Con Red bull') {
          extraCosts += 1.00;
          itemExtrasLabels.push('Con Red bull (+1.00€)');
        }
      });
    }

    const finalPrice = itemPrice + extraCosts;

    // Check if identical item already in cart
    const existingIndex = cart.findIndex(item => 
      item.menuItemId === selectedItem.id && 
      item.selectedOption === optionLabel &&
      JSON.stringify(item.extras) === JSON.stringify(itemExtrasLabels) &&
      item.notes === customizeNotes
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      const newItem: OrderItem = {
        id: Math.random().toString(36).substr(2, 9),
        menuItemId: selectedItem.id,
        name: selectedItem.name,
        category: selectedItem.category,
        price: parseFloat(finalPrice.toFixed(2)),
        quantity: 1,
        selectedOption: optionLabel || undefined,
        extras: itemExtrasLabels.length > 0 ? itemExtrasLabels : undefined,
        notes: customizeNotes.trim() || undefined
      };
      setCart([...cart, newItem]);
    }

    setSelectedItem(null);
  };

  const handleUpdateItemQty = (id: string, delta: number) => {
    const updated = cart.map(item => {
      if (item.id === id) {
        const nextQty = item.quantity + delta;
        return nextQty > 0 ? { ...item, quantity: nextQty } : null;
      }
      return item;
    }).filter(Boolean) as OrderItem[];
    setCart(updated);
  };

  // Submit Order to backend API
  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setSubmittingOrder(true);

    const orderPayload = {
      items: cart,
      tableNumber,
      clientName: clientName.trim() || 'Cliente Anónimo',
      notes: orderNotes.trim()
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      });

      if (res.ok) {
        const newOrder = await res.json();
        setSubmittedOrder(newOrder);

        // Add 1 stamp to loyalty card in localStorage automatically!
        const loyaltyStore = localStorage.getItem('bar_la_plaza_loyalty');
        if (loyaltyStore) {
          try {
            const cardObj = JSON.parse(loyaltyStore);
            let rawCount = cardObj.stampsCount + 1;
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
                reason: completedInc > 0 ? '¡Sello por pedido (Tarjeta Completada!)' : 'Sello acumulado por pedido'
              },
              ...cardObj.history
            ];

            const updatedCard = {
              ...cardObj,
              stampsCount: newCount,
              completedCardsCount: cardObj.completedCardsCount + completedInc,
              history: newHistory.slice(0, 5)
            };

            localStorage.setItem('bar_la_plaza_loyalty', JSON.stringify(updatedCard));
          } catch (err) {}
        }

        // Clear cart
        setCart([]);
        setOrderNotes('');
        setShowCartPanel(false);
      } else {
        const err = await res.json();
        alert(`Error al realizar pedido: ${err.error || 'Intente de nuevo'}`);
      }
    } catch (e) {
      alert('Error de conexión local. No se pudo conectar con el terminal del bar.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  // WhatsApp formatted string generator
  const getWhatsAppLink = () => {
    if (!submittedOrder) return '#';
    
    let text = `👨‍🍳 *BAR LA PLAZA (SEDELLA) - NUEVO PEDIDO*\n`;
    text += `==================================\n`;
    text += `📍 *Mesa:* ${submittedOrder.tableNumber}\n`;
    text += `👤 *Cliente:* ${submittedOrder.clientName}\n`;
    text += `🔢 *Orden:* #${submittedOrder.orderNumber}\n`;
    text += `📅 *Hora:* ${new Date(submittedOrder.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}\n\n`;
    
    text += `*PRODUCTOS:*\n`;
    submittedOrder.items.forEach(item => {
      text += `• *x${item.quantity} ${item.name}*`;
      if (item.selectedOption) text += ` (${item.selectedOption})`;
      text += ` - ${(item.price * item.quantity).toFixed(2)}€\n`;
      if (item.extras && item.extras.length > 0) {
        text += `   _Extras:_ ${item.extras.join(', ')}\n`;
      }
      if (item.notes) {
        text += `   _Notas de cocina:_ "${item.notes}"\n`;
      }
    });

    if (submittedOrder.notes) {
      text += `\n✍️ *Indicaciones generales:* "${submittedOrder.notes}"\n`;
    }
    
    text += `\n----------------------------------\n`;
    text += `💰 *TOTAL A PAGAR:* *${submittedOrder.total.toFixed(2)}€*\n`;
    text += `🎁 _¡Sello acumulado en tu tarjeta digital!_`;

    return `https://wa.me/34600000000?text=${encodeURIComponent(text)}`; // 34600000000 is high-level placeholder for Bar Plaza owner
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#2D2A26] font-sans selection:bg-[#FDF2F0] selection:text-[#8C3B2E]">
      
      {/* BRAND HEADER BANNER */}
      <header className="bg-[#8C3B2E] text-[#FAF9F7] relative overflow-hidden">
        {/* Subtle patterned graphics */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
        <div className="absolute bottom-0 inset-x-0 h-4 bg-[radial-gradient(ellipse_at_bottom,rgba(255,255,255,0.1),transparent)] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-5 py-8 relative z-10 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-[#FAF9F7]/10 border border-white/20 flex items-center justify-center mb-3.5 shadow-inner">
            <UtensilsCrossed className="w-8 h-8 text-[#D48C6F]" />
          </div>

          <h1 className="text-4xl md:text-5xl font-black font-serif tracking-tight text-white mb-1.5 drop-shadow-sm leading-none">
            Bar La Plaza
          </h1>
          <p className="text-xs uppercase tracking-widest text-[#D48C6F] font-mono font-bold">
            Sedella • España
          </p>
          
          <p className="text-xs text-[#FAF9F7]/85 max-w-sm mt-3 leading-relaxed">
            La cocina casera de Patry & Pizzas Ariza. Escanea, pide al camarero desde tu mesa y acumula tus sellos de regalo.
          </p>

          {/* SATELLITE QUICK INFO TABS */}
          <div className="mt-5 flex flex-wrap gap-2.5 justify-center text-xs text-[#EBE6E0] font-medium bg-black/10 p-2 rounded-2xl border border-white/5">
            <span className="px-2.5 py-1 bg-white/5 rounded-lg flex items-center gap-1">
              🕒 Almuerzos & Cenas
            </span>
            <span className="px-2.5 py-1 bg-white/5 rounded-lg flex items-center gap-1">
              📍 Plaza de Sedella
            </span>
            <span className={`px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold border transition-all ${
              tableNumber === 'Para Llevar'
                ? 'bg-white/10 text-[#D48C6F] border-[#D48C6F]/20'
                : 'bg-white/15 text-emerald-300 border-emerald-500/30 animate-pulse'
            }`}>
              📍 Mesa Activa: {tableNumber}
            </span>
          </div>
        </div>
      </header>

      {/* COMPACT FLOATING NAVIGATION BAR */}
      <nav className="sticky top-0 bg-[#FAF9F7]/95 backdrop-blur-md shadow-xs border-b border-[#E2D6C5] z-40 transition-all">
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex justify-between items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => { setActiveScreen('menu'); setSubmittedOrder(null); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeScreen === 'menu'
                ? 'bg-[#8C3B2E] text-white shadow-xs'
                : 'text-[#7D756D] hover:text-[#2D2A26] hover:bg-[#EAE1D6]/40'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            <span>📖 Carta del Bar</span>
          </button>

          <button
            onClick={() => { setActiveScreen('loyalty'); setSubmittedOrder(null); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeScreen === 'loyalty'
                ? 'bg-[#4A5D4E] text-white shadow-xs'
                : 'text-[#7D756D] hover:text-[#2D2A26] hover:bg-[#EAE1D6]/40'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>🎁 Tarjeta Club</span>
          </button>

          <button
            onClick={() => { setActiveScreen('qr'); setSubmittedOrder(null); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeScreen === 'qr'
                ? 'bg-[#D48C6F] text-white shadow-xs'
                : 'text-[#7D756D] hover:text-[#2D2A26] hover:bg-[#EAE1D6]/40'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>📱 Enlace QR</span>
          </button>

          <div className="h-6 w-[1px] bg-[#E2D6C5] self-center mx-1 flex-shrink-0" />

          <button
            onClick={() => { setActiveScreen('waiter'); setSubmittedOrder(null); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeScreen === 'waiter'
                ? 'bg-[#2D2A26] text-white shadow-xs'
                : 'text-[#7D756D] hover:text-[#2D2A26] hover:bg-[#EAE1D6]/40'
            }`}
          >
            <span>👨‍🍳 Cocina</span>
          </button>
        </div>
      </nav>

      {/* CORE WRAPPER */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-28">
        
        {/* VIEW 1: DIGITAL MENU CARD */}
        {activeScreen === 'menu' && !submittedOrder && (
          <div className="space-y-6">
            
            {/* Search and fast filtering toolbar */}
            <div className="flex bg-white rounded-full border border-[#E2D6C5] p-2 shadow-xs items-center">
              <Search className="w-4 h-4 text-[#7D756D] ml-2 flex-shrink-0" />
              <input
                type="text"
                placeholder="Buscar pizzas, camperos, raciones, bebidas, café..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent px-3 py-1.5 text-xs font-bold focus:outline-hidden text-[#2D2A26] placeholder-[#7D756D]/60"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="p-1 px-3 text-[#8C3B2E] hover:text-[#732f25] text-xs font-bold mr-2 whitespace-nowrap bg-[#FDF2F0] rounded-full"
                >
                  Limpiar
                </button>
              )}
            </div>

            {/* PRIMARY CATEGORY PILLS */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs font-bold">
              <button
                onClick={() => { setActiveTab('all'); setSubFilter('todos'); }}
                className={`px-4.5 py-2.5 rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                    : 'bg-white text-[#7D756D] border-[#E2D6C5] hover:bg-[#FAF9F7]'
                }`}
              >
                🍽️ Todo el Menú
              </button>

              <button
                onClick={() => { setActiveTab('pizza'); setSubFilter('todos'); }}
                className={`px-4.5 py-2.5 rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === 'pizza'
                    ? 'bg-[#8C3B2E] text-white border-[#8C3B2E]'
                    : 'bg-white text-[#7D756D] border-[#E2D6C5] hover:bg-[#FAF9F7]'
                }`}
              >
                🍕 Pizzas Ariza
              </button>

              <button
                onClick={() => { setActiveTab('cocina'); setSubFilter('todos'); }}
                className={`px-4.5 py-2.5 rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === 'cocina'
                    ? 'bg-[#4A5D4E] text-white border-[#4A5D4E]'
                    : 'bg-white text-[#7D756D] border-[#E2D6C5] hover:bg-[#FAF9F7]'
                }`}
              >
                🍳 Cocina de Patry
              </button>

              <button
                onClick={() => { setActiveTab('bebidas'); setSubFilter('todos'); }}
                className={`px-4.5 py-2.5 rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === 'bebidas'
                    ? 'bg-[#D48C6F] text-white border-[#D48C6F]'
                    : 'bg-white text-[#7D756D] border-[#E2D6C5] hover:bg-[#FAF9F7]'
                }`}
              >
                🍺 Bebidas
              </button>

              <button
                onClick={() => { setActiveTab('desayuno_cafe'); setSubFilter('todos'); }}
                className={`px-4.5 py-2.5 rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === 'desayuno_cafe'
                    ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                    : 'bg-white text-[#7D756D] border-[#E2D6C5] hover:bg-[#FAF9F7]'
                }`}
              >
                ☕ Desayunos & Café
              </button>
            </div>

            {/* LEVEL 2 SUBFILTERS FOR COCINA DE PATRY */}
            {activeTab === 'cocina' && (
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px] font-bold bg-[#FAF6F0] p-1.5 rounded-full border border-[#F5E6D8]">
                <span className="text-[10px] uppercase font-bold text-[#733F2E] px-2.5 py-1.5 rounded-full select-none self-center">Filtrar:</span>
                {[
                  { id: 'todos', label: '🍳 Todo cocina' },
                  { id: 'tapas', label: '🍢 Tapillas / Entradas' },
                  { id: 'burgers', label: '🍔 Burgers & Camperos' },
                  { id: 'pinchos', label: '🥖 Pinchos & Prensaitos' },
                  { id: 'raciones', label: '🥓 Raciones Filetillos' },
                  { id: 'fritos', label: '🍟 Patatas & Fritos' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSubFilter(item.id)}
                    className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer ${
                      subFilter === item.id
                        ? 'bg-[#4A5D4E] text-white font-bold shadow-xs'
                        : 'text-[#7D756D] hover:text-[#2D2A26] hover:bg-[#EEF4EF]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {/* SECTIONS LAYOUT */}
            <div className="space-y-8">
              {filteredItems.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-12 text-center text-[#7D756D]">
                  <span className="text-3xl block mb-2">🍽️</span>
                  <p className="text-sm font-semibold">No se encontraron productos similares</p>
                  <button 
                    onClick={() => { setSearchQuery(''); setActiveTab('all'); setSubFilter('todos'); }}
                    className="mt-3 px-3 py-1.5 text-xs text-[#8C3B2E] font-bold bg-[#FDF2F0] rounded-full hover:bg-[#fbdad3]"
                  >
                    Ver Todo el Menú
                  </button>
                </div>
              ) : (
                // Group by subcategory
                (Object.entries(
                  filteredItems.reduce((acc, item) => {
                    const subcat = item.subCategory || 'Otros';
                    if (!acc[subcat]) acc[subcat] = [];
                    acc[subcat].push(item);
                    return acc;
                    {/* ... */}
                  }, {} as { [key: string]: MenuItem[] })
                ) as [string, MenuItem[]][]).map(([subcat, items]) => (
                  <div key={subcat} className="space-y-4">
                    {/* Subcategory title banner */}
                    <div className="border-b border-[#E2D6C5] pb-2 flex justify-between items-baseline">
                      <h3 className="text-lg font-black text-[#2D2A26] font-serif flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-[#8C3B2E] rounded-full" />
                        {subcat}
                      </h3>
                      <span className="text-xs text-[#7D756D] font-bold">{items.length} productos</span>
                    </div>

                    {/* Grid wrapper */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {items.map(item => (
                        <MenuItemCard 
                          key={item.id} 
                          item={item} 
                          onSelect={handleOpenItemDetail} 
                        />
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: LOYALTY CARD VIEW */}
        {activeScreen === 'loyalty' && !submittedOrder && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold font-serif text-[#2D2A26]">Tu Tarjeta de Puntos</h3>
            <p className="text-sm text-[#7D756D] -mt-4 font-medium">
              Cada pedido te recompensa con sellos virtuales para disfrutar de comida gratis.
            </p>
            <LoyaltyCardComponent />
          </div>
        )}

        {/* VIEW 3: QR SHARING VIEW (Mesa & QR de Consumo) */}
        {activeScreen === 'qr' && !submittedOrder && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold font-serif text-[#2D2A26] flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#8C3B2E]" />
              <span>Consumos & Código QR</span>
            </h3>
            <p className="text-sm text-[#7D756D] -mt-4 font-medium">
              Consulta el estado de tu cuenta de mesa en tiempo real o genera códigos QR nativos para otros teléfonos.
            </p>
            <QRShare currentTable={tableNumber} onTableChange={setTableNumber} />
          </div>
        )}

        {/* VIEW 4: WAITER PANEL VIEW */}
        {activeScreen === 'waiter' && !submittedOrder && (
          isKitchenAuthorized ? (
            <WaiterPanel onLock={handleLockKitchen} />
          ) : (
            <KitchenPasscodeGate onAuthorize={handleAuthorizeKitchen} />
          )
        )}

        {/* SUBMITTED SUCCESS VIEW */}
        {submittedOrder && (
          <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-6 md:p-8 text-center max-w-lg mx-auto shadow-xs animate-scale">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100">
              <CheckCircle className="w-10 h-10 animate-scale" />
            </div>

            <h2 className="text-2xl font-black text-[#2D2A26] font-serif leading-tight">
              ¡Pedido Enviado a Cocina!
            </h2>
            <p className="text-sm text-[#7D756D] mt-2.5 font-medium">
              Hemos registrado tu orden en la pantalla del bar correctamente con el identificador{' '}
              <strong className="text-[#2D2A26] font-mono">#{submittedOrder.orderNumber}</strong>.
            </p>

            <div className="bg-[#FAF6F2] rounded-[16px] p-4 my-5 border border-[#F5E6D8] text-left space-y-3.5">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-[#F5E6D8] text-[#733F2E] font-bold">
                <span>MESA: {submittedOrder.tableNumber}</span>
                <span>TOTAL: {submittedOrder.total.toFixed(2)}€</span>
              </div>
              <div className="space-y-2 text-xs text-[#2D2A26]">
                {submittedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="font-bold text-[#2D2A26]">x{it.quantity} {it.name}</span>
                    <span className="text-[#7D756D] font-bold">{(it.price * it.quantity).toFixed(2)}€</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Informational alert */}
            <div className="text-xs text-[#42221A] bg-[#FAF1EE] rounded-xl p-3 border border-[#F3DDDB] flex gap-2.5 items-start text-left mb-6 font-semibold leading-relaxed">
              <Info className="w-4 h-4 text-[#8C3B2E] flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#8C3B2E] mb-0.5">¡Beneficio de Cliente!</strong>
                Hemos añadido automáticamente <strong>1 Sello de Regalo 🎁</strong> a tu tarjeta digital. Puedes verificarlo en la pestaña "Tarjeta Club".
              </div>
            </div>

            {/* CALL TO ACTIONS */}
            <div className="space-y-3">
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3.5 bg-emerald-650 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-full text-sm font-bold shadow-xs transition-all cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Enviar Duplicado por WhatsApp</span>
              </a>

              <button
                onClick={() => { setSubmittedOrder(null); setActiveScreen('menu'); }}
                className="w-full py-3 text-sm font-bold text-[#7D756D] hover:text-[#2D2A26] hover:bg-[#FAF9F7] rounded-full transition-all cursor-pointer border border-[#E2D6C5]"
              >
                Volver a la Carta del Bar
              </button>
            </div>
          </div>
        )}

      </main>

      {/* FLOATING CART STICKY WIDGET */}
      {cart.length > 0 && activeScreen === 'menu' && !submittedOrder && (
        <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#E2D6C5] py-3.5 px-4 shadow-md z-30 transition-all">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] text-[#7D756D] block font-bold uppercase tracking-wider">Tu mesa: {tableNumber}</span>
              <span className="text-sm font-black text-[#8C3B2E]">{totalItemsCount} platos en lista • {cartTotalPrice.toFixed(2)}€</span>
            </div>

            <button
              onClick={() => setShowCartPanel(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-[#8C3B2E] hover:bg-[#732f25] active:bg-[#5a241b] text-white text-sm font-bold shadow-xs transition-all cursor-pointer select-none"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Ver Pedido</span>
            </button>
          </div>
        </div>
      )}

      {/* DETAIL AND CUSTOMIZATION MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-t-[24px] sm:rounded-[24px] w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-2xl relative border-t sm:border border-[#E2D6C5] animate-slide-up">
            
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-[#7D756D] hover:text-[#2D2A26] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Item Title & Category */}
            <div className="pr-8">
              <span className="text-[10px] uppercase font-bold text-[#8C3B2E] tracking-widest font-sans">
                {selectedItem.subCategory}
              </span>
              <h3 className="text-xl font-black text-[#2D2A26] font-serif mt-0.5">
                {selectedItem.name}
              </h3>
              {selectedItem.description && (
                <p className="text-xs text-[#7D756D] mt-2 leading-relaxed">
                  {selectedItem.description}
                </p>
              )}
            </div>

            {/* SELECTION SIZES / PORTION OPTIONS */}
            {selectedItem.pricesByOption && (
              <div className="mt-5 pt-4 border-t border-[#E2D6C5] space-y-2.5">
                <label className="text-xs font-bold text-[#2D2A26] block">
                  {selectedItem.optionsLabel || 'Elige tu opción:'}
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {(Object.entries(selectedItem.pricesByOption) as [string, number][]).map(([optName, optPrice]) => (
                    <button
                      key={optName}
                      type="button"
                      onClick={() => setCustomizeOption(optName)}
                      className={`px-4.5 py-3 rounded-xl border text-center font-bold tracking-tight transition-all cursor-pointer flex justify-between items-center ${
                        customizeOption === optName
                          ? 'border-[#8C3B2E] bg-[#FAF6F2] text-[#8C3B2E]'
                          : 'border-[#E2D6C5] text-[#2D2A26] bg-white hover:bg-[#FAF9F7]'
                      }`}
                    >
                      <span>{optName}</span>
                      <span>{optPrice.toFixed(2)}€</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SELECTION EXTRAS SUPPORT (Burgers/Camperos/Drinks) */}
            {selectedItem.customizable && (
              <div className="mt-5 pt-4 border-t border-[#E2D6C5] space-y-2.5">
                <label className="text-xs font-bold text-[#2D2A26] block flex justify-between">
                  <span>¿Deseas añadir extras?</span>
                  <span className="text-[10px] text-[#7D756D] font-bold">Opcionales</span>
                </label>
                <div className="space-y-2 text-xs">
                  {[
                    { id: 'Ingrediente extra', label: 'Queso, huevo, jamón cocido o bacon', price: 0.50 },
                    { id: 'Salsa extra', label: 'Salsa alioli, brava o mayonesa adicional', price: 0.30 }
                  ].map(ex => {
                    const isSelected = customizeExtras.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => handleAddExtraToggle(ex.id)}
                        className={`w-full px-4 py-2.5 rounded-xl border text-left font-medium transition-all cursor-pointer flex justify-between items-center ${
                          isSelected
                            ? 'border-[#D48C6F] bg-[#FAF6F2] text-[#733F2E] font-bold'
                            : 'border-[#E2D6C5] text-[#2D2A26] hover:bg-[#FAF9F7]'
                        }`}
                      >
                        <span className="font-semibold">{ex.label}</span>
                        <span className="font-bold">+{ex.price.toFixed(2)}€</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Beverage specials (Red bull in combinados) */}
            {selectedItem.id === 'beb_comb' && (
              <div className="mt-5 pt-4 border-t border-[#E2D6C5] space-y-2.5">
                <label className="text-xs font-bold text-[#2D2A26] block">Opción de bebida energizante:</label>
                <button
                  type="button"
                  onClick={() => handleAddExtraToggle('Con Red bull')}
                  className={`w-full px-4 py-2.5 rounded-xl border text-left font-medium text-xs transition-all cursor-pointer flex justify-between items-center ${
                    customizeExtras.includes('Con Red bull')
                      ? 'border-[#4A5D4E] bg-[#EEF4EF] text-[#2C3B2F] font-bold'
                      : 'border-[#E2D6C5] text-[#2D2A26] hover:bg-[#FAF9F7]'
                  }`}
                >
                  <span className="font-semibold">Mezclar con Red Bull</span>
                  <span className="font-bold">+1.00€</span>
                </button>
              </div>
            )}

            {/* Coffee specials (Para llevar) */}
            {selectedItem.category === 'desayuno_cafe' && selectedItem.subCategory === 'Cafetería' && (
              <div className="mt-5 pt-4 border-t border-[#E2D6C5] space-y-2.5">
                <label className="text-xs font-bold text-[#2D2A26] block">Formato de servicio:</label>
                <button
                  type="button"
                  onClick={() => handleAddExtraToggle('Para llevar')}
                  className={`w-full px-4 py-2.5 rounded-xl border text-left font-medium text-xs transition-all cursor-pointer flex justify-between items-center ${
                    customizeExtras.includes('Para llevar')
                      ? 'border-[#8C3B2E] bg-[#FAF1EE] text-[#732f25] font-bold'
                      : 'border-[#E2D6C5] text-[#2D2A26] hover:bg-[#FAF9F7]'
                  }`}
                >
                  <span className="font-semibold">Vaso para llevar (+0.20€)</span>
                  <span className="font-bold">+0.20€</span>
                </button>
              </div>
            )}

            {/* SPECIAL NOTES */}
            <div className="mt-5 pt-4 border-t border-[#E2D6C5] space-y-2">
              <label className="text-xs font-bold text-[#2D2A26] block">
                Notas especiales para cocina:
              </label>
              <textarea
                placeholder="Ej. Sin cebolla, Croquetas de pollo, Agua fría..."
                value={customizeNotes}
                onChange={(e) => setCustomizeNotes(e.target.value)}
                maxLength={90}
                className="w-full text-xs font-medium bg-[#FAF9F7] border border-[#E2D6C5] rounded-[16px] px-3.5 py-2.5 focus:outline-hidden focus:ring-1 focus:ring-[#8C3B2E] text-[#2D2A26] placeholder-[#7D756D]/60"
                rows={2}
              />
            </div>

            {/* CONFIRM BUTTON */}
            <div className="mt-6 pt-4 border-t border-[#E2D6C5] flex gap-3">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="flex-1 py-3 text-xs font-bold border border-[#E2D6C5] text-[#7D756D] bg-white hover:bg-[#FAF9F7] rounded-full transition-all cursor-pointer text-center"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmAddToCart}
                className="flex-3 py-3 text-xs font-extrabold text-white bg-[#8C3B2E] hover:bg-[#732f25] active:bg-[#5a241b] rounded-full transition-all cursor-pointer text-center"
              >
                Añadir al Pedido
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FULL SHOPPING CART OVERLAY PANEL */}
      {showCartPanel && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex justify-end z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl animate-slide-left relative">
            
            {/* Cart Panel Header */}
            <div className="p-5 border-b border-[#E2D6C5] flex justify-between items-center bg-[#FAF9F7]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#8C3B2E]" />
                <h3 className="text-base font-black text-[#2D2A26] font-serif">Tu Pedido</h3>
              </div>
              <button
                onClick={() => setShowCartPanel(false)}
                className="p-1.5 rounded-full hover:bg-[#FAF6F2] text-[#7D756D] hover:text-[#2D2A26] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center text-[#7D756D] py-12">
                  <span className="text-4xl block mb-2">🛒</span>
                  <span className="text-sm font-bold">Tu pedido está vacío</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.id} className="pb-3 border-b border-[#FAF6F2] space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <h4 className="font-extrabold text-[#2D2A26] text-sm leading-tight">{item.name}</h4>
                          {item.selectedOption && (
                            <span className="text-[10px] bg-[#FAF6F2] text-[#8C3B2E] px-1.5 py-0.5 rounded-md inline-block mt-0.5 font-bold border border-[#F5E6D8]">
                              {item.selectedOption}
                            </span>
                          )}
                          {item.extras && item.extras.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {item.extras.map((ex, exIdx) => (
                                <span key={exIdx} className="text-[9px] text-[#733F2E] bg-[#FAF6F2] px-1.5 py-0.5 rounded-md font-bold border border-[#F5E6D8]">
                                  + {ex}
                                </span>
                              ))}
                            </div>
                          )}
                          {item.notes && (
                            <p className="text-xs text-[#7D756D] italic mt-1 bg-[#FAF9F7] p-1.5 rounded-md border border-[#E2D6C5]/40 leading-relaxed">
                              "{item.notes}"
                            </p>
                          )}
                        </div>
                        <span className="font-black text-sm text-[#2D2A26] flex-shrink-0">
                          {(item.price * item.quantity).toFixed(2)}€
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-xs text-[#7D756D] font-medium">Unitario: {item.price.toFixed(2)}€</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => handleUpdateItemQty(item.id, -1)}
                            className="p-1 rounded-full bg-[#FAF9F7] hover:bg-[#FAF6F2] border border-[#E2D6C5] text-[#2D2A26] font-bold text-xs cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-black text-[#2D2A26] w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateItemQty(item.id, 1)}
                            className="p-1 rounded-full bg-[#FAF9F7] hover:bg-[#FAF6F2] border border-[#E2D6C5] text-[#2D2A26] font-bold text-xs cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* SHIPPING & TABLE CODES FORM */}
                  <div className="bg-[#FAF6F2] rounded-[16px] p-4 border border-[#F5E6D8] space-y-4">
                    <h4 className="text-xs font-bold text-[#733F2E] uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#8C3B2E]" />
                      Datos de Mesa y Entrega
                    </h4>

                    {/* Table selector */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#733F2E] uppercase font-black">Selecciona tu Mesa / Ubicación</label>
                      <select
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        className="w-full text-xs font-bold bg-white border border-[#E2D6C5] text-[#2D2A26] rounded-xl px-3 py-2 cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-[#8C3B2E]"
                      >
                        {TABLES.map(tab => (
                          <option key={tab} value={tab}>{tab}</option>
                        ))}
                      </select>
                    </div>

                    {/* Client Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#733F2E] uppercase font-black">Tu Nombre (Opcional)</label>
                      <div className="flex items-center bg-white border border-[#E2D6C5] rounded-xl overflow-hidden px-2 relative">
                        <User className="w-3.5 h-3.5 text-[#7D756D] ml-1" />
                        <input
                          type="text"
                          placeholder="Tu nombre para llamarte"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="w-full bg-transparent px-2.5 py-2 text-xs font-bold focus:outline-hidden text-[#2D2A26]"
                        />
                      </div>
                    </div>

                    {/* General notes */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#733F2E] uppercase font-black">Comentarios del pedido</label>
                      <input
                        type="text"
                        placeholder="Ej. Traer hielo, cubiertos, etc."
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                        className="w-full bg-white border border-[#E2D6C5] rounded-xl px-2.5 py-2 text-xs font-semibold focus:outline-hidden text-[#2D2A26] placeholder-[#7D756D]/60"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Panel Summary Controls */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-[#E2D6C5] bg-white space-y-4 flex-shrink-0">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-[#7D756D] uppercase">Subtotal del pedido</span>
                  <span className="text-xl font-black text-[#2D2A26]">{cartTotalPrice.toFixed(2)}€</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowCartPanel(false)}
                    className="flex-1 py-3 border border-[#E2D6C5] text-[#7D756D] text-xs font-bold bg-white rounded-full hover:bg-[#FAF9F7] active:bg-[#FAF6F2] transition-colors cursor-pointer text-center"
                  >
                    Seguir pidiendo
                  </button>

                  <button
                    onClick={handlePlaceOrder}
                    disabled={submittingOrder}
                    className="flex-2 py-3 bg-[#8C3B2E] hover:bg-[#732f25] active:bg-[#5a241b] disabled:bg-gray-200 text-white text-xs font-extrabold rounded-full transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{submittingOrder ? 'Tramitando...' : 'Enviar a Cocina Now'}</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-[#2D2A26] text-[#EBE6E0] py-12 px-5 border-t border-[#E2D6C5] text-xs text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <p className="font-serif text-[#D48C6F] font-black text-sm">Bar La Plaza Sedella</p>
          <p className="max-w-md mx-auto leading-relaxed text-[#FAF9F7]/70 font-medium">
            Mejoramos la experiencia tradicional de Sedella (Málaga, España) con tecnología digital de primer nivel sin tocar un solo céntimo de los precios ni de la calidad de siempre.
          </p>
          <div className="flex justify-center gap-4 text-[#D48C6F]/80 font-bold my-4">
            <span>• Precios reales oficiales</span>
            <span>• Sin comisiones</span>
            <span>• Directo a Cocina</span>
          </div>
          <p className="text-[10px] text-[#FAF9F7]/40">Digitalizado para fines hosteleros en la comarca de la Axarquía.</p>
        </div>
      </footer>

    </div>
  );
}
