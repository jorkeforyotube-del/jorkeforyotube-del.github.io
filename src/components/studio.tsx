"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LoadoutPanel } from "@/components/loadout"
import { MenuSelect } from "@/components/menu-select"
import { AgentPicker, WeaponPicker } from "@/components/picker"
import { agents } from "@/data/agents"
import { weapons } from "@/data/weapons"
import {
  buildDisk,
  buildRandom,
  buildTalent,
  buildWeapon,
  prefixes,
  type CommandResult,
} from "@/lib/commands"
import {
  diskSets,
  diskStats,
  formatMain,
  formatSub,
  mainOptions,
} from "@/lib/disks"
import { loadPresets, writePresets, type DiskPiece, type DiskPreset } from "@/lib/presets"

type Tab = "disk" | "weapon" | "talent" | "random"
type Sub = { index: number; adds: string }
type QueueItem = { title: string; command: string }

const tabs: { id: Tab; label: string }[] = [
  { id: "disk", label: "디스크" },
  { id: "weapon", label: "W-엔진" },
  { id: "talent", label: "돌파" },
  { id: "random", label: "랜덤 디스크" },
]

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

export function Studio() {
  const [uid, setUid] = useState("666")
  const [prefix, setPrefix] = useState<string>(prefixes[0])
  const [tab, setTab] = useState<Tab>("weapon")
  const [setId, setSetId] = useState("341")
  const [setQuery, setSetQuery] = useState("")
  const [slot, setSlot] = useState("1")
  const [star, setStar] = useState("5")
  const [diskLevel, setDiskLevel] = useState("15")
  const [mainIndex, setMainIndex] = useState(0)
  const [subs, setSubs] = useState<Sub[]>([
    { index: 9, adds: "2" },
    { index: 4, adds: "1" },
    { index: 1, adds: "1" },
    { index: 11, adds: "1" },
  ])
  const [weaponId, setWeaponId] = useState("14158")
  const [weaponLevel, setWeaponLevel] = useState("60")
  const [weaponRarity, setWeaponRarity] = useState("5")
  const [refine, setRefine] = useState("1")
  const [characterId, setCharacterId] = useState("1581")
  const [talent, setTalent] = useState("0")
  const [amount, setAmount] = useState("10")
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [status, setStatus] = useState("")
  const [pieces, setPieces] = useState<Record<string, DiskPiece>>({})
  const [outfitId, setOutfitId] = useState("1581")
  const [presets, setPresets] = useState<DiskPreset[]>([])
  const [presetName, setPresetName] = useState("")

  const mains = useMemo(() => mainOptions(Number(slot)), [slot])
  useEffect(() => {
    if (!mains.some((item) => item.index === mainIndex)) {
      setMainIndex(mains[0]?.index ?? 0)
    }
  }, [mains, mainIndex])

  useEffect(() => {
    setPresets(loadPresets())
  }, [])

  const currentPiece = useMemo<DiskPiece>(() => ({
    setId,
    level: diskLevel,
    star,
    mainIndex,
    subs,
  }), [setId, diskLevel, star, mainIndex, subs])

  useEffect(() => {
    setPieces((current) => ({ ...current, [slot]: currentPiece }))
  }, [slot, currentPiece])

  function openSlot(next: string) {
    const piece = pieces[next]
    setSlot(next)
    if (!piece) {
      const options = mainOptions(Number(next))
      setDiskLevel("15")
      setStar("5")
      setMainIndex(options[0]?.index ?? 0)
      setSubs([
        { index: -1, adds: "0" },
        { index: -1, adds: "0" },
        { index: -1, adds: "0" },
        { index: -1, adds: "0" },
      ])
      return
    }
    setSetId(piece.setId)
    setDiskLevel(piece.level)
    setStar(piece.star)
    setMainIndex(piece.mainIndex)
    setSubs(piece.subs)
  }

  function copyLoadout() {
    const lines: string[] = []
    for (const n of ["1", "2", "3", "4", "5", "6"]) {
      const piece = n === slot ? currentPiece : pieces[n]
      if (!piece) continue
      const result = buildDisk({
        uid,
        prefix,
        rarity: "4",
        slot: n,
        ...piece,
      })
      if (!result.errors.length) lines.push(result.command)
    }
    if (!lines.length) {
      setStatus("복사할 디스크가 없습니다.")
      return
    }
    void copy(lines.join("\n"), `${lines.length}개 디스크 명령을 한 번에 복사했습니다.`)
  }

  function savePreset() {
    const outfit = agents.find((item) => String(item.id) === outfitId)
    const name = presetName.trim() || `${outfit?.name ?? "캐릭터"} 디스크`
    const next: DiskPreset = {
      id: `${Date.now()}`,
      name,
      characterId: Number(outfitId),
      pieces: { ...pieces, [slot]: currentPiece },
      savedAt: Date.now(),
    }
    const list = [next, ...presets]
    setPresets(list)
    writePresets(list)
    setPresetName("")
    setStatus(`「${name}」을 이 브라우저에 저장했습니다.`)
  }

  function loadPreset(preset: DiskPreset) {
    setOutfitId(String(preset.characterId))
    setPieces(preset.pieces)
    const slotKey = preset.pieces["1"] ? "1" : Object.keys(preset.pieces)[0]
    const piece = slotKey ? preset.pieces[slotKey] : undefined
    if (piece && slotKey) openSlotFrom(slotKey, piece)
    setStatus(`「${preset.name}」을 불러왔습니다.`)
  }

  function openSlotFrom(next: string, piece: DiskPiece) {
    setSlot(next)
    setSetId(piece.setId)
    setDiskLevel(piece.level)
    setStar(piece.star)
    setMainIndex(piece.mainIndex)
    setSubs(piece.subs)
  }

  function deletePreset(id: string) {
    const list = presets.filter((preset) => preset.id !== id)
    setPresets(list)
    writePresets(list)
    setStatus("프리셋을 지웠습니다.")
  }

  const weapon = weapons.find((item) => String(item.id) === weaponId)
  const agent = agents.find((item) => String(item.id) === characterId)
  const signature = agent?.weaponId
    ? weapons.find((item) => item.id === agent.weaponId)
    : undefined

  const built: CommandResult = useMemo(() => {
    if (tab === "disk") {
      return buildDisk({
        uid,
        prefix,
        setId,
        rarity: "4",
        slot,
        star,
        level: diskLevel,
        mainIndex,
        subs,
      })
    }
    if (tab === "weapon") {
      return buildWeapon({
        uid,
        prefix,
        weaponId,
        level: weaponLevel,
        rarity: weaponRarity,
        refine,
      })
    }
    if (tab === "talent") {
      return buildTalent({ uid, prefix, characterId, talent })
    }
    return buildRandom({ uid, prefix, amount })
  }, [
    tab,
    uid,
    prefix,
    setId,
    slot,
    star,
    diskLevel,
    mainIndex,
    subs,
    weaponId,
    weaponLevel,
    weaponRarity,
    refine,
    characterId,
    talent,
    amount,
  ])

  useEffect(() => {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!queue.length) return
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", onLeave)
    return () => window.removeEventListener("beforeunload", onLeave)
  }, [queue.length])

  async function copy(text: string, message = "클립보드에 복사했습니다.") {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(message)
    } catch {
      setStatus("자동 복사가 제한되었습니다. 미리보기 텍스트를 선택해 직접 복사하세요.")
    }
  }

  const filteredSets = diskSets.filter((set) => {
    const q = setQuery.trim().toLowerCase()
    if (!q) return true
    return `${set.id} ${set.name} ${set.alias ?? ""} ${set.twoPiece} ${set.fourPiece}`.toLowerCase().includes(q)
      || String(set.id) === setId
  })
  const selectedSet = diskSets.find((set) => String(set.id) === setId) ?? diskSets[0]
  const mainView = formatMain(mainIndex, Number(diskLevel) || 0)
  const subStats = diskStats
    .map((stat, index) => ({ stat, index }))
    .filter(({ stat }) => stat.sub != null)

  return (
    <div className="zzz-shell min-h-screen text-white">
      <div className="zzz-hazard" aria-hidden />
      <header className="flex flex-wrap items-end justify-between gap-4 px-[5%] py-8">
        <div>
          <p className="text-[11px] font-bold tracking-[0.35em] text-[#f4ee2a]">NEW ERIDU // PROXY</p>
          <h1 className="mt-1 text-4xl text-white sm:text-5xl">명령 콘솔</h1>
          <p className="mt-2 max-w-xl text-sm text-[#d6d6d6]">디스크, W-엔진, 돌파를 고르면 ctl 명령이 바로 나옵니다.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/card" className="inline-flex h-8 items-center border-2 border-[#f4ee2a] bg-black px-2.5 text-sm font-bold text-white hover:bg-[#f4ee2a] hover:text-black">
            재료 카드
          </Link>
          <Badge>오프라인 · 명령만 생성</Badge>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1300px] gap-6 px-4 py-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(340px,1fr)] lg:px-7">
        <section className="space-y-5">
          <article className="zzz-panel py-5 pr-5 pl-7">
            <h2 className="mb-4 text-lg font-medium">01 / 공통 설정</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="플레이어 UID">
                <Input value={uid} inputMode="numeric" onChange={(event) => setUid(event.target.value)} />
              </Field>
              <Field label="실행 접두어">
                <MenuSelect
                  label="실행 접두어"
                  value={prefix}
                  onValueChange={setPrefix}
                  options={prefixes.map((item) => ({ value: item, label: item }))}
                />
              </Field>
            </div>
            <p className="zzz-note mt-4">
              S등급 디스크 자동 설정 · 0~15레벨. A/B등급 디스크는 명령어 등급 코드 매핑이 확인되지 않아 제공하지 않습니다.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              명령어 실행이나 서버 연결은 하지 않습니다. 아래 결과를 관리 중인 환경에서 직접 실행하세요.
            </p>
          </article>

          <article className="zzz-panel py-5 pr-5 pl-7">
            <div className="mb-5 flex flex-wrap gap-1.5">
              {tabs.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  variant={tab === item.id ? "default" : "outline"}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            {tab === "disk" ? (
              <div className="space-y-4">
                <h2 className="text-lg font-medium">디스크 만들기</h2>
                <LoadoutPanel
                  characterId={outfitId}
                  onCharacterId={setOutfitId}
                  pieces={{ ...pieces, [slot]: currentPiece }}
                  activeSlot={slot}
                  onSlot={openSlot}
                  onCopyAll={copyLoadout}
                  presets={presets}
                  presetName={presetName}
                  onPresetName={setPresetName}
                  onSave={savePreset}
                  onLoad={loadPreset}
                  onDelete={deletePreset}
                />
                <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <Field label="세트 검색">
                    <Input
                      value={setQuery}
                      placeholder="이름 또는 ID"
                      onChange={(event) => setSetQuery(event.target.value)}
                    />
                  </Field>
                  <Button type="button" variant="outline" onClick={() => setSetQuery("")}>필터 초기화</Button>
                </div>
                <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                  {filteredSets.length === 0 ? (
                    <p className="col-span-full rounded-xl border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">
                      조건에 맞는 세트가 없습니다.
                    </p>
                  ) : (
                    filteredSets.map((set) => {
                      const selected = String(set.id) === setId
                      return (
                        <button
                          key={set.id}
                          type="button"
                          onClick={() => setSetId(String(set.id))}
                          className={`flex items-center gap-2 border-2 p-2 text-left ${
                            selected ? "border-[#f4ee2a] bg-black" : "border-[#2a2a2a] bg-black hover:border-white"
                          }`}
                        >
                          <Image src={set.image} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-foreground">{set.name}</span>
                            <span className="block truncate text-[11px] text-muted-foreground">{set.id} · {set.twoPiece}</span>
                          </span>
                        </button>
                      )
                    })
                  )}
                </div>
                {selectedSet ? (
                  <div className="border-2 border-[#f4ee2a] bg-black p-3 text-sm leading-relaxed">
                    <div className="flex items-center gap-3">
                      <Image src={selectedSet.image} alt="" width={56} height={56} className="size-14 object-contain" />
                      <div>
                        <p className="font-semibold">{selectedSet.name}</p>
                        <p className="text-xs text-muted-foreground">세트 {selectedSet.id}</p>
                      </div>
                    </div>
                    <p className="mt-3"><span className="font-semibold">2세트</span> {selectedSet.twoPiece}</p>
                    <p className="mt-1"><span className="font-semibold">4세트</span> {selectedSet.fourPiece}</p>
                    {selectedSet.source === "beta" ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        가챠베이스 베타 문구입니다. 한국어 텍스트맵에는 아직 없습니다.
                      </p>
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
                      onValueChange={openSlot}
                      options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n}번` }))}
                    />
                  </Field>
                  <Field label="Star (S등급 고정)">
                    <Input value={star} inputMode="numeric" onChange={(event) => setStar(event.target.value)} />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="디스크 레벨">
                    <MenuSelect
                      label="디스크 레벨"
                      value={diskLevel}
                      onValueChange={setDiskLevel}
                      options={Array.from({ length: 16 }, (_, n) => ({ value: String(n), label: `Lv. ${n}` }))}
                    />
                  </Field>
                  <Field label="주옵션">
                    <MenuSelect
                      label="주옵션"
                      value={String(mainIndex)}
                      onValueChange={(next) => setMainIndex(Number(next))}
                      options={mains.map(({ stat, index }) => ({ value: String(index), label: `${stat.name} · ${stat.id}` }))}
                    />
                  </Field>
                </div>
                <Field label="주옵션 수치 (자동)" hint={mainView.note}>
                  <Input value={mainView.display} readOnly />
                </Field>
                <h3 className="text-sm font-medium">부옵션 <span className="font-normal text-muted-foreground">최대 4개 · 미사용 선택 가능</span></h3>
                {subs.map((sub, i) => {
                  const view = sub.index >= 0 ? formatSub(sub.index, Number(sub.adds) || 0) : null
                  return (
                    <div key={i} className="grid gap-2 border-b py-3 sm:grid-cols-[minmax(0,2fr)_1fr_1fr]">
                      <Field label={`옵션 ${i + 1}`}>
                        <MenuSelect
                          label={`옵션 ${i + 1}`}
                          value={String(sub.index)}
                          onValueChange={(next) => {
                            const index = Number(next)
                            setSubs((current) => current.map((item, at) => (at === i ? { ...item, index } : item)))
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
                            setSubs((current) => current.map((item, at) => (at === i ? { ...item, adds } : item)))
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
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSetId("341")
                    setSlot("1")
                    setStar("5")
                    setDiskLevel("15")
                    setMainIndex(0)
                    setSubs([
                      { index: 9, adds: "2" },
                      { index: 4, adds: "1" },
                      { index: 1, adds: "1" },
                      { index: 11, adds: "1" },
                    ])
                    setStatus("예시 구성과 강화 횟수를 불러왔습니다.")
                  }}
                >
                  예시 구성 불러오기
                </Button>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  자동 합산 값은 기본값 × (강화 횟수 + 1)입니다. 명령어 value에는 기본값, add_value에는 강화 횟수 + 1을 넣습니다.
                </p>
              </div>
            ) : null}

            {tab === "weapon" ? (
              <div className="space-y-4">
                <h2 className="text-lg font-medium">W-엔진 만들기</h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  전용 캐릭터는 가챠베이스의 Exclusive 표기와 같은 게임 데이터입니다. 목록은 <code>src/data/weapons.ts</code>에 있습니다.
                </p>
                <WeaponPicker
                  selectedId={weaponId}
                  onSelect={(item) => {
                    setWeaponId(String(item.id))
                    setWeaponRarity(String(item.commandRarity))
                  }}
                />
                {weapon ? (
                  <div className="flex items-center gap-3 border-2 border-[#f4ee2a] bg-black p-3">
                    <Image src={weapon.image} alt="" width={48} height={48} className="size-12 object-contain" />
                    <div className="min-w-0 text-sm">
                      <p className="truncate font-semibold">{weapon.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {weapon.exclusiveName ? `${weapon.exclusiveName} 전용` : "범용"} · {weapon.rank} · {weapon.specialty} · {weapon.id}
                      </p>
                      {weapon.beta ? (
                        <p className="text-xs text-muted-foreground">베타 엔진이라 공식 아이콘 대신 전용 캐릭터 초상을 보여 줍니다.</p>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-amber-200">목록에 없는 ID입니다. 명령어에는 입력한 숫자를 넣습니다.</p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="무기 ID" hint="카드를 누르면 채워집니다. 직접 바꿔도 됩니다.">
                    <Input value={weaponId} inputMode="numeric" onChange={(event) => setWeaponId(event.target.value)} />
                  </Field>
                  <Field label="레벨">
                    <Input value={weaponLevel} inputMode="numeric" onChange={(event) => setWeaponLevel(event.target.value)} />
                  </Field>
                  <Field label="Rarity" hint="S는 5, A는 4, B는 3으로 채웁니다. 예시 명령의 S등급 5에 맞춘 값이라 필요하면 바꾸세요.">
                    <Input value={weaponRarity} inputMode="numeric" onChange={(event) => setWeaponRarity(event.target.value)} />
                  </Field>
                  <Field label="Refinement">
                    <Input value={refine} inputMode="numeric" onChange={(event) => setRefine(event.target.value)} />
                  </Field>
                </div>
              </div>
            ) : null}

            {tab === "talent" ? (
              <div className="space-y-4">
                <h2 className="text-lg font-medium">돌파 인자 설정</h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  초상을 누르면 캐릭터 ID가 들어갑니다. 목록은 <code>src/data/agents.ts</code>에 있습니다.
                </p>
                <AgentPicker
                  selectedId={characterId}
                  onSelect={(item) => setCharacterId(String(item.id))}
                />
                {agent ? (
                  <div className="flex items-center gap-3 border-2 border-[#f4ee2a] bg-black p-3">
                    <Image src={agent.image} alt="" width={48} height={64} className="h-16 w-12 object-cover object-top" />
                    <div className="text-sm">
                      <p className="font-semibold">{agent.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        {agent.rank} · {agent.specialty}
                        {agent.elements.length ? ` · ${agent.elements.join("/")}` : ""} · {agent.id}
                      </p>
                      {signature ? (
                        <p className="mt-1 text-xs text-primary">전용 W-엔진 {signature.name} · {signature.id}</p>
                      ) : null}
                      {agent.beta ? (
                        <p className="mt-1 text-xs text-muted-foreground">가챠베이스 베타 목록의 캐릭터입니다.</p>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-amber-200">목록에 없는 ID입니다. 명령어에는 입력한 숫자를 넣습니다.</p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="캐릭터 ID">
                    <Input value={characterId} inputMode="numeric" onChange={(event) => setCharacterId(event.target.value)} />
                  </Field>
                  <Field label="돌파 단계">
                    <MenuSelect
                      label="돌파 단계"
                      value={talent}
                      onValueChange={setTalent}
                      options={[0, 1, 2, 3, 4, 5, 6].map((n) => ({
                        value: String(n),
                        label: n === 0 ? "0돌 (명함)" : `${n}돌`,
                      }))}
                    />
                  </Field>
                </div>
                <p className="zzz-note">
                  0~6 중 선택한 숫자를 talents 인자로 그대로 전달합니다. 실제 서버 적용 결과는 서버 버전에 따라 확인하세요.
                </p>
              </div>
            ) : null}

            {tab === "random" ? (
              <div className="space-y-4">
                <h2 className="text-lg font-medium">랜덤 디스크 생성</h2>
                <Field label="생성 수량">
                  <Input value={amount} inputMode="numeric" onChange={(event) => setAmount(event.target.value)} />
                </Field>
                <p className="zzz-note">
                  수량의 서버 상한은 확인되지 않았습니다. 작은 수량부터 확인하세요.
                </p>
              </div>
            ) : null}
          </article>

          <article className="zzz-panel py-5 pr-5 pl-7">
            <h2 className="mb-2 text-lg font-medium">주옵션 자동 설정 / 검증 범위</h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              주옵션 수치를 직접 입력하지 않고 종류와 레벨만 선택합니다. S등급 기본값과 Lv.15 최종값은 공개 위키에서 확인했습니다. Lv.1~14는 선형 보간 참고값입니다.
            </p>
            <div className="mt-3 overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">주옵션</th>
                    <th className="py-2 pr-3 font-medium">Lv.0</th>
                    <th className="py-2 font-medium">Lv.15</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["HP / ATK / DEF", "550 / 79 / 46", "2200 / 316 / 184"],
                    ["HP% / ATK%", "7.5%", "30%"],
                    ["DEF% / 치피", "12%", "48%"],
                    ["치확 / 관통률", "6%", "24%"],
                    ["이상 마스터리", "23", "92"],
                    ["이상 장악력 / 속성 피해", "7.5%", "30%"],
                    ["충격력 / 에너지 회복", "4.5% / 15%", "18% / 60%"],
                  ].map((row) => (
                    <tr key={row[0]} className="border-b border-border/70">
                      {row.map((cell) => (
                        <td key={cell} className="py-2 pr-3">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              명령어는 level + 기본 base_value + add_value 0을 보냅니다. Lv.15 HP도 base_value는 550입니다.
            </p>
          </article>
        </section>

        <aside className="lg:sticky lg:top-5 lg:self-start">
          <div className="space-y-5">
            <article className="zzz-panel py-5 pr-5 pl-7">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-medium">02 / 명령어 미리보기</h2>
                <Badge variant="secondary">{built.kind}</Badge>
              </div>
              <pre className="zzz-code">
                {built.command}
              </pre>
              <div className="mt-2 space-y-1 text-xs text-red-300">
                {built.errors.map((error) => <p key={error}>{error}</p>)}
                {built.warnings.map((warning) => <p key={warning} className="text-amber-200">참고: {warning}</p>)}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" disabled={built.errors.length > 0} onClick={() => copy(built.command)}>
                  명령어 복사
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={built.errors.length > 0}
                  onClick={() => {
                    const title = { disk: "디스크", weapon: "W-엔진", talent: "돌파", random: "랜덤 디스크" }[tab]
                    setQueue((current) => [...current, { title, command: built.command }])
                    setStatus("명령어를 목록에 추가했습니다.")
                  }}
                >
                  목록에 추가
                </Button>
              </div>
              <p className="mt-3 min-h-5 text-xs text-primary" role="status">{status}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{built.summary}</p>
            </article>

            <article className="zzz-panel py-5 pr-5 pl-7">
              <h2 className="text-lg font-medium">03 / 일괄 명령어 <span className="text-sm font-normal text-muted-foreground">{queue.length}개</span></h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                여러 캐릭터·장비의 명령어를 모아 복사하거나 TXT로 내려받으세요. 이 페이지를 닫으면 목록은 사라집니다.
              </p>
              <div className="mt-3 space-y-2">
                {queue.length === 0 ? (
                  <p className="border border-dashed border-[#f4ee2a] px-3 py-6 text-center text-sm text-[#d6d6d6]">아직 담긴 명령어가 없습니다.</p>
                ) : (
                  queue.map((item, index) => (
                    <div key={`${item.command}-${index}`} className="border border-[#3a3a3a] bg-black p-3">
                      <p className="text-sm font-semibold">{String(index + 1).padStart(2, "0")} / {item.title}</p>
                      <code className="mt-2 block break-all text-[13px] font-normal leading-relaxed text-[#f5f5f5]">{item.command}</code>
                      <div className="mt-2 flex gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => copy(item.command)}>복사</Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setQueue((current) => current.filter((_, at) => at !== index))}
                        >
                          삭제
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" variant="outline" disabled={!queue.length} onClick={() => copy(queue.map((item) => item.command).join("\n"))}>
                  전체 복사
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!queue.length}
                  onClick={() => {
                    const blob = new Blob([`${queue.map((item) => item.command).join("\n")}\n`], { type: "text/plain;charset=utf-8" })
                    const url = URL.createObjectURL(blob)
                    const link = document.createElement("a")
                    link.href = url
                    link.download = "zzz_commands.txt"
                    link.click()
                    setTimeout(() => URL.revokeObjectURL(url), 1000)
                    setStatus("TXT 파일 저장을 요청했습니다.")
                  }}
                >
                  TXT 저장
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!queue.length}
                  onClick={() => {
                    if (window.confirm("보관한 명령어 전체를 비울까요?")) setQueue([])
                  }}
                >
                  비우기
                </Button>
              </div>
            </article>
          </div>
        </aside>
      </main>
      <footer className="px-6 py-6 text-center text-[11px] text-muted-foreground">
        W-엔진 전용 표기는 가챠베이스 Exclusive와 같은 게임 데이터 · 한국어 이름은 공식 텍스트맵
      </footer>
    </div>
  )
}
