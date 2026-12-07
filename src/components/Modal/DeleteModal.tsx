import React from 'react'


type DeleteModalProps = {
  onDeleteModalOpen: React.Dispatch<React.SetStateAction<boolean>>
}


const DeleteModal = ({ onDeleteModalOpen }: DeleteModalProps) => {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--bg)] border border-[var(--line-strong)] rounded-sm p-6 max-w-sm w-full">
        <div className="font-mono text-[13px] text-[var(--text-primary)] mb-1">Delete this visit?</div>
        <div className="font-mono text-[11px] text-[var(--text-muted)] mb-6">This action cannot be undone.</div>
        <div className="flex gap-3">
          <button
            onClick={() => onDeleteModalOpen(false)}
            className="flex-1 border border-[var(--line-strong)] rounded-sm px-3 py-2 font-mono text-[12px] uppercase tracking-widest text-[var(--text-dim)] transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onDeleteModalOpen(false)
            }}
            className="flex-1 bg-[var(--red)] border border-[var(--red)] rounded-sm px-3 py-2 font-mono text-[12px] uppercase tracking-widest text-white transition-colors hover:bg-transparent hover:text-[var(--red)]"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteModal