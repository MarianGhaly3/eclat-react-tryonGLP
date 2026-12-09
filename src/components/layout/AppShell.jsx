// Everything that sits on top of every page: background glow, drawers, try-on studio, toast.
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AppDrawer from '../drawers/AppDrawer'
import TryOnStudio from '../TryOnStudio'
import useMotion from '../../hooks/useMotion'
import { useUI } from '../../context/UIContext'

export default function AppShell() {
  const { pathname, hash } = useLocation()
  const { toast } = useUI()

  useMotion() // scroll reveal (see hooks/useMotion.js)

  // After every page change: jump to the #hash target if there is one, otherwise to the top
  useEffect(() => {
    const target = hash && document.querySelector(hash)
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      {/* Aura: soft blurred colour blobs behind the whole site */}
      <div className="aura" aria-hidden="true"><i /><i /><i /></div>

      <Outlet />
      <AppDrawer />
      <TryOnStudio />

      {/* Toast: the little black message at the bottom of the screen */}
      <div className={toast.visible ? 'toast on' : 'toast'} role="status" aria-live="polite">{toast.message}</div>
    </>
  )
}
