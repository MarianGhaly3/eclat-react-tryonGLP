// A panel that slides in from the side, with a dimmed backdrop.
// Put a <DrawerHead>, a <div className="drawer-body"> and (optionally) a <div className="drawer-foot"> inside.
export default function Drawer({ open, onClose, side = 'right', children }) {
  return (
    <>
      <div className={open ? 'scrim on' : 'scrim'} onClick={onClose} />
      <aside className={`drawer${side === 'left' ? ' left' : ''}${open ? ' on' : ''}`} aria-hidden={!open}>
        {children}
      </aside>
    </>
  )
}

export function DrawerHead({ title, onClose, children }) {
  return (
    <div className="drawer-head">
      {children || <h3>{title}</h3>}
      <button className="icon-btn" onClick={onClose} aria-label="Close"><i className="fa-solid fa-xmark" /></button>
    </div>
  )
}
