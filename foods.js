// Built-in food library: values are per serving shown in the name.
// Your prices: peanut butter ₹433/kg, oats ₹350/kg, milk ₹33/400ml, banana ₹40/dozen.
// Other prices are rough Indian market estimates (₹) – edit them freely; when you log a food
// with a different price/kcal/protein, your values are remembered and used next time.
window.FOOD_LIBRARY = [
  // --- Daily staples ---
  { name: 'Egg (1 whole)', cal: 72, pro: 6.3, price: 7, tag: 'Protein' },
  { name: 'Oats bowl (50g oats + 250ml milk + 2 tbsp peanut butter)', cal: 525, pro: 22.5, price: 52, tag: 'Breakfast' },
  { name: 'Power bowl 1000 kcal (50g oats + 400ml milk + 64g peanut butter + 4 small bananas)', cal: 1000, pro: 38, price: 92, tag: 'Breakfast' },
  { name: 'Rice, raw (100 g)', cal: 358, pro: 7, price: 6, tag: 'Grains' },

  // --- Breakfast parts ---
  { name: 'Oats (50 g)', cal: 190, pro: 6.5, price: 17.5, tag: 'Breakfast' },
  { name: 'Milk (400 ml pack)', cal: 232, pro: 12.8, price: 33, tag: 'Dairy' },
  { name: 'Toned milk (250 ml)', cal: 145, pro: 8, price: 20.6, tag: 'Dairy' },
  { name: 'Full cream milk (250 ml)', cal: 210, pro: 8, price: 17, tag: 'Dairy' },
  { name: 'Peanut butter (2 tbsp, 32 g)', cal: 190, pro: 8, price: 13.9, tag: 'Protein' },
  { name: 'Bread (2 slices)', cal: 140, pro: 5, price: 5, tag: 'Breakfast' },
  { name: 'Poha (1 plate)', cal: 250, pro: 5, price: 10, tag: 'Breakfast' },
  { name: 'Upma (1 plate)', cal: 250, pro: 6, price: 10, tag: 'Breakfast' },
  { name: 'Idli (1 piece)', cal: 58, pro: 2, price: 3, tag: 'Breakfast' },
  { name: 'Dosa, plain (1)', cal: 170, pro: 4, price: 8, tag: 'Breakfast' },
  { name: 'Aloo paratha (1)', cal: 290, pro: 6, price: 15, tag: 'Breakfast' },

  // --- Grains ---
  { name: 'Rice, cooked (1 cup, 150 g)', cal: 195, pro: 4, price: 3, tag: 'Grains' },
  { name: 'Roti / chapati (1)', cal: 105, pro: 3, price: 2, tag: 'Grains' },

  // --- Dal, beans & veg protein ---
  { name: 'Toor dal (1 katori)', cal: 150, pro: 9, price: 7, tag: 'Dal' },
  { name: 'Moong dal (1 katori)', cal: 140, pro: 9, price: 6, tag: 'Dal' },
  { name: 'Rajma (1 katori)', cal: 210, pro: 11, price: 10, tag: 'Dal' },
  { name: 'Chole (1 katori)', cal: 230, pro: 10, price: 10, tag: 'Dal' },
  { name: 'Kala chana, boiled (1 katori)', cal: 150, pro: 8, price: 4, tag: 'Dal' },
  { name: 'Moong sprouts (1 katori)', cal: 105, pro: 7, price: 4, tag: 'Dal' },
  { name: 'Soya chunks, dry (50 g)', cal: 172, pro: 26, price: 8, tag: 'Protein' },
  { name: 'Sattu (40 g)', cal: 165, pro: 9, price: 5, tag: 'Protein' },
  { name: 'Peanuts, roasted (30 g)', cal: 170, pro: 7.5, price: 4, tag: 'Protein' },

  // --- Dairy ---
  { name: 'Curd / dahi (200 g)', cal: 120, pro: 7, price: 14, tag: 'Dairy' },
  { name: 'Paneer (100 g)', cal: 265, pro: 18, price: 40, tag: 'Dairy' },

  // --- Non-veg ---
  { name: 'Egg white (1)', cal: 17, pro: 3.6, price: 7, tag: 'Protein' },
  { name: 'Chicken breast, raw (100 g)', cal: 120, pro: 23, price: 32, tag: 'Protein' },
  { name: 'Chicken curry (1 katori)', cal: 240, pro: 20, price: 35, tag: 'Protein' },

  // --- Sides & snacks ---
  { name: 'Mixed sabzi (1 katori)', cal: 120, pro: 3, price: 10, tag: 'Veg' },
  { name: 'Banana (1 small)', cal: 50, pro: 0.6, price: 3.3, tag: 'Fruit' },
  { name: 'Ghee (1 tsp)', cal: 45, pro: 0, price: 4, tag: 'Extras' },
  { name: 'Samosa (1)', cal: 260, pro: 4, price: 15, tag: 'Snacks' },
  { name: 'Whey protein (1 scoop)', cal: 120, pro: 24, price: 60, tag: 'Protein' },
];

// Logged together by the "Add daily staples" button.
window.DEFAULT_STAPLES = [
  { name: 'Egg (1 whole)', qty: 6 },
  { name: 'Oats bowl (50g oats + 250ml milk + 2 tbsp peanut butter)', qty: 1 },
  { name: 'Rice, raw (100 g)', qty: 2 },
];
