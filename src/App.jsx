import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import MainLayout from './components/layout/MainLayout'
import Home from './pages/Home/Home'
import Shop from './pages/Shop/Shop'
import Category from './pages/Category/Category'
import SingleProduct from './pages/SingleProduct/SingleProduct'
import GetTheLook from './pages/GetTheLook/GetTheLook'
import Cart from './pages/Cart/Cart'
import Checkout from './pages/Checkout/Checkout'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/category/:categoryId" element={<Category />} />
          <Route path="/product/:productId" element={<SingleProduct />} />
          <Route path="/get-the-look" element={<GetTheLook />} />
          <Route path="/cart" element={<Cart />} />
        </Route>

        {/* Checkout has its own minimal header/footer */}
        <Route path="/checkout" element={<Checkout />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
