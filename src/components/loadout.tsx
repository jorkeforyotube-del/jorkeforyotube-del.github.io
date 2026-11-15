"use client"

import Image from "next/image"
import { agents } from "@/data/agents"
import { diskSets, diskStats } from "@/lib/disks"
import type { DiskPiece, DiskPreset } from "@/lib/presets"
import { statSheet } from "@/lib/stats"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MenuSelect } from "@/components/menu-select"

const slots = ["1", "2", "3", "4", "5", "6"]

function pieceLabel(piece: DiskPiece | undefined) {
  if (!piece) return "비어 있음"
  const set = diskSets.find((item) => String(item.id) === piece.setId)
  const main = diskStats[piece.mainIndex]
  return `${set?.name ?? piece.setId} · ${main?.name ?? "주옵션"}`
}

export function LoadoutPanel({
  characterId,
  onCharacterId,
  pieces,
  activeSlot,
  onSlot,
  onCopyAll,
  presets,
  presetName,
  onPresetName,
  onSave,
  onLoad,
  onDelete,
}: {
  characterId: string
  onCharacterId: (id: string) => void
  pieces: Record<string, DiskPiece>
  activeSlot: string
  onSlot: (slot: string) => void
  onCopyAll: () => void
  presets: DiskPreset[]
  presetName: string
  onPresetName: (name: string) => void
  onSave: () => void
  onLoad: (preset: DiskPreset) => void
  onDelete: (id: string) => void
}) {
  const agent = agents.find((item) => String(item.id) === characterId)
  const sheet = statSheet(Number(characterId), pieces)
  const mine = presets.filter((preset) => String(preset.characterId) === characterId)
  const filled = slots.filter((slot) => pieces[slot]).length

  return (
    <div className="space-y-4 border border-[#3a3a3a] bg-black p-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-[#f4ee2a]">캐릭터 프리셋</p>
          <div className="mt-1.5">
            <MenuSelect
              label="프리셋 캐릭터"
              value={characterId}
              onValueChange={onCharacterId}
              options={agents.map((item) => ({
                value: String(item.id),
                label: `${item.name} · ${item.id}`,
              }))}
            />
          </div>
        </div>
        {agent ? (
          <div className="flex items-center gap-2">
            <Image src={agent.image} alt="" width={36} height={48} className="h-12 w-9 object-cover object-top" />
            <p className="text-sm font-medium">{agent.name}</p>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {slots.map((slot) => {
          const selected = slot === activeSlot
          return (
            <button
              key={slot}
              type="button"
              onClick={() => onSlot(slot)}
              className={`border px-2 py-2 text-left ${selected ? "border-[#f4ee2a] bg-[#f4ee2a] text-black" : "border-[#3a3a3a] bg-[#111] text-white"}`}
            >
              <span className="block text-[11px] font-medium">{slot}번 슬롯</span>
              <span className="mt-0.5 block truncate text-xs font-normal">{pieceLabel(pieces[slot])}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={onCopyAll}>디스크 {filled}개 명령 복사</Button>
        <p className="self-center text-xs font-normal text-[#d6d6d6]">지금 고른 슬롯의 구성이 그대로 저장됩니다.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm font-normal">
          <thead>
            <tr className="border-b border-[#3a3a3a] text-xs text-[#f4ee2a]">
              <th className="py-1.5 pr-3 font-medium">스탯</th>
              <th className="py-1.5 pr-3 font-medium">기본</th>
              <th className="py-1.5 pr-3 font-medium">장착</th>
              <th className="py-1.5 font-medium">차이</th>
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((row) => (
              <tr key={row.label} className="border-b border-[#2a2a2a]">
                <td className="py-1.5 pr-3">{row.label}</td>
                <td className="py-1.5 pr-3 text-[#d6d6d6]">{row.base}</td>
                <td className="py-1.5 pr-3">{row.equipped}</td>
                <td className="py-1.5">{row.delta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-1 text-xs font-normal leading-relaxed text-[#d6d6d6]">
        {sheet.notes.map((note) => <p key={note}>{note}</p>)}
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <Input
          value={presetName}
          placeholder="프리셋 이름"
          aria-label="프리셋 이름"
          onChange={(event) => onPresetName(event.target.value)}
        />
        <Button type="button" variant="outline" onClick={onSave}>이 구성 저장</Button>
      </div>
      <div className="space-y-2">
        {mine.length === 0 ? (
          <p className="text-xs font-normal text-[#d6d6d6]">이 캐릭터의 저장된 디스크가 없습니다. 저장하면 이 브라우저에 남습니다.</p>
        ) : mine.map((preset) => (
          <div key={preset.id} className="flex flex-wrap items-center justify-between gap-2 border border-[#3a3a3a] px-2 py-2">
            <p className="text-sm font-medium">{preset.name}</p>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => onLoad(preset)}>불러오기</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => onDelete(preset.id)}>삭제</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
