import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/archivo/standard.css'
import '@fontsource/sometype-mono/latin-400.css'
import '@fontsource/sometype-mono/latin-600.css'
import App from './App'
import { store } from './store'
import './styles/base.css'
import './styles/components.css'
import './styles/layout.css'
import './styles/landing.css'
import './styles/pages.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </MotionConfig>
    </Provider>
  </StrictMode>,
)
