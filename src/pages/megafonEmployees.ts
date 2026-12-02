import '@fontsource/manrope/cyrillic-400.css'
import '@fontsource/manrope/cyrillic-700.css'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-700.css'
import './megafonEmployees.css'
import { employerCities, type EmployerCity } from './employersData'
import { formatEmployerPrice, getEmployerPrice, type EmployerCategory } from './employersPricing'
import { MEGAFON_EMPLOYEE_TELEGRAM, MEGAFON_PROMO_CODE } from './megafonProgramme'
import { trackEvent } from '../analytics'

const query = new URLSearchParams(location.search)
let city: EmployerCity = query.get('city') === 'spb' ? 'spb' : 'moscow'
let gear = query.get('gear') === 'auto' ? 'auto' : 'manual'
const companyPays = query.get('payment') === 'company'
if (companyPays) {
  const paymentNote = document.querySelector<HTMLElement>('.enroll-bottom > p')
  if (paymentNote) paymentNote.textContent = 'Обучение оплачивает компания. Менеджер уточнит согласованную программу, порядок оформления и необходимые документы.'
}
const cityButtons = document.querySelectorAll<HTMLButtonElement>('[data-city]')
const gearButtons = document.querySelectorAll<HTMLButtonElement>('[data-gear]')

function element<T extends HTMLElement = HTMLElement>(id: string) {
  const node = document.getElementById(id)
  if (!node) throw new Error(`Missing employee page element: ${id}`)
  return node as T
}

function context() {
  return { partner: 'megafon', audience: 'employee', city, transmission: gear === 'auto' ? 'АКПП' : 'МКПП', promo: MEGAFON_PROMO_CODE }
}

function telegramUrl(category?: string) {
  const transmission = category === 'B' ? `, ${gear === 'auto' ? 'АКПП' : 'МКПП'}` : ''
  const programme = category ? `${employerCities[city]}, категория ${category}${transmission}` : employerCities[city]
  const payment = companyPays ? 'Обучение оплачивает компания.' : 'Планирую оплатить обучение самостоятельно.'
  const message = `Здравствуйте! Я сотрудник МегаФона. Промокод ${MEGAFON_PROMO_CODE}. Интересует обучение в АСО: ${programme}. ${payment} Подскажите, пожалуйста, условия и порядок записи.`
  const url = new URL(MEGAFON_EMPLOYEE_TELEGRAM)
  url.searchParams.set('text', message)
  return url.href
}

function render(updateUrl = false) {
  const transmission = gear === 'auto' ? 'АКПП' : 'МКПП'
  cityButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.city === city)))
  gearButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.gear === gear)))
  for (const category of ['A', 'B'] as const) {
    const price = getEmployerPrice(city, category, transmission)
    const suffix = category.toLowerCase()
    element(`list-${suffix}`).textContent = `от ${formatEmployerPrice(price.listPrice)}`
    element(`price-${suffix}`).textContent = `от ${formatEmployerPrice(price.price)}`
    element(`discount-${suffix}`).textContent = `Скидка ${formatEmployerPrice(price.listPrice - price.price)}`
  }
  document.querySelectorAll<HTMLAnchorElement>('[data-manager-link]').forEach(link => {
    link.href = telegramUrl(link.dataset.category)
  })
  if (updateUrl) {
    const url = new URL(location.href)
    url.searchParams.set('city', city)
    url.searchParams.set('gear', gear)
    history.replaceState(null, '', url.pathname + url.search + url.hash)
  }
}

cityButtons.forEach(button => button.addEventListener('click', () => {
  city = button.dataset.city === 'spb' ? 'spb' : 'moscow'
  render(true)
}))
gearButtons.forEach(button => button.addEventListener('click', () => {
  gear = button.dataset.gear === 'auto' ? 'auto' : 'manual'
  render(true)
}))

document.querySelectorAll<HTMLAnchorElement>('[data-manager-link]').forEach(link => {
  link.addEventListener('click', () => trackEvent('messenger_click', { ...context(), channel: 'telegram', category: (link.dataset.category as EmployerCategory | undefined) || 'unspecified' }))
})
document.querySelectorAll<HTMLElement>('[data-promo-code]').forEach(node => { node.textContent = MEGAFON_PROMO_CODE })
const copyButton = element<HTMLButtonElement>('copy-promo')
const copyFeedback = element('copy-feedback')
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(MEGAFON_PROMO_CODE)
    copyFeedback.textContent = 'Промокод скопирован'
    copyButton.textContent = 'Скопировано'
    trackEvent('employee_promo_copy', context())
  } catch {
    copyFeedback.textContent = `Выделите и скопируйте код ${MEGAFON_PROMO_CODE}`
  }
})

const menuToggle = element<HTMLButtonElement>('menu-toggle')
const navigation = element('navigation')
function closeMenu() {
  navigation.classList.remove('is-open')
  menuToggle.setAttribute('aria-expanded', 'false')
  menuToggle.setAttribute('aria-label', 'Открыть меню')
}
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true'
  menuToggle.setAttribute('aria-expanded', String(open))
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню')
  navigation.classList.toggle('is-open', open)
})
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu))
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu() })
document.addEventListener('click', event => {
  if (event.target instanceof Element && !event.target.closest('.header')) closeMenu()
})
window.addEventListener('resize', () => { if (innerWidth > 1100) closeMenu() })
window.addEventListener('popstate', () => {
  const current = new URLSearchParams(location.search)
  city = current.get('city') === 'spb' ? 'spb' : 'moscow'
  gear = current.get('gear') === 'auto' ? 'auto' : 'manual'
  render()
})
render()
trackEvent('employee_offer_open', context())
