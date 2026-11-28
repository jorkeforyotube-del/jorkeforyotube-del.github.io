"use client"

import { useMemo, type ReactNode } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MenuSelect } from "@/components/menu-select"
import {
  diskSets,
  diskStats,
  formatMain,
  formatSub,
  mainOptions,
} from "@/lib/disks"
import type { DiskPiece } from "@/lib/presets"

function Field({
  label,
  children,
  hint,
}: {
  label: string
  children: ReactNode
  hint?: string
}) {
  return (
    <label className="block text-[11px] font-bold tracking-wide text-[#f4ee2a]">
      {label}
      <div className="mt-1.5">{children}</div>
      {hint ? <span className="mt-1 block font-normal leading-relaxed text-[#d6d6d6]">{hint}</span> : null}
    </label>
  )
}

export function DiskForm({
  piece,
  slot,
  onPiece,
  onSlot,
  query,
  onQuery,
}: {
  piece: DiskPiece
  slot: string
  onPiece: (piece: DiskPiece) => void
  onSlot?: (slot: string) => void
  query: string
  onQuery: (query: string) => void
}) {
  const mains = useMemo(() => mainOptions(Number(slot)), [slot])
  const filteredSets = diskSets.filter((set) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return `${set.id} ${set.name} ${set.alias ?? ""} ${set.twoPiece} ${set.fourPiece}`.toLowerCase().includes(q)
      || String(set.id) === piece.setId
  })
  const selectedSet = diskSets.find((set) => String(set.id) === piece.setId) ?? diskSets[0]
  const mainView = formatMain(piece.mainIndex, Number(piece.level) || 0)
  const subStats = diskStats
    .map((stat, index) => ({ stat, index }))
    .filter(({ stat }) => stat.sub != null)

  function changeSlot(next: string) {
    const options = mainOptions(Number(next))
    if (!options.some((item) => item.index === piece.mainIndex)) {
      onPiece({ ...piece, mainIndex: options[0]?.index ?? 0 })
    }
    onSlot?.(next)
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="세트 검색">
          <Input
            value={query}
            placeholder="이름 또는 ID"
            onChange={(event) => onQuery(event.target.value)}
          />
        </Field>
        <Button type="button" variant="outline" onClick={() => onQuery("")}>필터 초기화</Button>
      </div>
      <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
        {filteredSets.length === 0 ? (
          <p className="col-span-full border border-dashed border-[#f4ee2a] px-3 py-8 text-center text-sm text-[#d6d6d6]">
            조건에 맞는 세트가 없습니다.
          </p>
        ) : (
          filteredSets.map((set) => {
            const selected = String(set.id) === piece.setId
            return (
              <button
                key={set.id}
                type="button"
                onClick={() => onPiece({ ...piece, setId: String(set.id) })}
                className={`flex items-center gap-2 border-2 p-2 text-left ${
                  selected ? "border-[#f4ee2a] bg-black" : "border-[#2a2a2a] bg-black hover:border-white"
                }`}
              >
                <Image src={set.image} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-foreground">{set.name}</span>
                  <span className="block truncate text-[11px] text-muted-foreground">{set.id}</span>
                </span>
              </button>
            )
          })
        )}
      </div>
      {selectedSet ? (
        <div className="border-2 border-[#f4ee2a] bg-black p-3 text-sm leading-relaxed">
          <p className="font-semibold">{selectedSet.name}</p>
          <p className="mt-2"><span className="font-semibold">2세트</span> {selectedSet.twoPiece}</p>
          <p className="mt-1"><span className="font-semibold">4세트</span> {selectedSet.fourPiece}</p>
          {selectedSet.source === "beta" ? (
            <p className="mt-2 text-xs text-muted-foreground">가챠베이스 베타 문구입니다. 한국어 텍스트맵에는 아직 없습니다.</p>
          ) : null}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="디스크 등급">
          <MenuSelect
            label="디스크 등급"
            value="4"
            disabled
            onValueChange={() => {}}
            options={[{ value: "4", label: "S등급 (코드 4)" }]}
          />
        </Field>
        <Field label="장착 슬롯">
          <MenuSelect
            label="장착 슬롯"
            value={slot}
            disabled={!onSlot}
            onValueChange={changeSlot}
            options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n}번` }))}
          />
        </Field>
        <Field label="Star">
          <Input
            value={piece.star}
            inputMode="numeric"
            onChange={(event) => onPiece({ ...piece, star: event.target.value })}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="디스크 레벨">
          <MenuSelect
            label="디스크 레벨"
            value={piece.level}
            onValueChange={(level) => onPiece({ ...piece, level })}
            options={Array.from({ length: 16 }, (_, n) => ({ value: String(n), label: `Lv. ${n}` }))}
          />
        </Field>
        <Field label="주옵션">
          <MenuSelect
            label="주옵션"
            value={String(piece.mainIndex)}
            onValueChange={(next) => onPiece({ ...piece, mainIndex: Number(next) })}
            options={mains.map(({ stat, index }) => ({ value: String(index), label: `${stat.name} · ${stat.id}` }))}
          />
        </Field>
      </div>
      <Field label="주옵션 수치 (자동)" hint={mainView.note}>
        <Input value={mainView.display} readOnly />
      </Field>
      <h3 className="text-sm font-medium">부옵션 <span className="font-normal text-muted-foreground">최대 4개</span></h3>
      {piece.subs.map((sub, i) => {
        const view = sub.index >= 0 ? formatSub(sub.index, Number(sub.adds) || 0) : null
        return (
          <div key={i} className="grid gap-2 border-b py-3 sm:grid-cols-[minmax(0,2fr)_1fr_1fr]">
            <Field label={`옵션 ${i + 1}`}>
              <MenuSelect
                label={`옵션 ${i + 1}`}
                value={String(sub.index)}
                onValueChange={(next) => {
                  const index = Number(next)
                  onPiece({
                    ...piece,
                    subs: piece.subs.map((item, at) => (at === i ? { ...item, index } : item)),
                  })
                }}
                options={[
                  { value: "-1", label: "사용 안 함" },
                  ...subStats.map(({ stat, index }) => ({ value: String(index), label: stat.name })),
                ]}
              />
            </Field>
            <Field label="강화 횟수">
              <MenuSelect
                label="강화 횟수"
                value={sub.adds}
                disabled={sub.index < 0}
                onValueChange={(adds) => {
                  onPiece({
                    ...piece,
                    subs: piece.subs.map((item, at) => (at === i ? { ...item, adds } : item)),
                  })
                }}
                options={[0, 1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `+${n}회` }))}
              />
            </Field>
            <Field label="자동 합산 값" hint={view ? view.note : "미사용"}>
              <Input value={view ? String(view.total) : "—"} readOnly />
            </Field>
          </div>
        )
      })}
    </div>
  )
}
