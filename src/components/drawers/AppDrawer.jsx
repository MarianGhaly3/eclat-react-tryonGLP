// The one global drawer. Its content depends on which button opened it (see UIContext).
import Drawer from '../Drawer'
import { useUI } from '../../context/UIContext'
import CartDrawer from './CartDrawer'
import LooksDrawer from './LooksDrawer'
import MenuDrawer from './MenuDrawer'
import SearchDrawer from './SearchDrawer'

export default function AppDrawer() {
  const { drawer, closeDrawer } = useUI()

  return (
    <Drawer open={drawer.open} onClose={closeDrawer} side={drawer.type === 'menu' ? 'left' : 'right'}>
      {drawer.type === 'cart' && <CartDrawer />}
      {drawer.type === 'looks' && <LooksDrawer />}
      {drawer.type === 'menu' && <MenuDrawer />}
      {drawer.type === 'search' && drawer.open && <SearchDrawer />}
    </Drawer>
  )
}
