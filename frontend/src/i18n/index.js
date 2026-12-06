import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { LANGUAGE_KEY } from '../api/config'
import en from './en.json'
import kn from './kn.json'

const savedLang = localStorage.getItem(LANGUAGE_KEY)
const initialLang = savedLang && ['en', 'kn'].includes(savedLang) ? savedLang : 'en'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    kn: { translation: kn },
  },
  lng: initialLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
