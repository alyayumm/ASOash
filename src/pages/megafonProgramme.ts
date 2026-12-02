export const MEGAFON_PROMO_CODE = 'MEGATEAM'
export const MEGAFON_EMPLOYEE_TELEGRAM = 'https://t.me/eugene_ROP'

export function getMegafonEmployeeUrl(city: string, transmission: string, payment: string) {
  const isPartnerPath = /\/megafon\/?(?:index\.html)?$/.test(window.location.pathname)
  const url = new URL(isPartnerPath ? './employees/' : './megafon/employees/', window.location.href)
  url.searchParams.set('city', city)
  url.searchParams.set('gear', transmission === 'АКПП' ? 'auto' : 'manual')
  url.searchParams.set('payment', payment)
  return url.href
}
