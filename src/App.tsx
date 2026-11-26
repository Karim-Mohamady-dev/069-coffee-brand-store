import { useEffect, useMemo, useRef, useState } from 'react'
import { Coffee, Globe, MagnifyingGlass, Minus, Plus, ShoppingBag, Trash, X } from '@phosphor-icons/react'
import { dicts, getText, loadLang, saveLang, type Lang } from './i18n'

type Product = {
  id: string
  nameEn: string
  nameAr: string
  originEn: string
  originAr: string
  roast: 'light' | 'medium' | 'dark'
  notesEn: string
  notesAr: string
  altitude: string
  price: number
  stock: number
  color: string
  image: string
}
type CartItem = { id: string; qty: number }

const PRODUCTS: Product[] = [
  { id: 'yirg', nameEn: 'Yirgacheffe washed', nameAr: 'يرغاشيف مغسولة', originEn: 'Ethiopia', originAr: 'إثيوبيا', roast: 'light', notesEn: 'Jasmine, apricot, bergamot', notesAr: 'ياسمين، مشمش، برغموت', altitude: '2,100 m', price: 16.49, stock: 14, image: 'https://images.pexels.com/photos/16682442/pexels-photo-16682442/free-photo-of-coffee-beans-on-a-counter-top.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#c98f4e' },
  { id: 'huila', nameEn: 'Huila pink bourbon', nameAr: 'هوايلا بوربون وردي', originEn: 'Colombia', originAr: 'كولومبيا', roast: 'medium', notesEn: 'Red apple, panela, cocoa', notesAr: 'تفاح أحمر، بانيلا، كاكاو', altitude: '1,750 m', price: 15.73, stock: 22, image: 'https://images.pexels.com/photos/4927237/pexels-photo-4927237.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#8a4b2a' },
  { id: 'cerrado', nameEn: 'Cerrado natural', nameAr: 'سيرادو طبيعية', originEn: 'Brazil', originAr: 'البرازيل', roast: 'medium', notesEn: 'Hazelnut, milk chocolate, orange', notesAr: 'بندق، شوكولاتة بالحليب، برتقال', altitude: '1,100 m', price: 13.87, stock: 31, image: 'https://images.pexels.com/photos/29317659/pexels-photo-29317659/free-photo-of-hand-holding-opened-bag-of-coffee-beans.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#a06a35' },
  { id: 'kenya', nameEn: 'Nyeri AA', nameAr: 'نييري AA', originEn: 'Kenya', originAr: 'كينيا', roast: 'light', notesEn: 'Blackcurrant, grapefruit, brown sugar', notesAr: 'كشمش أسود، جريب فروت، سكر بني', altitude: '1,900 m', price: 18.29, stock: 9, image: 'https://images.pexels.com/photos/33015766/pexels-photo-33015766/free-photo-of-close-up-of-roasted-coffee-beans-on-white-background.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#7a2e1d' },
  { id: 'antigua', nameEn: 'Antigua valley', nameAr: 'وادي أنتيغوا', originEn: 'Guatemala', originAr: 'غواتيمالا', roast: 'dark', notesEn: 'Dark chocolate, smoke, spice', notesAr: 'شوكولاتة داكنة، دخان، توابل', altitude: '1,600 m', price: 14.95, stock: 17, image: 'https://images.pexels.com/photos/16541078/pexels-photo-16541078/free-photo-of-pouring-milk-to-coffee.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#4a2c17' },
  { id: 'sumatra', nameEn: 'Mandheling', nameAr: 'ماندهيلينغ', originEn: 'Indonesia', originAr: 'إندونيسيا', roast: 'dark', notesEn: 'Cedar, dark cocoa, earthy', notesAr: 'أرز، كاكاو داكن، ترابي', altitude: '1,400 m', price: 15.19, stock: 12, image: 'https://images.pexels.com/photos/19162213/pexels-photo-19162213/free-photo-of-dark-coffee-beans.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#5c3a21' },
  { id: 'tarrazu', nameEn: 'Tarrazu honey', nameAr: 'تارازو عسلية', originEn: 'Costa Rica', originAr: 'كوستاريكا', roast: 'medium', notesEn: 'Honey, stone fruit, caramel', notesAr: 'عسل، فواكه حجرية، كراميل', altitude: '1,800 m', price: 17.41, stock: 19, image: 'https://images.pexels.com/photos/144253/coffee-coffee-cup-porcelain-coffee-beans-144253.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#b5773a' },
  { id: 'decaf', nameEn: 'Decaf house blend', nameAr: 'مزيج البيت منزوع الكافيين', originEn: 'Brazil', originAr: 'البرازيل', roast: 'medium', notesEn: 'Cocoa, walnut, molasses', notesAr: 'كاكاو، جوز، دبس', altitude: '1,050 m', price: 13.57, stock: 26, image: 'https://images.pexels.com/photos/5619514/pexels-photo-5619514.jpeg?cs=tinysrgb&dpr=1&w=500', color: '#6b4a2f' },
]

const PLANS = [
  { id: 'starter', bags: 1, price: 14.73, freq: 'monthly' },
  { id: 'regular', bags: 2, price: 27.91, freq: 'biweekly' },
  { id: 'household', bags: 4, price: 52.37, freq: 'weekly' },
] as const

const CART_KEY = '069-coffee-cart'

function Tagline({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect() } }, { threshold: 0.4 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  const words = text.split(' ')
  return (
    <p ref={ref} className="heading-3 mx-auto max-w-2xl text-center">
      {words.map((w, i) => (
        <span key={i} className="motion-base inline-block transition-opacity duration-500" style={{ opacity: visible ? 1 : 0.3, transitionDelay: `${Math.min(i * 60, 600)}ms` }}>{w}{' '}</span>
      ))}
    </p>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang('069-lang'))
  const dict = dicts[lang]
  const t = (k: string) => getText(dict, k)
  const [search, setSearch] = useState('')
  const [origin, setOrigin] = useState('all')
  const [roast, setRoast] = useState('all')
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[] } catch { return [] }
  })
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [detail, setDetail] = useState<Product | null>(null)
  const [toast, setToast] = useState('')
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [plan, setPlan] = useState<string>('regular')
  const [subEmail, setSubEmail] = useState('')
  const [subError, setSubError] = useState('')
  const [subDone, setSubDone] = useState(false)
  const [coName, setCoName] = useState('')
  const [coEmail, setCoEmail] = useState('')
  const [coAddr, setCoAddr] = useState('')
  const [coErrors, setCoErrors] = useState<string[]>([])
  const [orderDone, setOrderDone] = useState(false)

  useEffect(() => { saveLang('069-lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)) } catch { /* ignore */ } }, [cart])
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 2600); return () => clearTimeout(id) }, [toast])

  const origins = useMemo(() => [...new Set(PRODUCTS.map(p => lang === 'ar' ? p.originAr : p.originEn))], [lang])
  const filtered = PRODUCTS.filter(p => {
    const name = lang === 'ar' ? p.nameAr : p.nameEn
    const org = lang === 'ar' ? p.originAr : p.originEn
    const q = search.trim().toLowerCase()
    return (origin === 'all' || org === origin) && (roast === 'all' || p.roast === roast) &&
      (!q || name.toLowerCase().includes(q) || org.toLowerCase().includes(q) || p.notesEn.toLowerCase().includes(q))
  })
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + (PRODUCTS.find(p => p.id === i.id)?.price ?? 0) * i.qty, 0)
  const shipping = subtotal > 0 ? 4.37 : 0

  const add = (id: string) => {
    setCart(c => { const f = c.find(i => i.id === id); return f ? c.map(i => i.id === id ? { ...i, qty: Math.min(i.qty + 1, 10) } : i) : [...c, { id, qty: 1 }] })
    setToast(t('shop.added'))
  }
  const setQty = (id: string, qty: number) => setCart(c => qty <= 0 ? c.filter(i => i.id !== id) : c.map(i => i.id === id ? { ...i, qty } : i))

  const submitSub = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(subEmail)) { setSubError(t('subs.emailRequired')); return }
    setSubError(''); setSubDone(true)
  }
  const submitCheckout = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: string[] = []
    if (!coName.trim()) errs.push(t('checkout.nameRequired'))
    if (!/^\S+@\S+\.\S+$/.test(coEmail)) errs.push(t('checkout.emailRequired'))
    if (!coAddr.trim()) errs.push(t('checkout.addressRequired'))
    setCoErrors(errs)
    if (errs.length === 0) { setOrderDone(true); setCart([]) }
  }

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <header className="sticky top-4 z-40 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e8ddd2] bg-white/90 px-4 py-2 shadow-sm backdrop-blur">
        <a href="#" className="flex items-center gap-2 font-semibold"><Coffee size={22} weight="fill" className="text-[#6b3a1f]" /><span className="title-2">{t('brand')}</span></a>
        <nav className="flex flex-wrap items-center gap-4" aria-label="Main">
          <a href="#shop" className="title-4 hover:underline">{t('nav.shop')}</a>
          <a href="#origins" className="title-4 hover:underline">{t('nav.origins')}</a>
          <a href="#subs" className="title-4 hover:underline">{t('nav.subscriptions')}</a>
          <a href="#faq" className="title-4 hover:underline">{t('nav.faq')}</a>
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="button-sm motion-hover rounded-lg border border-[#e8ddd2] px-3 py-2 hover:bg-[#faf6f0] active:scale-[0.98]" aria-label="Switch language"><Globe size={16} /> {t('lang')}</button>
          <button onClick={() => setCartOpen(true)} className="button-sm motion-hover flex items-center gap-2 rounded-lg bg-[#3b2314] px-3 py-2 text-white hover:bg-[#6b3a1f] active:scale-[0.98]"><ShoppingBag size={16} /> {t('nav.cart')} ({cartCount})</button>
        </div>
      </header>

      <main id="main">
        <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:py-24">
          <p className="caption-4 mx-auto mb-4 w-fit rounded-full border border-[#e8ddd2] bg-white px-3 py-2">{t('hero.proof')}</p>
          <h1 className="heading-1 mx-auto max-w-[680px]">{t('hero.title')}</h1>
          <p className="body-3 mx-auto mt-4 max-w-[680px]">{t('hero.subtitle')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="#shop" className="button-md motion-hover rounded-lg bg-[#6b3a1f] px-3 py-2 text-white hover:bg-[#3b2314] active:scale-[0.98]">{t('hero.cta')}</a>
            <a href="#subs" className="button-md motion-hover rounded-lg border border-[#6b3a1f] px-3 py-2 text-[#6b3a1f] hover:bg-white active:scale-[0.98]">{t('hero.cta2')}</a>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16"><Tagline text={t('tagline')} /></section>

        <section id="origins" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="heading-3">{t('origins.title')}</h2>
          <p className="body-3 mt-4 max-w-2xl">{t('origins.subtitle')}</p>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[...new Map(PRODUCTS.map(p => [lang === 'ar' ? p.originAr : p.originEn, p])).entries()].map(([org, p]) => (
              <button key={org} onClick={() => { setOrigin(org); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }) }} className="motion-hover rounded-2xl border border-[#e8ddd2] bg-white p-4 text-start hover:shadow-md active:scale-[0.98]">
                <img src={p.image} alt="" loading="lazy" className="block h-12 w-12 rounded-full object-cover" />
                <span className="title-3 mt-4 block">{org}</span>
                <span className="caption-2 block text-[#6b6b6b]">{p.altitude}</span>
              </button>
            ))}
          </div>
        </section>

        <section id="shop" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="heading-3">{t('shop.title')}</h2>
          <div className="mt-8 flex flex-wrap gap-4">
            <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#e8ddd2] bg-white px-3 py-2">
              <MagnifyingGlass size={18} /><span className="sr-only">{t('shop.searchLabel')}</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('shop.search')} className="w-full bg-transparent outline-none body-3" />
            </label>
            <select value={origin} onChange={e => setOrigin(e.target.value)} className="rounded-lg border border-[#e8ddd2] bg-white px-3 py-2 body-3" aria-label={t('shop.origin')}>
              <option value="all">{t('shop.allOrigins')}</option>
              {origins.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
            <select value={roast} onChange={e => setRoast(e.target.value)} className="rounded-lg border border-[#e8ddd2] bg-white px-3 py-2 body-3" aria-label={t('shop.roast')}>
              <option value="all">{t('shop.allRoasts')}</option>
              <option value="light">{t('shop.light')}</option>
              <option value="medium">{t('shop.medium')}</option>
              <option value="dark">{t('shop.dark')}</option>
            </select>
            {(search || origin !== 'all' || roast !== 'all') && <button onClick={() => { setSearch(''); setOrigin('all'); setRoast('all') }} className="button-sm rounded-lg border border-[#e8ddd2] bg-white px-3 py-2">{t('shop.clear')}</button>}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#e8ddd2] bg-white p-8 text-center">
              <Coffee size={32} className="mx-auto text-[#6b3a1f]" />
              <p className="title-2 mt-4">{t('shop.empty')}</p>
              <p className="body-6 mt-2 text-[#6b6b6b]">{t('shop.emptyHint')}</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map(p => (
                <article key={p.id} className="motion-hover flex flex-col rounded-2xl border border-[#e8ddd2] bg-white p-4 hover:shadow-md">
                  <img src={p.image} alt={lang === 'ar' ? p.nameAr : p.nameEn} loading="lazy" className="h-32 w-full rounded-lg object-cover" />
                  <h3 className="title-2 mt-4">{lang === 'ar' ? p.nameAr : p.nameEn}</h3>
                  <p className="caption-2 mt-2 text-[#6b6b6b]">{lang === 'ar' ? p.originAr : p.originEn} · {t(`shop.${p.roast}`)} · {p.altitude}</p>
                  <p className="body-6 mt-2">{t('shop.notes')}: {lang === 'ar' ? p.notesAr : p.notesEn}</p>
                  <p className="title-3 mt-4">${p.price.toFixed(2)} <span className="caption-5 text-[#6b6b6b]">{t('shop.bag')}</span></p>
                  <p className="caption-5 mt-2 text-[#6b6b6b]">{p.stock} {lang === 'ar' ? 'متوفر' : 'in stock'}</p>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => add(p.id)} className="button-sm motion-hover flex-1 rounded-lg bg-[#6b3a1f] px-3 py-2 text-white hover:bg-[#3b2314] active:scale-[0.98]">{t('shop.add')}</button>
                    <button onClick={() => setDetail(p)} className="button-sm motion-hover rounded-lg border border-[#e8ddd2] px-3 py-2 active:scale-[0.98]">{t('shop.details')}</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="subs" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="heading-3">{t('subs.title')}</h2>
          <p className="body-3 mt-4 max-w-2xl">{t('subs.subtitle')}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PLANS.map(pl => (
              <article key={pl.id} className={`rounded-2xl border bg-white p-4 ${plan === pl.id ? 'border-[#6b3a1f] ring-2 ring-[#6b3a1f]/30' : 'border-[#e8ddd2]'}`}>
                <p className="title-2">{pl.bags} {t('subs.bags')}</p>
                <p className="caption-2 mt-2 text-[#6b6b6b]">{t(`subs.${pl.freq}`)}</p>
                <p className="heading-5 mt-4">${pl.price.toFixed(2)} <span className="caption-2 text-[#6b6b6b]">{t('subs.perDelivery')}</span></p>
                <button onClick={() => setPlan(pl.id)} className="button-sm motion-hover mt-4 w-full rounded-lg border border-[#6b3a1f] px-3 py-2 text-[#6b3a1f] hover:bg-[#faf6f0] active:scale-[0.98]">{plan === pl.id ? t('subs.selected') : t('subs.choose')}</button>
              </article>
            ))}
          </div>
          <form onSubmit={submitSub} className="mt-8 flex max-w-xl flex-wrap gap-4" noValidate>
            <label className="sr-only" htmlFor="sub-email">{t('subs.email')}</label>
            <input id="sub-email" type="email" value={subEmail} onChange={e => setSubEmail(e.target.value)} placeholder={t('subs.email')} className="flex-1 rounded-lg border border-[#e8ddd2] bg-white px-3 py-2 body-3" />
            <button type="submit" className="button-md motion-hover rounded-lg bg-[#6b3a1f] px-3 py-2 text-white hover:bg-[#3b2314] active:scale-[0.98]">{t('subs.start')}</button>
          </form>
          {subError && <p className="body-6 mt-4 text-red-700" role="alert">{subError}</p>}
          {subDone && <p className="body-6 mt-4 rounded-lg bg-green-50 p-4 text-green-800" role="status">{t('subs.success')}</p>}
        </section>

        <section id="faq" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="heading-3">{t('faq.title')}</h2>
          <div className="mt-8 space-y-4">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="rounded-2xl border border-[#e8ddd2] bg-white">
                <button onClick={() => setFaqOpen(faqOpen === n ? null : n)} className="flex w-full items-center justify-between px-4 py-4 text-start" aria-expanded={faqOpen === n}>
                  <span className="title-3">{t(`faq.q${n}`)}</span><Plus size={18} className={`motion-base transition-transform duration-500 ${faqOpen === n ? 'rotate-45' : ''}`} />
                </button>
                {faqOpen === n && <p className="body-6 px-4 pb-4 text-[#555]">{t(`faq.a${n}`)}</p>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e8ddd2] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8">
          <p className="caption-2">{t('brand')} · {t('footer.rights')}</p>
          <p className="caption-2 text-[#6b6b6b]">{t('footer.demo')}</p>
          <div className="flex gap-4"><a href="#" className="caption-2 hover:underline">{t('footer.privacy')}</a><a href="#" className="caption-2 hover:underline">{t('footer.terms')}</a></div>
        </div>
      </footer>

      {toast && <p className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#3b2314] px-4 py-2 text-white body-5 shadow-lg" role="status">{toast}</p>}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={t('cart.title')}>
          <div className="w-full max-w-md overflow-y-auto bg-white p-4">
            <div className="flex items-center justify-between"><h2 className="heading-6">{t('cart.title')}</h2><button onClick={() => setCartOpen(false)} aria-label={t('cart.close')}><X size={20} /></button></div>
            {cart.length === 0 ? (
              <div className="py-16 text-center"><ShoppingBag size={32} className="mx-auto text-[#6b3a1f]" /><p className="title-2 mt-4">{t('cart.empty')}</p><p className="body-6 mt-2 text-[#6b6b6b]">{t('cart.emptyHint')}</p></div>
            ) : (
              <>
                <ul className="mt-8 space-y-4">
                  {cart.map(item => { const p = PRODUCTS.find(x => x.id === item.id)!; return (
                    <li key={item.id} className="flex items-center gap-4 rounded-2xl border border-[#e8ddd2] p-4">
                      <img src={p.image} alt={lang === 'ar' ? p.nameAr : p.nameEn} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1"><p className="title-4 truncate">{lang === 'ar' ? p.nameAr : p.nameEn}</p><p className="caption-5 text-[#6b6b6b]">${p.price.toFixed(2)}</p></div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setQty(item.id, item.qty - 1)} aria-label="Decrease"><Minus size={16} /></button>
                        <span className="body-5 w-4 text-center">{item.qty}</span>
                        <button onClick={() => setQty(item.id, item.qty + 1)} aria-label="Increase"><Plus size={16} /></button>
                      </div>
                      <button onClick={() => setQty(item.id, 0)} aria-label={t('cart.remove')}><Trash size={18} /></button>
                    </li>) })}
                </ul>
                <div className="mt-8 space-y-2 border-t border-[#e8ddd2] pt-4">
                  <p className="flex justify-between body-5"><span>{t('cart.subtotal')}</span><span>${subtotal.toFixed(2)}</span></p>
                  <p className="flex justify-between body-5"><span>{t('cart.shipping')}</span><span>${shipping.toFixed(2)}</span></p>
                  <p className="flex justify-between title-3"><span>{t('cart.total')}</span><span>${(subtotal + shipping).toFixed(2)}</span></p>
                  <button onClick={() => { setCartOpen(false); setCheckoutOpen(true); setOrderDone(false); setCoErrors([]) }} className="button-md motion-hover mt-4 w-full rounded-lg bg-[#6b3a1f] px-3 py-2 text-white hover:bg-[#3b2314] active:scale-[0.98]">{t('cart.checkout')}</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={t('checkout.title')}>
          <div className="w-full max-w-md rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between"><h2 className="heading-6">{t('checkout.title')}</h2><button onClick={() => setCheckoutOpen(false)} aria-label={t('cart.close')}><X size={20} /></button></div>
            {orderDone ? <p className="body-3 mt-8 rounded-lg bg-green-50 p-4 text-green-800" role="status">{t('checkout.success')}</p> : (
              <form onSubmit={submitCheckout} className="mt-8 space-y-4" noValidate>
                <p className="caption-2 text-[#6b6b6b]">{t('checkout.demoNote')}</p>
                {coErrors.length > 0 && <ul className="rounded-lg bg-red-50 p-4 text-red-700 body-6" role="alert">{coErrors.map(e => <li key={e}>{e}</li>)}</ul>}
                <input value={coName} onChange={e => setCoName(e.target.value)} placeholder={t('checkout.name')} className="w-full rounded-lg border border-[#e8ddd2] px-3 py-2 body-3" />
                <input type="email" value={coEmail} onChange={e => setCoEmail(e.target.value)} placeholder={t('checkout.email')} className="w-full rounded-lg border border-[#e8ddd2] px-3 py-2 body-3" />
                <input value={coAddr} onChange={e => setCoAddr(e.target.value)} placeholder={t('checkout.address')} className="w-full rounded-lg border border-[#e8ddd2] px-3 py-2 body-3" />
                <button type="submit" className="button-md motion-hover w-full rounded-lg bg-[#6b3a1f] px-3 py-2 text-white hover:bg-[#3b2314] active:scale-[0.98]">{t('checkout.pay')} · ${(subtotal + shipping).toFixed(2)}</button>
              </form>
            )}
          </div>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between"><h2 className="heading-6">{lang === 'ar' ? detail.nameAr : detail.nameEn}</h2><button onClick={() => setDetail(null)} aria-label={t('cart.close')}><X size={20} /></button></div>
            <img src={detail.image} alt={lang === 'ar' ? detail.nameAr : detail.nameEn} loading="lazy" className="mt-4 h-32 w-full rounded-lg object-cover" />
            <dl className="mt-4 space-y-2 body-6">
              <div className="flex justify-between"><dt>{t('shop.origin')}</dt><dd>{lang === 'ar' ? detail.originAr : detail.originEn}</dd></div>
              <div className="flex justify-between"><dt>{t('shop.roast')}</dt><dd>{t(`shop.${detail.roast}`)}</dd></div>
              <div className="flex justify-between"><dt>{t('shop.altitude')}</dt><dd>{detail.altitude}</dd></div>
              <div className="flex justify-between"><dt>{t('shop.notes')}</dt><dd>{lang === 'ar' ? detail.notesAr : detail.notesEn}</dd></div>
            </dl>
            <p className="title-2 mt-4">${detail.price.toFixed(2)} · {t('shop.bag')}</p>
            <button onClick={() => { add(detail.id); setDetail(null) }} className="button-md motion-hover mt-4 w-full rounded-lg bg-[#6b3a1f] px-3 py-2 text-white active:scale-[0.98]">{t('shop.add')}</button>
          </div>
        </div>
      )}
    </div>
  )
}
