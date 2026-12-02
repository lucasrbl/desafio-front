import { faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import * as Dialog from '@radix-ui/react-dialog'
import { useRef, type ReactNode } from 'react'

type ModalProps = {
  title: string
  description: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, description, onClose, children }: ModalProps) {
  const elementFocusedBeforeOpening = useRef(document.activeElement as HTMLElement | null)

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) onClose()
  }

  function handleCloseAutoFocus(event: Event) {
    event.preventDefault()
    elementFocusedBeforeOpening.current?.focus()
  }

  return (
    <Dialog.Root open onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay data-testid="modal-overlay" className="fixed inset-0 z-50 bg-slate-900/50" />
        <Dialog.Content
          onCloseAutoFocus={handleCloseAutoFocus}
          className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 shadow-xl outline-none"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-bold">{title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-500">
                {description}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Fechar"
              className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <FontAwesomeIcon icon={faXmark} className="text-lg" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
