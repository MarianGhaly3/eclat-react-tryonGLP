import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

// Everything that is "on screen chrome" rather than data: toast, side drawers and the try-on studio.
const UIContext = createContext(null)

export function UIProvider({ children }) {
  const { pathname } = useLocation()

  /* Toast */
  const [toast, setToast] = useState({ message: '', visible: false })
  const toastTimer = useRef(null)
  const showToast = useCallback((message) => {
    setToast({ message, visible: true })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2600)
  }, [])

  /* Side drawer: type is 'cart' | 'looks' | 'menu' | 'search' */
  const [drawer, setDrawer] = useState({ type: 'cart', open: false })
  const openDrawer = useCallback((type) => setDrawer({ type, open: true }), [])
  const closeDrawer = useCallback(() => setDrawer((d) => ({ ...d, open: false })), [])

  /* Try-on studio: options can hold { products: [ids] } or { category } */
  const [studio, setStudio] = useState({ open: false, options: {} })
  const openStudio = useCallback((options = {}) => {
    setDrawer((d) => ({ ...d, open: false }))
    setStudio({ open: true, options })
  }, [])
  const closeStudio = useCallback(() => setStudio((s) => ({ ...s, open: false })), [])

  /* Photos captured in the studio (kept in memory only) */
  const [capturedLooks, setCapturedLooks] = useState([])
  const addCapturedLook = useCallback((dataUrl) => setCapturedLooks((list) => [dataUrl, ...list]), [])

  // Close the drawer whenever the page changes
  useEffect(() => { closeDrawer() }, [pathname, closeDrawer])

  // Escape closes whatever is open
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { closeDrawer(); closeStudio() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closeDrawer, closeStudio])

  const value = {
    toast, showToast,
    drawer, openDrawer, closeDrawer,
    studio, openStudio, closeStudio,
    capturedLooks, addCapturedLook,
  }
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export const useUI = () => useContext(UIContext)
