import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog.jsx'

// Показывает диалог с прокруткой, начальным фокусом и возвратом к кнопке.
function FinanceDialog({ open, onClose, title, description, initialFocus, returnFocus, busy, children }) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !busy) onClose() }}>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto" onOpenAutoFocus={(event) => { event.preventDefault(); initialFocus.current?.focus() }} onCloseAutoFocus={(event) => { event.preventDefault(); if (returnFocus.current?.isConnected) returnFocus.current.focus(); else document.getElementById('page-title')?.focus() }} onEscapeKeyDown={(event) => { if (busy) event.preventDefault() }} onInteractOutside={(event) => event.preventDefault()}>
        <DialogTitle className="pr-2 text-title leading-normal wrap-anywhere">{title}</DialogTitle>
        <DialogDescription className="wrap-anywhere">{description}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  )
}

export default FinanceDialog
