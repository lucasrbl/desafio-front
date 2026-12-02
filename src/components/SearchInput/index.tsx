import { useEffect, useRef, useState, type ChangeEvent } from 'react'

type SearchInputProps = {
  defaultValue?: string
  delay?: number
  onSearch: (value: string) => void
}

export function SearchInput({ defaultValue = '', delay = 400, onSearch }: SearchInputProps) {
  const [value, setValue] = useState(defaultValue)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const hasText = value !== ''

  useEffect(() => () => clearTimeout(debounceTimer.current), [])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const typedText = event.target.value
    const searchTerm = typedText.trim()

    setValue(typedText)
    clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => onSearch(searchTerm), delay)
  }

  function handleClear() {
    clearTimeout(debounceTimer.current)
    setValue('')
    onSearch('')
  }

  return (
    <div className="relative flex-1">
      <input
        type="search"
        value={value}
        onChange={handleChange}
        aria-label="Buscar anúncios"
        placeholder="Busque por título ou descrição..."
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-28 text-sm outline-none focus:border-blue-500 [&::-webkit-search-cancel-button]:hidden"
      />
      {hasText && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200"
        >
          Limpar busca
        </button>
      )}
    </div>
  )
}
