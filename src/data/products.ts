export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductSpecs {
  lensWidth: number;   // Ancho de luna (mm)
  bridge: number;      // Puente nasal (mm)
  temple: number;      // Largo de varilla (mm)
  material: string;    // Material
  weight: string;      // Peso aproximado
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: 'Alis Classic' | 'Vero Milano' | 'Nórdica' | 'Básico Flex' | 'Kroma';
  category: 'oftalmicos' | 'sol';
  isEconomic: boolean;
  featuredInLive: boolean;
  shape: 'cuadrado' | 'redondo' | 'aviador' | 'cat-eye' | 'rectangular';
  price: number;
  originalPrice?: number;
  stockStatus: 'disponible' | 'ultimas';
  stockLabel: string;
  colors: ProductColor[];
  image: string;
  description: string;
  specs: ProductSpecs;
}

export const PRODUCTS: Product[] = [
  {
    id: 'AL-101',
    sku: 'AL-101',
    name: 'Roma Cat-Eye Acetato',
    brand: 'Vero Milano',
    category: 'oftalmicos',
    isEconomic: false,
    featuredInLive: true,
    shape: 'cat-eye',
    price: 139.00,
    originalPrice: 169.00,
    stockStatus: 'disponible',
    stockLabel: 'Disponible',
    colors: [
      { name: 'Negro / Carey', hex: '#1F2937', image: '/images/products/AL-101-studio.jpg' },
      { name: 'Rosa Traslúcido', hex: '#E5A9B3', image: '/images/products/AL-101-rosa.jpg' },
      { name: 'Carey Ámbar', hex: '#78350F', image: '/images/products/AL-101-studio.jpg' }
    ],
    image: '/images/products/AL-101-studio.jpg',
    description: 'Montura oftálmica Cat-Eye en acetato pulido con almas metálicas reforzadas. Silueta estilizada que favorece rostros ovalados y redondos.',
    specs: {
      lensWidth: 52,
      bridge: 17,
      temple: 140,
      material: 'Acetato italiano con alma de acero',
      weight: '24 g'
    }
  },
  {
    id: 'AL-102',
    sku: 'AL-102',
    name: 'Titanium Pure Rectangular',
    brand: 'Alis Classic',
    category: 'oftalmicos',
    isEconomic: false,
    featuredInLive: true,
    shape: 'rectangular',
    price: 175.00,
    originalPrice: 210.00,
    stockStatus: 'ultimas',
    stockLabel: 'Últimas unidades',
    colors: [
      { name: 'Plata Cepillado', hex: '#9CA3AF', image: '/images/products/AL-102-studio.jpg' },
      { name: 'Negro Carbón', hex: '#1F2937', image: '/images/products/AL-102-negro.jpg' },
      { name: 'Azul Acero', hex: '#4A6B82', image: '/images/products/AL-102-azul.jpg' }
    ],
    image: '/images/products/AL-102-studio.jpg',
    description: 'Diseño ejecutivo ultraligero en aleación de titanio, con plaquetas nasales hipoalergénicas y bisagras flexibles para máximo confort diario.',
    specs: {
      lensWidth: 54,
      bridge: 18,
      temple: 142,
      material: 'Titanio Beta ultraligero',
      weight: '16 g'
    }
  },
  {
    id: 'AL-103',
    sku: 'AL-103',
    name: 'Stockholm Slim Redondo',
    brand: 'Nórdica',
    category: 'oftalmicos',
    isEconomic: false,
    featuredInLive: false,
    shape: 'redondo',
    price: 125.00,
    stockStatus: 'disponible',
    stockLabel: 'Disponible',
    colors: [
      { name: 'Dorado Champán', hex: '#D4AF37' },
      { name: 'Negro Satinado', hex: '#1C1917' },
      { name: 'Plata Mate', hex: '#D1D5DB' }
    ],
    image: '/images/products/AL-103-studio.jpg',
    description: 'Aro metálico redondo minimalista con puente ergonómico. Ligero, sobrio e ideal para lunas con filtro de luz azul o lectura.',
    specs: {
      lensWidth: 50,
      bridge: 20,
      temple: 145,
      material: 'Monel anticorrosivo liviano',
      weight: '19 g'
    }
  },
  {
    id: 'AL-104',
    sku: 'AL-104',
    name: 'Flex Studio Cuadrado',
    brand: 'Básico Flex',
    category: 'oftalmicos',
    isEconomic: true,
    featuredInLive: true,
    shape: 'cuadrado',
    price: 69.00,
    originalPrice: 89.00,
    stockStatus: 'disponible',
    stockLabel: 'Económico',
    colors: [
      { name: 'Negro Mate', hex: '#111827', image: '/images/products/AL-104-studio.jpg' },
      { name: 'Azul Marino', hex: '#1E3A8A', image: '/images/products/AL-104-azul.jpg' },
      { name: 'Gris Grafito', hex: '#4B5563', image: '/images/products/AL-104-studio.jpg' }
    ],
    image: '/images/products/AL-104-studio.jpg',
    description: 'La opción más resistente y económica. Fabricada en polímero flexible TR-90 resistente a caídas, ideal para estudio y trabajo diario.',
    specs: {
      lensWidth: 53,
      bridge: 17,
      temple: 140,
      material: 'Polímero TR-90 flexible',
      weight: '17 g'
    }
  },
  {
    id: 'AL-105',
    sku: 'AL-105',
    name: 'Urban Acetate Cuadrado',
    brand: 'Kroma',
    category: 'oftalmicos',
    isEconomic: false,
    featuredInLive: false,
    shape: 'cuadrado',
    price: 145.00,
    stockStatus: 'disponible',
    stockLabel: 'Disponible',
    colors: [
      { name: 'Carey Miel', hex: '#78350F' },
      { name: 'Negro Brillante', hex: '#111827' },
      { name: 'Cristal Humo', hex: '#CBD5E1' }
    ],
    image: '/images/products/AL-105-studio.jpg',
    description: 'Montura cuadrada de acetato artesanal con acabado cálido carey miel. Admite todo tipo de graduaciones altas o bajas.',
    specs: {
      lensWidth: 52,
      bridge: 19,
      temple: 145,
      material: 'Acetato de celulosa pulido',
      weight: '26 g'
    }
  },
  {
    id: 'AL-106',
    sku: 'AL-106',
    name: 'Riviera Aviador Graduable',
    brand: 'Vero Milano',
    category: 'sol',
    isEconomic: false,
    featuredInLive: true,
    shape: 'aviador',
    price: 159.00,
    originalPrice: 195.00,
    stockStatus: 'disponible',
    stockLabel: 'Sol Graduable',
    colors: [
      { name: 'Oro / Luna Verde G15', hex: '#CA8A04' },
      { name: 'Plata / Luna Gris', hex: '#6B7280' },
      { name: 'Negro / Oscuro', hex: '#1F2937' }
    ],
    image: '/images/products/AL-106-studio.jpg',
    description: 'Clásico aviador con doble puente reforzado y protección UV400. Apto para colocar lunas solares con tu medida oftálmica.',
    specs: {
      lensWidth: 58,
      bridge: 14,
      temple: 140,
      material: 'Aleación metálica dorada',
      weight: '23 g'
    }
  },
  {
    id: 'AL-107',
    sku: 'AL-107',
    name: 'Bergen Polarized Square',
    brand: 'Nórdica',
    category: 'sol',
    isEconomic: false,
    featuredInLive: false,
    shape: 'cuadrado',
    price: 165.00,
    stockStatus: 'ultimas',
    stockLabel: 'Últimas unidades',
    colors: [
      { name: 'Negro Mate', hex: '#0F172A' },
      { name: 'Carey Oscuro', hex: '#451A03' }
    ],
    image: '/images/products/AL-107-studio.jpg',
    description: 'Lentes de sol cuadrados con filtro polarizado UV400 que elimina reflejos molestos. Bisel compatible con lunas graduadas oscuras.',
    specs: {
      lensWidth: 55,
      bridge: 18,
      temple: 145,
      material: 'TR-90 con bisagras de muelle',
      weight: '22 g'
    }
  },
  {
    id: 'AL-108',
    sku: 'AL-108',
    name: 'Flex Light Rectangular',
    brand: 'Básico Flex',
    category: 'oftalmicos',
    isEconomic: true,
    featuredInLive: true,
    shape: 'rectangular',
    price: 65.00,
    stockStatus: 'disponible',
    stockLabel: 'Económico',
    colors: [
      { name: 'Azul Noche / Negro', hex: '#1E293B', image: '/images/products/AL-108-studio.jpg' },
      { name: 'Negro Clásico', hex: '#18181B', image: '/images/products/AL-108-negro.jpg' },
      { name: 'Café Moca', hex: '#6B4423', image: '/images/products/AL-108-cafe.jpg' }
    ],
    image: '/images/products/AL-108-studio.jpg',
    description: 'Montura rectangular liviana y discreta, la más pedida en nuestros lives para armar combos económicos de lectura o uso frente a PC.',
    specs: {
      lensWidth: 52,
      bridge: 17,
      temple: 138,
      material: 'TR-90 ultraligero',
      weight: '15 g'
    }
  }
];

export interface LensOption {
  id: 'solo-montura' | 'antirreflejo' | 'filtro-azul' | 'fotocromaticas';
  name: string;
  shortLabel: string;
  price: number;
  description: string;
  badge?: string;
}

export const LENS_OPTIONS: LensOption[] = [
  {
    id: 'solo-montura',
    name: 'Solo Montura',
    shortLabel: 'Solo montura',
    price: 0,
    description: 'Montura con lunas de demostración sin medida.'
  },
  {
    id: 'antirreflejo',
    name: 'Antirreflejo',
    shortLabel: 'Luna Antirreflejo',
    price: 35,
    description: 'Lunas graduadas con antirreflejo estándar y filtro UV400.'
  },
  {
    id: 'filtro-azul',
    name: 'Filtro Azul',
    shortLabel: 'Luna Filtro Azul',
    price: 65,
    description: 'Protección Blue Block para pantallas, antirreflejo y antirrayas.',
    badge: 'Recomendado'
  },
  {
    id: 'fotocromaticas',
    name: 'Fotocromáticas',
    shortLabel: 'Luna Fotocromática',
    price: 110,
    description: 'Se oscurecen automáticamente con el sol + antirreflejo UV400.'
  }
];
