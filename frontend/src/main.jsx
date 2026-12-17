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
import { loadInitialCatalog } from './pages/student/catalogApi.js'
import { store } from './store/index.js'

const root = createRoot(document.getElementById('root'))

function renderApp(initialCatalog) {
  root.render(
    <StrictMode>
      <Provider store={store}>
        <BrowserRouter>
          <App initialCatalog={initialCatalog} />
        </BrowserRouter>
      </Provider>
    </StrictMode>,
  )
}

if (/^\/courses\/?$/i.test(window.location.pathname)) {
  root.render(<p className="container page" role="status">Loading courses…</p>)
  loadInitialCatalog().then(renderApp)
} else {
  renderApp()
}
