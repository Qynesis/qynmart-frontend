import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './shopping.css'
import './reels.css'
import './feed.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
