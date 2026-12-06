import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

interface InviteModalProps {
  cell8: string
  onClose: () => void
}

export function InviteModal({ cell8, onClose }: InviteModalProps) {
  const inviteUrl = `${window.location.origin}${window.location.pathname}?area=${cell8}`

  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    QRCode.toDataURL(inviteUrl, {
      width: 220,
      margin: 1,
      color: { dark: '#26211C', light: '#FFFDF9' },
    })
      .then(setQrDataUrl)
      .catch(() => {})
  }, [inviteUrl])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore if clipboard access is blocked
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-walnut/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="craft-card rounded-3xl w-full max-w-md p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-walnut">
            Invite a neighbor
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer"
          >
            Close
          </button>
        </div>

        {qrDataUrl && (
          <div className="flex justify-center">
            <div className="p-3 rounded-2xl bg-paper border border-border-warm">
              <img src={qrDataUrl} alt="Scannable invite picture" className="w-44 h-44" />
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={inviteUrl}
            aria-label="Web address to share"
            className="flex-1 rounded-xl border border-border-warm bg-linen px-3 py-2 text-xs font-mono text-walnut"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-3.5 py-2 text-xs cursor-pointer"
          >
            {copied ? 'Copied' : 'Copy address'}
          </button>
        </div>
      </div>
    </div>
  )
}
