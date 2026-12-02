import type { ChangeEvent } from 'react'
import { CATEGORIES } from '@/constants/categories'

type CategorySelectProps = {
  value: string
  onChange: (value: string) => void
}

export function CategorySelect({ value, onChange }: CategorySelectProps) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const selectedCategoryId = event.target.value
    onChange(selectedCategoryId)
  }

  return (
    <select
      aria-label="Filtrar por categoria"
      value={value}
      onChange={handleChange}
      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
    >
      <option value="">Todas as categorias</option>
      {CATEGORIES.map((category) => (
        <option key={category.id} value={category.id}>
          {category.label}
        </option>
      ))}
    </select>
  )
}
