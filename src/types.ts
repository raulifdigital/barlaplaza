export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description?: string;
  category: 'pizza' | 'cocina' | 'bebidas' | 'desayuno_cafe';
  subCategory?: string; // e.g. "Entradas", "Camperos", "Licores"
  pricesByOption?: { [optionName: string]: number }; // For half portion, full portion, or different sizes
  optionsLabel?: string;
  badge?: string; // Hot, vegan, recommendation, etc.
  accompaniment?: string; // e.g. "Van acompañados de una mijilla de papas"
  customizable?: boolean; // For burgers/camperos if they want extra ingredients (+0.50€)
}

export interface OrderItem {
  id: string; // Unique for cart item
  menuItemId: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  selectedOption?: string;
  extras?: string[]; // e.g., ["Ingrediente extra (+0.50€)"] or ["Llevar (+0.20€)"]
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  total: number;
  tableNumber: string;
  clientName: string;
  status: 'pending' | 'served' | 'cancelled';
  timestamp: string;
  notes?: string;
  loyaltyEarnedPoints?: number;
}

export interface LoyaltyCard {
  id: string;
  clientName: string;
  stampsCount: number; // 0 to 9 stamps
  completedCardsCount: number; // For each 10 stamps, they get a reward (e.g. Free Tapa/Drink!)
  history: { date: string; stampsAdded: number; reason: string }[];
}
