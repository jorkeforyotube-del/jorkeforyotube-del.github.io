"use client"

import { useMemo, useState, type ReactNode } from "react"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { agents, type Agent } from "@/data/agents"
import { weapons, type Weapon } from "@/data/weapons"
import { cn } from "cn"

const specialties = ["강공", "격파", "이상", "지원", "방어", "명파", "단조"]

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean
  children: ReactNode
  onClick: () => void
}) {
  return (
    <Button type="button" size="sm" variant={active ? "default" : "outline"} onClick={onClick}>
      {children}
    </Button>
  )
}

export function WeaponPicker({
  selectedId,
  onSelect,
}: {
  selectedId: string
  onSelect: (weapon: Weapon) => void
}) {
  const [query, setQuery] = useState("")
  const [rank, setRank] = useState<"all" | Weapon["rank"]>("all")
  const [scope, setScope] = useState<"all" | "exclusive" | "general">("all")
  const [specialty, setSpecialty] = useState("all")
  const agentImage = useMemo(() => {
    const map = new Map<number, string>()
    agents.forEach((agent) => map.set(agent.id, agent.image))
    return map
  }, [])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return weapons.filter((weapon) => {
      if (rank !== "all" && weapon.rank !== rank) return false
      if (scope === "exclusive" && !weapon.exclusiveId) return false
      if (scope === "general" && weapon.exclusiveId) return false
      if (specialty !== "all" && weapon.specialty !== specialty) return false
      if (!q) return true
      return [weapon.name, String(weapon.id), weapon.exclusiveName ?? "", weapon.specialty, "범용"]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [query, rank, scope, specialty])

  return (
    <div className="space-y-3">
      <Input
        value={query}
        placeholder="이름, 전용 캐릭터, ID"
        onChange={(event) => setQuery(event.target.value)}
        aria-label="W-엔진 검색"
      />
      <div className="flex flex-wrap gap-1.5">
        <Chip active={rank === "all"} onClick={() => setRank("all")}>전체 등급</Chip>
        {(["S", "A", "B"] as const).map((item) => (
          <Chip key={item} active={rank === item} onClick={() => setRank(item)}>{item}</Chip>
        ))}
        <Chip active={scope === "exclusive"} onClick={() => setScope(scope === "exclusive" ? "all" : "exclusive")}>전용</Chip>
        <Chip active={scope === "general"} onClick={() => setScope(scope === "general" ? "all" : "general")}>범용</Chip>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Chip active={specialty === "all"} onClick={() => setSpecialty("all")}>모든 특성</Chip>
        {specialties.map((item) => (
          <Chip key={item} active={specialty === item} onClick={() => setSpecialty(item)}>{item}</Chip>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{weapons.length}개 중 {shown.length}개</p>
      <div className="grid max-h-[28rem] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {shown.length === 0 ? (
          <p className="col-span-full rounded-xl border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">
            조건에 맞는 W-엔진이 없습니다.
          </p>
        ) : (
          shown.map((weapon) => {
            const selected = String(weapon.id) === selectedId
            const face = weapon.exclusiveId ? agentImage.get(weapon.exclusiveId) : undefined
            return (
              <button
                key={weapon.id}
                type="button"
                onClick={() => onSelect(weapon)}
                className={cn(
                  "flex gap-3 rounded-xl border p-2 text-left transition-colors hover:bg-muted/60",
                  selected ? "border-primary bg-primary/10" : "border-border bg-background/40",
                )}
              >
                <Image
                  src={weapon.image}
                  alt={weapon.name}
                  width={64}
                  height={64}
                  className="size-16 shrink-0 rounded-lg bg-black/30 object-contain"
                />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-1">
                    <Badge variant={weapon.rank === "S" ? "default" : "secondary"}>{weapon.rank}</Badge>
                    <Badge variant="outline">{weapon.specialty}</Badge>
                    {weapon.beta ? <Badge variant="outline">베타</Badge> : null}
                  </span>
                  <span className="mt-1 block truncate text-sm font-semibold text-foreground">{weapon.name}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    {face ? (
                      <Image src={face} alt="" width={16} height={16} className="size-4 rounded-full object-cover" />
                    ) : null}
                    {weapon.exclusiveName ? `${weapon.exclusiveName} 전용` : "범용"}
                    <span className="text-foreground/50">· {weapon.id}</span>
                  </span>
                </span>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

export function AgentPicker({
  selectedId,
  onSelect,
}: {
  selectedId: string
  onSelect: (agent: Agent) => void
}) {
  const [query, setQuery] = useState("")
  const [rank, setRank] = useState<"all" | Agent["rank"]>("all")
  const [specialty, setSpecialty] = useState("all")
  const weaponName = useMemo(() => {
    const map = new Map<number, string>()
    weapons.forEach((weapon) => map.set(weapon.id, weapon.name))
    return map
  }, [])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return agents.filter((agent) => {
      if (rank !== "all" && agent.rank !== rank) return false
      if (specialty !== "all" && agent.specialty !== specialty) return false
      if (!q) return true
      const signature = agent.weaponId ? weaponName.get(agent.weaponId) ?? "" : ""
      return [agent.name, agent.fullName, agent.en, String(agent.id), agent.specialty, ...agent.elements, signature]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [query, rank, specialty, weaponName])

  return (
    <div className="space-y-3">
      <Input
        value={query}
        placeholder="이름, 영문, ID"
        onChange={(event) => setQuery(event.target.value)}
        aria-label="캐릭터 검색"
      />
      <div className="flex flex-wrap gap-1.5">
        <Chip active={rank === "all"} onClick={() => setRank("all")}>전체</Chip>
        <Chip active={rank === "S"} onClick={() => setRank("S")}>S</Chip>
        <Chip active={rank === "A"} onClick={() => setRank("A")}>A</Chip>
        <Chip active={specialty === "all"} onClick={() => setSpecialty("all")}>모든 특성</Chip>
        {specialties.map((item) => (
          <Chip key={item} active={specialty === item} onClick={() => setSpecialty(item)}>{item}</Chip>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{agents.length}명 중 {shown.length}명</p>
      <div className="grid max-h-[28rem] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
        {shown.length === 0 ? (
          <p className="col-span-full rounded-xl border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">
            조건에 맞는 캐릭터가 없습니다.
          </p>
        ) : (
          shown.map((agent) => {
            const selected = String(agent.id) === selectedId
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => onSelect(agent)}
                className={cn(
                  "overflow-hidden rounded-xl border text-left transition-colors hover:bg-muted/60",
                  selected ? "border-primary bg-primary/10" : "border-border bg-background/40",
                )}
              >
                <Image
                  src={agent.image}
                  alt={agent.name}
                  width={160}
                  height={220}
                  className="h-28 w-full object-cover object-top"
                />
                <span className="block px-2 py-2">
                  <span className="flex items-center gap-1">
                    <span className="truncate text-sm font-semibold">{agent.name}</span>
                    {agent.beta ? <Badge variant="outline">베타</Badge> : null}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                    {agent.rank} · {agent.specialty}
                    {agent.elements.length ? ` · ${agent.elements.join("/")}` : ""}
                  </span>
                  <span className="block text-[11px] text-foreground/50">{agent.id}</span>
                </span>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
