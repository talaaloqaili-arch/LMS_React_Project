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
import AdminRoutes from './admin/AdminRoutes.jsx'
import { store } from './admin/store.js'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AdminRoutes fallback={<App />} />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
