import productImage1 from '../assets/images/products/product-placeholder-1.svg';
import productImage2 from '../assets/images/products/product-placeholder-2.svg';
import productImage3 from '../assets/images/products/product-placeholder-3.svg';

export const products = [
  // Skincare Products
  {
    id: 1,
    name: 'Organic Face Cream',
    description: 'Hydrating cream with natural ingredients for smooth, glowing skin.',
    price: '$29.99',
    image: productImage1,
    category: 'skincare'
  },
  {
    id: 2,
    name: 'Face Mask',
    description: 'Deep cleansing mask with natural clay for a fresh, radiant complexion.',
    price: '$19.99',
    image: productImage2,
    category: 'skincare'
  },
  {
    id: 3,
    name: 'Vitamin C Serum',
    description: 'Brightening serum with natural vitamin C for youthful, radiant skin.',
    price: '$34.99',
    image: productImage3,
    category: 'skincare'
  },
  {
    id: 4,
    name: 'Face Wash',
    description: 'Gentle cleansing face wash with natural ingredients for all skin types.',
    price: '$15.99',
    image: productImage1,
    category: 'skincare'
  },
  
  // Haircare Products
  {
    id: 5,
    name: 'Natural Shampoo',
    description: 'Gentle cleansing formula for all hair types, free from harsh chemicals.',
    price: '$18.99',
    image: productImage2,
    category: 'haircare'
  },
  {
    id: 6,
    name: 'Hair Serum',
    description: 'Repair and restore with our nutrient-rich hair serum for healthier hair.',
    price: '$22.99',
    image: productImage3,
    category: 'haircare'
  },
  {
    id: 7,
    name: 'Hair Oil',
    description: 'Nourishing hair oil with natural extracts for silky, smooth hair.',
    price: '$26.99',
    image: productImage1,
    category: 'haircare'
  },
  {
    id: 8,
    name: 'Hair Conditioner',
    description: 'Deep conditioning treatment for soft, manageable hair.',
    price: '$20.99',
    image: productImage2,
    category: 'haircare'
  },
  
  // Edible Oils Products
  {
    id: 9,
    name: 'Extra Virgin Olive Oil',
    description: 'Cold-pressed organic olive oil rich in antioxidants and healthy fats.',
    price: '$32.99',
    image: productImage3,
    category: 'edible-oils'
  },
  {
    id: 10,
    name: 'Coconut Oil',
    description: 'Pure, unrefined coconut oil perfect for cooking and wellness.',
    price: '$24.99',
    image: productImage1,
    category: 'edible-oils'
  },
  {
    id: 11,
    name: 'Sunflower Oil',
    description: 'Organic sunflower oil with natural vitamin E for healthy cooking.',
    price: '$19.99',
    image: productImage2,
    category: 'edible-oils'
  },
  {
    id: 12,
    name: 'Almond Oil',
    description: 'Premium almond oil for culinary and wellness purposes.',
    price: '$28.99',
    image: productImage3,
    category: 'edible-oils'
  },
  
  // Body Care Products
  {
    id: 13,
    name: 'Body Lotion',
    description: 'Nourishing lotion enriched with essential oils for soft, supple skin.',
    price: '$24.99',
    image: productImage1,
    category: 'body-care'
  },
  {
    id: 14,
    name: 'Body Scrub',
    description: 'Exfoliating scrub with organic sugar for smooth, revitalized skin.',
    price: '$21.99',
    image: productImage2,
    category: 'body-care'
  },
  {
    id: 15,
    name: 'Body Wash',
    description: 'Refreshing body wash with natural fragrances for daily cleansing.',
    price: '$16.99',
    image: productImage3,
    category: 'body-care'
  },
  {
    id: 16,
    name: 'Body Butter',
    description: 'Rich body butter for deep hydration and soft, smooth skin.',
    price: '$27.99',
    image: productImage1,
    category: 'body-care'
  }
];

// Helper function to get products by category
export const getProductsByCategory = (category) => {
  return products.filter(product => product.category === category);
};

// Helper function to get category title
export const getCategoryTitle = (category) => {
  const titles = {
    'skincare': 'Skincare Products',
    'haircare': 'Haircare Products',
    'edible-oils': 'Edible Oils',
    'body-care': 'Body Care Products'
  };
  return titles[category] || 'Products';
};

