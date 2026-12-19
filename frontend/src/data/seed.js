/* Sample data for the admin while there is no API yet.
   Product names, prices and photos come from the shop. Stock, orders, customers and reviews are samples. */
export const TODAY = '2026-12-10'
export const IMG = path => (path ? import.meta.env.BASE_URL + 'images/STORE_536/' + path : '')
export const LOGO = IMG('settings/Logo_B1726733870006.png')

const CAT_IMG = {'Instant Mix':'categories/Badam_mix_copypng_1726733752305_S536.png','Podi Varieties':'categories/NALLA_KARAM_PODI_RECIPE_1722926686173_S536.jpg','Flour':'categories/Yourparagraphtext_1722663635090_S536.webp','Health Mix':'products/Untitled_design_15_1727081003484_S536.jpg','Malt':'products/ABC_Malt_Drink_1726743997916_S536.jpg','Mudavattukal Soup Mix':'products/61_1756208754082.webp','Non-Veg Masala':'categories/Chicken_powderjpg_1722936333480_S5361722936513340_S536_1739449379214_S536.png','Thokku':'products/WhatsApp_Image_2026-01-23_at_4.35.15_PM_1769166579340_zb.jpeg','Veg Masala':'categories/GaramMasalaVegetableCurry3_1739446502929_S536.jpg'}

const sum = (a, f) => a.reduce((t, x) => t + f(x), 0)

function makeProducts() {
  const products = [
   ['Idli Podi','Podi Varieties',80,null,'Idli_podi_1722835651744_S536.jpg',64],
   ['Garlic Podi','Podi Varieties',215,285,'Garlic_1722835675266_S536.jpg',18],
   ['Curry Leaves Podi','Podi Varieties',90,null,'curry_leaves_1722835159280_S536.jpg',41],
   ['Biryani Masala','Non-Veg Masala',185,220,'Briyani_masala_1722835048379_S536.jpg',52],
   ['Chicken Masala','Non-Veg Masala',100,120,'Untitled_design_17_1727081403404_S536.jpg',0],
   ['Garam Masala','Non-Veg Masala',170,223,'Gara_masala_1722835360212_S536.jpg',33],
   ['Sprouted Ragi Malt','Malt',100,150,'Untitled_design_8_1733466836651_S536.jpg',12],
   ['ABC Malt','Malt',120,150,'ABC_Malt_Drink_1726743997916_S536.jpg',47],
   ['Bajji Bonda Mix','Instant Mix',150,180,'Untitled_design_28_1727085211328_S536.jpg',29],
   ['Readymade Pongal Mix','Instant Mix',225,254,'Untitled_design_24_1727084311972_S536.jpg',22],
   ['Pirandai Thokku','Thokku',350,null,'WhatsApp_Image_2026-01-27_at_5.26.41_PM_1769515096772_zb.jpeg',36]
  ].concat(/* rest of the shop's catalogue; stock figures are samples */
  [["High Protein Dosa Mix","Instant Mix",200,400,"Untitled_design_3_1754462218017.webp"],
  ["Instant Millet Kanji Mix","Instant Mix",100,150,"WhatsApp_Image_2026-01-27_at_12.17.01_PM_1769497209395_zb.jpeg"],
  ["Readymade Vatha Kuzhambu Podi","Instant Mix",100,117,"Readhmade_vatha_kuzhambu_podi_1726741598995_S536.jpeg"],
  ["Bitter Gourd Rice Podi","Podi Varieties",100,113,"Untitled_design_1752810347490.webp"],
  ["Dal Idli, Rice Powder","Podi Varieties",90,null,"dal_powder_1722835171772_S536.jpg"],
  ["Fennel Powder","Podi Varieties",75,150,"Untitled_design_5_1756786125505.webp"],
  ["Kollu Idli Podi","Podi Varieties",65,null,"Untitled_design_1_1735617352566_S536.jpg"],
  ["Moringa Leaves Idli, Rice Podi","Podi Varieties",100,113,"Untitled_design_3_1739178181724_S536.jpg"],
  ["Pirandai Idli, Rice Podi","Podi Varieties",95,null,"Untitled_design_1_1743652577865_S536.jpg"],
  ["Readymade Puliyogare Mix","Podi Varieties",100,113,"readymade_puliyogare_mix_1722932577878_S536.jpg"],
  ["Adai Dosa Mix","Flour",190,null,"Untitled_design_1742451605611_S536.jpg"],
  ["Barnyard (Kuthiravali) Dosa Mix","Flour",115,null,"Untitled_design_13_1727080135031_S536.jpg"],
  ["Black Kavuni Karunai","Flour",270,300,"Black_Kavuni_kurunai_1726741085185_S536.jpg"],
  ["Black Kavuni Rice Puttu Maavu","Flour",300,600,"WhatsApp_Image_2026-11-20_at_2.55.41_PM_1795169939672_zb.jpeg"],
  ["Chola Dosai Mix","Flour",190,219,"Chola_Dosa_Mix_1726744136030_S536.jpg"],
  ["Foxtail (Thinai) Millet Dosa Mix","Flour",105,null,"Untitled_design_22_1727083920419_S536.jpg"],
  ["Idiyappam Flour","Flour",170,null,"Untitled_design_1735185855770_S536.jpg"],
  ["Kodo (Varagu) Millet Dosa Mix","Flour",85,null,"Untitled_design_2_1736999819066_S536.jpg"],
  ["Little Millet (Saamai) Dosa Mix","Flour",210,230,"Untitled_design_10_1727076252285_S536.jpg"],
  ["Millet Dosa Mix","Flour",240,null,"Untitled_design_1735189637078_S536.jpg"],
  ["Multigrain Aata","Flour",270,282,"Multigrain_Aata_1726744194546_S536.jpg"],
  ["Nattu Sakkarai","Flour",170,null,"WhatsApp_Image_20250214_at_112600_AM_1739517728723_S536.jpeg"],
  ["Pearl Millet (Kambu) Dosa Mix","Flour",105,null,"Untitled_design_4_1731063305912_S536.jpg"],
  ["Ragi Dosa Mix","Flour",85,null,"Untitled_design_25_1727084520089_S536.jpg"],
  ["Ragi Flour","Flour",210,null,"Untitled_design_11_1727076490999_S536.jpg"],
  ["Readymade Black Kavuni Dhosa Mix","Flour",300,null,"Untitled_design_55_1752584779161.webp"],
  ["Readymade Black Kavuni Idli Mix","Flour",300,null,"Untitled_design_1752495427211.webp"],
  ["Readymade Dhosa Mix","Flour",174,null,"Untitled_design_56_1752584857687.webp"],
  ["Readymade Idli Mix","Flour",190,230,"Untitled_design_1722838923417_S536.jpg"],
  ["Red Cholam Kali Puttu Maavu","Flour",220,236,"Red_cholam_1722835770041_S536.jpg"],
  ["Red Rice Flour","Flour",240,250,"Untitled_design_19_1727082583499_S536.jpg"],
  ["Wheat Flour","Flour",100,null,"Untitled_design__7__1773635809235_zb.png"],
  ["Wheat Masala Dosa Mix","Flour",110,null,"Untitled_design_20_1727082745349_S536.jpg"],
  ["Back Cumin, Fenugreek & Ajwain Powder","Health Mix",120,null,"Untitled_design__8__1773635784774_zb.png"],
  ["Black Kavuni Health Mix","Health Mix",80,null,"Black_1722933304744_S536.jpg"],
  ["Black Kavuni Soup Mix","Health Mix",200,240,"Black_Kavuni_soup_mix_1726741264041_S536.jpg"],
  ["Black Kavuni Ulundhu Kali Maavu","Health Mix",80,null,"Black_kavuni_ulundhankali_maavu_1726741336978_S536.jpg"],
  ["Kollu Karuppu Kavuni Kanji Mix","Health Mix",100,null,"Untitled_design_5_1732776835742_S536.jpg"],
  ["Masala Cashew","Health Mix",200,null,"WhatsApp_Image_2026-01-14_at_11.17.14_AM_1768372324536_zb.jpeg"],
  ["Millet Health Mix","Health Mix",80,null,"Untitled_design_15_1727081003484_S536.jpg"],
  ["Moringa Leaves Soup Mix","Health Mix",90,150,"Untitled_design_4_1739352988338_S536.jpg"],
  ["Nendran Banana Powder","Health Mix",140,150,"Untitled_design_1_1736405413416_S536.jpg"],
  ["Sprouted Ragi Health Mix","Health Mix",80,null,"Untitled_design_1_1752495983146.webp"],
  ["Ulundhu Kanji Mix","Health Mix",90,null,"Untitled_design_21_1727082936903_S536.jpg"],
  ["Ulundhu Kanji Soup Mix","Health Mix",80,120,"Ulundhu_kanji_soup_1722835805538_S536.jpg"],
  ["Beetroot Malt","Malt",120,150,"Untitled_design_3_1731044581813_S536.jpg"],
  ["Carrot Malt","Malt",120,150,"Untitled_design_1_1731044600132_S536.jpg"],
  ["Dates Powder","Malt",375,600,"WhatsApp_Image_2026-11-20_at_3.01.21_PM_1795167314321_zb.jpeg"],
  ["Instant Badam Mix","Malt",120,null,"Untitled_design_14_1727080692740_S536.jpg"],
  ["Pink ABC Malt","Malt",180,200,"Untitled_design_1_1736999840734_S536.jpg"],
  ["Protein Nuts Powder","Malt",150,null,"Untitled_design_6_1731903105290_S536.jpg"],
  ["Skin Glow ABC Malt Powder","Malt",320,400,"91_j85tjbsoci3tgrq6.webp"],
  ["Sprouted Ragi Choco Malt","Malt",120,150,"Untitled_design_5_1740032581470_S536.jpg"],
  ["Sprouted Wheat Malt","Malt",100,150,"Untitled_design_1_1733813699100_S536.jpg"],
  ["Strawberry Malt","Malt",180,null,"Untitled_design_1736135995021_S536.jpg"],
  ["Mudavattukal Soup Mix – 100g","Mudavattukal Soup Mix",250,null,"61_1756208754082.webp"],
  ["Mudavattukal Soup Mix – 250g","Mudavattukal Soup Mix",625,null,"51_1756208547019_1783599400096_zb.webp"],
  ["Chettinad Masala","Non-Veg Masala",130,150,"Chittnad_masala_1722835064984_S536.jpg"],
  ["Chilli 65 Masala","Non-Veg Masala",100,120,"chilli_65_1722835102210_S536.jpg"],
  ["Curry Masala","Non-Veg Masala",99,120,"curry_masala_1722835140450_S536.jpg"],
  ["Egg Kulambu Masala","Non-Veg Masala",100,120,"Untitled_design_1747898603610.webp"],
  ["Fish Curry Masala","Non-Veg Masala",90,130,"Untitled_design_18_1727082158635_S536.jpg"],
  ["Fish Fry Masala","Non-Veg Masala",100,130,"Untitled_design_27_1727085059545_S536.jpg"],
  ["Mutton Masala","Non-Veg Masala",95,108,"Untitled_design_26_1727084813190_S536.jpg"],
  ["Thakkali Thokku","Thokku",240,null,"WhatsApp_Image_2026-01-23_at_4.35.15_PM_1769166579340_zb.jpeg"],
  ["Vatha Kuzhambu Thokku","Thokku",240,null,"ChatGPT_Image_Feb_12__2026__10_42_14_AM_1770873149364_zb.png"],
  ["Coriander Powder","Veg Masala",60,80,"Coriander_1722835118496_S536.jpg"],
  ["Cumin Powder","Veg Masala",90,180,"Untitled_design_1754457516136.webp"],
  ["Kashmiri Chilli Powder","Veg Masala",130,160,"Untitled_design_1727080436967_S536.png"],
  ["Kuzhambu Milagai Powder","Veg Masala",85,102,"Untitled_design_12_1727079903256_S536.jpg"],
  ["Pepper Powder","Veg Masala",170,195,"Pepeer_powder_1722835535916_S536.jpg"],
  ["Rasam Powder","Veg Masala",100,111,"Rasam_powder_1722835477800_S536.jpg"],
  ["Red Chilli Powder","Veg Masala",80,93,"Untitled_design_16_1727081207058_S536.jpg"],
  ["Sambar Powder","Veg Masala",95,108,"Untitled_design_23_1727084143683_S536.jpg"],
  ["Spicy Chilli Powder","Veg Masala",80,null,"Untitled_design_7_1731902990483_S536.jpg"],
  ["Turmeric Powder","Veg Masala",65,72,"Turmeric_1722835381205_S536.jpg"],
  ["Wheat Asafoetida Cubes","Veg Masala",250,290,"cubes_1722840472073_S536.jpg"],
  ["Wheat Asafoetida Granules","Veg Masala",250,290,"granules_1722840507981_S536.jpg"],
  ["Wheat Asafoetida Powder","Veg Masala",250,290,"powder_1722840536874_S536.jpg"],
  ["Steel Cooker","Kitchenware",1290,1590,""],
  ["Heavy Kadai","Kitchenware",850,990,""],
  ["Big Tiffin Box","Kitchenware",590,690,""]].map((x, i) => [...x, 30 + i % 40]))
    .map(([name, cat, price, mrp, f, stock], id) => ({
      id, name, cat, img: f ? IMG('products/' + f) : '', on: true, shelf: '6 months', desc: '', ingredients: '',
      offer: { pct: 0, tag: '', start: '', end: '' },
      sizes: [{ w: '200 g', price, mrp, stock, batch: 'B-26' + (110 + id), expiry: '2027-0' + (1 + id % 8) + '-15' }],
    }))
  ;[0, 3, 7].forEach(i => {
    const z = products[i].sizes[0]
    products[i].sizes.push({ w: '500 g', price: Math.round(z.price * 2.3 / 5) * 5, mrp: null, stock: 30, batch: z.batch + 'L', expiry: z.expiry })
  })
  return products
}

const PEOPLE = {L:['Lakshmi Narayanan','98450 11223'],R:['Ravi Kumar','99001 45782'],D:['Divya Suresh','90355 77120'],M:['Meena Iyer','97412 30018'],A:['Arun Prakash','98867 90214'],P:['Priya Raman','96320 41875'],K:['Karthik Rao','99160 22841'],S:['Sangeetha M','98440 65532'],V:['Vignesh S','91080 33417']}

function makeOrders(products) {
  return [
    [10342,'L','10','11:42','UPI','New',[[0,0,2],[3,0,1]]],
    [10341,'R','10','10:05','COD','New',[[6,0,1],[7,0,2]]],
    [10340,'D','10','08:51','Card','Confirmed',[[10,0,1]]],
    [10339,'M','09','18:20','UPI','Packed',[[1,0,1],[2,0,2],[5,0,1]]],
    [10338,'A','09','12:02','COD','Packed',[[8,0,3]]],
    [10337,'P','08','16:40','UPI','Packed',[[9,0,2],[0,0,1]]],
    [10336,'K','07','09:15','Card','Delivered',[[3,1,2],[5,0,2]]],
    [10335,'S','06','14:33','UPI','Delivered',[[7,0,3]]],
    [10334,'V','05','11:11','COD','Cancelled',[[10,0,2]]],
    [10333,'L','05','10:00','UPI','Delivered',[[1,0,2],[3,0,1]]],
    [10332,'M','04','17:25','COD','Delivered',[[10,0,1],[0,0,3]]],
  ].map(([id, who, d, time, pay, status, items]) => {
    const lines = items.map(([pid, z, q]) => ({ pid, w: products[pid].sizes[z].w, name: products[pid].name, price: products[pid].sizes[z].price, img: products[pid].img, q }))
    const total = sum(lines, l => l.price * l.q), [name, phone] = PEOPLE[who]
    return { id: String(id), name, phone, email: name.split(' ')[0].toLowerCase() + '@example.com', date: '2026-12-' + d, time, pay, status, lines, total,
      source: 'Website', paid: pay !== 'COD' || status === 'Delivered' ? total : 0, note: '', addr: '12, 4th Cross, Kalyan Nagar, Bangalore 560043' }
  })
}

export const DEFAULT_CONTENT = {
  slides: [
    { on: true, eyebrow: 'Fresh ground masalas', h: 'Authentic South Indian flavours, *ground fresh* by Sangeetha', p: 'Small-batch masalas, instant mixes and podis from Bangalore.', btn: 'Shop all products', link: 'All products' },
    { on: true, eyebrow: 'Quick & tasty millet mixes', h: 'Healthy breakfasts, *ready in minutes*', p: 'Ragi, kodo and foxtail millet mixes and malts.', btn: 'Explore mixes', link: 'Flour' },
    { on: true, eyebrow: 'Combo packs', h: 'Curated combos, *made to save*', p: 'Breakfast, health and masala combos picked by our kitchen.', btn: 'See combos', link: 'Combo packs' },
  ],
  promoOn: true, promo: 'Cash on delivery available · Use code WELCOME10',
  about: { sub: 'Homestyle South Indian food, made with love', p1: 'Cook with Sangeetha Masala began in a home kitchen in Bangalore.', p2: 'Our recipes use natural ingredients, with no added colour and no preservatives.' },
  faq: [{ q: 'Who delivers my order?', a: 'We deliver it to your address ourselves.' }, { q: 'Is cash on delivery available?', a: 'Yes, on all orders.' }],
  pages: { 'Terms & conditions': '## Orders\nOrders are processed in 2–3 business days.', 'Privacy policy': '## Your data\nWe use your details only to deliver your order.', 'Delivery': '## Delivery\nWe deliver your order to your address ourselves.', 'Returns & refunds': '## Returns\nWe replace damaged or wrong items.' },
  contact: { phone: '+91 90350 18089', whatsapp: '919035018089', email: 'cwsmasala@gmail.com', address: 'Kalyan Nagar, Bangalore 560043' },
}

export const CAT_TONE = {'Instant Mix':'amber','Podi Varieties':'red','Flour':'brown','Health Mix':'teal','Malt':'pink','Mudavattukal Soup Mix':'green','Non-Veg Masala':'brown','Thokku':'violet','Veg Masala':'amber','Kitchenware':'blue'}

export function seed() {
  const products = makeProducts()
  return {
    v: 1,
    cats: Object.keys(CAT_TONE).map(name => ({ name, img: CAT_IMG[name] ? IMG(CAT_IMG[name]) : '', on: true, tone: CAT_TONE[name] })),
    products,
    orders: makeOrders(products),
    blocked: [],
    coupons: [['WELCOME10','percent',10,150,299,0,42,true,''],['COMBO50','flat',50,0,499,100,18,true,'2026-12-31'],['FESTIVE20','percent',20,300,999,0,9,false,'2026-11-15']]
      .map(([code, type, value, max, min, limit, used, on, end]) => ({ code, type, value, max, min, limit, used, on, start: '2026-10-01', end })),
    combos: [{ name: 'Breakfast Combo', price: 329, on: true, items: [0, 8, 9] }, { name: 'Health Combo', price: 199, on: true, items: [6, 7] }, { name: 'Masala Combo', price: 399, on: true, items: [3, 4, 5] }],
    reviews: [
      { p: 'Idli Podi', n: 'Ravi Kumar', s: 4, t: 'Good taste, packaging is neat.', st: 'Pending', reply: '' },
      { p: 'ABC Malt', n: 'Divya Suresh', s: 2, t: 'Too sweet for me.', st: 'Pending', reply: '' },
      { p: 'Biryani Masala', n: 'Lakshmi Narayanan', s: 5, t: 'Fresh and aromatic. Will order again.', st: 'Approved', reply: 'Thank you, Lakshmi!' },
    ],
    staff: [{ n: 'Store Owner', e: 'admin@cookwithsangeetha.in', r: 'Admin' }, { n: 'Packing Team', e: 'packing@cookwithsangeetha.in', r: 'Orders only' }],
    content: structuredClone(DEFAULT_CONTENT),
    settings: { store: 'Cook with Sangeetha Masala', phone: '+91 90350 18089', email: 'cwsmasala@gmail.com', gst: '29BQRPS5424E1ZC', fssai: '11226333000163', cod: 'On', key: 'rzp_test_demo1234', alerts: true },
  }
}

export const ROLES = ['Admin', 'Orders only', 'Catalogue only', 'Reports only']
export const FLOW = ['New', 'Confirmed', 'Packed', 'Delivered']
export const NEXT = { New: 'Confirm order', Confirmed: 'Mark as packed', Packed: 'Mark as delivered' }
export const TONE = { New: 'amber', Confirmed: 'blue', Packed: 'blue', Delivered: 'green', Cancelled: 'red', Refunded: 'red' }
export const KINDS = { percent: 'Percent off', flat: 'Flat amount off' }
