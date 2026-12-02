import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronDown, ClipboardCheck, CreditCard, Layers3, MapPin, Menu, Phone, Send, UsersRound, WalletCards, X } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { LegalLinks } from '../components/LegalLinks'
import { trackEvent } from '../analytics'
import { employerCities, type EmployerCity } from './employersData'
import { formatEmployerPrice, getEmployerPrice, type EmployerCategory, type EmployerTransmission } from './employersPricing'
import hero from '../assets/megafon/hero-megafon-corrected.webp'
import giveaway from '../assets/megafon/giveaway-megafon.webp'
import launch from '../assets/megafon/launch-kit-megafon.webp'
import motorcycle from '../assets/megafon/category-a.webp'
import car from '../assets/megafon/category-b-navy.webp'
import { getMegafonEmployeeUrl, MEGAFON_PROMO_CODE } from './megafonProgramme'
import './megafon.css'
import './megafonTheme.css'

type Payment = 'employee' | 'company'
const facts = [
  { icon: MapPin, text: 'Москва и Санкт-Петербург' },
  { icon: Layers3, text: 'Категории A и B' },
  { icon: CreditCard, text: 'Два варианта оплаты' },
]
const benefits = [
  { icon: UsersRound, title: 'Преимущество для сотрудников', text: 'Обучение вождению — ещё одно преимущество работы в МегаФоне.' },
  { icon: WalletCards, title: 'Без обязательных затрат', text: 'Если сотрудники оплачивают обучение сами, МегаФону не нужно выделять на него бюджет.' },
  { icon: ClipboardCheck, title: 'Меньше задач для HR', text: 'Мы готовим материалы для запуска, помогаем с оформлением и сопровождаем участников.' },
  { icon: MapPin, title: 'Для разных офисов', text: 'Общая программа для команд Москвы и Санкт-Петербурга.' },
]
const faq = [
  ['Кто оплачивает обучение?', 'Компания может оплатить обучение сотрудников или сотрудники могут оплачивать его самостоятельно. Подберём удобный формат участия.'],
  ['Что нужно сделать HR?', 'Разместить готовое предложение в корпоративном канале. Материалы, оформление и сопровождение участников берём на себя.'],
  ['Как сотрудники получат корпоративные условия?', 'После согласования программы передадим ссылку и инструкции. Для сотрудников МегаФона действует промокод MEGATEAM. Его нужно назвать менеджеру при записи.'],
  ['Как работаем с оплатой и документами?', 'Можем работать с НДС и без НДС. Договор, оплату и порядок обмена документами, в том числе через ЭДО, согласуем с вашей бухгалтерией.'],
  ['В каких городах доступно обучение?', 'В Москве и Санкт-Петербурге. Конкретную программу и место обучения подберём при обращении.'],
  ['К кому сотрудники обращаются с вопросами?', 'По оформлению и началу обучения — к нашему менеджеру напрямую. HR не нужно координировать каждое обращение.'],
]
const paymentCopy = {
  employee: {
    heading: 'Корпоративные условия — сотрудникам, простой запуск — HR.',
    intro: 'Вы размещаете готовое предложение. Сотрудники обращаются к нашему менеджеру, оформляют и оплачивают обучение самостоятельно.',
    steps: [['Выбирает программу', 'Переходит по ссылке и узнаёт корпоративные условия.'], ['Оформляет и оплачивает', 'Знакомится с программой, итоговой стоимостью и условиями до оплаты.'], ['Получает документы', 'Менеджер отправляет договор и инструкции, помогает начать обучение.']],
    cta: 'Получить условия для сотрудников',
  },
  company: {
    heading: 'Обучение сотрудников за счёт компании.',
    intro: 'Согласуем состав участников, программы и порядок оплаты. Подготовим договор, счёт и необходимые документы.',
    steps: [['Согласуем обучение', 'Города, категории, участников и формат работы.'], ['Оформляем документы', 'Договор, счёт и порядок документооборота.'], ['Организуем начало', 'Помогаем сотрудникам с оформлением и стартом обучения.']],
    cta: 'Обсудить оплату компанией',
  },
}

export default function MegafonPage() {
  const initial = new URLSearchParams(window.location.search)
  const [city, setCity] = useState<EmployerCity>(initial.get('city') === 'spb' ? 'spb' : 'moscow')
  const [transmission, setTransmission] = useState<EmployerTransmission>('МКПП')
  const [payment, setPayment] = useState<Payment>(initial.get('payment') === 'company' ? 'company' : 'employee')
  const [category, setCategory] = useState<EmployerCategory | ''>('')
  const [menuOpen, setMenuOpen] = useState(false)
  const context = { partner: 'megafon', city, category: category || 'unspecified', transmission, payment }

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Обучение вождению для команды МегаФона — АСО'
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription = description?.content
    if (description) description.content = 'Корпоративная программа обучения вождению для команды МегаФона. Москва и Санкт-Петербург, категории A и B, два варианта оплаты.'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle; if (description && previousDescription !== undefined) description.content = previousDescription }
  }, [])

  const navigate = (id: string, source: string) => {
    trackEvent('sber_cta_click', { ...context, source })
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  }
  const chooseProgramme = (value: EmployerCategory) => {
    setCategory(value)
    trackEvent('sber_programme_select', { ...context, category: value })
    navigate('megafon-contact', `category-${value}`)
  }
  const employeeUrl = getMegafonEmployeeUrl(city, transmission, payment)
  const openEmployeePage = () => trackEvent('employee_offer_open', { ...context, source: 'megafon-b2b', promo: MEGAFON_PROMO_CODE })
  const copy = paymentCopy[payment]

  return <div className="megafon-offer">
    <a className="megafon-skip" href="#megafon-main">К содержанию</a>
    <header className="megafon-header"><div className="megafon-container megafon-header-inner">
      <div className="megafon-header-brand"><a href="https://aso-autoschool.ru/" aria-label="АСО Автошкол — на главную"><BrandLogo /></a><span className="megafon-header-note"><span>Для команды</span><strong>МегаФона</strong></span></div>
      <nav className={`megafon-nav${menuOpen ? ' is-open' : ''}`} id="megafon-navigation" aria-label="Навигация по программе">
        {[['megafon-benefits', 'Преимущества'], ['megafon-programmes', 'Программы'], ['megafon-payment', 'Оплата'], ['megafon-launch', 'Запуск'], ['megafon-faq', 'Вопросы']].map(([id, label]) => <button key={id} type="button" onClick={() => navigate(id, `nav-${id}`)}>{label}</button>)}
        <a className="megafon-nav-phone" href="tel:+79112656827"><Phone size={19} aria-hidden="true" />+7 911 265-68-27</a>
        <button className="megafon-nav-contact" type="button" onClick={() => navigate('megafon-contact', 'header-menu')}>Обсудить программу</button>
      </nav>
      <div className="megafon-header-actions"><a className="megafon-header-phone" href="tel:+79112656827"><Phone size={20} aria-hidden="true" />+7 911 265-68-27</a><button className="megafon-button megafon-header-cta" type="button" onClick={() => navigate('megafon-contact', 'header')}>Обсудить программу</button></div>
      <button className="megafon-menu" type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} aria-controls="megafon-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    </div></header>
    <main id="megafon-main">
      <section className="megafon-hero" aria-labelledby="megafon-title">
        <img className="megafon-hero-image" src={hero} width={1619} height={971} fetchPriority="high" alt="Представитель АСО и сотрудница компании у учебного автомобиля" />
        <div className="megafon-container megafon-hero-inner"><div className="megafon-hero-copy">
          <p className="megafon-kicker">Москва и Санкт-Петербург</p>
          <h1 id="megafon-title">Обучение вождению <span>для команды МегаФона</span></h1>
          <p>Особые условия для сотрудников. Оплачивает компания или сам сотрудник.</p>
          <div className="megafon-actions"><button className="megafon-button" type="button" onClick={() => navigate('megafon-contact', 'hero')}>Обсудить программу</button><button className="megafon-button megafon-button--light" type="button" onClick={() => navigate('megafon-programmes', 'hero-programmes')}>Смотреть программы</button></div>
        </div></div>
      </section>
      <div className="megafon-container"><div className="megafon-facts">{facts.map(({icon: Icon, text}) => <div key={text}><Icon aria-hidden="true" /><strong>{text}</strong></div>)}</div></div>
      <div className="megafon-container megafon-employee-signpost"><a href={employeeUrl} onClick={openEmployeePage}>Страница для сотрудников <ArrowRight size={18} aria-hidden="true" /></a><p>Передайте команде ссылку и промокод <strong>{MEGAFON_PROMO_CODE}</strong></p></div>
      <section className="megafon-section megafon-container megafon-benefits-section" id="megafon-benefits" aria-labelledby="megafon-benefits-title">
        <h2 id="megafon-benefits-title">Что получает МегаФон</h2>
        <div className="megafon-benefits">{benefits.map(({icon: Icon, title, text}) => <article key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="megafon-section megafon-container megafon-giveaway-section" id="megafon-giveaway" aria-labelledby="megafon-giveaway-title">
        <div className="megafon-giveaway">
          <div className="megafon-giveaway-copy">
            <h2 id="megafon-giveaway-title">Начнём с подарка вашей команде</h2>
            <p>К запуску партнёрской программы разыграем обучение вождению в АСО среди ваших сотрудников. Одного победителя выберем случайным образом — обучение ему подарит АСО.</p>
            <p>Подготовим анонс, организуем сбор заявок в Telegram и свяжемся с победителем. Вам останется поделиться готовым предложением в корпоративном чате или на внутреннем портале.</p>
            <button className="megafon-button" type="button" onClick={() => navigate('megafon-contact', 'giveaway-launch')}>Обсудить запуск розыгрыша <ArrowRight size={17} aria-hidden="true" /></button>
          </div>
          <figure className="megafon-giveaway-visual">
            <img src={giveaway} width={1448} height={1086} loading="lazy" alt="Подарочный сертификат на обучение вождению в АСО для команды МегаФона" />
            <figcaption>Подарок к запуску программы от АСО</figcaption>
          </figure>
        </div>
      </section>

      <section className="megafon-section megafon-container" id="megafon-programmes" aria-labelledby="megafon-programmes-title">
        <div className="megafon-section-heading"><div><h2 id="megafon-programmes-title">Выберите программу для команды</h2><p>Обучение в Москве и Санкт-Петербурге. Корпоративные условия уже учтены в цене.</p></div>
          <div className="megafon-segment" role="group" aria-label="Город обучения">{(['moscow', 'spb'] as const).map(value => <button key={value} type="button" aria-pressed={city === value} onClick={() => { setCity(value); trackEvent('sber_city_change', { ...context, city: value }) }}>{employerCities[value]}</button>)}</div></div>
        <div className="megafon-cards">{(['A', 'B'] as const).map(value => { const price = getEmployerPrice(city, value, transmission); return <article className="megafon-programme" key={value}>
          <div className="megafon-programme-top"><div><h3>Категория {value}</h3><p>{value === 'A' ? 'Мотоцикл' : 'Автомобиль'}</p></div><img src={value === 'A' ? motorcycle : car} width={1254} height={1254} loading="lazy" alt={value === 'A' ? 'Учебный мотоцикл' : 'Учебный автомобиль'} /></div>
          {value === 'B' && <div className="megafon-transmission" role="group" aria-label="Коробка передач">{(['МКПП', 'АКПП'] as const).map(option => <button type="button" key={option} aria-pressed={transmission === option} onClick={() => { setTransmission(option); trackEvent('sber_transmission_change', { ...context, transmission: option }) }}>{option}</button>)}</div>}
          <div className="megafon-programme-details"><p><Check size={16} aria-hidden="true" /> Онлайн-теория</p><p><Check size={16} aria-hidden="true" /> {value === 'A' ? '5 часов практики на мотоцикле' : 'Пакет с 20 часами автомобильной практики'}</p></div>
          <div className="megafon-prices" aria-live="polite"><p>По прайсу <s>от {formatEmployerPrice(price.listPrice)}</s></p><span>Для сотрудников</span><strong>от {formatEmployerPrice(price.price)}</strong></div>
          <button className="megafon-button" type="button" onClick={() => chooseProgramme(value)}>Получить предложение <ArrowRight size={17} aria-hidden="true" /></button>
        </article> })}</div>
        <p className="megafon-pricing-note">Итоговая стоимость зависит от выбранной программы. Уточним условия до оформления и оплаты.</p><button className="megafon-link" type="button" onClick={() => { setCategory(''); navigate('megafon-contact', 'other-category') }}>Обсудить другую категорию <ArrowRight size={16} aria-hidden="true" /></button>
      </section>

      <section className="megafon-section megafon-payment" id="megafon-payment"><div className="megafon-container"><h2>Выберите, кто оплачивает обучение</h2>
        <div className="megafon-segment megafon-payment-switch" role="group" aria-label="Кто оплачивает обучение">{(['employee', 'company'] as const).map(value => <button key={value} type="button" aria-pressed={payment === value} onClick={() => { setPayment(value); trackEvent('sber_payment_change', { ...context, payment: value }) }}>{value === 'employee' ? 'Сотрудник оплачивает сам' : 'Компания оплачивает'}</button>)}</div>
        <div aria-live="polite"><h3>{copy.heading}</h3><p>{copy.intro}</p><ol className="megafon-payment-steps">{copy.steps.map(([title, description], index) => <li key={title}><span>{index + 1}</span><div><h4>{title}</h4><p>{description}</p></div></li>)}</ol>{payment === 'company' && <p className="megafon-payment-note">Работаем с НДС и без НДС. Условия оплаты и документооборота, включая ЭДО, согласуем с вашей бухгалтерией.</p>}</div>
        <button className="megafon-button" type="button" onClick={() => navigate('megafon-contact', 'payment')}>{copy.cta}</button>
      </div></section>

      <section className="megafon-section megafon-container" id="megafon-launch">
        <div className="megafon-launch-grid"><div className="megafon-launch-content"><h2>Запустим программу вместе</h2><p className="megafon-section-subtitle">Подготовку и сопровождение берём на себя. HR остаётся поделиться предложением с командой.</p>
        <ol className="megafon-launch-steps">{[['Мы', 'Готовим материалы', 'Анонс, страницу с программами и инструкции для сотрудников. Корпоративный промокод — MEGATEAM.'], ['Вы', 'Делитесь предложением', 'В корпоративном чате, рассылке или на внутреннем портале.'], ['Мы', 'Сопровождаем участников', 'Отвечаем на вопросы, помогаем с оформлением, документами и началом обучения.']].map(([owner, title, description]) => <li key={title}><span>{owner}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
        <p className="megafon-launch-note">Сотрудники общаются с нашим менеджером напрямую. HR не нужно собирать заявки и пересылать документы.</p><button className="megafon-button" type="button" onClick={() => navigate('megafon-contact', 'launch')}>Обсудить запуск <ArrowRight size={16} aria-hidden="true" /></button></div><img src={launch} width={1448} height={1086} loading="lazy" alt="Материалы для запуска корпоративной программы" /></div>
        <div className="megafon-online"><div><p className="megafon-kicker">Для команды из разных офисов</p><h2>Расскажем об обучении онлайн</h2><p>Объясним условия программы и порядок оформления, ответим на вопросы сотрудников. Подключиться смогут коллеги из разных офисов и те, кто работает удалённо. Формат встречи согласуем с вами.</p></div><button className="megafon-button megafon-button--light" type="button" onClick={() => navigate('megafon-contact', 'online-meeting')}>Обсудить встречу для команды</button></div>
      </section>
      <section className="megafon-section megafon-container" id="megafon-faq"><h2>Вопросы перед запуском</h2><div className="megafon-faq">{faq.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>
      <section className="megafon-container megafon-contact-wrap" id="megafon-contact"><div className="megafon-contact"><div><p className="megafon-kicker">АСО · Корпоративная программа</p><h2>Обсудим программу для команды МегаФона</h2><p>Уточним города, категории и формат оплаты. Подготовим предложение и материалы для запуска.</p></div><div className="megafon-contact-links"><a className="megafon-phone" href="tel:+79112656827">+7 911 265-68-27</a><a href="mailto:aso-autoschool@yandex.ru">aso-autoschool@yandex.ru</a><a className="megafon-button" href="https://t.me/alyayummm" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('sber_contact_open', { ...context, channel: 'telegram' })}><Send size={18} aria-hidden="true" />Связаться с менеджером</a></div></div></section>
    </main>
    <footer className="megafon-footer"><div className="megafon-container"><a href="https://aso-autoschool.ru/" aria-label="АСО Автошкол — на главную"><BrandLogo /></a><p>Корпоративная программа для команды МегаФона</p><LegalLinks /></div></footer>
  </div>
}
