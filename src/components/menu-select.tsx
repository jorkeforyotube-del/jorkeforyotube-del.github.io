"use client"

import { useEffect, useId, useRef, useState } from "react"

type Option = { value: string; label: string }

export function MenuSelect({
  value,
  onValueChange,
  options,
  disabled,
  label,
}: {
  value: string
  onValueChange: (value: string) => void
  options: Option[]
  disabled?: boolean
  label: string
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const current = options.find((option) => option.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    const selected = rootRef.current?.querySelector("[aria-selected='true']") as HTMLElement | null
    const list = rootRef.current?.querySelector(".zzz-menu-list") as HTMLElement | null
    if (selected && list) list.scrollTop = Math.max(0, selected.offsetTop - 8)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="zzz-menu-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((currentOpen) => !currentOpen)}
      >
        <span className="truncate">{current?.label ?? "선택"}</span>
        <span aria-hidden className="zzz-menu-caret">{open ? "▴" : "▾"}</span>
      </button>
      {open ? (
        <ul id={listId} role="listbox" aria-label={label} className="zzz-menu-list">
          {options.map((option) => {
            const selected = option.value === value
            return (
              <li key={option.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={selected ? "zzz-menu-option is-selected" : "zzz-menu-option"}
                  onClick={() => {
                    onValueChange(option.value)
                    setOpen(false)
                  }}
                >
                  {option.label}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
