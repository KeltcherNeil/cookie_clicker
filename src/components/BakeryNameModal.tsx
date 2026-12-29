import { useState } from 'react'
import { RANDOM_BAKERY_NAMES } from '../game/data'

interface BakeryNameModalProps {
  currentName: string
  onSave: (name: string) => void
  onClose: () => void
}

export function BakeryNameModal({
  currentName,
  onSave,
  onClose,
}: BakeryNameModalProps) {
  const [draft, setDraft] = useState(currentName)

  const handleRandom = () => {
    const pick =
      RANDOM_BAKERY_NAMES[
        Math.floor(Math.random() * RANDOM_BAKERY_NAMES.length)
      ]
    setDraft(pick)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(draft.trim() || 'Your')
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bakeryModalTitle"
      onClick={onClose}
    >
      <form
        className="modal-box"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="bakeryModalTitle" className="modal-title">
          Name your bakery
        </h3>
        <p className="modal-desc">What should your bakery&apos;s name be?</p>
        <input
          id="bakeryNameInput"
          type="text"
          className="modal-input"
          value={draft}
          maxLength={28}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
        />
        <div className="modal-actions">
          <button type="submit" className="option-btn is-on">
            Confirm
          </button>
          <button type="button" className="option-btn" onClick={handleRandom}>
            Random
          </button>
          <button type="button" className="option-btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
