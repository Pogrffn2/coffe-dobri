import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, mediaUrl } from './services/api'
import Admin from './admin/Admin'

const MENU_PDF = 'https://msdm.ru/upload/iblock/39e/43h003aybgvre42vj4berxzq6j41p64d.pdf'
const POLICY = 'https://msdm.ru/politika-obrabotki-personalnyh-dannyh/'
const FALLBACK_HERO = 'https://msdm.ru/upload/dev2fun.imagecompress/webp/iblock/2a8/5m5ft626q2ge9757dlem0vsw4nfq3utc.webp'

function Header({ phone }) {
  const [open, setOpen] = useState(false)
  const links = [['О кафе', '#about'], ['События', '#events'], ['Рассадка', '#seating'], ['Меню', '#menu'], ['Галерея', '#gallery'], ['Контакты', '#contacts']]
  return <header className="site-header"><a className="brand" href="#top" onClick={() => setOpen(false)}><span className="brand-mark">д</span><span><b>Доброты</b><small>кафе при монастыре</small></span></a><button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Открыть меню">{open ? '×' : '☰'}</button><nav className={open ? 'nav-open' : ''}>{links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}</nav><a className="header-phone" href={`tel:${(phone || '+7 925 374-40-69').replace(/[^+\d]/g, '')}`}>{phone || '+7 925 374-40-69'}</a></header>
}
function SectionHeading({ eyebrow, title, note }) { return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{note && <p>{note}</p>}</div> }
function Footer({ phone }) { return <footer className="footer"><a className="brand brand-light" href="#top"><span className="brand-mark">д</span><span><b>Доброты</b><small>кафе при монастыре</small></span></a><p>Место для тёплых встреч</p><a href={`tel:${(phone || '+79253744069').replace(/[^+\d]/g, '')}`}>{phone || '+7 925 374-40-69'}</a><span>© {new Date().getFullYear()} Кафе «Доброты»</span><a href={POLICY} target="_blank" rel="noreferrer">Политика персональных данных</a></footer> }

function App() {
  const location = useLocation()
  if (location.pathname.startsWith('/admin')) return <Admin />
  return <Landing />
}
function Landing() {
  const [data, setData] = useState({ events: [], menus: [], gallery: [], faqs: [], settings: {} })
  const [seatingOptions, setSeatingOptions] = useState([])
  const [seatingGuestCount, setSeatingGuestCount] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [otherEvent, setOtherEvent] = useState('')
  const [guests, setGuests] = useState('')
  const [selectedSeatingId, setSelectedSeatingId] = useState(null)
  const [selectedMenuId, setSelectedMenuId] = useState(null)
  const [activePhoto, setActivePhoto] = useState(null)
  const [dateUnknown, setDateUnknown] = useState(false)
  const [formBusy, setFormBusy] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [faqOpen, setFaqOpen] = useState(0)
  const galleryRef = useRef(null)

  useEffect(() => {
    Promise.all(['events','menus','gallery','faqs','settings'].map((key) => api(`/${key}`).then((value) => [key, value])))
      .then((entries) => setData((old) => ({ ...old, ...Object.fromEntries(entries) })))
      .catch((error) => setLoadError(error.message))
  }, [])
  useEffect(() => {
    const count = Number(guests)
    if (!Number.isInteger(count) || count < 1) return undefined
    let live = true
    api(`/seating-options?guests=${count}${selectedEvent?.id ? `&event_id=${selectedEvent.id}` : ''}`).then((rows) => {
      if (live) {
        setSeatingOptions(rows)
        setSeatingGuestCount(count)
        setSelectedSeatingId((current) => rows.some((option) => option.id === current) ? current : null)
      }
    }).catch(() => { if (live) { setSeatingOptions([]); setSeatingGuestCount(count) } })
    return () => { live = false }
  }, [guests, selectedEvent?.id])

  const settings = data.settings || {}
  const guestCount = Number(guests)
  const validGuestCount = Number.isInteger(guestCount) && guestCount > 0
  const seatingReady = validGuestCount && seatingGuestCount === guestCount
  const seating = seatingReady ? seatingOptions.find((option) => option.id === selectedSeatingId) || null : null
  const orderedMenus = [...data.menus].sort((a, b) => {
    const eventName = selectedEvent?.title?.toLocaleLowerCase('ru')
    if (!eventName) return (a.sort_order || 0) - (b.sort_order || 0)
    const score = (menu) => menu.event_type && (menu.event_type.toLocaleLowerCase('ru').includes(eventName) || eventName.includes(menu.event_type.toLocaleLowerCase('ru'))) ? 0 : 1
    return score(a) - score(b) || (a.sort_order || 0) - (b.sort_order || 0)
  })
  const selectedMenu = orderedMenus.find((menu) => menu.id === selectedMenuId) || orderedMenus[0] || null
  const phone = settings.phone || '+7 925 374-40-69'
  const menuPrice = selectedMenu?.price_per_person !== null && selectedMenu?.price_per_person !== undefined ? Number(selectedMenu.price_per_person) : null
  const subtotal = menuPrice !== null && Number(guests) > 0 ? menuPrice * Number(guests) : null
  const eventTitle = selectedEvent?.title === 'Другое событие' ? (otherEvent.trim() || 'Другое событие') : selectedEvent?.title || ''
  const askAboutMeal = () => { document.getElementById('church-help')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); const el = document.getElementById('church-help'); if (el) el.checked = true }
  async function submitBooking(event) {
    event.preventDefault(); const formElement = event.currentTarget; setFormBusy(true); setFormError(''); setFormMessage('')
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    payload.guests = payload.guests ? Number(payload.guests) : null
    payload.date_unknown = dateUnknown
    payload.church_help = form.has('church_help')
    payload.personal_data_consent = form.has('personal_data_consent')
    payload.seating_option_id = seating?.id || null
    payload.seating_title = seating?.name || null
    payload.menu_id = selectedMenu?.id || null
    payload.menu_title = selectedMenu?.name || null
    payload.menu_subtotal = subtotal
    payload.event_title = eventTitle || null
    if (dateUnknown) payload.event_date = null
    try { const result = await api('/bookings', { method: 'POST', body: payload }); setFormMessage(result.message || 'Спасибо! Заявка отправлена.'); formElement.reset(); setDateUnknown(false) }
    catch (error) { setFormError(error.message) }
    finally { setFormBusy(false) }
  }

  return <div id="top" className="page-shell">
    <Header phone={phone} />
    <main>
      <section className="hero-section"><div className="hero-copy"><span className="eyebrow">КАФЕ ПРИ ДАНИЛОВОМ МОНАСТЫРЕ</span><h1>Место для<br /><em>тёплых встреч</em></h1><p>Аренда зала кафе «Доброты» для семейных праздников, памятных трапез и встреч общины.</p><div className="hero-actions"><a className="button button-dark" href="#events">Подобрать рассадку <span>↗</span></a><a className="text-link" href="#menu">Посмотреть меню <span>↓</span></a></div><div className="hero-meta"><span>МОСКВА</span><i /> <span>ЕЖЕДНЕВНО · 08:00–19:00</span></div></div><div className="hero-visual"><img src={mediaUrl(settings.hero_image) || FALLBACK_HERO} alt="Интерьер кафе Доброты" /><div className="hero-stamp"><span>кафе</span><b>Доброты</b><small>место для встреч</small></div><div className="hero-caption">Тихая атмосфера и забота о каждой встрече</div></div></section>

      <section className="intro-strip"><span>01 / ПОВОД СОБРАТЬСЯ</span><p>Важные события заслуживают внимательной организации — от меню до рассадки гостей.</p><span className="strip-flower">✳</span></section>

      <section id="about" className="section about-section"><div className="about-photo"><img src="https://msdm.ru/upload/iblock/3cd/kcstuxq8eh50i4xam7roij746p27hdjf.webp" alt="Вход в кафе Доброты" loading="lazy" /><span>ДОБРО ПОЖАЛОВАТЬ</span></div><div className="about-copy"><SectionHeading eyebrow="02 / О КАФЕ" title="Собраться вместе — просто" /><p>«Доброты» — кафе при Даниловом монастыре. Здесь можно организовать трапезу после венчания или крещения, поминальную встречу, семейный праздник или приходское собрание.</p><p>Сотрудники кафе помогут обсудить формат встречи, меню с учётом церковной традиции и постных дней, а также удобную расстановку столов.</p><div className="about-facts"><div><b>{settings.hours || 'Ежедневно, 08:00–19:00'}</b><span>часы работы</span></div><div><b>{phone}</b><span>телефон кафе</span></div></div><div className="about-terms"><div><small>Вместимость зала</small><b>{settings.hall_capacity || 'Уточняется у менеджера'}</b></div><div><small>Продолжительность аренды</small><b>{settings.rental_duration || 'Уточняется у менеджера'}</b></div><div><small>Что входит в стоимость</small><b>{settings.included || 'Уточняется у менеджера'}</b></div><div><small>Предоплата и отмена</small><b>{settings.prepayment_cancellation || 'Уточняется у менеджера'}</b></div></div><button className="text-link button-as-link" onClick={askAboutMeal}>Обсудить трапезу <span>↗</span></button></div></section>

      <section id="events" className="section events-section"><SectionHeading eyebrow="03 / ВАШЕ СОБЫТИЕ" title="Для каждого повода" note="Выберите событие, чтобы перейти к подбору подходящей рассадки и меню." />{loadError && <p className="notice">Не удалось загрузить часть данных с сервера: {loadError}. Проверьте, запущен ли backend.</p>}<div className="event-grid">{data.events.map((event) => <button key={event.id} className={`event-card ${selectedEvent?.id === event.id ? 'selected' : ''}`} onClick={() => { setSelectedEvent(event); setSelectedMenuId(null); document.getElementById('seating')?.scrollIntoView({ behavior: 'smooth' }) }}><span className="event-number">{String(event.sort_order + 1).padStart(2,'0')}</span><span className="event-name">{event.title}</span><span className="event-arrow">↗</span></button>)}</div>{selectedEvent?.title === 'Другое событие' && <input className="other-event-input" value={otherEvent} onChange={(e) => setOtherEvent(e.target.value)} placeholder="Расскажите, какое событие планируется" />}</section>

      <section id="seating" className="section seating-section"><div className="seating-head"><SectionHeading eyebrow="04 / ПЛАНИРОВАНИЕ" title="Подберём рассадку" note="Укажите количество гостей — покажем доступные варианты, подходящие под ваш формат." /><div className="guest-control"><label htmlFor="guest-count">Количество гостей</label><div><input id="guest-count" type="number" min="1" max="1000" value={guests} onChange={(e) => setGuests(e.target.value)} placeholder="Например, 24" /><span>человек</span></div></div></div><div className="seating-results">{!validGuestCount ? <div className="empty-state"><span>✳</span><p>Введите количество гостей,<br />чтобы увидеть варианты расстановки.</p></div> : !seatingReady ? <div className="empty-state"><span>…</span><p>Подбираем варианты рассадки…</p></div> : seatingOptions.length ? seatingOptions.map((option) => <article key={option.id} className={`seating-card ${seating?.id === option.id ? 'selected' : ''}`}><button className="seating-image-button" onClick={() => setActivePhoto({image:option.image || FALLBACK_HERO,title:option.name,caption:`Вариант рассадки на ${option.min_guests}–${option.max_guests} гостей`})} aria-label={`Увеличить схему: ${option.name}`}><img src={mediaUrl(option.image) || FALLBACK_HERO} alt={option.name} loading="lazy" /><span>Увеличить ↗</span></button><div className="seating-details"><b>{option.name}</b><small>{option.min_guests}–{option.max_guests} гостей</small>{option.description && <small>{option.description}</small>}<button className="seating-choose" onClick={() => setSelectedSeatingId(option.id)}>{seating?.id === option.id ? 'Выбрано ✓' : 'Выбрать схему →'}</button></div><span className="select-circle">{seating?.id === option.id ? '✓' : '+'}</span></article>) : <div className="empty-state"><span>⌂</span><p>Пока нет схемы для такого количества гостей.<br />Обсудите рассадку с менеджером.</p><a className="button button-outline" href="#booking">Обсудить рассадку</a></div>}</div><p className="fine-print">Варианты рассадки и вместимость должны быть подтверждены менеджером кафе для выбранной даты.</p></section>

      <section id="menu" className="section menu-section"><div className="menu-top"><SectionHeading eyebrow="05 / МЕНЮ" title="Вкус встречи" note="Подберите меню для вашего события. Состав и стоимость уточняются у кафе." /><a className="text-link" href={settings.menu_pdf_url || MENU_PDF} target="_blank" rel="noreferrer">Открыть меню кафе <span>↗</span></a></div><div className="menu-layout"><div className="menu-tabs">{orderedMenus.map((menu) => <button key={menu.id} onClick={() => setSelectedMenuId(menu.id)} className={selectedMenu?.id === menu.id ? 'active' : ''}>{menu.name}<span>↗</span></button>)}{!data.menus.length && <p>Меню пока не опубликовано.</p>}</div><div className="menu-detail"><div className="menu-detail-top"><div><span className="eyebrow">{selectedMenu?.event_type || 'МЕНЮ КАФЕ'}</span><h3>{selectedMenu?.name || 'Меню для вашего события'}</h3><p>{selectedMenu?.description || 'Подробности и актуальный состав уточняются у сотрудников кафе.'}</p></div>{selectedMenu?.image && <img className="menu-cover" src={mediaUrl(selectedMenu.image)} alt={selectedMenu.name} loading="lazy" />}<div className="menu-price">{menuPrice !== null ? <><b>{menuPrice.toLocaleString('ru-RU')} ₽</b><small>на одного гостя</small></> : <><b>По запросу</b><small>стоимость уточняется</small></>}</div></div>{selectedMenu?.items?.length ? <div className="dish-list">{selectedMenu.items.map((item) => <div key={item.id} className="dish-row">{item.image && <img src={mediaUrl(item.image)} alt="" loading="lazy" />}<div><b>{item.name}</b>{item.description && <small>{item.description}</small>}</div><span>{item.price ? `${Number(item.price).toLocaleString('ru-RU')} ₽` : 'уточнить'}</span></div>)}</div> : <div className="menu-empty"><span>✳</span><p>Состав меню и актуальные цены уточняйте у менеджера.</p></div>}<div className="menu-total"><div><small>Предварительный расчёт</small><b>{subtotal !== null ? `${subtotal.toLocaleString('ru-RU')} ₽` : 'После подтверждения меню'}</b><span>{subtotal !== null ? `${guests} гостей × ${menuPrice.toLocaleString('ru-RU')} ₽` : 'Стоимость аренды и дополнительные услуги рассчитываются отдельно'}</span></div><a href="#booking" className="button button-dark">Обсудить меню <span>↗</span></a></div></div></div><p className="fine-print">Цены в калькуляторе появятся после заполнения подтверждённой стоимости на одного гостя в административной панели. Актуальное меню кафе также доступно в официальном PDF.</p></section>

      <section id="gallery" className="section gallery-section"><div className="gallery-heading"><SectionHeading eyebrow="06 / ПРОСТРАНСТВО" title="Атмосфера кафе" note="Несколько кадров пространства — чтобы почувствовать атмосферу будущей встречи." /><span className="gallery-count">{String(data.gallery.length).padStart(2,'0')} / ФОТО</span></div><div className="gallery-controls"><button onClick={() => galleryRef.current?.scrollBy({left:-420,behavior:'smooth'})} aria-label="Предыдущее фото">←</button><button onClick={() => galleryRef.current?.scrollBy({left:420,behavior:'smooth'})} aria-label="Следующее фото">→</button></div><div className="gallery-slider" ref={galleryRef}>{data.gallery.map((photo, i) => <button key={photo.id} className={`gallery-item gallery-item-${i % 3}`} onClick={() => setActivePhoto(photo)}><img src={mediaUrl(photo.image)} alt={photo.title || 'Кафе Доброты'} loading="lazy" /><span>{photo.title || 'Кафе «Доброты»'} <i>↗</i></span></button>)}</div>{!data.gallery.length && <p className="notice">Фотографии появятся после добавления в административной панели.</p>}</section>

      <section id="booking" className="section booking-section"><div className="booking-aside"><SectionHeading eyebrow="07 / ЗАЯВКА" title="Давайте обсудим вашу встречу" note="Оставьте контакты — сотрудник кафе свяжется с вами, уточнит детали и поможет с организацией." /><div className="booking-summary"><span>ВАШ ВЫБОР</span><p><b>Событие</b>{eventTitle || 'Пока не выбрано'}</p><p><b>Гости</b>{guests ? `${guests} человек` : 'Не указано'}</p><p><b>Рассадка</b>{seating?.name || 'Не выбрана'}</p><p><b>Меню</b>{selectedMenu?.name || 'Не выбрано'}</p><p className="summary-total"><b>Меню, предварительно</b>{subtotal !== null ? `${subtotal.toLocaleString('ru-RU')} ₽` : 'По запросу'}</p></div></div><form className="booking-form" onSubmit={submitBooking}><div className="form-title"><span>РАССКАЖИТЕ О ПЛАНАХ</span><p>Поля со звёздочкой обязательны.</p></div><label>Ваше имя *<input name="name" required maxLength="255" placeholder="Как к вам обращаться" /></label><div className="form-two"><label>Телефон *<input name="phone" required type="tel" maxLength="40" placeholder="+7 (___) ___-__-__" /></label><label>E-mail<input name="email" type="email" placeholder="Для ответа (необязательно)" /></label></div><label>Дата мероприятия<input name="event_date" type="date" min={new Date().toISOString().slice(0,10)} disabled={dateUnknown} /></label><label className="checkline"><input type="checkbox" checked={dateUnknown} onChange={(e) => setDateUnknown(e.target.checked)} /> Дата пока неизвестна</label><div className="form-two"><label>Предпочтительное время<input name="preferred_time" placeholder="Например, после 13:00" /></label><label>Количество гостей<input name="guests" type="number" min="1" value={guests} onChange={(e) => setGuests(e.target.value)} placeholder="Укажите число" /></label></div><label>Комментарий<textarea name="comment" rows="3" placeholder="Расскажите немного о планируемом событии" /></label><label className="checkline"><input id="church-help" name="church_help" type="checkbox" /> Нужна помощь с организацией трапезы с учётом церковной традиции</label><label className="checkline consent"><input name="personal_data_consent" type="checkbox" required /> Согласен(на) на обработку персональных данных в соответствии с <a href={settings.policy_url || POLICY} target="_blank" rel="noreferrer">политикой обработки персональных данных</a>.</label>{formError && <p className="form-error">{formError}</p>}{formMessage && <p className="form-success">{formMessage}</p>}<button className="button button-dark submit-button" disabled={formBusy}>{formBusy ? 'Отправляем…' : 'Отправить заявку'} <span>↗</span></button><small className="fine-print">Отправка заявки не является подтверждением бронирования. Дату, стоимость и условия согласует менеджер.</small></form></section>

      <section id="faq" className="section faq-section"><div><SectionHeading eyebrow="08 / FAQ" title="Частые вопросы" note="Если не нашли нужный ответ — позвоните нам." /><a className="text-link" href={`tel:${phone.replace(/[^+\d]/g,'')}`}>Задать вопрос <span>↗</span></a></div><div className="faq-list">{data.faqs.map((faq, i) => <div className={`faq-item ${faqOpen === i ? 'open' : ''}`} key={faq.id}><button onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}><span>{faq.question}</span><b>{faqOpen === i ? '−' : '+'}</b></button>{faqOpen === i && <p>{faq.answer}</p>}</div>)}</div></section>

      <section id="contacts" className="contacts-section"><div className="contacts-copy"><SectionHeading eyebrow="09 / КОНТАКТЫ" title="Будем рады встрече" /><p className="contact-large"><a href={`tel:${phone.replace(/[^+\d]/g,'')}`}>{phone}</a></p><p>{settings.location || 'Москва, напротив часовни святого благоверного князя Даниила'}</p><p>Ежедневно, 08:00–19:00</p><a className="button button-light" href={settings.map_url || "https://yandex.ru/maps/?text=кафе%20Доброты%20Даниловский%20Вал%2010%20Москва"} target="_blank" rel="noreferrer">Построить маршрут <span>↗</span></a><small>От метро «Тульская» — к часовне святого князя Даниила, далее вдоль сада и через дорогу к кафе.</small></div><div className="contacts-image"><img src="https://msdm.ru/upload/iblock/3cd/kcstuxq8eh50i4xam7roij746p27hdjf.webp" alt="Вход в кафе Доброты" loading="lazy" /><span>ДО ВСТРЕЧИ В «ДОБРОТЫ»</span></div></section>
    </main>
    <Footer phone={phone} />
    {activePhoto && <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setActivePhoto(null)}><button aria-label="Закрыть" onClick={() => setActivePhoto(null)}>×</button><img src={mediaUrl(activePhoto.image)} alt={activePhoto.title || 'Кафе'} /><p>{activePhoto.title} {activePhoto.caption}</p></div>}
  </div>
}
export default App
