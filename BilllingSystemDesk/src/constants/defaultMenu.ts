import { Product } from '../types';
import { getCategoryIcon } from '../utils/productCatalog';

let seq = 0;
const id = (prefix: string) => `dm_${prefix}_${++seq}`;

const single = (name: string, category: string, price: number): Product => ({
  id: id(category.slice(0, 3)),
  name,
  price,
  category,
  icon: getCategoryIcon(category),
  isDefaultMenu: true,
});

const portion = (name: string, category: string, half: number, full: number): Product => ({
  id: id(category.slice(0, 3)),
  name,
  price: half,
  category,
  icon: getCategoryIcon(category),
  portionPrices: { half, full },
  isDefaultMenu: true,
});

const fullOnly = (name: string, category: string, full: number): Product => ({
  id: id(category.slice(0, 3)),
  name,
  price: full,
  category,
  icon: getCategoryIcon(category),
  portionPrices: { full },
  isDefaultMenu: true,
});

/** Vaishnavi Restaurant default menu — sourced from restaurant menu cards */
export const DEFAULT_MENU_PRODUCTS: Product[] = [
  // ROTI
  single('Tandoori Roti Plain', 'ROTI', 10),
  single('Tawa Roti', 'ROTI', 10),
  single('Rumali Roti', 'ROTI', 15),
  single('Butter Tandoori Roti', 'ROTI', 15),
  single('Missi Roti', 'ROTI', 30),
  single('Lachha Paratha', 'ROTI', 35),
  single('Plain Naan', 'ROTI', 35),
  single('Butter Naan', 'ROTI', 40),
  single('Garlic Naan', 'ROTI', 45),
  single('Stuff Naan', 'ROTI', 50),
  single('Aloo Naan', 'ROTI', 50),
  single('Aloo Chur Chur Naan', 'ROTI', 60),
  single('Gobhi Naan', 'ROTI', 50),
  single('Gobhi Chur Chur Naan', 'ROTI', 60),
  single('Paneer Naan', 'ROTI', 70),

  // PARATHA
  single('Mirchi Paratha', 'PARATHA', 45),
  single('Pudhina Paratha', 'PARATHA', 50),
  single('Aloo Paratha', 'PARATHA', 55),
  single('Aloo Pyaj Paratha', 'PARATHA', 60),
  single('Mix Paratha', 'PARATHA', 70),
  single('Paneer Paratha', 'PARATHA', 80),

  // MAIN COURSE
  portion('Dal Makhani', 'MAIN COURSE', 120, 210),
  portion('Dal Tadka', 'MAIN COURSE', 100, 180),
  portion('Chole Masala', 'MAIN COURSE', 100, 170),
  portion('Rajma Masala', 'MAIN COURSE', 100, 170),
  portion('Aloo Gobhi', 'MAIN COURSE', 100, 170),
  portion('Aloo Matar', 'MAIN COURSE', 100, 180),
  portion('Shahi Paneer', 'MAIN COURSE', 130, 220),
  portion('Matar Paneer', 'MAIN COURSE', 130, 220),
  portion('Palak Paneer', 'MAIN COURSE', 130, 220),
  portion('Mix Veg', 'MAIN COURSE', 130, 220),
  portion('Kadai Chaap', 'MAIN COURSE', 130, 220),
  portion('Soya Masala Chaap', 'MAIN COURSE', 140, 220),
  portion('Paneer Do Pyaza', 'MAIN COURSE', 140, 250),
  portion('Dal Makhani Spl.', 'MAIN COURSE', 140, 250),
  portion('Paneer Butter Masala', 'MAIN COURSE', 150, 270),
  portion('Kadai Paneer', 'MAIN COURSE', 150, 270),
  portion('Paneer Lababdar', 'MAIN COURSE', 150, 270),
  portion('Matar Mushroom', 'MAIN COURSE', 200, 320),
  portion('Mushroom Masala', 'MAIN COURSE', 200, 320),
  portion('Mushroom Do Pyaza', 'MAIN COURSE', 200, 320),
  fullOnly('Aloo Jeera', 'MAIN COURSE', 120),
  fullOnly('Kashmiri Dum Aloo', 'MAIN COURSE', 280),
  fullOnly('Paneer Tikka Masala Gravy', 'MAIN COURSE', 300),
  fullOnly('Malai Kofta', 'MAIN COURSE', 300),

  // SOUP
  single('Hot Sour Soup', 'SOUP', 80),
  single('Manchow Soup', 'SOUP', 90),
  single('Sweet Corn Soup', 'SOUP', 90),
  single('Mix Veg Soup', 'SOUP', 90),
  single('Noodles Soup', 'SOUP', 90),
  single('Tomato Soup', 'SOUP', 100),

  // SPL. TANDOORI CHAAP
  portion('Tandoori Chaap', 'SPL. TANDOORI CHAAP', 110, 200),
  portion('Tandoori Afghani Chaap', 'SPL. TANDOORI CHAAP', 110, 200),
  portion('Tandoori Punjabi Chaap', 'SPL. TANDOORI CHAAP', 110, 200),
  portion('Tandoori Masala Chaap', 'SPL. TANDOORI CHAAP', 110, 200),
  portion('Tandoori Lemon Chaap', 'SPL. TANDOORI CHAAP', 110, 200),
  portion('Tandoori Garlic Chaap', 'SPL. TANDOORI CHAAP', 110, 200),
  portion('Tandoori Achari Chaap', 'SPL. TANDOORI CHAAP', 110, 200),
  portion('Tandoori Malai Chaap', 'SPL. TANDOORI CHAAP', 130, 230),

  // SPL. TANDOORI
  portion('Paneer Tikka', 'SPL. TANDOORI', 130, 210),
  portion('Achari Paneer Tikka', 'SPL. TANDOORI', 130, 210),
  portion('Pudina Paneer Tikka', 'SPL. TANDOORI', 130, 210),
  portion('Mushroom Tikka', 'SPL. TANDOORI', 150, 250),
  portion('Malai Paneer Tikka', 'SPL. TANDOORI', 130, 210),
  portion('Garlic Paneer Tikka', 'SPL. TANDOORI', 130, 210),
  single('Tandoori Veg. Momos (8 pcs)', 'SPL. TANDOORI', 130),
  single('Tandoori Paneer Momos (8 pcs)', 'SPL. TANDOORI', 160),
  single('Tandoori Stuff Chaap', 'SPL. TANDOORI', 210),
  single('Tandoori Stuff Malai Chaap', 'SPL. TANDOORI', 230),

  // SPL. NOODLES
  portion('Veg Noodles', 'SPL. NOODLES', 80, 130),
  portion('Butter Noodles', 'SPL. NOODLES', 80, 130),
  portion('Chilli Garlic Noodles', 'SPL. NOODLES', 80, 130),
  portion('Schezwan Noodles', 'SPL. NOODLES', 80, 130),
  portion('Singapuri Noodles', 'SPL. NOODLES', 90, 150),
  portion('Hakka Noodles', 'SPL. NOODLES', 90, 150),
  portion('Mushroom Noodles', 'SPL. NOODLES', 100, 160),
  portion('Paneer Noodles', 'SPL. NOODLES', 100, 170),

  // RAITA
  single('Plain Raita', 'RAITA', 60),
  single('Boondi Raita', 'RAITA', 70),
  single('Mix Raita', 'RAITA', 90),

  // CHINESE RICE
  portion('Veg Schezwan Rice', 'CHINESE RICE', 70, 110),
  portion('Veg Fry Rice', 'CHINESE RICE', 80, 130),
  portion('Singapuri Rice', 'CHINESE RICE', 80, 130),
  portion('Chilli Garlic Rice', 'CHINESE RICE', 80, 130),
  portion('Paneer Fry Rice', 'CHINESE RICE', 90, 150),
  portion('Mushroom Rice', 'CHINESE RICE', 120, 170),

  // INDIAN RICE
  portion('Plain Rice', 'INDIAN RICE', 70, 120),
  fullOnly('Jeera Rice', 'INDIAN RICE', 120),
  fullOnly('Matar Pulav', 'INDIAN RICE', 130),
  fullOnly('Veg Biryani', 'INDIAN RICE', 170),
  fullOnly('Paneer Biryani', 'INDIAN RICE', 190),
  fullOnly('Chaap Biryani', 'INDIAN RICE', 190),

  // CHINESE
  portion('French Fry', 'CHINESE', 70, 110),
  single('Spring Roll', 'CHINESE', 120),
  portion('Chilli Potato', 'CHINESE', 70, 120),
  portion('Honey Chilli Potato', 'CHINESE', 80, 130),
  portion('Dry Manchurian', 'CHINESE', 90, 150),
  portion('Gravy Manchurian', 'CHINESE', 90, 150),
  portion('Chilli Mushroom', 'CHINESE', 100, 160),
  portion('Gobhi Manchurian Gravy', 'CHINESE', 100, 170),
  portion('Gobhi Manchurian Dry', 'CHINESE', 100, 170),
  portion('Paneer Manchurian Gravy', 'CHINESE', 130, 210),
  portion('Paneer Manchurian Dry', 'CHINESE', 130, 210),
  portion('Chilli Paneer Dry', 'CHINESE', 160, 290),
  portion('Chilli Paneer Gravy', 'CHINESE', 160, 290),

  // SPL. MOMOS
  portion('Veg Momos', 'SPL. MOMOS', 70, 120),
  portion('Paneer Momos', 'SPL. MOMOS', 80, 130),
  portion('Veg Fried Momos', 'SPL. MOMOS', 80, 130),
  portion('Veg Gravy Momos', 'SPL. MOMOS', 90, 150),
  portion('Veg Dry Momos', 'SPL. MOMOS', 90, 150),
  portion('Veg Kurkure Momos', 'SPL. MOMOS', 100, 170),
  portion('Paneer Kurkure Momos', 'SPL. MOMOS', 100, 170),
  portion('Paneer Gravy Momos', 'SPL. MOMOS', 110, 190),
  portion('Paneer Dry Momos', 'SPL. MOMOS', 110, 190),

  // THALIS & COMBOS
  single('Regular Thali', 'THALIS & COMBOS', 170),
  single('Special Thali', 'THALIS & COMBOS', 300),
  single('Rajma Chawal Combo', 'THALIS & COMBOS', 150),
  single('Choley Chawal Combo', 'THALIS & COMBOS', 150),
  single('Dal Chawal Combo', 'THALIS & COMBOS', 150),
];
