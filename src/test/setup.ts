import '@testing-library/jest-dom/vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render } from '@testing-library/react'
import { createElement, type ReactElement, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// O jsdom não implementa ResizeObserver, que o Popper do Radix usa ao abrir um cartão.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

export function createQueryWrapper(client = createTestQueryClient()) {
  return function QueryWrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client }, children)
  }
}

export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  const client = createTestQueryClient()
  const router = createElement(MemoryRouter, { initialEntries: [route] }, ui)

  return {
    client,
    ...render(createElement(QueryClientProvider, { client }, router)),
  }
}
