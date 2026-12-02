import { CategoryMenu, CategorySelect } from './components'

type CategoryFilterProps = {
  value: string
  onChange: (value: string) => void
}

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <>
      <div className="sm:hidden">
        <CategorySelect value={value} onChange={onChange} />
      </div>
      <div className="hidden sm:block">
        <CategoryMenu value={value} onChange={onChange} />
      </div>
    </>
  )
}
