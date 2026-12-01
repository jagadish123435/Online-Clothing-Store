export const PROMO_CODES = {
  WELCOME10: {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    label: '10% off your order'
  },
  ATELIER20: {
    code: 'ATELIER20',
    type: 'percent',
    value: 20,
    minSubtotal: 150,
    label: '20% off orders $150+'
  }
};

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-overcoat-01',
    slug: 'structured-wool-overcoat',
    name: 'Structured Wool Overcoat',
    category: 'Outerwear',
    gender: 'Women',
    price: 248.0,
    compareAtPrice: 295.0,
    badge: 'Bestseller',
    rating: 4.9,
    reviewCount: 128,
    featured: true,
    description:
      'Tailored from double-faced Italian virgin wool with a relaxed drop shoulder, horn-finish buttons, and a clean concealed placket for effortless layering.',
    fabric: '80% Virgin Wool, 20% Recycled Polyamide',
    care: 'Dry clean only. Steam lightly between wears.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Camel', hex: '#B98D67' },
      { name: 'Espresso', hex: '#2D2420' },
      { name: 'Charcoal', hex: '#3D4043' }
    ],
    stockBySize: { XS: 6, S: 12, M: 15, L: 10, XL: 5 },
    image: 'assets/images/overcoat.jpg'
  },
  {
    id: 'prod-knit-02',
    slug: 'merino-ribbed-crewneck',
    name: 'Merino Ribbed Crewneck',
    category: 'Knitwear',
    gender: 'Women',
    price: 118.0,
    compareAtPrice: null,
    badge: 'New Arrival',
    rating: 4.8,
    reviewCount: 74,
    featured: true,
    description:
      'Fine-gauge extrafine merino knit with vertical fisherman ribbing, linked cuffs, and breathable warmth suited for transitional seasons.',
    fabric: '100% Extrafine Merino Wool (RWS Certified)',
    care: 'Hand wash cold with wool detergent. Dry flat.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Oatmeal', hex: '#DED6C8' },
      { name: 'Terracotta', hex: '#9E472A' },
      { name: 'Obsidian', hex: '#1A1918' }
    ],
    stockBySize: { XS: 8, S: 14, M: 18, L: 9 },
    image: 'assets/images/knitwear.jpg'
  },
  {
    id: 'prod-hoodie-03',
    slug: 'heavyweight-organic-hoodie',
    name: 'Heavyweight Organic Hoodie',
    category: 'Essentials',
    gender: 'Unisex',
    price: 94.0,
    compareAtPrice: 110.0,
    badge: 'Essentials',
    rating: 4.9,
    reviewCount: 215,
    featured: true,
    description:
      'Cut in a boxy architectural silhouette from 480gsm organic French terry with a double-lined hood and zero-drawcord minimalism.',
    fabric: '100% GOTS-Certified Organic Cotton (480gsm)',
    care: 'Machine wash cold inside out. Hang dry.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Washed Slate', hex: '#4F565E' },
      { name: 'Ecru', hex: '#ECE6DA' },
      { name: 'Forest', hex: '#2E3F34' }
    ],
    stockBySize: { XS: 10, S: 18, M: 22, L: 16, XL: 11 },
    image: 'assets/images/hoodie.svg'
  },
  {
    id: 'prod-trousers-04',
    slug: 'pleated-wide-leg-trousers',
    name: 'Pleated Wide-Leg Trousers',
    category: 'Bottoms',
    gender: 'Women',
    price: 136.0,
    compareAtPrice: null,
    badge: 'Tailored',
    rating: 4.7,
    reviewCount: 63,
    featured: true,
    description:
      'High-waisted double-pleated trousers featuring a fluid drape, extended waist tab, and crisp full-length crease.',
    fabric: '68% Tencel Lyocell, 32% Linen',
    care: 'Machine wash gentle cold or dry clean.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sandstone', hex: '#CBBBA4' },
      { name: 'Ink Black', hex: '#1B1B1D' }
    ],
    stockBySize: { XS: 7, S: 11, M: 14, L: 9, XL: 4 },
    image: 'assets/images/trousers.svg'
  },
  {
    id: 'prod-overshirt-05',
    slug: 'selvedge-denim-overshirt',
    name: 'Selvedge Denim Overshirt',
    category: 'Outerwear',
    gender: 'Men',
    price: 148.0,
    compareAtPrice: null,
    badge: 'New Arrival',
    rating: 4.8,
    reviewCount: 89,
    featured: true,
    description:
      'Constructed from 11oz Japanese selvedge twill with twin chest patch pockets, tonal stitching, and matte corozo buttons.',
    fabric: '100% Cotton Japanese Selvedge Denim',
    care: 'Wash cold sparingly. Line dry in shade.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Raw Indigo', hex: '#253247' },
      { name: 'Washed Charcoal', hex: '#393B3F' }
    ],
    stockBySize: { S: 9, M: 15, L: 14, XL: 8 },
    image: 'assets/images/overshirt.svg'
  },
  {
    id: 'prod-linen-06',
    slug: 'relaxed-linen-camp-shirt',
    name: 'Relaxed Linen Camp Shirt',
    category: 'Tops',
    gender: 'Men',
    price: 88.0,
    compareAtPrice: null,
    badge: null,
    rating: 4.6,
    reviewCount: 51,
    featured: false,
    description:
      'Breezy resort-collar shirt woven from European flax linen, pre-washed for an effortless broken-in handfeel.',
    fabric: '100% Belgian Flax Linen',
    care: 'Machine wash cold. Tumble dry low.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Warm White', hex: '#F3EFE6' },
      { name: 'Sage', hex: '#7C8B7A' },
      { name: 'Terracotta', hex: '#A5543B' }
    ],
    stockBySize: { S: 12, M: 17, L: 13, XL: 7 },
    image: 'assets/images/linen-shirt.jpg'
  },
  {
    id: 'prod-puffer-07',
    slug: 'quilted-cropped-puffer',
    name: 'Quilted Cropped Puffer',
    category: 'Outerwear',
    gender: 'Unisex',
    price: 192.0,
    compareAtPrice: 230.0,
    badge: 'Limited',
    rating: 4.9,
    reviewCount: 44,
    featured: true,
    description:
      'Weather-resistant matte ripstop shell insulated with recycled Primaloft fill, storm collar, and internal drawcord hem.',
    fabric: '100% Recycled Nylon Shell, Recycled Insulation',
    care: 'Machine wash cold gentle. Tumble dry low with dryer balls.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Olive', hex: '#4B5340' },
      { name: 'Matte Black', hex: '#18181A' }
    ],
    stockBySize: { XS: 4, S: 8, M: 10, L: 8, XL: 4 },
    image: 'assets/images/puffer.jpg'
  },
  {
    id: 'prod-tee-08',
    slug: 'supima-boxy-tee',
    name: 'Supima Boxy Tee',
    category: 'Essentials',
    gender: 'Unisex',
    price: 46.0,
    compareAtPrice: null,
    badge: '2+ Save',
    rating: 4.8,
    reviewCount: 310,
    featured: false,
    description:
      'Everyday architectural t-shirt knitted from long-staple Supima jersey with a thick mock-rib collar that holds its shape.',
    fabric: '100% Supima Cotton (240gsm)',
    care: 'Machine wash cold. Lay flat or hang dry.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Chalk', hex: '#F4F1EA' },
      { name: 'Espresso', hex: '#352822' },
      { name: 'Noir', hex: '#141414' }
    ],
    stockBySize: { XS: 20, S: 28, M: 35, L: 25, XL: 15 },
    image: 'assets/images/tee.jpg'
  },
  {
    id: 'prod-denim-09',
    slug: 'straight-vintage-denim',
    name: 'Straight Vintage Denim',
    category: 'Bottoms',
    gender: 'Men',
    price: 142.0,
    compareAtPrice: null,
    badge: null,
    rating: 4.7,
    reviewCount: 92,
    featured: false,
    description:
      'Mid-rise straight-leg jeans milled from organic rigid cotton denim that molds naturally to your frame over time.',
    fabric: '100% Organic Cotton (13.5oz Denim)',
    care: 'Machine wash cold inside out. Air dry.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Vintage Wash', hex: '#5D7691' },
      { name: 'Rinse Indigo', hex: '#202A3C' }
    ],
    stockBySize: { S: 10, M: 14, L: 12, XL: 6 },
    image: 'assets/images/denim.svg'
  },
  {
    id: 'prod-tote-10',
    slug: 'vegetable-tanned-leather-tote',
    name: 'Vegetable-Tanned Leather Tote',
    category: 'Accessories',
    gender: 'Unisex',
    price: 175.0,
    compareAtPrice: 210.0,
    badge: 'Crafted',
    rating: 5.0,
    reviewCount: 58,
    featured: true,
    description:
      'Minimalist structured carryall crafted from full-grain vegetable-tanned leather with an interior 16-inch laptop sleeve and brass snap closure.',
    fabric: '100% Full-Grain Italian Leather, Cotton Twill Lining',
    care: 'Wipe with dry soft cloth. Condition annually.',
    sizes: ['ONE SIZE'],
    colors: [
      { name: 'Cognac', hex: '#8F4E2E' },
      { name: 'Black', hex: '#191919' }
    ],
    stockBySize: { 'ONE SIZE': 14 },
    image: 'assets/images/tote.svg'
  }
];
