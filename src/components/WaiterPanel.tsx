import React, { useState, useEffect } from 'react';
import { ClipboardList, Check, X, RefreshCw, Layers, DollarSign, Bell, Trash2, ShieldAlert, Lock } from 'lucide-react';
import { Order } from '../types';

interface WaiterPanelProps {
  onLock?: () => void;
}

export default function WaiterPanel({ onLock }: WaiterPanelProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'served' | 'cancelled'>('pending');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  // Load orders from API
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        
        // Visual cue if there's a new order compared to previous list
        if (orders.length > 0 && data.length > orders.length) {
          const newOrder = data[data.length - 1];
          triggerNotification(`🔔 ¡Nuevo pedido de la ${newOrder.tableNumber}!`);
        }
        
        // Sort: newest first
        setOrders(data.reverse());
      }
    } catch (e) {
      console.error('Error fetching orders:', e);
    } finally {
      setLoading(false);
    }
  };

  const triggerNotification = (msg: string) => {
    setNotification(msg);
    // Play a gentle beep if supported
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.frequency.value = 523.25; // C5 note
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (err) {}

    setTimeout(() => setNotification(null), 5000);
  };

  // Poll orders
  useEffect(() => {
    fetchOrders();

    let intervalId: any;
    if (autoRefresh) {
      intervalId = setInterval(() => {
        fetchOrders();
      }, 7000); // Poll every 7 seconds for snappy preview feel
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [autoRefresh]);

  const updateOrderStatus = async (id: string, nextStatus: 'served' | 'cancelled') => {
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        // Update local state instantly
        setOrders(prev =>
          prev.map(ord => (ord.id === id ? { ...ord, status: nextStatus } : ord))
        );
      }
    } catch (e) {
      console.error('Error updating order status:', e);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm('¿Quieres limpiar el historial de pedidos servidos o cancelados? Se conservarán los pendientes.')) {
      return;
    }
    try {
      const res = await fetch('/api/orders/clear', { method: 'POST' });
      if (res.ok) {
        fetchOrders();
      }
    } catch (e) {
      console.error('Error clearing cache:', e);
    }
  };

  // Statistics calculations
  const totalRevenue = orders
    .filter(o => o.status === 'served')
    .reduce((sum, o) => sum + o.total, 0);

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const servedCount = orders.filter(o => o.status === 'served').length;

  const filteredOrders = orders.filter(ord => {
    if (filterStatus === 'all') return true;
    return ord.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Visual Notification Bar */}
      {notification && (
        <div className="bg-orange-600 text-white rounded-xl p-3.5 flex items-center gap-3 shadow-md animate-bounce">
          <Bell className="w-5 h-5 text-orange-200 animate-swing" />
          <span className="font-bold text-sm flex-1">{notification}</span>
          <button onClick={() => setNotification(null)} className="text-orange-200 hover:text-white p-1 text-sm font-bold">×</button>
        </div>
      )}

      {/* HEADER CONTROLS */}
      <div className="bg-white rounded-[24px] p-5 shadow-xs border border-[#E2D6C5] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-serif font-bold text-[#2D2A26] flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#8C3B2E]" />
            Panel de Recepción de Pedidos
          </h3>
          <p className="text-xs text-[#7D756D] mt-1">
            Los pedidos hechos por los clientes desde sus mesas se registran aquí en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <label className="inline-flex items-center gap-2 text-xs text-[#2D2A26] font-bold select-none cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={() => setAutoRefresh(!autoRefresh)}
              className="rounded text-[#8C3B2E] focus:ring-[#8C3B2E] w-3.5 h-3.5 cursor-pointer accent-[#8C3B2E]"
            />
            <span>Autorrefrescar (7s)</span>
          </label>

          <button
            onClick={fetchOrders}
            className="p-2 rounded-full hover:bg-[#FAF9F7] active:bg-[#EAE1D6] text-[#7D756D] hover:text-[#2D2A26] border border-[#E2D6C5] cursor-pointer transition-all"
            title="Refrescar manual"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={clearHistory}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-100 cursor-pointer transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpiar Terminados</span>
          </button>

          {onLock && (
            <button
              onClick={onLock}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#7D756D] hover:text-[#8C3B2E] bg-[#FAF9F7] active:bg-[#EAE1D6] border border-[#E2D6C5] cursor-pointer transition-all"
              title="Cerrar sesion de cocina"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Bloquear</span>
            </button>
          )}
        </div>
      </div>

      {/* STATS TILES */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#FDF2F0] border border-[#F8D7DA] rounded-[24px] p-5 flex flex-col justify-between">
          <span className="text-[10px] text-[#8C3B2E] uppercase font-bold tracking-wider">Pendientes</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-serif font-black text-[#8C3B2E]">{pendingCount}</span>
            <span className="text-xs text-[#8C3B2E]/80 font-bold">orden(es)</span>
          </div>
        </div>

        <div className="bg-[#EEF4EF] border border-[#D0E1D4] rounded-[24px] p-5 flex flex-col justify-between">
          <span className="text-[10px] text-[#4A5D4E] uppercase font-bold tracking-wider">Entregados</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-serif font-black text-[#4A5D4E]">{servedCount}</span>
            <span className="text-xs text-[#4A5D4E]/80 font-bold">mesas</span>
          </div>
        </div>

        <div className="bg-[#FAF6F0] border border-[#F5E6D8] rounded-[24px] p-5 flex flex-col justify-between">
          <span className="text-[10px] text-[#D48C6F] uppercase font-bold tracking-wider">Caja (Estimada)</span>
          <div className="mt-2 flex items-baseline gap-0.5">
            <span className="text-lg text-[#D48C6F] font-bold">€</span>
            <span className="text-3xl font-serif font-black text-[#D48C6F]">{totalRevenue.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex gap-1.5 bg-[#EAE1D6] p-1.5 rounded-full border border-[#E2D6C5] text-xs font-bold">
        <button
          onClick={() => setFilterStatus('pending')}
          className={`flex-1 text-center py-2 rounded-full transition-all cursor-pointer ${
            filterStatus === 'pending'
              ? 'bg-[#8C3B2E] text-white font-bold'
              : 'text-[#2D2A26] hover:bg-[#FAF9F7]/60'
          }`}
        >
          Pendientes ({pendingCount})
        </button>
        <button
          onClick={() => setFilterStatus('served')}
          className={`flex-1 text-center py-2 rounded-full transition-all cursor-pointer ${
            filterStatus === 'served'
              ? 'bg-[#4A5D4E] text-white font-bold'
              : 'text-[#2D2A26] hover:bg-[#FAF9F7]/60'
          }`}
        >
          Servidos ({servedCount})
        </button>
        <button
          onClick={() => setFilterStatus('cancelled')}
          className={`flex-1 text-center py-2 rounded-full transition-all cursor-pointer ${
            filterStatus === 'cancelled'
              ? 'bg-[#7D756D] text-white font-bold'
              : 'text-[#2D2A26] hover:bg-[#FAF9F7]/60'
          }`}
        >
          Cancelados
        </button>
        <button
          onClick={() => setFilterStatus('all')}
          className={`flex-1 text-center py-2 rounded-full transition-all cursor-pointer ${
            filterStatus === 'all'
              ? 'bg-[#2D2A26] text-white font-bold'
              : 'text-[#2D2A26] hover:bg-[#FAF9F7]/60'
          }`}
        >
          Ver Todos ({orders.length})
        </button>
      </div>

      {/* ORDERS LIST */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-gray-50 rounded-2xl p-12 text-center text-gray-400 border-2 border-dashed border-gray-200">
            <ClipboardList className="w-12 h-12 stroke-1 mx-auto mb-3" />
            <span className="text-sm">No hay pedidos en esta sección</span>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div
              key={order.id}
              className={`bg-white rounded-[24px] border p-5 shadow-xs transition-colors relative overflow-hidden ${
                order.status === 'pending'
                  ? 'border-[#8C3B2E] ring-1 ring-[#8C3B2E]/10'
                  : 'border-[#E2D6C5]'
              }`}
            >
              {/* Order Status Stripe */}
              <div
                className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                  order.status === 'pending'
                    ? 'bg-[#8C3B2E]'
                    : order.status === 'served'
                    ? 'bg-[#4A5D4E]'
                    : 'bg-[#7D756D]'
                }`}
              />

              {/* Order header information */}
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#2D2A26] text-white font-mono text-xs font-bold">
                      #{order.orderNumber}
                    </span>
                    <span className="text-sm font-bold text-[#2D2A26]">
                      Mesa / Zona: <span className="text-[#8C3B2E] font-serif text-base font-black">{order.tableNumber}</span>
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#7D756D] flex gap-2 font-medium">
                    <span>Cliente: {order.clientName}</span>
                    <span>•</span>
                    <span>{new Date(order.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-gray-400 block font-medium">Total de la mesa</span>
                  <span className="text-lg font-black text-gray-950">{order.total.toFixed(2)}€</span>
                </div>
              </div>

              {/* Items listing inside card */}
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start text-sm pb-1 last:border-0">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md text-xs">
                          x{item.quantity}
                        </span>
                        <span className="font-semibold text-gray-900">{item.name}</span>
                        {item.selectedOption && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-sm">
                            {item.selectedOption}
                          </span>
                        )}
                      </div>

                      {/* Display custom options / extras */}
                      {item.extras && item.extras.length > 0 && (
                        <div className="ml-8 mt-1 flex flex-wrap gap-1">
                          {item.extras.map((ex, expIdx) => (
                            <span key={expIdx} className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-xs font-medium border border-amber-100">
                              + {ex}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Item instructions */}
                      {item.notes && (
                        <p className="text-xs text-gray-500 italic ml-8 mt-1 italic font-medium bg-zinc-50 border-l-2 border-zinc-300 pl-2">
                          "Nota: {item.notes}"
                        </p>
                      )}
                    </div>

                    <span className="font-medium text-gray-900 text-xs">
                      {(item.price * item.quantity).toFixed(2)}€
                    </span>
                  </div>
                ))}
              </div>

              {/* General Order notes */}
              {order.notes && (
                <div className="mt-3.5 p-3 bg-[#FAF6F0] border border-[#F5E6D8] rounded-2xl text-xs text-[#733F2E] font-medium">
                  <strong>Indicaciones de la Orden:</strong> "{order.notes}"
                </div>
              )}

              {/* Action buttons */}
              {order.status === 'pending' && (
                <div className="mt-5 pt-3.5 border-t border-[#F0EBE4] flex gap-2 justify-end">
                  <button
                    onClick={() => updateOrderStatus(order.id, 'cancelled')}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E2D6C5] text-xs font-bold text-[#7D756D] hover:text-[#8C3B2E] hover:bg-[#FDF2F0] hover:border-[#F8D7DA] transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Rechazar</span>
                  </button>
                  <button
                    onClick={() => updateOrderStatus(order.id, 'served')}
                    className="flex items-center gap-1.5 px-4.5 py-2 rounded-full bg-[#4A5D4E] hover:bg-[#59705E] active:bg-[#3B4A3E] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                  >
                    <Check className="w-4 h-4" />
                    <span>Marcar Entregado</span>
                  </button>
                </div>
              )}

              {/* Served badge status with timestamp */}
              {order.status === 'served' && (
                <div className="mt-4 flex items-center gap-1.5 text-xs text-[#4A5D4E] font-bold justify-end bg-[#EEF4EF] p-2.5 rounded-full border border-[#D0E1D4]">
                  <Check className="w-4 h-4" />
                  <span>Pedido entregado y cerrado</span>
                </div>
              )}

              {order.status === 'cancelled' && (
                <div className="mt-4 flex items-center gap-1.5 text-xs text-[#7D756D] font-bold justify-end bg-[#FAF9F7] p-2.5 rounded-full border border-[#E2D6C5]">
                  <X className="w-4 h-4" />
                  <span>Pedido Cancelado / Rechazado</span>
                </div>
              )}

            </div>
          ))
        )}
      </div>
    </div>
  );
}
