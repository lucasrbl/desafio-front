import { CATEGORIES } from '@/constants/categories'

type CategoryMenuProps = {
  value: string
  onChange: (value: string) => void
}

const OPTION_BASE_CLASS = 'rounded-full border px-4 py-1.5 text-sm transition-colors'
const OPTION_IDLE_CLASS = 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
const OPTION_SELECTED_CLASS = 'border-blue-600 bg-blue-600 text-white'

const ALL_CATEGORIES_OPTION = { id: '', label: 'Todas' }
const MENU_OPTIONS = [ALL_CATEGORIES_OPTION, ...CATEGORIES]

function getOptionClassName(isSelected: boolean) {
  const stateClass = isSelected ? OPTION_SELECTED_CLASS : OPTION_IDLE_CLASS
  return `${OPTION_BASE_CLASS} ${stateClass}`
}

export function CategoryMenu({ value, onChange }: CategoryMenuProps) {
  return (
    <nav aria-label="Filtrar por categoria">
      <ul className="flex flex-wrap justify-center gap-2">
        {MENU_OPTIONS.map((option) => {
          const isSelected = option.id === value

          return (
            <li key={option.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                className={getOptionClassName(isSelected)}
                onClick={() => onChange(option.id)}
              >
                {option.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
