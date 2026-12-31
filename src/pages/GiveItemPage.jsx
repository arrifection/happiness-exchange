import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import ItemForm from '../components/ItemForm.jsx'
import { Button, Surface } from '../components/ui.jsx'
import { WHATSAPP_REQUIRED_MESSAGE } from '../lib/whatsappRequirement.js'

export default function GiveItemPage({
  currentUser,
  itemForm,
  onItemChange,
  onItemImageUpload,
  onCreateItem,
  creatingItem,
  uploadingItemImage,
  itemMessage,
  itemError,
  imageUploadMessage,
  imageUploadError,
  onApplyGivePrefill,
  missingWhatsApp = false,
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const prefillAppliedRef = useRef(false)
  const exchangeModeAppliedRef = useRef(false)

  useEffect(() => {
    if (exchangeModeAppliedRef.current || searchParams.get('mode') !== 'exchange' || !onItemChange) {
      return
    }
    exchangeModeAppliedRef.current = true
    onItemChange({ target: { name: 'listing_mode', value: 'EXCHANGE' } })
  }, [searchParams, onItemChange])

  useEffect(() => {
    if (prefillAppliedRef.current || !location.state?.prefill || !onApplyGivePrefill) {
      return
    }
    prefillAppliedRef.current = true
    onApplyGivePrefill(location.state.prefill)
  }, [location.state, onApplyGivePrefill])

  async function handlePublishItem(event) {
    const createdItem = await onCreateItem(event)

    if (!createdItem) {
      return
    }

    navigate('/browse', {
      state: {
        publishedItem: createdItem,
        listingJustPublished: true,
      },
    })
  }

  if (!currentUser) {
    return (
      <Surface className="mx-auto max-w-md rounded-[28px] p-7 text-center sm:p-9">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-he-surface-soft text-he-purple">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8M2 7h20v5H2zM12 22V7" />
          </svg>
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-he-purple">Give an item</p>
        <h1 className="mt-1.5 font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-bold tracking-tight text-he-ink">
          Log in before publishing
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-he-muted">
          We keep listings tied to real community accounts to ensure a safe, dignified space for everyone.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button as="link" to="/login" className="flex-1">Log in</Button>
          <Button as="link" to="/signup" variant="secondary" className="flex-1">Create account</Button>
        </div>
      </Surface>
    )
  }

  return (
    <Surface className="p-4.5 md:p-8 md:max-w-4xl md:mx-auto">
      {missingWhatsApp ? (
        <div className="mb-4 rounded-xl border border-he-danger/30 bg-he-danger/5 p-4 text-sm text-he-ink">
          <p className="font-semibold">WhatsApp number required</p>
          <p className="mt-1 text-he-muted">
            {WHATSAPP_REQUIRED_MESSAGE}{' '}
            <Link to="/profile" state={{ whatsappRequired: true }} className="font-bold text-he-purple hover:underline">Go to Settings</Link>
          </p>
        </div>
      ) : null}
      <ItemForm
        itemForm={itemForm}
        onChange={onItemChange}
        onImageUpload={onItemImageUpload}
        onSubmit={handlePublishItem}
        creatingItem={creatingItem}
        uploadingItemImage={uploadingItemImage}
        itemMessage={itemMessage}
        itemError={itemError}
        imageUploadMessage={imageUploadMessage}
        imageUploadError={imageUploadError}
        disabled={!currentUser?.is_verified || missingWhatsApp}
      />
    </Surface>
  )
}
