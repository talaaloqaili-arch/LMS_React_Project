import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/archivo/standard.css'
import './styles/base.css'
import './styles/components.css'
import './styles/layout.css'
import './styles/landing.css'
import './styles/pages.css'
import App from './App.jsx'
import { store } from './store/index.js'
import './auth/session.js' // adds the token to every request

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
