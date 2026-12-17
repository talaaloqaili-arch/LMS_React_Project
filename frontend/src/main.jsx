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
import { store as adminStore } from './admin/store.js'
import App from './App.jsx'
import AuthRoutes from './auth/AuthRoutes.jsx'
import SessionGate from './auth/SessionGate.jsx'
import { store } from './store/index.js'

// The admin pages keep their own store. All the other pages use src/store.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <SessionGate>
          <Provider store={adminStore}>
            <AdminRoutes fallback={<Provider store={store}><AuthRoutes fallback={<App />} /></Provider>} />
          </Provider>
        </SessionGate>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
