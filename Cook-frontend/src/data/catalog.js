/* The shop's products, categories, combos, coupons, page text and contact details come from Cook-API
   (loadCatalog, called once before the site starts). */
import { api } from '../lib/api.js'

export const LOGO='STORE_536/settings/Logo_B1726733870006.png';

/* An emoji and colour per category, used for illustrated packs when a product has no photo. */
const STYLE=Object.fromEntries([
 ['instant-mix',{icon:'🥞',color:'#d9a441'}],
 ['podi-varieties',{icon:'🌶️',color:'#b3261e'}],
 ['flour',{icon:'🌾',color:'#c9a46a'}],
 ['health-mix',{icon:'💪',color:'#7a5230'}],
 ['malt',{icon:'🥛',color:'#a8456b'}],
 ['mudavattukal-soup-mix',{icon:'🍲',color:'#4f8a3c'}],
 ['non-veg-masala',{icon:'🍗',color:'#a63d1c'}],
 ['thokku',{icon:'🫙',color:'#8a1c1c'}],
 ['veg-masala',{icon:'🥘',color:'#c26a12'}],
 ['kitchenware',{icon:'🍳',color:'#4a6a7a'}]
]);
const DEFAULT_STYLE={icon:'🌿',color:'#56755D'};

/* Filled by loadCatalog(). Kept as the same arrays so every import sees the loaded data. */
export const CATS=[];
export const PRODUCTS=[];
export const COMBOS=[];
export const COUPONS=[];
export const SHOP={freeDeliveryAbove:499,deliveryFee:50,expressFee:60,payment:'off',cod:true,storeName:'Cook with Sangeetha Masala',gstin:'',fssai:'',allImage:''};
export const DELIVERY_DAYS={standard:5,express:2};

const tagsOf=(name,cat)=>{
 const tags=[];
 if(cat!=='non-veg-masala'&&cat!=='kitchenware'&&!/Egg/i.test(name))tags.push('Vegan');
 if(/millet|ragi|kavuni|kodo|thinai|saamai|kambu|barnyard|cholam|kollu/i.test(name))tags.push('Millet');
 if(/protein|adai|nuts/i.test(name))tags.push('Protein');
 if(cat==='non-veg-masala')tags.push('Non-veg masala');
 return tags;
};

/* The API's product, in the shape the pages use. */
function toProduct(p){
 const style=STYLE[p.categoryId]||DEFAULT_STYLE, first=p.sizes[0]||{price:0,mrp:null};
 return {id:p.id,name:p.name,cat:p.categoryId,emoji:style.icon,color:style.color,img:p.image,img2:'',tags:tagsOf(p.name,p.categoryId),
  variants:p.sizes.map(s=>({w:s.w,p:s.price,mrp:s.mrp})),stock:p.sizes.map(s=>s.stock),
  desc:p.description,ingredients:p.ingredients,shelf:p.shelfLife,rating:p.rating,reviews:p.reviewCount,sold:p.sold,createdAt:p.createdAt,
  offerTag:p.offer?.tag||'',off:first.mrp?Math.round((first.mrp-first.price)/first.mrp*100):0};
}

/* `version` makes the address new, so no cache can answer with the old data. */
export async function loadCatalog(version){
 const data=await api('/shop/catalog'+(version?'?v='+encodeURIComponent(version):''));
 CATS.splice(0,Infinity,...data.categories.map(c=>({slug:c.id,name:c.name,...(STYLE[c.id]||DEFAULT_STYLE),img:c.image})));
 PRODUCTS.splice(0,Infinity,...data.products.map(toProduct));
 COMBOS.splice(0,Infinity,...data.combos);
 COUPONS.splice(0,Infinity,...data.coupons.map(c=>({...c,active:true})));
 Object.assign(SHOP,data.settings);
 Object.assign(CONTENT,data.content);
 const addressLines=data.content.contact.address.split('\n').map(l=>l.trim()).filter(Boolean);
 CONTENT.contact={...data.content.contact,addressLines,address:addressLines.join(' ')};
}

/* Customer feedback taken from the current website */
export const TESTIMONIALS=[
 ['Happy customer','Chilli powder and turmeric powder is excellent mam, thanks for giving good and hygienic products.'],
 ['Happy customer','ABC malt received… the smell is excellent… we tasted it immediately and loved it!']
];

/* The website's words and contact details, edited in the admin (Website content). Filled by loadCatalog(). */
export const CONTENT={promoOn:false,promo:'',slides:[],about:{},faq:[],pages:{},contact:{}};
