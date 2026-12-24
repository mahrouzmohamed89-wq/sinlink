import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import axios from 'axios'
import App from './App.jsx'
// Thème "Liquid Glass" partagé (auth + dashboards). Importé après App
// pour passer après les CSS des pages (même spécificité).
import './styles/sinlink-glass.css'

axios.defaults.withCredentials = true
axios.defaults.withXSRFToken = true

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
