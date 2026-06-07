import React, { useState, useEffect, useMemo } from 'react';
import { 
  QrCode, 
  Share2, 
  Copy, 
  Check, 
  ExternalLink, 
  Download, 
  Printer, 
  Receipt, 
  RefreshCw, 
  Clock, 
  Utensils, 
  AlertCircle,
  Inbox
} from 'lucide-react';
import QRCode from 'qrcode';
import { TABLES } from '../data';
import { Order } from '../types';

interface QRShareProps {
  currentTable: string;
  onTableChange: (table: string) => void;
}

export default function QRShare({ currentTable, onTableChange }: QRShareProps) {
  const [copied, setCopied] = useState(false);
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [fetching, setFetching] = useState(false);
  const [activeTab, setActiveTab] = useState<'qr' | 'cuenta'>('cuenta');

  // Build target URL for the QR code
  const targetUrl = `${window.location.origin}${window.location.pathname}?mesa=${encodeURIComponent(currentTable)}`;

  // Generate Native BRANED QR Code purely client-side
  useEffect(() => {
    const generateNativeQR = async () => {
      try {
        const dataUrl = await QRCode.toDataURL(targetUrl, {
          margin: 2,
          width: 400,
          color: {
            dark: '#8C3B2E',   // Bar La Plaza Brick Red
            light: '#FAF9F7'  // Bar La Plaza Cream Background
          },
          errorCorrectionLevel: 'Q'
        });
        setQrImageUrl(dataUrl);
      } catch (err) {
        console.error('Error generating QR', err);
      }
    };
    generateNativeQR();
  }, [currentTable, targetUrl]);

  // Load and fetch orders for this table to calculate account
  const fetchTableOrders = async () => {
    setFetching(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const allOrders: Order[] = await res.json();
        // Filter orders for this table only
        const filtered = allOrders.filter(
          o => o.tableNumber.trim().toLowerCase() === currentTable.trim().toLowerCase()
        );
        setOrders(filtered);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchTableOrders();
    // Auto refresh every 20 seconds only when viewing the account
    const interval = setInterval(() => {
      fetchTableOrders();
    }, 20000);
    return () => clearInterval(interval);
  }, [currentTable]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2050);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Carta Bar La Plaza - ${currentTable}`,
          text: `Escanea la carta digital vinculada directamente a la mesa ${currentTable} para pedir comida casera y pizzas.`,
          url: targetUrl,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Imprimir QR - Bar La Plaza ${currentTable}</title>
          <style>
            body {
              font-family: 'serif', Georgia, sans-serif;
              text-align: center;
              padding: 40px;
              color: #2D2A26;
              background-color: #ffffff;
            }
            .container {
              border: 3px double #8C3B2E;
              padding: 40px;
              max-width: 450px;
              margin: 0 auto;
              border-radius: 20px;
            }
            h1 { font-size: 32px; margin-bottom: 5px; color: #8C3B2E; }
            p { font-size: 16px; margin-bottom: 25px; color: #7D756D; font-family: sans-serif; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }
            img { width: 300px; height: 300px; margin: 0 auto; display: block; border: 1px solid #E2D6C5; border-radius: 10px; }
            .footer { margin-top: 30px; font-size: 14px; color: #8C3B2E; font-family: sans-serif; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Bar La Plaza</h1>
            <p>MESA: ${currentTable}</p>
            <img src="${qrImageUrl}" />
            <div class="footer">Escanee para pedir comida y ver la carta</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Group active consumption items
  const activeOrders = orders.filter(o => o.status !== 'cancelled');
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');

  // Flatten and group all items currently consumed/pending
  const consumptionDetails = useMemo(() => {
    const itemsMap: {
      [key: string]: {
        name: string;
        price: number;
        quantity: number;
        pendingQuantity: number;
        servedQuantity: number;
        options: string[];
        extras: string[];
      };
    } = {};

    activeOrders.forEach(order => {
      order.items.forEach(it => {
        // Create an identifier combined with customizations to separate distinct orders
        const key = `${it.menuItemId}-${it.selectedOption || ''}-${(it.extras || []).sort().join(',')}`;
        if (!itemsMap[key]) {
          itemsMap[key] = {
            name: it.name,
            price: it.price,
            quantity: 0,
            pendingQuantity: 0,
            servedQuantity: 0,
            options: [],
            extras: []
          };
        }

        const entry = itemsMap[key];
        entry.quantity += it.quantity;
        
        // Split pending and served quantities based on master Order Status
        if (order.status === 'pending') {
          entry.pendingQuantity += it.quantity;
        } else if (order.status === 'served') {
          entry.servedQuantity += it.quantity;
        }

        if (it.selectedOption && !entry.options.includes(it.selectedOption)) {
          entry.options.push(it.selectedOption);
        }

        (it.extras || []).forEach(ex => {
          if (!entry.extras.includes(ex)) {
            entry.extras.push(ex);
          }
        });
      });
    });

    return Object.values(itemsMap);
  }, [activeOrders]);

  // Total amount spent (accumulated total of all active orders)
  const totalAccumulated = activeOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* SELECTION BAR OR SWITCH TO MANAGE ACTIVE MESA OR CHECK TAB */}
      <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-4 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-10 h-10 rounded-full bg-[#8C3B2E]/10 flex items-center justify-center text-[#8C3B2E] flex-shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-[#7D756D] font-black uppercase tracking-widest block">Mesa en Consulta</span>
            <span className="text-sm font-black text-[#2D2A26] font-serif">{currentTable}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <label className="text-xs font-bold text-[#7D756D] hidden md:inline">Selección rápida de Mesa:</label>
          <select
            value={currentTable}
            onChange={(e) => onTableChange(e.target.value)}
            className="w-full sm:w-auto text-xs font-bold bg-[#FAF9F7] border border-[#E2D6C5] text-[#2D2A26] rounded-full px-4 py-2 cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-[#8C3B2E]"
          >
            {TABLES.map(tab => (
              <option key={tab} value={tab}>{tab}</option>
            ))}
          </select>
        </div>
      </div>

      {/* INNER NAVIGATION (QR GENERATOR VS TABLE TAB ACCOUNT) */}
      <div className="flex gap-1 bg-[#EAE1D6]/40 p-1 rounded-full border border-[#FAF0E3] w-full max-w-sm mx-auto">
        <button
          onClick={() => setActiveTab('cuenta')}
          className={`flex-1 py-2.5 rounded-full text-xs font-bold text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'cuenta'
              ? 'bg-[#8C3B2E] text-white shadow-xs'
              : 'text-[#7D756D] hover:text-[#2D2A26]'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>La Cuenta</span>
          {activeOrders.length > 0 && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('qr')}
          className={`flex-1 py-2.5 rounded-full text-xs font-bold text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'qr'
              ? 'bg-[#8C3B2E] text-white shadow-xs'
              : 'text-[#7D756D] hover:text-[#2D2A26]'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Código QR 📱</span>
        </button>
      </div>

      {/* CONTENT TAB 1: THE ACTIVE ACCOUNT AND TALLY TAB OF THE TABLE */}
      {activeTab === 'cuenta' && (
        <div className="space-y-4 animate-fade-in text-left animate-slide-up">
          
          {/* Summary Box with Tally Total */}
          <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-6 shadow-xs relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#FAF6F2] rounded-full pointer-events-none opacity-60"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h4 className="text-xl font-bold font-serif text-[#2D2A26] flex items-center gap-2">
                  <span>Consumos de la Mesa</span>
                  <span className="text-xs uppercase bg-[#FAF1EE] text-[#8C3B2E] px-2.5 py-1 rounded-full border border-[#F5E6D8] font-bold">
                    {currentTable}
                  </span>
                </h4>
                <p className="text-xs text-[#7D756D] mt-1.5 leading-relaxed font-semibold max-w-sm">
                  Aquí puedes consultar todo lo comandado para esta mesa. Si realizas un nuevo pedido desde la carta, se añadirá instantáneamente.
                </p>
              </div>

              <div className="flex flex-col items-start md:items-end bg-[#FAF9F7] border border-[#E2D6C5]/70 rounded-2xl p-4 min-w-[160px]">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-[#7D756D]">Importe Total</span>
                <span className="text-2xl font-black text-[#8C3B2E] tracking-tight">{totalAccumulated.toFixed(2)}€</span>
                <div className="flex gap-1.5 mt-2.5">
                  <button 
                    onClick={fetchTableOrders}
                    disabled={fetching}
                    className="p-1 px-3 bg-white text-[#7D756D] hover:text-[#8C3B2E] border border-[#E1D5C2] rounded-full transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold shadow-xs active:scale-95"
                    title="Actualizar estado de comandas"
                  >
                    <RefreshCw className={`w-3 h-3 ${fetching ? 'animate-spin text-[#8C3B2E]' : ''}`} />
                    <span>Actualizar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Status Pill counters */}
            {activeOrders.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[#FAF6F0] z-10 relative">
                <span className="text-[10px] font-bold text-[#7D756D] uppercase flex items-center self-center mr-1">Comandas:</span>
                <span className="bg-[#FFF9EC] text-amber-900 border border-amber-250/35 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-2xs">
                  🕒 En cocina: {activeOrders.filter(o => o.status === 'pending').length}
                </span>
                <span className="bg-[#EEF4EF] text-[#2C3B2F] border border-emerald-250/20 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-2xs">
                  ✅ Servidos: {activeOrders.filter(o => o.status === 'served').length}
                </span>
              </div>
            )}
          </div>

          {/* Detailed Item List Breakdown */}
          {consumptionDetails.length === 0 ? (
            <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-10 text-center text-[#7D756D] flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-[#FAF9F7] flex items-center justify-center mb-3 border border-[#E1D5C2]">
                <Inbox className="w-6 h-6 text-[#7D756D]/60" />
              </div>
              <p className="text-sm font-black text-[#2D2A26]">No hay comandas registradas</p>
              <p className="text-xs text-[#7D756D] max-w-xs mt-1">
                La cuenta de la {currentTable} está libre de cargos. ¡Envía tu pedido desde la carta del bar para comenzar!
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-[24px] border border-[#E2D6C5] p-5 shadow-xs">
              <h5 className="text-xs uppercase font-extrabold tracking-widest text-[#2D2A26] border-b border-[#FAF6F2] pb-3 mb-4 flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-[#8C3B2E]" />
                Detalle de artículos comandados
              </h5>

              <div className="divide-y divide-[#FAF6F2]">
                {consumptionDetails.map((it, idx) => (
                  <div key={idx} className="py-3 flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-[#2D2A26]">
                          x{it.quantity} {it.name}
                        </span>
                        
                        {/* Option tag */}
                        {it.options.map((opt, oIdx) => (
                          <span key={oIdx} className="text-[9px] bg-[#FAF6F2] border border-[#F5E6D8] text-[#8C3B2E] px-2 py-0.5 rounded-full font-bold">
                            {opt}
                          </span>
                        ))}
                      </div>

                      {/* Extras */}
                      {it.extras.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {it.extras.map((ex, exIdx) => (
                            <span key={exIdx} className="text-[8px] border border-[#FAF0E3] text-[#733F2E] bg-[#FAF6F2] font-black tracking-wide uppercase px-2 py-0.5 rounded-full">
                              + {ex.split(' (+')[0]}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Delivery and status split visualizer */}
                      <div className="flex gap-2 items-center mt-2 text-[10px] font-bold text-[#7D756D] flex-wrap">
                        {it.pendingQuantity > 0 && (
                          <span className="text-amber-800 bg-[#FFF9EC] px-2.5 py-0.5 rounded-full border border-amber-100 flex items-center gap-1 font-extrabold">
                            <Clock className="w-3 h-3 text-amber-600" />
                            {it.pendingQuantity} en elaboración 🕒
                          </span>
                        )}
                        {it.servedQuantity > 0 && (
                          <span className="text-[#2C3B2F] bg-[#EEF4EF] px-2.5 py-0.5 rounded-full border border-[#D0E2D2] flex items-center gap-1 font-extrabold">
                            <Check className="w-3 h-3 text-green-600" />
                            {it.servedQuantity} servido ✅
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right font-black text-sm text-[#2D2A26] flex-shrink-0">
                      {(it.price * it.quantity).toFixed(2)}€
                    </div>
                  </div>
                ))}
              </div>

              {/* TICKET TOTAL */}
              <div className="pt-4 mt-4 border-t border-[#FAF6F2] flex justify-between items-center text-[#2D2A26]">
                <span className="text-xs font-bold uppercase text-[#7D756D]">Subtotal Consumición</span>
                <span className="text-lg font-black text-[#8C3B2E]">{totalAccumulated.toFixed(2)}€</span>
              </div>
            </div>
          )}

          {/* List of cancelled history to prevent client confusion */}
          {cancelledOrders.length > 0 && (
            <div className="bg-[#FAF1EE] rounded-[20px] border border-[#F3DDDB] p-4 text-xs">
              <div className="flex gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#8C3B2E] mb-2 items-center">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#8C3B2E]" />
                <span>Productos Cancelados por la Cocina ({cancelledOrders.length})</span>
              </div>
              <div className="text-red-950/70 space-y-1">
                {cancelledOrders.map((o, oIdx) => (
                  <div key={oIdx} className="flex justify-between items-center text-[10px] line-through font-bold">
                    <span>
                      Mesa #{o.tableNumber} • Orden #{o.orderNumber}: {o.items.map(it => `${it.quantity}x ${it.name}`).join(', ')}
                    </span>
                    <span>{o.total.toFixed(2)}€</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Informative notice */}
          <div className="bg-[#FAF6F2] border border-[#E2D6C5]/60 p-4 rounded-[20px] text-xs text-[#2D2A26] leading-relaxed flex gap-2.5 items-start">
            <Clock className="w-4.5 h-4.5 text-[#8C3B2E] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#8C3B2E] font-extrabold mb-0.5">¿Quieres comandar más platos o bebidas?</strong>
              Puedes volver en cualquier momento a la pestaña <strong>"📖 Carta del Bar"</strong>, añadir más raciones o pizzas y lanzarlas directamente a la cocina del bar.
            </div>
          </div>
        </div>
      )}

      {/* CONTENT TAB 2: QR GENERATOR AND OFFLINE PREVIEW */}
      {activeTab === 'qr' && (
        <div className="bg-white rounded-[32px] p-6 shadow-xs border border-[#E2D6C5] flex flex-col items-center text-center animate-fade-in relative overflow-hidden animate-slide-up">
          
          {/* Subtle patterned graphics */}
          <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#FAF6F2] rounded-full pointer-events-none opacity-60"></div>
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-[#EEF4EF] rounded-full pointer-events-none opacity-60"></div>

          <div className="w-12 h-12 rounded-full bg-[#FAF9F7] flex items-center justify-center mb-3 relative z-10">
            <QrCode className="w-6 h-6 text-[#8C3B2E]" />
          </div>

          <h3 className="text-lg font-serif font-bold text-[#2D2A26] relative z-10">Código QR de Mesa</h3>
          <p className="text-xs text-[#7D756D] mt-1 max-w-sm font-semibold relative z-10 leading-relaxed">
            Generador nativo de la casa para la mesa <strong className="text-[#8C3B2E] font-extrabold">{currentTable}</strong>. Este código QR funciona de manera 100% autónoma.
          </p>

          {/* QR Code Container */}
          {qrImageUrl ? (
            <div className="my-6 p-4 bg-[#FAF9F7] rounded-3xl border border-[#FAF0E3] flex items-center justify-center relative z-10 shadow-xs animate-scale hover:scale-[1.01] transition-transform duration-300">
              <div className="bg-white p-3 rounded-2xl shadow-xs border border-[#E1D5C2]/45">
                <img
                  src={qrImageUrl}
                  alt={`Código QR de la mesa ${currentTable}`}
                  className="w-48 h-48 rounded-lg"
                  loading="lazy"
                />
              </div>
            </div>
          ) : (
            <div className="my-6 w-48 h-48 bg-[#FAF6F2] animate-pulse rounded-2xl flex items-center justify-center border border-[#FAF0E3]">
              <span className="text-xs text-[#7D756D]/50 font-bold">Creando enlace QR nativo...</span>
            </div>
          )}

          {/* Actions Suite */}
          <div className="grid grid-cols-2 gap-2.5 w-full justify-center max-w-md relative z-10">
            <button
              onClick={handleCopyLink}
              className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-full border border-[#E2D6C5] text-xs font-bold text-[#2D2A26] bg-white hover:bg-[#FAF9F7] active:bg-[#EAE1D6] transition-all cursor-pointer shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-600 animate-scale" />
                  <span>Enlace Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#7D756D]" />
                  <span>Copiar Enlace</span>
                </>
              )}
            </button>

            <button
              onClick={handleShare}
              className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-[#8C3B2E] hover:bg-[#732f25] active:bg-[#5a241b] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartir</span>
            </button>

            {/* Native PNG Download */}
            {qrImageUrl && (
              <a
                href={qrImageUrl}
                download={`qr_barlaplaza_${currentTable.replace(/\s+/g, '_')}.png`}
                className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-full border border-[#E2D6C5] text-xs font-bold text-[#2D2A26] bg-white hover:bg-[#FAF9F7] active:bg-[#EAE1D6] transition-all cursor-pointer shadow-xs text-center"
              >
                <Download className="w-4 h-4 text-[#7D756D]" />
                <span>Guardar PNG</span>
              </a>
            )}

            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-full border border-[#E2D6C5] text-xs font-extrabold text-[#2D2A26] bg-white hover:bg-[#FAF9F7] active:bg-[#EAE1D6] transition-all cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4 text-[#7D756D]" />
              <span>Imprimir QR</span>
            </button>
          </div>

          <div className="mt-5 flex items-center gap-1 text-[10px] text-[#8C3B2E] font-black uppercase tracking-widest relative z-10 select-none">
            <span>Enlace QR local activo sin internet</span>
            <ExternalLink className="w-3 h-3" />
          </div>
        </div>
      )}

    </div>
  );
}
