import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Star, CheckCircle, Tag, X, ShieldCheck, Sparkles, HelpCircle, Heart, Compass } from 'lucide-react';

// Local Asset Imports
import butterLamp from '../assets/Merchandise/Butter lamp.jpg';
import bodhiMala from '../assets/Merchandise/Hand-Crafted Bodhi Seed Mala.jpg';
import rosaryMala from '../assets/Merchandise/Rosary Mala.jpg';
import beadMalasImage from '../assets/Merchandise/Bead Malas.jpeg';
import mala108 from '../assets/Merchandise/108-Bead Malas.jpeg';
import mala108One from '../assets/Merchandise/108-Bead Malas 1.jpeg';
import mala108Two from '../assets/Merchandise/108-Bead Malas 2.jpeg';
import mala108Three from '../assets/Merchandise/108-Bead Malas 3.jpeg';
import mala108Four from '../assets/Merchandise/108-Bead Malas 4.jpeg';
import mala108Five from '../assets/Merchandise/108-Bead Malas 5.jpeg';
import mala108Six from '../assets/Merchandise/108-Bead Malas 6.jpeg';
import mala108Seven from '../assets/Merchandise/108-Bead Malas 7.jpeg';
import mala108Eight from '../assets/Merchandise/108-Bead Malas 8.jpeg';
import ritualItems from '../assets/Merchandise/Ritual Items.webp';
import sacredIncense from '../assets/Merchandise/Sacred Incense.jpg';
import waterBowl from '../assets/Merchandise/Water bowl.jpg';
import modernArt from '../assets/Merchandise/Modern Art.jpg';
import modernArtOne from '../assets/Merchandise/Modern Art 1.jpg';
import modernArtTwo from '../assets/Merchandise/Modern Art 2.jpeg';
import modernArtThree from '../assets/Merchandise/Modern Art 3.jpeg';
import modernArtFour from '../assets/Merchandise/Modern Art 4.jpeg';
import modernArtFive from '../assets/Merchandise/Modern Art 5.jpeg';
import modernArtSix from '../assets/Merchandise/Modern Art 6.jpeg';
import originalDziBeads from '../assets/Merchandise/Original Dzi Beads.jpeg';
import originalDziBeadsOne from '../assets/Merchandise/Original Dzi Beads 1.jpeg';

const categories = [
  {
    id: 'mala',
    name: 'Bead Malas',
    count: 'Bodhi Seed & Gemstone Malas',
    image: beadMalasImage,
    price: '$150 - $250',
    description: 'A selection of prayer bead malas for daily mantra recitation, meditation, and personal spiritual practice.'
  },
  {
    id: '108-bead-malas',
    name: '108-Bead Malas',
    count: 'Traditional 108-Bead Prayer Malas',
    image: mala108,
    gallery: [mala108, mala108One, mala108Two, mala108Three, mala108Four, mala108Five, mala108Six, mala108Seven, mala108Eight, rosaryMala],
    price: 'Prices vary by design',
    galleryPrices: ['$550', '$423', '$575', '$423', '$400', '$575', '$470', '$510', '$423', 'Enquire for price'],
    description: 'Each 108-bead mala has its own price. Browse the gallery to see the price for each design. The Rosary Mala price is available on enquiry.'
  },
  {
    id: 'butter-lamp',
    name: 'Traditional Butter Lamps',
    count: 'Bronze & Brass Lamps',
    image: butterLamp,
    price: '$25 - $75',
    description: 'Hand-carved bronze and brass butter lamps designed for sacred light offerings, symbolizing the dispelling of ignorance and the cultivation of spiritual wisdom.'
  },
  {
    id: 'water-bowl',
    name: 'Seven Water Offering Bowls',
    count: 'Set of 7 Offering Bowls',
    image: waterBowl,
    price: '$45 - $110',
    description: 'Hand-turned brass water bowl sets essential for building a traditional Tibetan Buddhist altar representation of the seven limbs of practice.'
  },
  {
    id: 'incense',
    name: 'Organic Tibetan Herbal Incense',
    count: 'Monastic Recipe Formulas',
    image: sacredIncense,
    price: '$15 - $30',
    description: 'Pure, chemical-free incense sticks prepared from ancient monastic recipes to cleanse meditation spaces, alleviate stress, and foster focus.'
  },
  {
    id: 'others',
    name: 'Ritual Items & Sacred Objects',
    count: 'Prayer Flags, Bells & Dorjes',
    image: ritualItems,
    price: '$20 - $180',
    description: 'Windhorse prayer flags, singing bowls, ritual bells, dorjes, and consecrated sangha practice accessories for home shrines.'
  },
  {
    id: 'original-dzi-beads',
    name: 'Original Dzi Beads',
    count: 'Traditional Dzi Bead Collection',
    image: originalDziBeads,
    gallery: [originalDziBeads, originalDziBeadsOne],
    price: 'Enquire for price',
    galleryPrices: ['Enquire for price', 'Enquire for price'],
    description: 'Each Original Dzi Beads piece is individually priced. Please enquire with the centre for pricing and availability.'
  },
  {
    id: 'modern-art',
    name: 'Modern Art',
    count: 'Contemporary Spiritual Artwork',
    image: modernArt,
    gallery: [modernArt, modernArtOne, modernArtTwo, modernArtThree, modernArtFour, modernArtFive, modernArtSix],
    price: 'Prices vary by artwork',
    galleryPrices: ['$2,700', '$2,200', '$750', '$700', '$1,500', '$699', '$1,200'],
    description: 'Each artwork has its own price. Browse the gallery to view the listed price for each piece; Modern Art.jpg is $2,700 and Modern Art 1.jpg is $2,200.'
  }
];

 
// Expand galleries into individual product listings, each with its own image and price.
const displayCategories = categories.flatMap((category) => {
  if (!category.gallery) return [category];
  return category.gallery.map((image, index) => ({
    id: `${category.id}-${index + 1}`,
    parentCategoryId: category.id,
    name: category.id === '108-bead-malas'
      ? (index === 9 ? 'Rosary Mala' : '108-Bead Mala')
      : category.id === 'modern-art'
        ? 'Modern Art'
        : 'Original Dzi Bead',
    count: category.count,
    image,
    price: category.galleryPrices[index],
    description: category.description
  }));
});

const featuredProduct = {
  title: "Hand-Crafted Bodhi Seed Mala (108 Beads)",
  price: "$200 - $500",
  category: "Hand-Crafted Bodhi Seed Mala",
  image: bodhiMala,
  description: "Crafted with authentic Bodhi seeds harvested in Nepal, this 108-bead prayer mala is individually hand-strung and blessed by Rinpoche for meditation, mindfulness, and mantra repetition practice.",
  features: [
    "Authentic Bodhi seeds", 
    "Blessed by Rinpoche", 
    "Includes protective pouch", 
    "100% non-profit proceeds"
  ]
};

const reviews = [
  {
    id: 1,
    name: "Nyla H.",
    role: "Sangha Member",
    comment: "The Bodhi seed mala is crafted with genuine care. Using it during morning prayers brings a quiet grounding to my daily practice.",
    rating: 5
  },
  {
    id: 2,
    name: "Hope D.",
    role: "Practitioner",
    comment: "The water bowls and incense arrived quickly and beautifully packaged. Knowing purchases support Zero Point Center makes it extra meaningful.",
    rating: 5
  }
];

export default function Merchandise() {
  const [basket,setBasket] = useState(()=>{try{const saved=JSON.parse(sessionStorage.getItem('zpmc-basket')||'{}');return Object.fromEntries(displayCategories.filter(x=>/^\$[\d,]+$/.test(x.price)&&Number.isInteger(saved[x.id])&&saved[x.id]>0&&saved[x.id]<=99).map(x=>[x.id,saved[x.id]]));}catch{return {};}});
  useEffect(()=>{try{sessionStorage.setItem('zpmc-basket',JSON.stringify(basket));}catch{}},[basket]);
  const [category,setCategory]=useState('all');
  const [search,setSearch]=useState('');
  const [sort,setSort]=useState('default');
  const [open,setOpen] = useState(false);
  const dialogRef=useRef(null);
  useEffect(()=>{
    const dialog=dialogRef.current;
    if(open && !dialog.open) dialog.showModal();
    if(!open && dialog.open) dialog.close();
    if(!open) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=previous;};
  },[open]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [details,setDetails] = useState({name:'',email:'',phone:'',address:'',city:'',region:'',postalCode:'',country:''});
  const fixedPrice = item => /^\$[\d,]+$/.test(item.price) ? Number(item.price.replace(/[^\d]/g,'')) : null;
  const visible=displayCategories.filter(item=>(category==='all'||(item.parentCategoryId||item.id)===category)&&`${item.name} ${item.count}`.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>sort==='default'?0:fixedPrice(a)===null?1:fixedPrice(b)===null?-1:sort==='low'?fixedPrice(a)-fixedPrice(b):fixedPrice(b)-fixedPrice(a));
  const lines = displayCategories.filter(item=>basket[item.id]).map(item=>({...item,quantity:basket[item.id],unit:fixedPrice(item)}));
  const total = lines.reduce((sum,item)=>sum+item.unit*item.quantity,0);
  const count = lines.reduce((sum,item)=>sum+item.quantity,0);
  const change = (id,quantity)=>setBasket(current=>{const next={...current};if(quantity<=0)delete next[id];else next[id]=Math.min(99,quantity);return next;});
  const checkout = async event => {
    event.preventDefault();setBusy(true);setError('');
    try {
      const response=await fetch('/api/merchandise',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create_basket',items:lines.map(({id,quantity})=>({id,quantity})),...details})});
      const result=await response.json();
      if(!response.ok || !result.orderId || !result.token)throw new Error(result.error||'Unable to create order.');
      try{sessionStorage.removeItem('zpmc-basket');}catch{}
      window.location.assign('/merchandise-payment?orderId='+encodeURIComponent(result.orderId)+'&token='+encodeURIComponent(result.token));
    }catch(err){setError(err.message);}finally{setBusy(false);}
  };

  return (
    
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10 sm:space-y-16">
      <Helmet>
        <title>Buddhist Art & Spiritual Merchandise | Zero Point Meditation Center</title>
        <meta name="description" content="Explore Buddhist-inspired art and spiritual merchandise connected with Zero Point Meditation Center. Contact us for product details and availability."/>
        <link rel="canonical" href="https://www.zeropointmeditationcenter.org/merchandise"/>
        <meta property="og:type" content="website"/>
        <meta property="og:site_name" content="Zero Point Meditation Center"/>
        <meta property="og:url" content="https://www.zeropointmeditationcenter.org/merchandise"/>
        <meta property="og:title" content="Buddhist Art & Spiritual Merchandise | Zero Point Meditation Center"/>
        <meta property="og:description" content="Explore Buddhist-inspired art and spiritual merchandise connected with Zero Point Meditation Center. Contact us for product details and availability."/>
        <meta name="twitter:card" content="summary"/>
        <meta name="twitter:title" content="Buddhist Art & Spiritual Merchandise | Zero Point Meditation Center"/>
        <meta name="twitter:description" content="Explore Buddhist-inspired art and spiritual merchandise connected with Zero Point Meditation Center. Contact us for product details and availability."/>
      </Helmet>
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid md:grid-cols-[1.2fr_0.8fr] items-center gap-8 border-y border-amber-200 bg-buddhist-card p-6 sm:p-12"
      >
        <div className="space-y-5"><span className="text-buddhist-gold font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
          <ShoppingBag size={14} /> Sacred Items & Spiritual Store
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-buddhist-burgundy">
          Sacred objects, meaningful practice
        </h1>
        <p className="max-w-3xl text-stone-600 text-sm sm:text-base leading-relaxed">
          Explore Tibetan Buddhist prayer malas, sacred art and altar essentials. Every purchase supports the community programmes of Zero Point Meditation Center.
        </p>
        <div className="flex flex-wrap gap-2 pt-2 text-xs font-semibold text-stone-700">
          <span className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
            <Sparkles size={13} className="text-buddhist-gold" /> Consecrated & Blessed
          </span>
          <span className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
            <Heart size={13} className="text-buddhist-burgundy" /> 100% Non-Profit Support
          </span>
          <span className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
            <ShieldCheck size={13} className="text-emerald-600" /> Ethically Sourced
          </span>
        </div>
        <a href="#collection" className="inline-block rounded-lg bg-buddhist-burgundy px-5 py-3 text-sm font-semibold text-white">Explore the collection</a></div><img src={bodhiMala} alt="Hand-crafted Bodhi seed mala" className="w-full aspect-[5/4] object-contain bg-[#FAF6F0]" decoding="async"/>
      </motion.div>

      <div className="sticky top-24 z-20 flex justify-end"><button type="button" onClick={()=>setOpen(!open)} className="flex gap-2 rounded-xl bg-buddhist-burgundy px-5 py-3 text-white"><ShoppingBag size={20}/> Basket ({count}) · ${total.toFixed(2)}</button></div>
      <dialog ref={dialogRef} aria-labelledby="basket-title" onCancel={e=>{e.preventDefault();if(!busy)setOpen(false);}} onClose={()=>setOpen(false)} className="fixed inset-0 m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-y-auto bg-white p-0 text-stone-800 backdrop:bg-stone-950/60 sm:h-auto sm:max-h-[90dvh] sm:w-[94vw] sm:max-w-5xl sm:rounded-2xl sm:shadow-2xl">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4 sm:px-8">
          <div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-buddhist-gold"><ShieldCheck size={16}/> ZPMC merchandise</p><h2 id="basket-title" className="mt-1 font-serif text-3xl text-buddhist-burgundy">Your checkout</h2></div>
          <button type="button" autoFocus disabled={busy} onClick={()=>setOpen(false)} aria-label="Close checkout" className="rounded-full border border-stone-200 p-3 hover:bg-stone-100 disabled:opacity-50"><X size={20}/></button>
        </header>
        <div className="grid gap-0 lg:grid-cols-[1fr_1.15fr]">
          <aside className="bg-[#FAF6F0] p-5 sm:p-8">
            <h3 className="font-serif text-2xl text-buddhist-burgundy">Order summary</h3><p className="mt-1 text-sm text-stone-600">{count} items in your basket</p>
            {!lines.length && <p className="mt-6">Your basket is empty.</p>}
            {lines.map(item=><div key={item.id} className="flex items-start gap-3 border-b border-stone-200 py-4"><img src={item.image} alt={item.name} className="h-20 w-16 rounded-lg bg-white object-contain"/><div className="min-w-0 flex-1"><p className="font-semibold">{item.name} · {item.id.split('-').at(-1)}</p><p className="text-sm text-stone-600">${item.unit.toFixed(2)} each</p><div className="mt-2 flex flex-wrap items-center gap-2 text-sm"><button type="button" disabled={busy} aria-label={'Decrease '+item.name} onClick={()=>change(item.id,item.quantity-1)} className="h-8 w-8 rounded border bg-white">−</button><span>{item.quantity}</span><button type="button" disabled={busy} aria-label={'Increase '+item.name} onClick={()=>change(item.id,item.quantity+1)} className="h-8 w-8 rounded border bg-white">+</button><button type="button" disabled={busy} onClick={()=>change(item.id,0)} className="text-stone-600 underline">Remove</button></div></div><strong className="text-sm">${(item.unit*item.quantity).toFixed(2)}</strong></div>)}
            <div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span>Items subtotal</span><strong>USD {total.toFixed(2)}</strong></div><div className="flex justify-between"><span>Shipping</span><span>To be confirmed</span></div><div className="flex justify-between border-t border-stone-300 pt-4 font-semibold"><span>Payment due now</span><span>USD 0.00</span></div></div>
            <p className="mt-5 rounded-lg border border-amber-200 bg-white p-3 text-xs leading-relaxed text-stone-600">Our team confirms availability and shipping before sending your final payment instructions. No payment is collected now.</p>
            <button type="button" disabled={busy} onClick={()=>setOpen(false)} className="mt-5 text-sm font-semibold text-buddhist-burgundy underline">Continue shopping</button>
          </aside>
          {lines.length>0 && <form onSubmit={checkout} className="space-y-5 p-5 sm:p-8">
            <div><p className="text-xs font-semibold uppercase tracking-widest text-buddhist-gold">Step 1 of 2</p><h3 className="mt-1 font-serif text-2xl text-buddhist-burgundy">Contact & delivery</h3><p className="mt-1 text-sm text-stone-600">Enter your details so we can confirm your order.</p></div>
            <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2"><legend className="mb-3 text-sm font-semibold">Contact information</legend>{[['name','Full name','name','text'],['email','Email address','email','email'],['phone','Phone number','tel','tel']].map(([key,label,auto,type])=><label key={key} className={'block text-sm font-medium '+(key==='name'?'sm:col-span-2':'')}>{label}<input required type={type} autoComplete={auto} value={details[key]} onChange={e=>setDetails(v=>({...v,[key]:e.target.value}))} className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-3 focus:border-buddhist-burgundy focus:outline-none focus:ring-1 focus:ring-buddhist-burgundy"/></label>)}</fieldset>
            <fieldset disabled={busy} className="grid gap-4 border-t border-stone-200 pt-4 sm:grid-cols-2"><legend className="pr-3 text-sm font-semibold">Shipping address</legend>{[['address','Street address','street-address'],['city','City','address-level2'],['region','State / region (optional)','address-level1'],['postalCode','Postal code (optional)','postal-code'],['country','Country','country-name']].map(([key,label,auto])=><label key={key} className={'block text-sm font-medium '+(key==='address'?'sm:col-span-2':'')}>{label}<input required={!['region','postalCode'].includes(key)} autoComplete={auto} value={details[key]} onChange={e=>setDetails(v=>({...v,[key]:e.target.value}))} className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-3 focus:border-buddhist-burgundy focus:outline-none focus:ring-1 focus:ring-buddhist-burgundy"/></label>)}</fieldset>
            <label className="flex items-start gap-3 text-sm"><input type="checkbox" required disabled={busy} className="mt-1 accent-buddhist-burgundy"/><span>I agree to the <a href="/merchandise-policy" target="_blank" rel="noopener noreferrer" className="underline">merchandise policy</a>.</span></label>
            {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <button disabled={busy} className="w-full rounded-lg bg-buddhist-burgundy px-4 py-4 font-semibold text-white disabled:opacity-60">{busy?'Submitting order…':'Submit order for shipping confirmation'}</button>
            <p className="text-center text-xs text-stone-500">Step 2: Review confirmed total and pay with Zelle or Venmo.</p>
          </form>}
        </div>
      </dialog>
      {/* Main Categories Grid */}
      <div id="collection" className="space-y-6 scroll-mt-32">
        <div className="flex justify-between items-end border-b border-stone-200 pb-3">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-buddhist-burgundy">
            The collection
          </h2>
          <span className="text-xs text-stone-500 font-medium hidden sm:inline-block">
            Blessed Ritual Artifacts
          </span>
        </div>

        <div className="flex flex-wrap gap-2">{[{id:'all',name:'All items'},...categories].map(c=><button key={c.id} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)} className={'rounded-full border px-4 py-2 text-sm '+(category===c.id?'bg-buddhist-burgundy text-white':'bg-white text-stone-700')}>{c.name}</button>)}</div>
        <div className="flex flex-wrap items-center gap-3 border-y border-stone-200 py-3"><input aria-label="Search collection" placeholder="Search the collection" value={search} onChange={e=>setSearch(e.target.value)} className="min-w-0 flex-1 rounded-lg border bg-white p-3"/><select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)} className="rounded-lg border bg-white p-3"><option value="default">Featured order</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select><span className="text-sm text-stone-600">{visible.length} items</span></div>
        {!visible.length && <p className="py-8 text-center">No matching items.</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {visible.map((item, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(index * 0.025,0.15) }}
              whileHover={{ y: -6 }}
              key={item.id}
              
              className={`bg-white rounded-xl border border-stone-200 overflow-hidden hover:shadow-md transition-all group flex flex-col`}
            >

              <div className={`relative aspect-square overflow-hidden ${'bg-stone-100'}`}>
                <motion.img
                  src={item.image}
                  loading="lazy" decoding="async"
                  alt={item.name}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`w-full h-full ${'object-contain group-hover:scale-105'} transition-transform duration-500`}
                />
                {item.price && (
                  <span className="absolute top-3 right-3 bg-stone-950/80 backdrop-blur-md text-amber-50 text-xs font-bold px-3 py-1 rounded-full border border-white/10">
                    {item.price}
                  </span>
                )}
              </div>
              <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-serif font-bold text-lg text-buddhist-burgundy group-hover:text-amber-700 transition-colors leading-snug">
                    {item.name}{item.parentCategoryId && ' · '+item.id.split('-').at(-1)}
                  </h3>
                  <p className="text-buddhist-gold text-xs font-semibold mt-0.5">
                    {item.count}
                  </p>
                  <p className="text-stone-600 text-xs mt-2 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-buddhist-burgundy group-hover:underline flex items-center gap-1">
                    {fixedPrice(item)!==null ? <button type="button" onClick={()=>{change(item.id,(basket[item.id]||0)+1);setOpen(true);}} className="rounded-lg bg-buddhist-burgundy px-4 py-2 text-white">Add to basket</button> : <span>Price confirmation required</span>}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Featured Spotlight Section */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="bg-buddhist-card text-buddhist-burgundy rounded-xl overflow-hidden border border-amber-200 grid md:grid-cols-2 items-center"
      >
        <div className="relative h-72 md:h-full bg-buddhist-bg">
          <img decoding="async"
            src={featuredProduct.image}
            alt={featuredProduct.title}
            className="w-full h-full object-contain"
          />
          <div className="absolute top-4 left-4 bg-buddhist-gold text-stone-950 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider">
            <Tag size={12} /> Featured Item
          </div>
        </div>
        <div className="p-8 sm:p-10 space-y-5">
          <div className="space-y-1">
            <span className="text-buddhist-gold text-xs font-bold uppercase tracking-widest">
              {featuredProduct.category}
            </span>
            <h3 className="font-serif text-3xl font-semibold">{featuredProduct.title}</h3>
            <p className="text-2xl font-bold text-buddhist-gold pt-1">{featuredProduct.price}</p>
          </div>
          <p className="text-stone-700 text-xs sm:text-sm leading-relaxed">
            {featuredProduct.description}
          </p>
          <ul className="grid grid-cols-2 gap-2 text-xs text-stone-300 pt-2">
            {featuredProduct.features.map((feat, idx) => (
              <li key={idx} className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-buddhist-gold" /> {feat}
              </li>
            ))}
          </ul>
          <p className="pt-4 text-xs text-stone-600">Browse the collection above for merchandise information.</p>
        </div>
      </motion.div>

      {/* Altar Guide & FAQ Section (SEO Content Block) */}
      <div className="grid md:grid-cols-2 gap-8 bg-amber-50/60 p-8 sm:p-10 rounded-xl border border-amber-200/60">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-buddhist-burgundy font-bold text-xs uppercase tracking-wider">
            <Compass size={16} /> Spiritual Practice Guide
          </div>
          <h3 className="font-serif text-2xl font-semibold text-stone-900">
            How to Choose Your Meditation Mala
          </h3>
          <p className="text-stone-700 text-xs sm:text-sm leading-relaxed">
            Selecting a prayer mala depends on your personal intention. Bodhi seed malas are traditionally valued for all Tibetan Buddhist practices and mantra repetitions, bringing peaceful energy to daily mind-training. Sandalwood offers natural grounding aromas ideal for calm-abiding (<em>Shamatha</em>) meditation, while gemstone beads help anchor specific focus during visualization practice.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-buddhist-burgundy font-bold text-xs uppercase tracking-wider">
            <HelpCircle size={16} /> Authentic Sacred Goods
          </div>
          <h3 className="font-serif text-2xl font-semibold text-stone-900">
            Why Support Zero Point Meditation Center?
          </h3>
          <p className="text-stone-700 text-xs sm:text-sm leading-relaxed">
            Unlike commercial retail importers, all ritual items and shrine accessories available through Zero Point Meditation Center are curated specifically for genuine spiritual practice. Each piece is blessed by resident monastic leaders to ensure standard ceremonial authenticity, and every purchase directly sustains our ongoing community programs.
          </p>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="space-y-8 pt-2">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="font-serif text-3xl font-semibold text-buddhist-burgundy">
            Community Reviews
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm">
            Reflections from Sangha members and meditation practitioners using our sacred items.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {reviews.map((rev) => (
            <motion.div
              key={rev.id}
              whileHover={{ y: -4 }}
              className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex text-amber-500 gap-1">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} size={15} fill="currentColor" />
                  ))}
                </div>
                <p className="text-stone-700 text-xs sm:text-sm leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-stone-100">
                <div className="w-9 h-9 rounded-full bg-buddhist-burgundy text-amber-50 font-bold text-xs flex items-center justify-center">
                  {rev.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-stone-900">{rev.name}</h4>
                  <p className="text-[10px] text-stone-500">{rev.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}
