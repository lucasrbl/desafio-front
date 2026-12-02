import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { FormField } from '@/components/FormField'
import { CATEGORIES } from '@/constants/categories'
import type { AdsCreateRequestType, AdsFormValuesType } from '@/types/ads'
import { AD_DESCRIPTION_MAX_LENGTH, AD_TITLE_MAX_LENGTH, adFormSchema } from '@/validators'

type AdFormProps = {
  isSubmitting: boolean
  submitError?: string
  onSubmit: (payload: AdsCreateRequestType) => void
  onCancel: () => void
  onEdit?: () => void
}

type FieldName = keyof AdsFormValuesType

function getInputClassName(error?: string) {
  const borderClass = error ? 'border-red-500' : 'border-slate-300 focus:border-blue-500'
  return `w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none ${borderClass}`
}

export function AdForm({ isSubmitting, submitError, onSubmit, onCancel, onEdit }: AdFormProps) {
  const {
    register,
    handleSubmit,
    control,
    clearErrors,
    formState: { errors: clientErrors },
  } = useForm<AdsFormValuesType, unknown, AdsCreateRequestType>({
    resolver: zodResolver(adFormSchema),
    defaultValues: {
      title: '',
      description: '',
      price: '',
      category: '',
      imageUrl: '',
    },
    mode: 'onBlur',
    reValidateMode: 'onBlur',
  })

  const typedTitle = useWatch({ control, name: 'title' })
  const typedDescription = useWatch({ control, name: 'description' })
  const titleCharCounter = `${typedTitle.length} / ${AD_TITLE_MAX_LENGTH} caracteres`
  const descriptionCharCounter = `${typedDescription.length} / ${AD_DESCRIPTION_MAX_LENGTH} caracteres`
  const submitButtonLabel = isSubmitting ? 'Publicando anúncio...' : 'Publicar anúncio'

  const handleFormSubmit = handleSubmit((requestBody) => onSubmit(requestBody))

  function getFieldError(field: FieldName) {
    return clientErrors[field]?.message
  }

  function handleEdit(field: FieldName) {
    clearErrors(field)
    onEdit?.()
  }

  function getControlProps(field: FieldName) {
    const fieldError = getFieldError(field)

    return {
      id: field,
      ...register(field, { onChange: () => handleEdit(field) }),
      'aria-invalid': Boolean(fieldError),
      'aria-describedby': fieldError ? `${field}-error` : undefined,
      className: getInputClassName(fieldError),
    }
  }

  return (
    <form noValidate onSubmit={handleFormSubmit} className="space-y-5">
      <p className="text-xs text-slate-500">Campos com * são obrigatórios</p>

      <FormField
        id="title"
        label="Título do anúncio"
        required
        error={getFieldError('title')}
        charCounter={titleCharCounter}
      >
        <input type="text" placeholder="Ex: Mesa de escritório compacta" {...getControlProps('title')} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="price"
          label="Preço"
          required
          error={getFieldError('price')}
          hint="Exemplo: 1250,00 (apenas valor numérico)"
        >
          <div className="relative">
            <span className="absolute left-3 top-2 text-sm text-slate-500">R$</span>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              {...getControlProps('price')}
              className={`${getInputClassName(getFieldError('price'))} pl-10`}
            />
          </div>
        </FormField>

        <FormField
          id="category"
          label="Categoria"
          required
          error={getFieldError('category')}
          hint="Define onde seu produto será listado"
        >
          <select {...getControlProps('category')}>
            <option value="">Selecione uma categoria</option>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField
        id="description"
        label="Descrição detalhada"
        required
        error={getFieldError('description')}
        charCounter={descriptionCharCounter}
      >
        <textarea rows={4} {...getControlProps('description')} />
      </FormField>

      <FormField
        id="imageUrl"
        label="URL da imagem"
        required
        error={getFieldError('imageUrl')}
        hint="Insira um link direto para uma imagem pública (JPG, PNG ou WebP)"
      >
        <input type="url" placeholder="https://..." {...getControlProps('imageUrl')} />
      </FormField>

      {submitError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p>{submitError}</p>
          <button type="submit" className="mt-2 rounded border border-red-300 bg-white px-3 py-1 text-xs">
            Tentar enviar novamente
          </button>
        </div>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {submitButtonLabel}
        </button>
      </div>
    </form>
  )
}
