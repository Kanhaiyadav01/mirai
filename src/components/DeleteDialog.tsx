import { Loader2 } from 'lucide-react'
import { Modal } from './overlay'
import { Button } from '@/components/ui/button'
import type { Application } from '@/lib/types'

interface DeleteDialogProps {
  application: Application | null
  pending: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DeleteDialog({ application, pending, onClose, onConfirm }: DeleteDialogProps) {
  return (
    <Modal open={Boolean(application)} onClose={onClose} labelledBy="delete-title" className="sm:max-w-[430px]">
      <div className="px-6 pb-6 pt-7 sm:px-7">
        <p className="eyebrow text-sun/80">Delete</p>
        <h2 id="delete-title" className="mt-2 font-serif text-[26px] leading-tight text-paper">
          Remove this application?
        </h2>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          <span className="text-paper/90">{application?.company}</span>
          {application?.role ? <span className="text-muted-foreground"> — {application.role}</span> : null} will be
          removed from your tracker. This cannot be undone.
        </p>

        <div className="mt-7 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            data-autofocus
            onClick={onClose}
            disabled={pending}
            className="h-10 rounded-sm px-4 text-[12.5px] text-muted-foreground hover:bg-white/5 hover:text-paper"
          >
            Keep it
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className="h-10 rounded-sm bg-sun px-5 text-[12.5px] font-medium text-primary-foreground transition-colors hover:bg-[#e04a2f] disabled:opacity-60"
          >
            {pending ? <Loader2 size={14} className="animate-spin" /> : null}
            {pending ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
