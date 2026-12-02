import { useLocation, useNavigate } from 'react-router-dom'
import { AdForm } from '@/components/AdForm'
import { Modal } from '@/components/Modal'
import { useCreateAd } from '@/hooks'
import type { AdsCreateRequestType } from '@/types/ads'

const SUBMIT_ERROR_MESSAGE = 'Falha ao salvar anúncio. Seus dados foram preservados para reenvio.'

export function CreateAdModal() {
  const navigate = useNavigate()
  const { search: currentFilters } = useLocation()
  const { mutate: createAd, isPending, error, reset: resetCreateAdError } = useCreateAd()

  const submitError = error ? SUBMIT_ERROR_MESSAGE : undefined

  function handleClose() {
    navigate({ pathname: '/anuncios', search: currentFilters })
  }

  function handleSubmit(payload: AdsCreateRequestType) {
    createAd(payload, { onSuccess: handleClose })
  }

  function handleEdit() {
    if (error) resetCreateAdError()
  }

  return (
    <Modal
      title="Criar novo anúncio"
      description="Preencha os dados do item que deseja vender no marketplace."
      onClose={handleClose}
    >
      <AdForm
        isSubmitting={isPending}
        submitError={submitError}
        onEdit={handleEdit}
        onCancel={handleClose}
        onSubmit={handleSubmit}
      />
    </Modal>
  )
}
