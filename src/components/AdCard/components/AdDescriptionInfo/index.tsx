import { faCircleInfo } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import * as HoverCard from '@radix-ui/react-hover-card'
import { useState } from 'react'

type AdDescriptionInfoProps = {
  description: string
}

const OPEN_DELAY_IN_MS = 150
const CLOSE_DELAY_IN_MS = 100

export function AdDescriptionInfo({ description }: AdDescriptionInfoProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isTruncated, setIsTruncated] = useState(false)
  const canReadMore = isTruncated && !isExpanded
  const descriptionClassName = isExpanded ? 'max-h-60 overflow-y-auto' : 'line-clamp-5'

  function handleOpenChange(nextIsOpen: boolean) {
    setIsOpen(nextIsOpen)
    if (!nextIsOpen) setIsExpanded(false)
  }

  function handleTriggerClick() {
    setIsOpen(true)
  }

  function handleReadMore() {
    setIsExpanded(true)
  }

  function measureTruncation(descriptionElement: HTMLParagraphElement | null) {
    if (descriptionElement) {
      setIsTruncated(descriptionElement.scrollHeight > descriptionElement.clientHeight)
    }
  }

  return (
    <HoverCard.Root
      open={isOpen}
      onOpenChange={handleOpenChange}
      openDelay={OPEN_DELAY_IN_MS}
      closeDelay={CLOSE_DELAY_IN_MS}
    >
      <HoverCard.Trigger asChild>
        <button
          type="button"
          aria-label="Ver descrição do anúncio"
          onClick={handleTriggerClick}
          className="absolute bottom-1.5 right-1.5 grid size-7 place-items-center text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)] hover:text-slate-200 sm:bottom-2 sm:right-2"
        >
          <FontAwesomeIcon icon={faCircleInfo} className="text-sm" />
        </button>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          side="top"
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-40 w-72 max-w-[calc(100vw-1rem)] rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-lg"
        >
          <p
            ref={measureTruncation}
            className={`whitespace-pre-line wrap-break-word text-slate-700 ${descriptionClassName}`}
          >
            {description}
          </p>
          {canReadMore && (
            <button
              type="button"
              onClick={handleReadMore}
              className="mt-2 text-xs font-medium text-blue-600 hover:underline"
            >
              Ler mais
            </button>
          )}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  )
}
