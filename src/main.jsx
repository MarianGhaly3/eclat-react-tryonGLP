import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CartProvider } from 'react-use-cart'
import { UIProvider } from './context/UIContext'
import { ProductsProvider } from './context/ProductsContext'
import { StoreProvider } from './context/StoreContext'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <UIProvider>
        <ProductsProvider>
          {/* CartProvider (react-use-cart) keeps the bag items and saves them in localStorage */}
          <CartProvider id="eclat">
            <StoreProvider>
              <App />
            </StoreProvider>
          </CartProvider>
        </ProductsProvider>
      </UIProvider>
    </BrowserRouter>
  </StrictMode>,
)
