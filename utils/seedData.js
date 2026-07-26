require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');

const IMG = {
  // Coconut Oils
  vco1: 'https://images.unsplash.com/photo-1618928628339-f70e35fdbb73?w=600&h=600&fit=crop',
  vco2: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&h=600&fit=crop',
  mct1: 'https://images.unsplash.com/photo-1612540139150-4b6a93836ab6?w=600&h=600&fit=crop',
  hair1: 'https://images.unsplash.com/photo-1526045612212-70caf35c14df?w=600&h=600&fit=crop',
  // Protein & Energy Bars
  bar1: 'https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=600&h=600&fit=crop',
  bar2: 'https://images.unsplash.com/photo-1606755456206-b25206cde27e?w=600&h=600&fit=crop',
  bar3: 'https://images.unsplash.com/photo-1574570173583-e44573cf4741?w=600&h=600&fit=crop',
  bites1: 'https://images.unsplash.com/photo-1609780447631-05b93e5a88ea?w=600&h=600&fit=crop',
  // Sugar & Sweeteners
  sugar1: 'https://images.unsplash.com/photo-1559181567-c3190ca9d222?w=600&h=600&fit=crop',
  jaggery1: 'https://images.unsplash.com/photo-1603569283847-aa295f0d016a?w=600&h=600&fit=crop',
  nectar1: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&h=600&fit=crop',
  // Snacks
  chips1: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=600&h=600&fit=crop',
  chips2: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600&h=600&fit=crop',
  macaroon1: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&h=600&fit=crop',
  trail1: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&h=600&fit=crop',
  // Flour & Baking
  flour1: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&h=600&fit=crop',
  desi1: 'https://images.unsplash.com/photo-1600718374662-0483d2b9da44?w=600&h=600&fit=crop',
  milkpowder1: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&h=600&fit=crop',
  // Milk & Cream
  milk1: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&h=600&fit=crop',
  cream1: 'https://images.unsplash.com/photo-1559181567-c3190ca9d222?w=600&h=600&fit=crop',
  water1: 'https://images.unsplash.com/photo-1598343175492-9e7f7b2563b1?w=600&h=600&fit=crop',
  // Wellness
  butter1: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&h=600&fit=crop',
  lip1: 'https://images.unsplash.com/photo-1599305090598-fe179d501227?w=600&h=600&fit=crop',
  soap1: 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=600&h=600&fit=crop',
  // Combos
  combo1: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=600&h=600&fit=crop',
  combo2: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&h=600&fit=crop',
};

const categoriesData = [
  { name: 'Coconut Oils', slug: 'coconut-oils', description: 'Cold-pressed and wood-pressed oils for cooking, hair, and skin.', displayOrder: 1 },
  { name: 'Protein & Energy Bars', slug: 'protein-energy-bars', description: 'Clean-label bars fueled by coconut.', displayOrder: 2 },
  { name: 'Coconut Sugar & Sweeteners', slug: 'coconut-sugar-sweeteners', description: 'Natural low-GI sweeteners straight from the coconut palm.', displayOrder: 3 },
  { name: 'Coconut Snacks', slug: 'coconut-snacks', description: 'Roasted chips, macaroons, and trail mixes.', displayOrder: 4 },
  { name: 'Coconut Flour & Baking', slug: 'coconut-flour-baking', description: 'Gluten-free flour, desiccated coconut, and milk powder for your kitchen.', displayOrder: 5 },
  { name: 'Coconut Milk & Cream', slug: 'coconut-milk-cream', description: 'Dairy-free milk, cream, and packaged coconut water.', displayOrder: 6 },
  { name: 'Wellness & Personal Care', slug: 'wellness-personal-care', description: 'Coconut-based body butter, lip balm, and soap.', displayOrder: 7 },
  { name: 'Combo Packs & Gift Boxes', slug: 'combo-gift-boxes', description: 'Curated coconut gift sets for every occasion.', displayOrder: 8 },
];

const p = (overrides) => ({
  shortDescription: 'Made with care from farm-fresh coconuts.',
  longDescription: 'Crafted using traditional methods to retain natural nutrients, flavor, and aroma. No additives, no shortcuts — just pure coconut goodness in every batch.',
  ingredients: ['100% Coconut'],
  usageInstructions: 'Store in a cool, dry place. Use as needed.',
  benefits: ['Naturally nutritious', 'No artificial additives', 'Sustainably sourced'],
  tags: ['natural'],
  ...overrides,
});

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Product.deleteMany({});
  await Category.deleteMany({});
  console.log('Cleared existing products and categories.');

  const createdCategories = await Category.insertMany(categoriesData);
  const catMap = {};
  createdCategories.forEach((c) => { catMap[c.slug] = c._id; });
  console.log(`Inserted ${createdCategories.length} categories.`);

  const products = [
    // ── Coconut Oils ──────────────────────────────────────────────────────────
    p({
      name: 'Virgin Coconut Oil (Cold-Pressed)',
      slug: 'virgin-coconut-oil-cold-pressed',
      category: catMap['coconut-oils'],
      images: [IMG.vco1],
      variants: [
        { label: '200ml', price: 249, mrp: 299, stockQuantity: 50, sku: 'VCO-200' },
        { label: '500ml', price: 549, mrp: 649, stockQuantity: 30, sku: 'VCO-500' },
        { label: '1L',    price: 999, mrp: 1199, stockQuantity: 15, sku: 'VCO-1000' },
      ],
      tags: ['cold-pressed', 'vegan', 'no added sugar'],
      isBestSeller: true,
      benefits: ['Rich in MCTs', 'Retains natural aroma', 'Multi-purpose: cooking, skin, hair'],
    }),
    p({
      name: 'Wood-Pressed Coconut Oil',
      slug: 'wood-pressed-coconut-oil',
      category: catMap['coconut-oils'],
      images: [IMG.vco2],
      variants: [
        { label: '500ml', price: 599, mrp: 699,  stockQuantity: 25, sku: 'WPO-500' },
        { label: '1L',    price: 1099, mrp: 1299, stockQuantity: 12, sku: 'WPO-1000' },
      ],
      tags: ['traditional', 'vegan'],
      isFeatured: true,
    }),
    p({
      name: 'Coconut MCT Oil',
      slug: 'coconut-mct-oil',
      category: catMap['coconut-oils'],
      images: [IMG.mct1],
      variants: [
        { label: '300ml', price: 799, mrp: 899, stockQuantity: 20, sku: 'MCT-300' },
      ],
      tags: ['keto-friendly', 'vegan'],
      benefits: ['Fast-absorbing energy source', 'Ideal for keto diets', 'Odourless and tasteless'],
    }),
    p({
      name: 'Coconut Hair Oil',
      slug: 'coconut-hair-oil',
      category: catMap['coconut-oils'],
      images: [IMG.hair1],
      variants: [
        { label: '200ml', price: 199, mrp: 249, stockQuantity: 40, sku: 'CHO-200' },
      ],
      tags: ['hair-care'],
      isNewArrival: true,
    }),

    // ── Protein & Energy Bars ─────────────────────────────────────────────────
    p({
      name: 'Coconut Protein Bar',
      slug: 'coconut-protein-bar',
      category: catMap['protein-energy-bars'],
      images: [IMG.bar1],
      variants: [
        { label: 'Single Bar (40g)', price: 79,  mrp: 99,  stockQuantity: 100, sku: 'CPB-1' },
        { label: 'Pack of 6',        price: 429, mrp: 594, stockQuantity: 40,  sku: 'CPB-6' },
      ],
      tags: ['high-protein', 'gluten-free'],
      isBestSeller: true,
      nutritionalInfo: { protein: '15g', calories: '180kcal', sugar: '4g', fiber: '6g' },
      benefits: ['15g plant protein per bar', 'No refined sugar', 'Great post-workout snack'],
    }),
    p({
      name: 'Coconut Cocoa Protein Bar',
      slug: 'coconut-cocoa-protein-bar',
      category: catMap['protein-energy-bars'],
      images: [IMG.bar2],
      variants: [
        { label: 'Single Bar (40g)', price: 79, mrp: 99, stockQuantity: 90, sku: 'CCB-1' },
      ],
      tags: ['high-protein', 'gluten-free'],
      nutritionalInfo: { protein: '14g', calories: '190kcal', sugar: '5g', fiber: '5g' },
    }),
    p({
      name: 'Coconut Almond Energy Bar',
      slug: 'coconut-almond-energy-bar',
      category: catMap['protein-energy-bars'],
      images: [IMG.bar3],
      variants: [
        { label: 'Single Bar (35g)', price: 69, mrp: 89, stockQuantity: 80, sku: 'CAB-1' },
      ],
      tags: ['energy', 'gluten-free'],
      isNewArrival: true,
    }),
    p({
      name: 'Coconut Date Energy Bites',
      slug: 'coconut-date-energy-bites',
      category: catMap['protein-energy-bars'],
      images: [IMG.bites1],
      variants: [
        { label: 'Pack of 8', price: 199, mrp: 249, stockQuantity: 35, sku: 'CDB-8' },
      ],
      tags: ['no added sugar', 'vegan'],
    }),

    // ── Coconut Sugar & Sweeteners ────────────────────────────────────────────
    p({
      name: 'Coconut Sugar (Crystal)',
      slug: 'coconut-sugar-crystal',
      category: catMap['coconut-sugar-sweeteners'],
      images: [IMG.sugar1],
      variants: [
        { label: '250g', price: 149, mrp: 179, stockQuantity: 60, sku: 'CSC-250' },
        { label: '500g', price: 279, mrp: 329, stockQuantity: 35, sku: 'CSC-500' },
      ],
      tags: ['low-gi', 'vegan'],
      isBestSeller: true,
      benefits: ['Low glycemic index', 'Unrefined, natural sweetener', '1:1 sugar substitute'],
    }),
    p({
      name: 'Coconut Jaggery (Blossom Sugar)',
      slug: 'coconut-jaggery-blossom-sugar',
      category: catMap['coconut-sugar-sweeteners'],
      images: [IMG.jaggery1],
      variants: [
        { label: '400g', price: 189, mrp: 229, stockQuantity: 30, sku: 'CJB-400' },
      ],
      tags: ['traditional', 'vegan'],
    }),
    p({
      name: 'Coconut Nectar Syrup',
      slug: 'coconut-nectar-syrup',
      category: catMap['coconut-sugar-sweeteners'],
      images: [IMG.nectar1],
      variants: [
        { label: '300ml', price: 299, mrp: 349, stockQuantity: 22, sku: 'CNS-300' },
      ],
      tags: ['low-gi', 'vegan'],
      isFeatured: true,
    }),

    // ── Coconut Snacks ────────────────────────────────────────────────────────
    p({
      name: 'Roasted Coconut Chips (Salted)',
      slug: 'roasted-coconut-chips-salted',
      category: catMap['coconut-snacks'],
      images: [IMG.chips1],
      variants: [
        { label: '150g', price: 149, mrp: 179, stockQuantity: 50, sku: 'RCS-150' },
      ],
      tags: ['vegan', 'gluten-free'],
      isBestSeller: true,
    }),
    p({
      name: 'Roasted Coconut Chips (Caramelized)',
      slug: 'roasted-coconut-chips-caramelized',
      category: catMap['coconut-snacks'],
      images: [IMG.chips2],
      variants: [
        { label: '150g', price: 159, mrp: 189, stockQuantity: 45, sku: 'RCC-150' },
      ],
      tags: ['vegan', 'gluten-free'],
    }),
    p({
      name: 'Coconut Macaroons',
      slug: 'coconut-macaroons',
      category: catMap['coconut-snacks'],
      images: [IMG.macaroon1],
      variants: [
        { label: 'Box of 12', price: 249, mrp: 299, stockQuantity: 28, sku: 'CMC-12' },
      ],
      tags: ['gluten-free'],
      isNewArrival: true,
    }),
    p({
      name: 'Coconut Trail Mix',
      slug: 'coconut-trail-mix',
      category: catMap['coconut-snacks'],
      images: [IMG.trail1],
      variants: [
        { label: '200g', price: 219, mrp: 259, stockQuantity: 33, sku: 'CTM-200' },
      ],
      tags: ['vegan'],
    }),

    // ── Coconut Flour & Baking ────────────────────────────────────────────────
    p({
      name: 'Coconut Flour',
      slug: 'coconut-flour',
      category: catMap['coconut-flour-baking'],
      images: [IMG.flour1],
      variants: [
        { label: '500g', price: 199, mrp: 239, stockQuantity: 40, sku: 'CF-500' },
      ],
      tags: ['gluten-free', 'vegan'],
      isFeatured: true,
    }),
    p({
      name: 'Desiccated Coconut (Fine)',
      slug: 'desiccated-coconut-fine',
      category: catMap['coconut-flour-baking'],
      images: [IMG.desi1],
      variants: [
        { label: '250g', price: 129, mrp: 149, stockQuantity: 55, sku: 'DCF-250' },
      ],
      tags: ['vegan'],
    }),
    p({
      name: 'Coconut Milk Powder',
      slug: 'coconut-milk-powder',
      category: catMap['coconut-flour-baking'],
      images: [IMG.milkpowder1],
      variants: [
        { label: '300g', price: 249, mrp: 289, stockQuantity: 26, sku: 'CMP-300' },
      ],
      tags: ['vegan'],
    }),

    // ── Coconut Milk & Cream ──────────────────────────────────────────────────
    p({
      name: 'Coconut Milk (Tetra Pack)',
      slug: 'coconut-milk-tetra-pack',
      category: catMap['coconut-milk-cream'],
      images: [IMG.milk1],
      variants: [
        { label: '1L', price: 179, mrp: 199, stockQuantity: 60, sku: 'CMT-1000' },
      ],
      tags: ['vegan', 'dairy-free'],
      isBestSeller: true,
    }),
    p({
      name: 'Coconut Cream',
      slug: 'coconut-cream',
      category: catMap['coconut-milk-cream'],
      images: [IMG.cream1],
      variants: [
        { label: '400ml', price: 159, mrp: 189, stockQuantity: 38, sku: 'CCR-400' },
      ],
      tags: ['vegan', 'dairy-free'],
    }),
    p({
      name: 'Packaged Coconut Water',
      slug: 'packaged-coconut-water',
      category: catMap['coconut-milk-cream'],
      images: [IMG.water1],
      variants: [
        { label: '200ml', price: 49, mrp: 59, stockQuantity: 100, sku: 'PCW-200' },
      ],
      tags: ['vegan', 'no added sugar'],
      isNewArrival: true,
    }),

    // ── Wellness & Personal Care ──────────────────────────────────────────────
    p({
      name: 'Coconut Body Butter',
      slug: 'coconut-body-butter',
      category: catMap['wellness-personal-care'],
      images: [IMG.butter1],
      variants: [
        { label: '200g', price: 349, mrp: 399, stockQuantity: 24, sku: 'CBB-200' },
      ],
      tags: ['skincare', 'vegan'],
      isFeatured: true,
    }),
    p({
      name: 'Coconut Lip Balm',
      slug: 'coconut-lip-balm',
      category: catMap['wellness-personal-care'],
      images: [IMG.lip1],
      variants: [
        { label: '10g', price: 99, mrp: 129, stockQuantity: 70, sku: 'CLB-10' },
      ],
      tags: ['skincare', 'vegan'],
    }),
    p({
      name: 'Coconut Soap',
      slug: 'coconut-soap',
      category: catMap['wellness-personal-care'],
      images: [IMG.soap1],
      variants: [
        { label: '100g Bar', price: 89, mrp: 109, stockQuantity: 65, sku: 'CSP-100' },
      ],
      tags: ['skincare', 'vegan'],
    }),

    // ── Combo Packs & Gift Boxes ──────────────────────────────────────────────
    p({
      name: 'Coconut Essentials Gift Box',
      slug: 'coconut-essentials-gift-box',
      category: catMap['combo-gift-boxes'],
      images: [IMG.combo1],
      variants: [
        { label: 'Box of 5 items', price: 999, mrp: 1299, stockQuantity: 18, sku: 'CGB-5' },
      ],
      tags: ['gifting'],
      isFeatured: true,
      shortDescription: 'A curated box of our bestsellers — perfect for gifting.',
    }),
    p({
      name: 'Festive Coconut Hamper',
      slug: 'festive-coconut-hamper',
      category: catMap['combo-gift-boxes'],
      images: [IMG.combo2],
      variants: [
        { label: 'Premium Hamper', price: 1599, mrp: 1999, stockQuantity: 10, sku: 'FCH-1' },
      ],
      tags: ['gifting'],
      isNewArrival: true,
    }),
  ];

  await Product.insertMany(products);
  console.log(`Inserted ${products.length} products.`);

  await mongoose.disconnect();
  console.log('Seeding complete. Disconnected.');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});