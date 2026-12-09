const menuItems = [
  // PASTA
  {
    name: 'CREAMY CHICKEN ALFREDO PASTA',
    category: 'PASTA',
    subCategory: 'OVEN BAKED PASTA',
    description:
      'Penne pasta baked in rich garlic parmesan Alfredo cream sauce with tender grilled chicken strips and melted mozzarella.',
    image:
      'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80',
    basePrice: 850,
    options: [
      { name: 'Regular Bowl', price: 850 },
      { name: 'Large Sharing Pan', price: 1450 },
    ],
    badges: ['NEW'],
    isAvailable: true,
  },
  {
    name: 'FLAMING PERI PERI PASTA',
    category: 'PASTA',
    subCategory: 'OVEN BAKED PASTA',
    description:
      'Spicy peri-peri infused cream sauce tossed with smoked chicken chunks, jalapenos, bell peppers, and golden cheese crust.',
    image:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
    basePrice: 890,
    options: [
      { name: 'Regular Bowl', price: 890 },
      { name: 'Large Sharing Pan', price: 1500 },
    ],
    badges: ['SPICY'],
    isAvailable: true,
  },
  {
    name: 'CLASSIC LASAGNA BAKE',
    category: 'PASTA',
    subCategory: 'OVEN BAKED PASTA',
    description:
      'Layered pasta sheets with slow-simmered minced chicken marinara, creamy bechamel, oregano, and bubbling cheddar-mozzarella.',
    image:
      'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=800&q=80',
    basePrice: 950,
    options: [
      { name: 'Single Portion', price: 950 },
      { name: 'Double Portion', price: 1650 },
    ],
    badges: [],
    isAvailable: true,
  },

  // PIZZAS - CLASSIC FLAVORS
  {
    name: 'CREAMY TIKKA PIZZA',
    category: 'PIZZAS',
    subCategory: 'CLASSIC FLAVORS',
    description:
      'Signature smoky Pakistani chicken tikka chunks, red onions, creamy garlic mayo drizzle, and 100% real mozzarella on hand-tossed dough.',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    basePrice: 750,
    options: [
      { name: 'Small (6")', price: 750 },
      { name: 'Medium (9")', price: 1350 },
      { name: 'Large (12")', price: 1850 },
    ],
    badges: ['NEW'],
    isAvailable: true,
  },
  {
    name: 'CHICKEN FAJITA PIZZA',
    category: 'PIZZAS',
    subCategory: 'CLASSIC FLAVORS',
    description:
      'Zesty Mexican-style marinated chicken, green bell peppers, caramelized onions, and signature herb tomato sauce.',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    basePrice: 750,
    options: [
      { name: 'Small (6")', price: 750 },
      { name: 'Medium (9")', price: 1350 },
      { name: 'Large (12")', price: 1850 },
    ],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'CLASSIC PEPPERONI FEAST',
    category: 'PIZZAS',
    subCategory: 'CLASSIC FLAVORS',
    description:
      'Double layer of crispy halal beef pepperoni, rich Italian herb sauce, and extra stretchy mozzarella cheese.',
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80',
    basePrice: 800,
    options: [
      { name: 'Small (6")', price: 800 },
      { name: 'Medium (9")', price: 1450 },
      { name: 'Large (12")', price: 1950 },
    ],
    badges: [],
    isAvailable: true,
  },

  // PIZZAS - FAVORITE FLAVORS
  {
    name: 'CHICKEN ALFREDO PIZZA',
    category: 'PIZZAS',
    subCategory: 'FAVORITE FLAVORS',
    description:
      'Velvety garlic Alfredo base topped with seasoned grilled chicken, button mushrooms, black olives, and parmesan flakes.',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
    basePrice: 850,
    options: [
      { name: 'Small (6")', price: 850 },
      { name: 'Medium (9")', price: 1500 },
      { name: 'Large (12")', price: 2050 },
    ],
    badges: ['NEW'],
    isAvailable: true,
  },
  {
    name: 'PERI PERI FIRE PIZZA',
    category: 'PIZZAS',
    subCategory: 'FAVORITE FLAVORS',
    description:
      'Fiery peri-peri chicken, pickled jalapenos, sweet corn, red onions, and signature spicy peri drizzle.',
    image:
      'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80',
    basePrice: 850,
    options: [
      { name: 'Small (6")', price: 850 },
      { name: 'Medium (9")', price: 1500 },
      { name: 'Large (12")', price: 2050 },
    ],
    badges: ['SPICY'],
    isAvailable: true,
  },
  {
    name: 'CROWN CRUST CHEESY',
    category: 'PIZZAS',
    subCategory: 'FAVORITE FLAVORS',
    description:
      'Stuffed seekh kabab & cream cheese pockets around the crust, loaded with smoked chicken, olives, and jalapenos.',
    image:
      'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=800&q=80',
    basePrice: 950,
    options: [
      { name: 'Medium (9")', price: 1650 },
      { name: 'Large (12")', price: 2250 },
    ],
    badges: ['NEW', 'SPICY'],
    isAvailable: true,
  },

  // DEALS
  {
    name: 'WACKY DEAL: LARGE PIZZA + 2 LAVA CAKES',
    category: 'DEALS',
    subCategory: 'VALUE DEALS',
    description:
      'Buy 1 Large Pizza from Classic Flavors and get 2 warm Choco Lava Cakes absolutely free!',
    image:
      'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=800&q=80',
    basePrice: 1700,
    options: [
      { name: 'Creamy Tikka + 2 Lava Cakes', price: 1700 },
      { name: 'Chicken Fajita + 2 Lava Cakes', price: 1700 },
      { name: 'Peri Peri Fire + 2 Lava Cakes', price: 1850 },
    ],
    badges: ['DEAL', 'NEW'],
    isAvailable: true,
  },
  {
    name: 'DUO FEAST COMBO',
    category: 'DEALS',
    subCategory: 'VALUE DEALS',
    description:
      '2 Medium Pizzas of your choice, 6pcs Oven-Baked Chicken Wings, and a 1.5L chilled soft drink.',
    image:
      'https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80',
    basePrice: 2850,
    options: [
      { name: 'Classic Combo', price: 2850 },
      { name: 'Favorite Upgrade', price: 3150 },
    ],
    badges: ['DEAL'],
    isAvailable: true,
  },
  {
    name: 'FAMILY PARTY PACK',
    category: 'DEALS',
    subCategory: 'VALUE DEALS',
    description:
      '2 Large Pizzas, 1 Garlic Bread Supreme, 8pcs Spicy Wings, and 2x 1.5L Drinks for the whole family.',
    image:
      'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=800&q=80',
    basePrice: 4450,
    options: [{ name: 'Family Pack', price: 4450 }],
    badges: ['DEAL'],
    isAvailable: true,
  },

  // BOX MEALS
  {
    name: 'MY QUICKBOX SOLO MEAL',
    category: 'BOX MEALS',
    subCategory: 'ALL-IN-ONE BOXES',
    description:
      '1 Personal 6" Pizza, 4pcs Crispy Wings, Potato Wedges, Garlic Dip, and a 345ml Cold Drink.',
    image:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    basePrice: 1090,
    options: [
      { name: 'Tikka Box', price: 1090 },
      { name: 'Peri Peri Box', price: 1150 },
    ],
    badges: ['DEAL'],
    isAvailable: true,
  },
  {
    name: 'CRUNCHY PASTA BOX MEAL',
    category: 'BOX MEALS',
    subCategory: 'ALL-IN-ONE BOXES',
    description:
      'Regular Creamy Chicken Alfredo Pasta served with 2 Garlic Bread slices and a 345ml Drink.',
    image:
      'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    basePrice: 1050,
    options: [{ name: 'Regular Box', price: 1050 }],
    badges: ['NEW'],
    isAvailable: true,
  },
  {
    name: 'DOUBLE CRUNCH WINGS BOX',
    category: 'BOX MEALS',
    subCategory: 'ALL-IN-ONE BOXES',
    description:
      '4pcs Hot Peri Wings, 2 Chicken Tikka Rolls, Seasoned Wedges, Garlic Dip, and a 345ml Cold Drink.',
    image:
      'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?auto=format&fit=crop&w=800&q=80',
    basePrice: 1190,
    options: [
      { name: 'BBQ Box', price: 1190 },
      { name: 'Peri Peri Box', price: 1250 },
    ],
    badges: ['DEAL', 'SPICY'],
    isAvailable: true,
  },

  // ROLLS
  {
    name: 'CHEESY CHICKEN TIKKA ROLLS',
    category: 'ROLLS',
    subCategory: 'BAKED ROLLS',
    description:
      '4 oven-baked golden dough pinwheels stuffed with smoky chicken tikka, cheddar, and mint-garlic sauce.',
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80',
    basePrice: 650,
    options: [
      { name: '4 Pieces', price: 650 },
      { name: '8 Pieces', price: 1190 },
    ],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'SPICY BEHARI KABAB ROLLS',
    category: 'ROLLS',
    subCategory: 'BAKED ROLLS',
    description:
      '4 flaky stuffed bread rolls packed with spiced Behari chicken, red onion rings, and melted mozzarella.',
    image:
      'https://images.unsplash.com/photo-1562967916-eb82221dfb92?auto=format&fit=crop&w=800&q=80',
    basePrice: 690,
    options: [
      { name: '4 Pieces', price: 690 },
      { name: '8 Pieces', price: 1250 },
    ],
    badges: ['SPICY'],
    isAvailable: true,
  },
  {
    name: 'CREAMY MALAI BOTI ROLLS',
    category: 'ROLLS',
    subCategory: 'BAKED ROLLS',
    description:
      '4 oven-baked pinwheel rolls filled with tender malai boti chicken, mozzarella, and green herb drizzle.',
    image:
      'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=800&q=80',
    basePrice: 720,
    options: [
      { name: '4 Pieces', price: 720 },
      { name: '8 Pieces', price: 1320 },
    ],
    badges: ['NEW'],
    isAvailable: true,
  },

  // SIDES
  {
    name: 'CHEESY GARLIC BREAD',
    category: 'SIDES',
    subCategory: 'OVEN SIDES',
    description:
      '4 thick toasted baguette slices brushed with roasted garlic butter, parsley, and molten mozzarella.',
    image:
      'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?auto=format&fit=crop&w=800&q=80',
    basePrice: 490,
    options: [
      { name: '4 Slices', price: 490 },
      { name: '8 Slices', price: 890 },
    ],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'SEASONED POTATO WEDGES',
    category: 'SIDES',
    subCategory: 'OVEN SIDES',
    description:
      'Crispy skin-on oven-baked potato wedges dusted with Cajun spice blend and served with ranch dip.',
    image:
      'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=800&q=80',
    basePrice: 450,
    options: [
      { name: 'Regular', price: 450 },
      { name: 'Large', price: 750 },
    ],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'LOADED CHEESE FRIES',
    category: 'SIDES',
    subCategory: 'OVEN SIDES',
    description:
      'Crispy golden crinkle fries smothered in warm cheddar sauce, melted mozzarella, and sliced jalapenos.',
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
    basePrice: 590,
    options: [
      { name: 'Regular Tray', price: 590 },
      { name: 'Sharing Tray', price: 950 },
    ],
    badges: ['NEW'],
    isAvailable: true,
  },

  // CHICKEN
  {
    name: 'FLAMING BBQ CHICKEN WINGS',
    category: 'CHICKEN',
    subCategory: 'WINGS & TENDERS',
    description:
      'Juicy oven-roasted chicken wings glazed in smoky hickory BBQ sauce with toasted sesame seeds.',
    image:
      'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=800&q=80',
    basePrice: 650,
    options: [
      { name: '6 Pieces', price: 650 },
      { name: '12 Pieces', price: 1190 },
    ],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'PERI PERI HOT WINGS',
    category: 'CHICKEN',
    subCategory: 'WINGS & TENDERS',
    description:
      'Fiery chili-garlic marinated wings baked until crisp and tossed in extra-hot peri peri glaze.',
    image:
      'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=800&q=80',
    basePrice: 690,
    options: [
      { name: '6 Pieces', price: 690 },
      { name: '12 Pieces', price: 1250 },
    ],
    badges: ['SPICY'],
    isAvailable: true,
  },
  {
    name: 'CRISPY CHICKEN TENDERS',
    category: 'CHICKEN',
    subCategory: 'WINGS & TENDERS',
    description:
      'Golden-breaded halal chicken breast tenders baked crisp and served with creamy honey mustard dip.',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
    basePrice: 750,
    options: [
      { name: '5 Tenders', price: 750 },
      { name: '10 Tenders', price: 1390 },
    ],
    badges: ['NEW'],
    isAvailable: true,
  },

  // DESSERTS
  {
    name: 'CHOCO LAVA CAKE',
    category: 'DESSERTS',
    subCategory: 'SWEET TREATS',
    description:
      'Warm dark chocolate sponge cake with an irresistible molten Belgian chocolate center.',
    image:
      'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80',
    basePrice: 420,
    options: [
      { name: 'Single Cake', price: 420 },
      { name: 'Twin Pack (2 Cakes)', price: 780 },
    ],
    badges: ['NEW'],
    isAvailable: true,
  },
  {
    name: 'CINNAMON SUGAR TWISTS',
    category: 'DESSERTS',
    subCategory: 'SWEET TREATS',
    description:
      'Freshly baked sweet butter bread twists coated in cinnamon sugar with warm vanilla icing dip.',
    image:
      'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
    basePrice: 480,
    options: [{ name: '8 Twists', price: 480 }],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'LOTUS BISCOFF CHEESECAKE CUP',
    category: 'DESSERTS',
    subCategory: 'SWEET TREATS',
    description:
      'Creamy chilled cheesecake layered with caramelized Lotus Biscoff spread and crushed biscuit crumble.',
    image:
      'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
    basePrice: 550,
    options: [{ name: 'Single Cup', price: 550 }],
    badges: ['NEW'],
    isAvailable: true,
  },

  // DIPS
  {
    name: 'SIGNATURE GARLIC HERB DIP',
    category: 'DIPS',
    subCategory: 'SAUCE CUPS',
    description: 'Creamy house-whipped garlic herb dip — the ultimate pizza crust companion.',
    image:
      'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=800&q=80',
    basePrice: 120,
    options: [{ name: 'Single Cup (50ml)', price: 120 }],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'CHIPOTLE RANCH DIP',
    category: 'DIPS',
    subCategory: 'SAUCE CUPS',
    description: 'Smoky chipotle pepper blended with cool buttermilk ranch.',
    image:
      'https://images.unsplash.com/photo-1585325701956-60dd9c8553bc?auto=format&fit=crop&w=800&q=80',
    basePrice: 120,
    options: [{ name: 'Single Cup (50ml)', price: 120 }],
    badges: ['SPICY'],
    isAvailable: true,
  },
  {
    name: 'JALAPENO HONEY MUSTARD DIP',
    category: 'DIPS',
    subCategory: 'SAUCE CUPS',
    description:
      'Sweet golden honey mustard blended with zesty chopped jalapenos for tenders and crusts.',
    image:
      'https://images.unsplash.com/photo-1607532941433-304659e8198a?auto=format&fit=crop&w=800&q=80',
    basePrice: 140,
    options: [{ name: 'Single Cup (50ml)', price: 140 }],
    badges: ['NEW'],
    isAvailable: true,
  },

  // DRINKS
  {
    name: 'PEPSI / 7UP CHILLED',
    category: 'DRINKS',
    subCategory: 'BEVERAGES',
    description: 'Ice-cold carbonated soft drink to pair with your hot pizza.',
    image:
      'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80',
    basePrice: 180,
    options: [
      { name: '345ml Bottle', price: 180 },
      { name: '1.5 Liter Bottle', price: 320 },
    ],
    badges: [],
    isAvailable: true,
  },
  {
    name: 'MINT LEMONADE SPARKLER',
    category: 'DRINKS',
    subCategory: 'BEVERAGES',
    description: 'Refreshing freshly squeezed lime, crushed garden mint, and sparkling fizz.',
    image:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    basePrice: 290,
    options: [{ name: 'Regular Cup (400ml)', price: 290 }],
    badges: ['NEW'],
    isAvailable: true,
  },
  {
    name: 'PEACH ICED TEA CHILLER',
    category: 'DRINKS',
    subCategory: 'BEVERAGES',
    description: 'Brewed black tea chilled over ice with sweet orchard peach nectar and fresh lemon.',
    image:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
    basePrice: 270,
    options: [{ name: 'Regular Cup (400ml)', price: 270 }],
    badges: [],
    isAvailable: true,
  },
];

const vouchers = [
  {
    code: 'QUICK20',
    discountType: 'percent',
    value: 20,
    minOrder: 0,
    isActive: true,
  },
  {
    code: 'WELCOME200',
    discountType: 'flat',
    value: 200,
    minOrder: 800,
    isActive: true,
  },
];

const defaultUsers = [
  {
    name: 'QuickBite Admin',
    email: 'admin@quickbite.pk',
    password: 'admin123',
    phone: '0300-1112233',
    role: 'admin',
    savedAddresses: [
      {
        label: 'Office',
        address: 'Plot 14, Main Boulevard Gulberg III, Lahore',
        street: 'Main Boulevard',
        area: 'Gulberg III',
        floor: '2nd Floor',
        lat: 31.5105,
        lng: 74.3487,
      },
    ],
  },
  {
    name: 'Ayesha Khan',
    email: 'user@quickbite.pk',
    password: 'user123',
    phone: '0321-4455667',
    role: 'customer',
    savedAddresses: [
      {
        label: 'Home',
        address: 'House 28-B, Street 6, DHA Phase 5, Lahore',
        street: 'Street 6',
        area: 'DHA Phase 5',
        floor: 'Ground Floor',
        lat: 31.4697,
        lng: 74.4071,
      },
    ],
  },
];

module.exports = {
  menuItems,
  vouchers,
  defaultUsers,
};
