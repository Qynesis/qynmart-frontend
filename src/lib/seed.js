/** Example shops and products (all invented) until QynMart's backend exists. Amounts are in taka. */

/**
 * The same categories and ids QynPOS publishes to. `commissionBp`: QynMart's share in basis points (1000 = 10%), low
 * where margins are thin (phones), higher in fashion. Starting points: the admin page changes them.
 */
export const CATEGORIES = [
  { id: 'men-tshirts', top: 'Men', name: 'T-shirts', commissionBp: 1000 },
  { id: 'men-shirts', top: 'Men', name: 'Shirts', commissionBp: 1000 },
  { id: 'men-panjabi', top: 'Men', name: 'Panjabi', commissionBp: 1000 },
  { id: 'men-trousers', top: 'Men', name: 'Trousers & jeans', commissionBp: 1000 },
  { id: 'women-saree', top: 'Women', name: 'Saree', commissionBp: 1000 },
  { id: 'women-kameez', top: 'Women', name: 'Salwar kameez', commissionBp: 1000 },
  { id: 'women-tops', top: 'Women', name: 'Tops & dresses', commissionBp: 1000 },
  { id: 'bags', top: 'Women', name: 'Bags & accessories', commissionBp: 1000 },
  { id: 'shoes-men', top: 'Shoes', name: "Men's shoes", commissionBp: 900 },
  { id: 'shoes-women', top: 'Shoes', name: "Women's shoes", commissionBp: 900 },
  { id: 'shoes-kids', top: 'Shoes', name: "Kids' shoes", commissionBp: 900 },
  { id: 'mobiles', top: 'Electronics', name: 'Mobile phones', commissionBp: 250 },
  { id: 'laptops', top: 'Electronics', name: 'Laptops & computers', commissionBp: 300 },
  { id: 'audio', top: 'Electronics', name: 'Audio & accessories', commissionBp: 600 },
  { id: 'appliances', top: 'Electronics', name: 'Home appliances', commissionBp: 400 },
  { id: 'home', top: 'Home', name: 'Kitchen & living', commissionBp: 700 },
  { id: 'hardware', top: 'Home', name: 'Tools & hardware', commissionBp: 600 },
  { id: 'beauty', top: 'Beauty', name: 'Skin & hair care', commissionBp: 800, needsApproval: true },
  { id: 'health', top: 'Beauty', name: 'Health & wellness', commissionBp: 500, needsApproval: true },
  { id: 'kids-clothing', top: 'Kids', name: 'Clothing', commissionBp: 900 },
  { id: 'toys', top: 'Kids', name: 'Toys & baby', commissionBp: 800 },
  { id: 'books', top: 'Books & sport', name: 'Books & stationery', commissionBp: 500 },
  { id: 'sports', top: 'Books & sport', name: 'Sports & outdoor', commissionBp: 800 },
  { id: 'ebooks', top: 'Digital Product', name: 'E-books', commissionBp: 500 },
  { id: 'templates', top: 'Digital Product', name: 'Design templates', commissionBp: 500 },
  { id: 'software', top: 'Digital Product', name: 'Software', commissionBp: 500 },
]
export const PAYMENT_FEE_BP = 200

export const TOPS = [
  { slug: 'women', name: 'Women', photos: ['/products/women.webp'] },
  { slug: 'men', name: 'Men', photos: ['/products/men.webp'] },
  { slug: 'shoes', name: 'Shoes', photos: ['/products/shoes.webp'] },
  { slug: 'electronics', name: 'Electronics', photos: ['/products/electronics.webp'] },
  { slug: 'home', name: 'Home', photos: ['/products/home.webp'] },
  { slug: 'beauty', name: 'Beauty', photos: ['/products/beauty.webp'] },
  { slug: 'kids', name: 'Kids', photos: ['/products/kids.webp'] },
  { slug: 'books-sport', name: 'Books & sport', photos: ['/products/books-sport.webp'] },
  { slug: 'digital-product', name: 'Digital Product', photos: [] },
]

/** `qynpos`: the shop runs QynPOS, so its stock is the counted stock of the shop itself */
export const STORES = [
  { id: 'meghna', name: 'Meghna Footwear', area: 'Elephant Road, Dhaka', since: 2011, rating: 4.7, qynpos: true, color: '#d4572f', about: 'Shoes and sandals for the whole family, fitted in the shop since 2011.' },
  { id: 'nobo', name: 'Nobo Threads', area: 'Mirpur 10, Dhaka', since: 2018, rating: 4.6, qynpos: true, color: '#4674a8', about: 'Everyday cotton for men and children, cut and sewn in Mirpur.' },
  { id: 'taant', name: 'Taant Ghor', area: 'Tangail Sadar', since: 2004, rating: 4.9, qynpos: true, color: '#a5325a', about: 'Handloom sarees and kameez, straight from weavers in Tangail.' },
  { id: 'current', name: 'Current Electronics', area: 'Agrabad, Chattogram', since: 2015, rating: 4.5, qynpos: true, color: '#3d4a78', about: 'Phones, audio and appliances with a service desk in the shop.' },
  { id: 'ghorer', name: 'Ghorer Jinish', area: 'Zindabazar, Sylhet', since: 2016, rating: 4.6, qynpos: false, color: '#d98c2b', about: 'Useful things for kitchens and living rooms.' },
  { id: 'rupali', name: 'Rupali Care', area: 'Khulna Sadar', since: 2020, rating: 4.4, qynpos: false, color: '#c98a6b', about: 'Skin and hair care with batch numbers and dates on every page.' },
  { id: 'kolom', name: 'Kolom Khata', area: 'Nilkhet, Dhaka', since: 1998, rating: 4.8, qynpos: false, color: '#2f6f8f', about: 'Books, notebooks and games from a Nilkhet corner shop.' },
]

const SHOE = ['39', '40', '41', '42', '43']
const WEAR = ['S', 'M', 'L', 'XL']
const p = (id, store, categoryId, title, price, o = {}) => ({
  photos: ['/products/' + id + '.webp', ...(['p01', 'p05', 'p08', 'p09', 'p11', 'p12', 'p14', 'p17', 'p19', 'p31'].includes(id) ? ['/products/' + id + '-2.webp'] : [])],
  id, store, categoryId, title, price, regular: null, stock: 12, sizes: [], rating: 4.5, reviews: 24, sold: 60, returnDays: 7, warranty: '', weight: 400, status: 'live', day: 10, text: '', ...o,
})

export const PRODUCTS = [
  p('p01', 'meghna', 'shoes-men', 'Black low-top sneakers', 1690, { regular: 2100, sizes: SHOE, rating: 4.7, reviews: 214, sold: 840, stock: 9, text: 'Tonal black upper on a stitched rubber sole. Runs true to size; go half a size up for wide feet.' }),
  p('p02', 'meghna', 'shoes-women', 'Burgundy wedge sandals', 1290, { sizes: ['36', '37', '38', '39', '40'], rating: 4.6, reviews: 98, sold: 410, stock: 14, text: 'Full-grain leather straps and a soft footbed. Lightweight platform sole.' }),
  p('p03', 'meghna', 'shoes-kids', 'Pink sneakers for kids', 1150, { sizes: ['28', '29', '30', '31', '32'], rating: 4.4, reviews: 61, sold: 320, stock: 22, text: 'Light, washable and quick to dry. Soft padded collar.' }),
  p('p04', 'meghna', 'shoes-men', 'Everyday white sneakers', 2450, { sizes: SHOE, rating: 4.8, reviews: 156, sold: 505, stock: 3, text: 'Cushioned sole and a high collar for long days standing.' }),
  p('p05', 'nobo', 'men-tshirts', 'White cotton T-shirt', 450, { regular: 590, sizes: WEAR, rating: 4.6, reviews: 402, sold: 2310, stock: 120, text: '200 gsm combed cotton, pre-washed so it keeps its size.' }),
  p('p06', 'nobo', 'men-shirts', 'Blue button-down shirt', 1250, { sizes: WEAR, rating: 4.5, reviews: 133, sold: 640, stock: 31, text: 'Button-down collar, chest pocket, full sleeves.' }),
  p('p07', 'nobo', 'men-trousers', 'Straight blue jeans', 1590, { sizes: ['30', '32', '34', '36'], rating: 4.3, reviews: 87, sold: 390, stock: 18, text: 'Sturdy denim with a little stretch. Straight from hip to hem.' }),
  p('p08', 'taant', 'men-panjabi', 'White cotton panjabi', 2200, { regular: 2600, sizes: ['40', '42', '44', '46'], rating: 4.9, reviews: 178, sold: 720, stock: 16, text: 'Handloom cotton. The placket is stitched by hand, so no two are quite the same.' }),
  p('p09', 'taant', 'women-saree', 'Rose handloom saree', 3400, { rating: 4.9, reviews: 265, sold: 910, stock: 7, returnDays: 3, text: 'Woven in Tangail, 12 hands long with an unstitched blouse piece.' }),
  p('p10', 'taant', 'women-saree', 'Cotton saree with gold border', 2650, { regular: 3100, rating: 4.7, reviews: 141, sold: 480, stock: 11, returnDays: 3, text: 'Light cotton for all-day wear. Wash by hand in cold water.' }),
  p('p11', 'taant', 'women-kameez', 'Blue embroidered kameez set', 1980, { sizes: WEAR, rating: 4.6, reviews: 119, sold: 430, stock: 20, text: 'Kameez, salwar and dupatta with embroidered details.' }),
  p('p12', 'current', 'audio', 'Over-ear wireless headphones', 3200, { regular: 3900, rating: 4.5, reviews: 342, sold: 1190, stock: 26, warranty: '6 months', text: '40 hours on one charge, folds flat, works with a cable too.' }),
  p('p13', 'current', 'audio', 'Pocket earbuds', 1450, { rating: 4.2, reviews: 520, sold: 2650, stock: 64, warranty: '6 months', text: 'Small case, USB-C charging, two sizes of tips in the box.' }),
  p('p14', 'current', 'mobiles', 'A6 phone, 8/128 GB', 18990, { rating: 4.4, reviews: 88, sold: 260, stock: 8, warranty: '1 year official', returnDays: 3, text: '6.6-inch screen, 5000 mAh battery, two SIMs. Sealed box with official warranty card.' }),
  p('p15', 'current', 'laptops', '14-inch student laptop', 46500, { rating: 4.5, reviews: 34, sold: 72, stock: 4, warranty: '2 years', returnDays: 3, text: '16 GB memory, 512 GB storage, 1.4 kg. Charger and sleeve included.' }),
  p('p16', 'current', 'appliances', 'Compact toaster oven', 2350, { rating: 4.7, reviews: 210, sold: 980, stock: 17, warranty: '1 year', text: 'Compact countertop oven with two controls and a removable tray.' }),
  p('p17', 'current', 'appliances', 'Kitchen blender with two jars', 3150, { regular: 3600, rating: 4.4, reviews: 97, sold: 350, stock: 0, warranty: '1 year', text: '600 watt motor. A large jar for juice and a small one for spices.' }),
  p('p18', 'current', 'audio', 'Fitness watch', 2790, { rating: 4.3, reviews: 164, sold: 610, stock: 13, warranty: '6 months', text: 'Steps, sleep and heart rate. Seven days on a charge.' }),
  p('p19', 'ghorer', 'home', 'Sunset dome table lamp', 1380, { rating: 4.6, reviews: 73, sold: 240, stock: 15, text: 'Curved metal shade with a slim stem and a warm glow.' }),
  p('p20', 'ghorer', 'home', 'Speckled stoneware cups', 620, { regular: 750, rating: 4.8, reviews: 188, sold: 1120, stock: 40, text: 'Thick walls that keep tea hot. Safe in the microwave.' }),
  p('p21', 'ghorer', 'appliances', 'Black electric kettle, 1.7 litre', 1290, { rating: 4.5, reviews: 251, sold: 1430, stock: 33, warranty: '1 year', text: 'Boils in five minutes and switches itself off.' }),
  p('p22', 'ghorer', 'hardware', 'Home tool box, 32 pieces', 1890, { rating: 4.4, reviews: 45, sold: 170, stock: 10, text: 'Hammer, screwdrivers, pliers, tape and the small parts you always look for.' }),
  p('p23', 'rupali', 'beauty', 'Vitamin C serum, 30 ml', 780, { rating: 4.3, reviews: 309, sold: 1750, stock: 52, returnDays: 0, text: 'For morning use under sunscreen. Expiry date is printed on the box and shown on your order.' }),
  p('p24', 'rupali', 'beauty', 'Hydrating serum, 50 ml', 420, { regular: 520, rating: 4.2, reviews: 176, sold: 890, stock: 47, returnDays: 0, text: 'Light texture for oily skin. No added perfume.' }),
  p('p27', 'kolom', 'books', 'Classic Bangla stories collection', 950, { regular: 1200, rating: 4.9, reviews: 152, sold: 560, stock: 19, text: 'A selection of hardbacks. Large type on cream paper.' }),
  p('p28', 'kolom', 'toys', 'Wooden stacking rainbow', 690, { rating: 4.7, reviews: 94, sold: 380, stock: 24, text: 'Solid wood, water-based paint, no small parts. From 18 months.' }),
  p('p29', 'kolom', 'sports', 'Red leather cricket ball', 1450, { rating: 4.5, reviews: 67, sold: 210, stock: 12, text: 'Stitched seam for practice and match play.' }),
  p('p30', 'nobo', 'kids-clothing', "Children's T-shirt", 320, { sizes: ['4', '6', '8', '10'], rating: 4.6, reviews: 143, sold: 870, stock: 58, text: 'The same heavy cotton as our adult shirts, cut for climbing things.' }),
  p('p31', 'meghna', 'bags', 'Chestnut leather crossbody bag', 2890, { regular: 3400, rating: 4.7, reviews: 82, sold: 260, stock: 6, text: 'Adjustable shoulder strap. Inside zip pocket.' }),
  p('p32', 'nobo', 'bags', 'City backpack, 20 litre', 1750, { rating: 4.5, reviews: 128, sold: 540, stock: 21, text: 'Padded laptop sleeve, rain cover in the base.' }),
]

/** Paid spots running now. `until` is days from today */
export const BOOSTED = [['p12', 5], ['p09', 3], ['p20', 6], ['p01', 2]]

export const BANNERS = [
  { id: 'b1', store: 'taant', title: 'Eid sarees, straight from the loom', text: 'Handloom from Tangail, from ৳2,650', to: '/s/taant', photos: ['/products/banner-1.webp'] },
  { id: 'b2', store: 'current', title: 'Forty hours of music on one charge', text: 'Wireless headphones, now ৳3,200', to: '/p/p12', photos: ['/products/banner-2.webp'] },
]

export const REVIEWS = [
  { name: 'Nusrat', stars: 5, text: 'Exactly what the picture showed. Came in two days.', at: '2026-12-16',
    replies: [
      { name: 'Rafi', text: 'Was that delivery inside Dhaka?' },
      { name: 'Nusrat', text: 'Yes, it arrived in Mirpur on the second afternoon.' },
      { name: 'Shop', seller: true, text: 'Thanks for sharing, Nusrat. You can check the delivery estimate for your district on this page.' },
    ],
  },
  { name: 'Tanvir', stars: 4, text: 'Good quality for the price. The box was a little dented.', at: '2026-12-09',
    replies: [
      { name: 'Shop', seller: true, text: 'Sorry about the box, Tanvir. Was the item inside okay?' },
      { name: 'Tanvir', text: 'Yes, just the outer box. The item itself was fine.' },
    ],
  },
  { name: 'Farhana', stars: 5, text: 'Asked the shop a question first and they answered the same evening.', at: '2026-12-01',
    replies: [{ name: 'Shop', seller: true, text: 'Glad we could help, Farhana!' }],
  },
  { name: 'Ayesha', stars: 4, text: 'The packaging was neat and the courier called before arriving.', at: '2026-11-28' },
  { name: 'Imran', stars: 5, text: 'My second order from this shop. Both arrived as described.', at: '2026-11-20' },
  { name: 'Samia', stars: 4, text: 'Delivery took an extra day, but I’m happy with my purchase.', at: '2026-11-14' },
]

export const DISTRICTS = ['Dhaka', 'Chattogram', 'Sylhet', 'Khulna', 'Rajshahi', 'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', 'Gazipur', 'Narayanganj', 'Tangail', 'Bogura', "Cox's Bazar", 'Jashore']
export const COURIERS = ['Pathao', 'Steadfast', 'RedX', 'Paperfly', 'eCourier']
