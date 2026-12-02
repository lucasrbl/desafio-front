type EmptyStateProps = {
  searchTerm?: string
  onReset: () => void
}

export function EmptyState({ searchTerm, onReset }: EmptyStateProps) {
  const message = searchTerm
    ? `Não encontramos anúncios para "${searchTerm}".`
    : 'Nenhum anúncio encontrado com os filtros selecionados.'

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <p className="text-slate-600">{message}</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
      >
        Ver todos os anúncios
      </button>
    </div>
  )
}
