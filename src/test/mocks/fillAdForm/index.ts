import { screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

const VALID_AD_FORM = {
  title: 'Mesa de escritório compacta',
  price: '350,50',
  category: 'casa-decoracao',
  description: 'Mesa de madeira em bom estado.',
  imageUrl: 'https://picsum.photos/seed/mesa/600/400',
}

export async function fillAdForm(user: UserEvent, values = VALID_AD_FORM) {
  await user.type(screen.getByLabelText(/título do anúncio/i), values.title)
  await user.type(screen.getByLabelText(/^preço/i), values.price)
  await user.selectOptions(screen.getByLabelText(/^categoria/i), values.category)
  await user.type(screen.getByLabelText(/descrição detalhada/i), values.description)
  await user.type(screen.getByLabelText(/url da imagem/i), values.imageUrl)
}
