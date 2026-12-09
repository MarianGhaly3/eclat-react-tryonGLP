// The page frame used by most pages: Header, the page itself, Footer and the mobile tab bar.
// Checkout uses its own minimal frame (see pages/Checkout).
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import TabBar from './TabBar'

export default function MainLayout() {
  return (
    <div className="pb-[84px] md:pb-0">
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[60vh] overflow-x-clip outline-none">
        <Outlet />
      </main>
      <Footer />
      <TabBar />
    </div>
  )
}
