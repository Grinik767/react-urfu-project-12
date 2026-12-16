import { createInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'
import ru from './locales/ru'

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof ru }
  }
}

export async function createAppI18n() {
  const i18n = createInstance()
  await i18n.use(initReactI18next).init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  })

  return i18n
}
