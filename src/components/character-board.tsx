"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { AgentPicker, WeaponPicker } from "@/components/picker"
import { DiskForm } from "@/components/disk-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { awakenLevels } from "@/data/awaken"
import { agents } from "@/data/agents"
import { weapons } from "@/data/weapons"
import { diskSets, diskStats, mainOptions } from "@/lib/disks"
import { characterBundle } from "@/lib/commands"
import {
  blankPiece,
  emptyKit,
  loadKits,
  loadPresets,
  writeKits,
  writePresets,
  type CharacterKit,
  type DiskPiece,
  type DiskPreset,
} from "@/lib/presets"
import { statSheet } from "@/lib/stats"

const slots = ["1", "2", "3", "4", "5", "6"]

function freshPiece(slot: string): DiskPiece {
  const piece = blankPiece()
  const options = mainOptions(Number(slot))
  if (!options.some((item) => item.index === piece.mainIndex)) {
    piece.mainIndex = options[0]?.index ?? 0
  }
  return piece
}

function pieceLabel(piece: DiskPiece | undefined) {
  if (!piece) return "비어 있음"
  const set = diskSets.find((item) => String(item.id) === piece.setId)
  const main = diskStats[piece.mainIndex]
  return `${set?.name ?? piece.setId} · ${main?.name ?? "주옵션"}`
}

export function CharacterBoard({
  uid,
  prefix,
  onStatus,
  onBundle,
  storageKey,
  freshKit = emptyKit,
  showCommands = true,
  showWeaponMeta = true,
  showGrowth = false,
}: {
  uid: string
  prefix: string
  onStatus: (message: string) => void
  onBundle?: (bundle: { lines: { title: string; command: string }[]; errors: string[] }) => void
  storageKey?: string
  freshKit?: () => CharacterKit
  showCommands?: boolean
  showWeaponMeta?: boolean
  showGrowth?: boolean
}) {
  const [characterId, setCharacterId] = useState("1691")
  const [kits, setKits] = useState<Record<string, CharacterKit>>({})
  const [ready, setReady] = useState(false)
  const [slot, setSlot] = useState("1")
  const [draft, setDraft] = useState<DiskPiece>(freshPiece("1"))
  const [setQuery, setSetQuery] = useState("")
  const [showWeapons, setShowWeapons] = useState(false)
  const [presets, setPresets] = useState<DiskPreset[]>([])
  const [presetName, setPresetName] = useState("")

  useEffect(() => {
    const loaded = loadKits(storageKey)
    setKits(loaded)
    setPresets(loadPresets())
    const saved = loaded["1691"]?.pieces["1"]
    if (saved) setDraft({ ...saved, subs: saved.subs.map((sub) => ({ ...sub })) })
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) writeKits(kits, storageKey)
  }, [kits, ready, storageKey])

  const agent = agents.find((item) => String(item.id) === characterId)
  const kit = kits[characterId] ?? freshKit()
  const weapon = weapons.find((item) => String(item.id) === kit.weaponId)
  const signature = agent?.weaponId
    ? weapons.find((item) => item.id === agent.weaponId)
    : undefined
  const applied = kit.pieces[slot]
  const sheet = statSheet(Number(characterId), kit.pieces)
  const mine = presets.filter((preset) => String(preset.characterId) === characterId)
  const bundle = useMemo(
    () => characterBundle({ uid, prefix, characterId, ...kit }),
    [uid, prefix, characterId, kit],
  )

  useEffect(() => {
    onBundle?.(bundle)
  }, [bundle, onBundle])

  function updateKit(patch: Partial<CharacterKit>) {
    setKits((current) => {
      const prev = current[characterId] ?? freshKit()
      return { ...current, [characterId]: { ...prev, ...patch } }
    })
  }

  function openCharacter(id: string) {
    setCharacterId(id)
    setSlot("1")
    setShowWeapons(false)
    const next = kits[id]?.pieces["1"]
    setDraft(next ? { ...next, subs: next.subs.map((sub) => ({ ...sub })) } : freshPiece("1"))
  }

  function openSlot(next: string) {
    setSlot(next)
    const piece = kit.pieces[next]
    setDraft(piece ? { ...piece, subs: piece.subs.map((sub) => ({ ...sub })) } : freshPiece(next))
  }

  function clearSlot() {
    const pieces = { ...kit.pieces }
    delete pieces[slot]
    updateKit({ pieces })
    setDraft(freshPiece(slot))
    onStatus(`${slot}번 슬롯을 비웠습니다.`)
  }

  function savePreset() {
    const name = presetName.trim() || `${agent?.name ?? "캐릭터"} 디스크`
    const next: DiskPreset = {
      id: `${Date.now()}`,
      name,
      characterId: Number(characterId),
      pieces: kit.pieces,
      savedAt: Date.now(),
    }
    const list = [next, ...presets]
    setPresets(list)
    writePresets(list)
    setPresetName("")
    onStatus(`「${name}」을 이 브라우저에 저장했습니다.`)
  }

  function loadPreset(preset: DiskPreset) {
    updateKit({ pieces: preset.pieces })
    const first = preset.pieces["1"] ? "1" : Object.keys(preset.pieces)[0] ?? "1"
    setSlot(first)
    const piece = preset.pieces[first]
    setDraft(piece ? { ...piece, subs: piece.subs.map((sub) => ({ ...sub })) } : freshPiece(first))
    onStatus(`「${preset.name}」을 ${agent?.name ?? "캐릭터"}에게 불러왔습니다.`)
  }

  async function copyLines(lines: { command: string }[], message: string) {
    if (!lines.length) {
      onStatus("복사할 명령이 없습니다.")
      return
    }
    try {
      await navigator.clipboard.writeText(lines.map((line) => line.command).join("\n"))
      onStatus(message)
    } catch {
      onStatus("자동 복사가 제한되었습니다. 아래 명령을 선택해 직접 복사하세요.")
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-medium">캐릭터에게 넣기</h2>
        <p className="mt-1 text-xs leading-relaxed text-[#d6d6d6]">
          초상을 고르면 그 캐릭터의 돌파, W-엔진, 디스크만 바뀝니다. 디스크를 고치면 그 칸과 명령에 바로 들어갑니다.
        </p>
      </div>

      <AgentPicker
        selectedId={characterId}
        onSelect={(item) => openCharacter(String(item.id))}
      />

      <div className="border-2 border-[#f4ee2a] bg-black p-3">
        <div className="flex items-center gap-3">
          {agent ? (
            <Image src={agent.image} alt="" width={48} height={64} className="h-16 w-12 object-cover object-top" />
          ) : null}
          <div className="min-w-0">
            <p className="truncate text-base font-medium">{agent?.fullName ?? `ID ${characterId}`}</p>
            <p className="text-xs text-[#d6d6d6]">
              {agent ? `${agent.rank} · ${agent.specialty}${agent.elements.length ? ` · ${agent.elements.join("/")}` : ""} · ` : ""}
              {characterId}
              {agent?.beta ? " · 3.5 베타" : ""}
            </p>
          </div>
        </div>

        {showGrowth ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-[11px] font-bold text-[#f4ee2a]">
              레벨
              <Input
                className="mt-1.5"
                value={kit.level ?? "60"}
                inputMode="numeric"
                onChange={(event) => updateKit({ level: event.target.value })}
              />
            </label>
            <label className="text-[11px] font-bold text-[#f4ee2a]">
              승급
              <Input
                className="mt-1.5"
                value={kit.promotion ?? "6"}
                inputMode="numeric"
                onChange={(event) => updateKit({ promotion: event.target.value })}
              />
            </label>
          </div>
        ) : null}
        {showGrowth ? (
          <p className="mt-2 text-xs leading-relaxed text-[#d6d6d6]">
            승급 1은 1~10레벨, 그 다음은 10칸씩입니다. 6승급은 50~60. 돌파 숫자는 시네마(마인드스케이프)입니다.
          </p>
        ) : null}

        <p className="mt-4 text-[11px] font-bold tracking-wide text-[#f4ee2a]">돌파</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[0, 1, 2, 3, 4, 5, 6].map((n) => (
            <Button
              key={n}
              type="button"
              size="sm"
              variant={kit.talent === String(n) ? "default" : "outline"}
              onClick={() => {
                updateKit({ talent: String(n) })
                onStatus(`${agent?.name ?? "캐릭터"} 돌파를 ${n}으로 바꿨습니다.`)
              }}
            >
              {n === 0 ? "0돌" : `${n}돌`}
            </Button>
          ))}
        </div>

        {showGrowth && agent && awakenLevels[agent.id] ? (
          <div className="mt-4">
            <p className="text-[11px] font-bold tracking-wide text-[#f4ee2a]">잠재력 각성</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0, ...awakenLevels[agent.id]].map((n) => (
                <Button
                  key={n}
                  type="button"
                  size="sm"
                  variant={kit.awakeLevel === String(n) ? "default" : "outline"}
                  onClick={() => {
                    updateKit({ awakeLevel: String(n), awakeEnabled: n > 0 })
                    onStatus(`${agent.name} 잠재력 각성을 ${n === 0 ? "껐습니다" : `${n}단계로 켰습니다`}.`)
                  }}
                >
                  {n === 0 ? "끄기" : `${n}단계`}
                </Button>
              ))}
              {Number(kit.awakeLevel) > 0 ? (
                <Button
                  type="button"
                  size="sm"
                  variant={kit.awakeEnabled ? "default" : "outline"}
                  onClick={() => {
                    const enabled = !kit.awakeEnabled
                    updateKit({ awakeEnabled: enabled })
                    onStatus(`${agent.name} 잠재력 각성을 ${enabled ? "켰습니다" : "단계는 두고 껐습니다"}.`)
                  }}
                >
                  {kit.awakeEnabled ? "사용 중" : "사용 안 함"}
                </Button>
              ) : null}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#d6d6d6]">
              이 캐릭터만 잠재력 각성이 있습니다. 고르기 전에는 파일에 들어 있는 값을 그대로 둡니다.
            </p>
          </div>
        ) : null}

        <p className="mt-4 text-[11px] font-bold tracking-wide text-[#f4ee2a]">W-엔진</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {weapon ? (
            <div className="flex min-w-0 items-center gap-2">
              <Image src={weapon.image} alt="" width={36} height={36} className="size-9 bg-[#111] object-contain" />
              <p className="truncate text-sm">{weapon.name}</p>
            </div>
          ) : (
            <p className="text-sm text-[#d6d6d6]">지정된 엔진이 없습니다.</p>
          )}
          {signature ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                updateKit({
                  weaponId: String(signature.id),
                  weaponRarity: String(signature.commandRarity),
                })
                onStatus(`${signature.name}을 전용 엔진으로 넣었습니다.`)
              }}
            >
              전용 {signature.name}
            </Button>
          ) : null}
          <Button type="button" size="sm" variant="outline" onClick={() => setShowWeapons((open) => !open)}>
            {showWeapons ? "엔진 목록 닫기" : "다른 엔진 고르기"}
          </Button>
          {kit.weaponId ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                updateKit({ weaponId: "" })
                onStatus("W-엔진 지정을 뺐습니다.")
              }}
            >
              빼기
            </Button>
          ) : null}
        </div>
        {kit.weaponId ? (
          <div className={`mt-3 grid gap-3 ${showWeaponMeta ? "sm:grid-cols-3" : "sm:grid-cols-1"}`}>
            {showWeaponMeta ? (
              <>
                <label className="text-[11px] font-bold text-[#f4ee2a]">
                  레벨
                  <Input
                    className="mt-1.5"
                    value={kit.weaponLevel}
                    inputMode="numeric"
                    onChange={(event) => updateKit({ weaponLevel: event.target.value })}
                  />
                </label>
                <label className="text-[11px] font-bold text-[#f4ee2a]">
                  Rarity
                  <Input
                    className="mt-1.5"
                    value={kit.weaponRarity}
                    inputMode="numeric"
                    onChange={(event) => updateKit({ weaponRarity: event.target.value })}
                  />
                </label>
              </>
            ) : null}
            <label className="text-[11px] font-bold text-[#f4ee2a]">
              정제
              <Input
                className="mt-1.5"
                value={kit.refine}
                inputMode="numeric"
                onChange={(event) => updateKit({ refine: event.target.value })}
              />
            </label>
          </div>
        ) : null}
        {showWeapons ? (
          <div className="mt-3">
            <WeaponPicker
              selectedId={kit.weaponId}
              onSelect={(item) => {
                updateKit({
                  weaponId: String(item.id),
                  weaponRarity: String(item.commandRarity),
                })
                onStatus(`${agent?.name ?? "캐릭터"}에게 ${item.name}을 지정했습니다.`)
              }}
            />
          </div>
        ) : null}

        <p className="mt-4 text-[11px] font-bold tracking-wide text-[#f4ee2a]">디스크 6칸</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {slots.map((n) => {
            const selected = n === slot
            const piece = kit.pieces[n]
            const set = piece ? diskSets.find((item) => String(item.id) === piece.setId) : undefined
            return (
              <button
                key={n}
                type="button"
                onClick={() => openSlot(n)}
                className={`flex items-center gap-2 border px-2 py-2 text-left ${
                  selected ? "border-[#f4ee2a] bg-[#f4ee2a] text-black" : "border-[#3a3a3a] bg-[#111] text-white"
                }`}
              >
                {set ? (
                  <Image src={set.image} alt="" width={28} height={28} className="size-7 shrink-0 object-contain" />
                ) : (
                  <span className={`grid size-7 shrink-0 place-items-center border text-[11px] ${selected ? "border-black" : "border-[#3a3a3a]"}`}>{n}</span>
                )}
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium">{n}번</span>
                  <span className="block truncate text-xs font-normal">{pieceLabel(piece)}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3 border border-[#3a3a3a] bg-black p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium">{slot}번 슬롯 구성</h3>
          <p className="text-xs text-[#d6d6d6]">
            {applied ? "이 칸의 디스크가 명령에 들어가 있습니다." : "이 칸은 비어 있습니다. 옵션을 고르면 바로 들어갑니다."}
          </p>
        </div>
        <DiskForm
          piece={draft}
          slot={slot}
          query={setQuery}
          onQuery={setSetQuery}
          onSlot={openSlot}
          onPiece={(next) => {
            setDraft(next)
            updateKit({ pieces: { ...kit.pieces, [slot]: next } })
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={!applied} onClick={clearSlot}>이 칸 비우기</Button>
        </div>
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
      <div className="space-y-1 text-xs leading-relaxed text-[#d6d6d6]">
        {sheet.notes.map((note) => <p key={note}>{note}</p>)}
      </div>

      {showCommands ? <div className="space-y-2">
        <p className="text-[11px] font-bold tracking-wide text-[#f4ee2a]">이 캐릭터 명령</p>
        {bundle.errors.map((error) => <p key={error} className="text-xs text-red-300">{error}</p>)}
        {bundle.lines.length === 0 ? (
          <p className="text-sm text-[#d6d6d6]">아직 만들 명령이 없습니다.</p>
        ) : (
          bundle.lines.map((line) => (
            <div key={line.title} className="border border-[#3a3a3a] bg-black p-2">
              <p className="text-xs font-medium text-[#f4ee2a]">{line.title}</p>
              <code className="mt-1 block break-all text-[13px] leading-relaxed text-[#f5f5f5]">{line.command}</code>
            </div>
          ))
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={!bundle.lines.length || bundle.errors.length > 0}
            onClick={() => copyLines(bundle.lines, `${agent?.name ?? "캐릭터"} 명령 ${bundle.lines.length}줄을 복사했습니다.`)}
          >
            이 캐릭터 명령 전부 복사
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => copyLines(
              bundle.lines.filter((line) => line.title.startsWith("디스크")),
              "디스크 명령만 복사했습니다.",
            )}
          >
            디스크만
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => copyLines(
              bundle.lines.filter((line) => line.title === "돌파"),
              "돌파 명령만 복사했습니다.",
            )}
          >
          돌파만
        </Button>
        </div>
      </div> : null}

      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <Input
          value={presetName}
          placeholder="디스크 구성 이름"
          aria-label="디스크 구성 이름"
          onChange={(event) => setPresetName(event.target.value)}
        />
        <Button type="button" variant="outline" onClick={savePreset}>장착한 디스크 저장</Button>
      </div>
      <div className="space-y-2">
        {mine.length === 0 ? (
          <p className="text-xs text-[#d6d6d6]">이 캐릭터의 저장된 디스크 구성이 없습니다. 칸에 넣은 디스크는 캐릭터를 바꿔도 이 브라우저에 남습니다.</p>
        ) : mine.map((preset) => (
          <div key={preset.id} className="flex flex-wrap items-center justify-between gap-2 border border-[#3a3a3a] px-2 py-2">
            <p className="text-sm font-medium">{preset.name}</p>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => loadPreset(preset)}>불러오기</Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  const list = presets.filter((item) => item.id !== preset.id)
                  setPresets(list)
                  writePresets(list)
                  onStatus("저장한 구성을 지웠습니다.")
                }}
              >
                삭제
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
