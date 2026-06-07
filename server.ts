import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Order interface (aligned with types.ts)
interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  selectedOption?: string;
  extras?: string[];
  notes?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  total: number;
  tableNumber: string;
  clientName: string;
  status: 'pending' | 'served' | 'cancelled';
  timestamp: string;
  notes?: string;
}

const orders: Order[] = [];
let orderCounter = 1;

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enable JSON request body parsing
  app.use(express.json());

  // API: Get health status
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', ordersCount: orders.length });
  });

  // API: Fetch all orders
  app.get('/api/orders', (req, res) => {
    res.json(orders);
  });

  // API: Submit a new order
  app.post('/api/orders', (req, res) => {
    const { items, tableNumber, clientName, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'La orden debe contener al menos un producto' });
    }

    if (!tableNumber) {
      return res.status(400).json({ error: 'Debe especificar un número de mesa o si es para llevar' });
    }

    const total = items.reduce((sum: number, item: OrderItem) => {
      return sum + (item.price * item.quantity);
    }, 0);

    const pad = (num: number, size: number) => {
      let s = num.toString();
      while (s.length < size) s = "0" + s;
      return s;
    };

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      orderNumber: pad(orderCounter++, 3),
      items,
      total: parseFloat(total.toFixed(2)),
      tableNumber,
      clientName: clientName || 'Cliente Anónimo',
      status: 'pending',
      timestamp: new Date().toISOString(),
      notes: notes || ''
    };

    orders.push(newOrder);

    // Keep memory clean: cap at 100 historical orders to avoid memory leak
    if (orders.length > 100) {
      orders.shift();
    }

    res.status(201).json(newOrder);
  });

  // API: Update order status
  app.put('/api/orders/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'served', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Estado no válido' });
    }

    const order = orders.find(o => o.id === id);
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    order.status = status;
    res.json(order);
  });

  // API: Clear completed orders (served or cancelled)
  app.post('/api/orders/clear', (req, res) => {
    // Keep only active pending orders
    const removedCount = orders.length;
    // We can clear finished ones but keep them in history if we want
    // Let's filter to keep pending ones or clear everything
    const initialCount = orders.length;
    // Keep pending ones
    const activeOrders = orders.filter(o => o.status === 'pending');
    orders.length = 0;
    orders.push(...activeOrders);

    res.json({ success: true, cleared: initialCount - orders.length });
  });

  // Vite integrated middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT} in env ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer();
