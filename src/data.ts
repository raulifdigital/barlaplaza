import { MenuItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  // SECTION: PIZZAS ARIZA
  {
    id: 'pz_marg',
    name: 'Margarita',
    price: 6.50,
    description: 'Tomate, orégano y mozzarella',
    category: 'pizza',
    subCategory: 'Pizzas Ariza',
    badge: 'Clun clásica'
  },
  {
    id: 'pz_york',
    name: 'York Queso',
    price: 6.50,
    description: 'Tomate, orégano, mozarela, york',
    category: 'pizza',
    subCategory: 'Pizzas Ariza'
  },
  {
    id: 'pz_veg',
    name: 'Vegetal',
    price: 6.50,
    description: 'Tomate, orégano, mozarela, maíz, cebolla, champiñones, pimiento',
    category: 'pizza',
    subCategory: 'Pizzas Ariza',
    badge: 'Vegetariana'
  },
  {
    id: 'pz_bbq',
    name: 'BBQ',
    price: 7.50,
    description: 'Tomate, orégano, mozzarella, bacon, carne picada y cebolla',
    category: 'pizza',
    subCategory: 'Pizzas Ariza',
    badge: 'Populares'
  },
  {
    id: 'pz_bolo',
    name: 'Bolognesa',
    price: 7.50,
    description: 'Tomate, orégano, mozzarella, carne picada y cebolla',
    category: 'pizza',
    subCategory: 'Pizzas Ariza'
  },
  {
    id: 'pz_keb',
    name: 'Kebab',
    price: 8.00,
    description: 'Tomate, orégano, mozzarella, kebab, maíz, cebolla',
    category: 'pizza',
    subCategory: 'Pizzas Ariza'
  },
  {
    id: 'pz_mex',
    name: 'Mejicana',
    price: 8.00,
    description: 'Tomate, orégano, mozzarella, carne picada texmex, cebolla, maíz y picante',
    category: 'pizza',
    subCategory: 'Pizzas Ariza',
    badge: 'Picante'
  },

  // SECTION: LA COCINA DE PATRY
  // Tapillas
  {
    id: 'cp_tapas',
    name: 'Tapillas del día',
    price: 2.00,
    description: 'Tapas variadas de la cocina casera de Patry',
    category: 'cocina',
    subCategory: 'Tapillas',
    badge: 'Casero'
  },
  // Entradas
  {
    id: 'cp_gamb',
    name: 'Gambas cocidas',
    price: 10.00,
    description: 'Gambas frescas cocidas en su punto',
    category: 'cocina',
    subCategory: 'Entradas',
    optionsLabel: 'Tamaño de ración',
    pricesByOption: {
      'Media ración': 6.00,
      'Ración completa': 10.00
    }
  },
  {
    id: 'cp_jamon',
    name: 'Jamón serrano',
    price: 10.00,
    description: 'Jamón serrano selecto cortado fino',
    category: 'cocina',
    subCategory: 'Entradas',
    optionsLabel: 'Tamaño de ración',
    pricesByOption: {
      'Media ración': 6.00,
      'Ración completa': 10.00
    }
  },
  {
    id: 'cp_queso',
    name: 'Queso curado',
    price: 10.00,
    description: 'Queso curado de la región',
    category: 'cocina',
    subCategory: 'Entradas',
    optionsLabel: 'Tamaño de ración',
    pricesByOption: {
      'Media ración': 6.00,
      'Ración completa': 10.00
    }
  },
  // Hamburguesas
  {
    id: 'cp_hb_pol',
    name: 'Hamburguesa de Pollo',
    price: 6.50,
    description: 'Lechuga, tomate y cebolla',
    category: 'cocina',
    subCategory: 'Hamburguesas',
    customizable: true
  },
  {
    id: 'cp_hb_cer',
    name: 'Hamburguesa de Cerdo',
    price: 6.50,
    description: 'Lechuga, tomate y cebolla',
    category: 'cocina',
    subCategory: 'Hamburguesas',
    customizable: true
  },
  // Camperos (Specialty in Malaga/Andalusia)
  {
    id: 'cp_cmp_norm',
    name: 'Campero Normal',
    price: 5.50,
    description: 'Bocadillo campero con lechuga, tomate, cebolla, jamón cocido y queso',
    category: 'cocina',
    subCategory: 'Camperos',
    customizable: true
  },
  {
    id: 'cp_cmp_pol',
    name: 'Campero de Pollo',
    price: 6.50,
    description: 'Lechuga, tomate, cebolla, jamón cocido, queso y tierna pechuga de filete de pollo',
    category: 'cocina',
    subCategory: 'Camperos',
    customizable: true,
    badge: 'Recomendado'
  },
  {
    id: 'cp_cmp_cer',
    name: 'Campero de Cerdo',
    price: 6.50,
    description: 'Lechuga, tomate, cebolla, jamón cocido y filete de cerdo',
    category: 'cocina',
    subCategory: 'Camperos',
    customizable: true
  },
  {
    id: 'cp_cmp_keb',
    name: 'Campero Kebab',
    price: 6.50,
    description: 'Lechuga, tomate, cebolla, queso fundido y jugosa carne de kebab',
    category: 'cocina',
    subCategory: 'Camperos',
    customizable: true
  },
  {
    id: 'cp_cmp_pin',
    name: 'Campero de Pinchitos',
    price: 6.50,
    description: 'Lechuga, tomate, cebolla, jamón cocido, queso y pinchitos adobados',
    category: 'cocina',
    subCategory: 'Camperos',
    customizable: true
  },
  // Pinchitos
  {
    id: 'cp_pin_pol',
    name: 'Pinchitos de Pollo',
    price: 2.50,
    description: 'Brocheta de pollo adobado al estilo tradicional',
    category: 'cocina',
    subCategory: 'Pinchitos',
    accompaniment: 'Van acompañados de una mijilla de papas'
  },
  {
    id: 'cp_pin_cer',
    name: 'Pinchitos de Cerdo',
    price: 2.50,
    description: 'Brocheta de cerdo adobado clásico',
    category: 'cocina',
    subCategory: 'Pinchitos',
    accompaniment: 'Van acompañados de una mijilla de papas'
  },
  // Prensaitos (Toasted Paninis)
  {
    id: 'cp_pr_fil',
    name: 'Prensaito de Filetillos',
    price: 2.50,
    description: 'Filetes de cerdo prensados y crujientes',
    category: 'cocina',
    subCategory: 'Prensaitos',
    accompaniment: 'Van acompañados de una mijilla de papas'
  },
  {
    id: 'cp_pr_bur',
    name: 'Prensaito de Burger',
    price: 2.50,
    description: 'Prensaito crujiente con hamburguesa de carne picada',
    category: 'cocina',
    subCategory: 'Prensaitos',
    accompaniment: 'Van acompañados de una mijilla de papas'
  },
  {
    id: 'cp_pr_pol',
    name: 'Prensaito de Pollo',
    price: 2.50,
    description: 'Prensaito de pollo tierno y sazonado',
    category: 'cocina',
    subCategory: 'Prensaitos',
    accompaniment: 'Van acompañados de una mijilla de papas'
  },
  // Filetillos
  {
    id: 'cp_filet',
    name: 'Filetillos (Cerdo)',
    price: 8.00,
    description: 'Tiernos filetillos de lomo de cerdo a la plancha',
    category: 'cocina',
    subCategory: 'Filetillos',
    optionsLabel: 'Tamaño de ración',
    pricesByOption: {
      'Media ración': 4.00,
      'Ración completa': 8.00
    }
  },
  // Fritoleo
  {
    id: 'cp_fr_nug',
    name: 'Nuggets crujientes',
    price: 7.00,
    description: 'Deliciosos nuggets de pollo con salsa',
    category: 'cocina',
    subCategory: 'Fritoleo'
  },
  {
    id: 'cp_fr_fin',
    name: 'Fingers de Pollo',
    price: 7.00,
    description: 'Palitos de pollo crujientes',
    category: 'cocina',
    subCategory: 'Fritoleo'
  },
  {
    id: 'cp_fr_croq',
    name: 'Croquetas Caseras',
    price: 7.00,
    description: 'Croquetas caseras deliciosas. Elige Pollo o Cerdo en notas.',
    category: 'cocina',
    subCategory: 'Fritoleo',
    badge: 'Especialidad'
  },
  // Patatas
  {
    id: 'cp_pat_frit',
    name: 'Patatas Fritas',
    price: 2.50,
    description: 'Patatas fritas crujientes en su punto de sal',
    category: 'cocina',
    subCategory: 'Patatas'
  },
  {
    id: 'cp_pat_brav',
    name: 'Patatas Bravas',
    price: 3.50,
    description: 'Patatas fritas con salsa brava picante casera',
    category: 'cocina',
    subCategory: 'Patatas',
    badge: 'Picante'
  },
  {
    id: 'cp_pat_bacon',
    name: 'Patatas Bacon & Cheddar',
    price: 4.50,
    description: 'Patatas fritas cubiertas de bacon crujiente y abundante queso cheddar derretido',
    category: 'cocina',
    subCategory: 'Patatas',
    badge: 'Favorito'
  },

  // SECTION: BEBIDAS
  // Barril
  {
    id: 'beb_barr',
    name: 'Cerveza de barril Victoria',
    price: 1.50,
    description: 'Cerveza Victoria fresca de grifo, orgullo de Málaga',
    category: 'bebidas',
    subCategory: 'Cerveza de Barril',
    optionsLabel: 'Tamaño de copa',
    pricesByOption: {
      'Caña de barril': 1.50,
      'Copa': 2.00,
      'Maceta': 3.00,
      'Tanque': 3.50
    }
  },
  // Botellas
  {
    id: 'beb_bot_mah',
    name: 'Mahou',
    price: 2.00,
    category: 'bebidas',
    subCategory: 'Cerveza de Botella'
  },
  {
    id: 'beb_bot_cruz',
    name: 'Cruzcampo',
    price: 2.00,
    category: 'bebidas',
    subCategory: 'Cerveza de Botella'
  },
  {
    id: 'beb_bot_vic',
    name: 'Victoria Botella',
    price: 2.00,
    category: 'bebidas',
    subCategory: 'Cerveza de Botella'
  },
  {
    id: 'beb_bot_sm',
    name: 'San Miguel',
    price: 2.00,
    category: 'bebidas',
    subCategory: 'Cerveza de Botella'
  },
  {
    id: 'beb_bot_alh',
    name: 'Alhambra Verde',
    price: 2.50,
    category: 'bebidas',
    subCategory: 'Cerveza de Botella',
    badge: 'Especial'
  },
  {
    id: 'beb_bot_lit',
    name: 'Litros (Victoria)',
    price: 3.50,
    category: 'bebidas',
    subCategory: 'Cerveza de Botella'
  },
  // Refrescos Botella
  {
    id: 'beb_ref_cas',
    name: 'Casera',
    price: 2.00,
    category: 'bebidas',
    subCategory: 'Refrescos de Botella'
  },
  {
    id: 'beb_ref_zum',
    name: 'Zumo',
    price: 2.00,
    description: 'Varios sabores',
    category: 'bebidas',
    subCategory: 'Refrescos de Botella'
  },
  {
    id: 'beb_ref_bat',
    name: 'Batido',
    price: 2.00,
    description: 'Fresa, vainilla o chocolate',
    category: 'bebidas',
    subCategory: 'Refrescos de Botella'
  },
  {
    id: 'beb_ref_agua',
    name: 'Agua mineral',
    price: 0.50,
    description: 'Agua natural sin gas',
    category: 'bebidas',
    subCategory: 'Refrescos de Botella'
  },
  {
    id: 'beb_ref_agas',
    name: 'Agua con gas',
    price: 1.50,
    category: 'bebidas',
    subCategory: 'Refrescos de Botella'
  },
  // Latas
  {
    id: 'beb_lat_ref',
    name: 'Refrescos lata',
    price: 1.50,
    description: 'Coca-cola, Fanta, Sprite',
    category: 'bebidas',
    subCategory: 'Latas'
  },
  {
    id: 'beb_lat_aqu',
    name: 'Aquarius',
    price: 1.50,
    category: 'bebidas',
    subCategory: 'Latas'
  },
  {
    id: 'beb_lat_nes',
    name: 'Nestea',
    price: 1.50,
    category: 'bebidas',
    subCategory: 'Latas'
  },
  {
    id: 'beb_lat_rb',
    name: 'Red Bull',
    price: 2.00,
    category: 'bebidas',
    subCategory: 'Latas'
  },
  // Licores
  {
    id: 'beb_lic_cop_p',
    name: 'Copa Pequeña de licor',
    price: 1.50,
    category: 'bebidas',
    subCategory: 'Licores'
  },
  {
    id: 'beb_lic_cop_g',
    name: 'Copa Grande de licor',
    price: 2.00,
    category: 'bebidas',
    subCategory: 'Licores'
  },
  {
    id: 'beb_lic_cop_l',
    name: 'Copa de Licor especial',
    price: 3.00,
    category: 'bebidas',
    subCategory: 'Licores'
  },
  {
    id: 'beb_lic_sa',
    name: 'Copa sin Alcohol',
    price: 2.50,
    category: 'bebidas',
    subCategory: 'Licores'
  },
  {
    id: 'beb_lic_cat',
    name: 'Catavino',
    price: 1.50,
    category: 'bebidas',
    subCategory: 'Licores'
  },
  // Combinados
  {
    id: 'beb_comb',
    name: 'Combinado Maceta',
    price: 4.50,
    description: 'Bebida combinada espirituosa (red bull extra +1.00 €)',
    category: 'bebidas',
    subCategory: 'Combinados'
  },
  // Chupitos
  {
    id: 'beb_chup',
    name: 'Chupito',
    price: 1.50,
    category: 'bebidas',
    subCategory: 'Chupitos'
  },
  // Vinos
  {
    id: 'beb_vin_rueda',
    name: 'Tinto D.O. Rueda',
    price: 3.00,
    category: 'bebidas',
    subCategory: 'Vino'
  },
  {
    id: 'beb_vin_rioja',
    name: 'Blanco D.O. Rioja',
    price: 3.00,
    category: 'bebidas',
    subCategory: 'Vino'
  },

  // SECTION: CAFETERIA Y DESAYUNOS
  // Cafetería
  {
    id: 'cafe_inf',
    name: 'Infusiones',
    price: 1.40,
    description: 'Manzanilla, menta poleo, té verde, té negro',
    category: 'desayuno_cafe',
    subCategory: 'Cafetería'
  },
  {
    id: 'cafe_cola',
    name: 'Colacao',
    price: 1.50,
    description: 'Leche caliente con cacao',
    category: 'desayuno_cafe',
    subCategory: 'Cafetería'
  },
  {
    id: 'cafe_leche',
    name: 'Vaso de leche',
    price: 1.25,
    category: 'desayuno_cafe',
    subCategory: 'Cafetería'
  },
  {
    id: 'cafe_peq',
    name: 'Café pequeño / Solo',
    price: 1.40,
    description: 'Café espresso solo o cortado',
    category: 'desayuno_cafe',
    subCategory: 'Cafetería'
  },
  {
    id: 'cafe_doble',
    name: 'Café doble / Café con leche',
    price: 1.50,
    description: 'Café con leche mediano o doble espresso',
    category: 'desayuno_cafe',
    subCategory: 'Cafetería'
  },
  // Desayunos (Pitufo)
  {
    id: 'des_pit_mant',
    name: 'Pitufo con Mantequilla',
    price: 2.00,
    description: 'Pitufo calentito con mantequilla',
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)'
  },
  {
    id: 'des_pit_merm',
    name: 'Pitufo con Mermelada',
    price: 2.00,
    description: 'Pitufo tostado con mermelada y mantequilla',
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)'
  },
  {
    id: 'des_pit_acei',
    name: 'Pitufo con Aceite',
    price: 2.00,
    description: 'Tracional pitufo de aceite de oliva virgen extra y tomate opcional',
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)',
    badge: 'Típico'
  },
  {
    id: 'des_pit_jq',
    name: 'Pitufo con Jamón y Queso',
    price: 2.50,
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)'
  },
  {
    id: 'des_pit_zurr',
    name: 'Pitufo con Zurrapa',
    price: 2.50,
    description: 'Zurrapa lomo blanca o roja, una delicia serrana',
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)',
    badge: 'Sabor local'
  },
  {
    id: 'des_pit_jamserr',
    name: 'Pitufo con Jamón Serrano',
    price: 3.00,
    description: 'Pitufo tostado con jamón serrano y chorrito de aceite',
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)'
  },
  {
    id: 'des_pit_cat',
    name: 'Pitufo Catalana',
    price: 3.00,
    description: 'Serranito de jamón con tomate restregado y aceite de oliva',
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)'
  },
  {
    id: 'des_pit_vegatun',
    name: 'Pitufo Vegetal y Atún',
    price: 3.00,
    description: 'Lechuga, tomate, mayonesa y atún de primera',
    category: 'desayuno_cafe',
    subCategory: 'Desayunos (Pitufo)'
  },
  {
    id: 'des_napo',
    name: 'Napolitana de chocolate',
    price: 1.00,
    description: 'Bollería del día rellena de chocolate',
    category: 'desayuno_cafe',
    subCategory: 'Bollería'
  }
];

// Tables available in the restaurant
export const TABLES = ['Terraza 1', 'Terraza 2', 'Terraza 3', 'Terraza 4', 'Barra 1', 'Barra 2', 'Mesa Interior 1', 'Mesa Interior 2', 'Para Llevar'];
