"""Build src/data/zon-catalog.ts from cecilia template tables and textmap."""
import json
import pathlib
import re
import struct

ROOT = pathlib.Path(r"C:/zzz-beta-file/Server-about/cecilia")
STUDIO = pathlib.Path(r"C:/zzz-beta-file/zzz-studio")
ASSETS = ROOT / "assets"


def read_fbs_list(path: pathlib.Path):
    """Flatbuffer root { data: []Table } as cecilia's converter reads it."""
    data = path.read_bytes()
    root = struct.unpack_from("<i", data, 0)[0]
    count_at = root + struct.unpack_from("<H", data, (root - struct.unpack_from("<i", data, root)[0]) + 2)[0]
    count = struct.unpack_from("<I", data, count_at)[0]
    base = count_at + 4
    rows = []
    for index in range(count):
        slot = base + index * 4
        obj = slot + struct.unpack_from("<I", data, slot)[0]
        vtable = obj - struct.unpack_from("<i", data, obj)[0]
        vtable_size = struct.unpack_from("<H", data, vtable)[0]
        field_count = (vtable_size - 4) // 2
        offsets = [struct.unpack_from("<H", data, vtable + 4 + i * 2)[0] for i in range(field_count)]
        rows.append((obj, offsets))
    return data, rows


def fbs_u32(data: bytes, obj: int, offsets: list[int], field: int) -> int:
    offset = offsets[field]
    if offset == 0:
        return 0
    return struct.unpack_from("<I", data, obj + offset)[0]


def fbs_string(data: bytes, obj: int, offsets: list[int], field: int) -> str:
    offset = offsets[field]
    if offset == 0:
        return ""
    pos = obj + offset
    start = pos + struct.unpack_from("<i", data, pos)[0]
    length = struct.unpack_from("<I", data, start)[0]
    return data[start + 4 : start + 4 + length].decode("utf-8")


def parse_tb(path: pathlib.Path, fields: list[tuple[str, int]]):
    data = path.read_bytes()
    count = struct.unpack_from("<I", data, 0)[0]
    offsets = struct.unpack_from("<" + "I" * len(fields), data, 4)
    header = 4 + 4 * len(fields)
    data_start = (header + 3) & ~3
    arrays = {}
    for (name, size), off in zip(fields, offsets):
        start = data_start + off
        if size == 4:
            arrays[name] = list(struct.unpack_from("<" + "I" * count, data, start))
        elif size == 1:
            arrays[name] = list(data[start : start + count])
        elif size == 8:
            arrays[name] = None
        else:
            raise SystemExit(f"unsupported size {size}")
    last_size = fields[-1][1]
    string_off = data_start + offsets[-1] + last_size * count
    blob = data[string_off:]

    def get_string(idx: int) -> str:
        if idx == 0xFFFFFFFF:
            return ""
        end = blob.index(0, idx)
        return blob[idx:end].decode("utf-8")

    return count, arrays, get_string


def text_map():
    count, arrays, get_string = parse_tb(ASSETS / "textmap.bin", [("key", 4), ("value", 4)])
    mapping = {}
    for i in range(count):
        mapping[get_string(arrays["key"][i])] = get_string(arrays["value"][i])
    return mapping


def ts_string(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def main():
    texts = text_map()
    avatar_bytes, avatar_rows = read_fbs_list(ASSETS / "TemplateTb" / "AvatarBaseTemplateTb.bin")
    weapon_bytes, weapon_rows = read_fbs_list(ASSETS / "TemplateTb" / "WeaponTemplateTb.bin")

    avatar_names = {}
    for obj, offsets in avatar_rows:
        avatar_id = fbs_u32(avatar_bytes, obj, offsets, 0)
        key = fbs_string(avatar_bytes, obj, offsets, 1)
        # unlockable is the last kept fbs field. Cecilia skips locked avatars.
        unlock_at = offsets[-1]
        unlockable = avatar_bytes[obj + unlock_at] if unlock_at else 0
        if unlockable == 0:
            continue
        avatar_names[avatar_id] = texts.get(key) or key

    weapon_names = {}
    missing_weapons = []
    for obj, offsets in weapon_rows:
        weapon_id = fbs_u32(weapon_bytes, obj, offsets, 0)
        internal = fbs_string(weapon_bytes, obj, offsets, 1)
        key = f"Item_{internal}_Name"
        name = texts.get(key)
        if not name:
            missing_weapons.append((weapon_id, key))
            continue
        weapon_names[weapon_id] = name

    agents_src = (STUDIO / "src/data/agents.ts").read_text(encoding="utf-8")
    agent_ids = [int(n) for n in re.findall(r"\n\s+id: (\d+),", agents_src)]
    weapons_src = (STUDIO / "src/data/weapons.ts").read_text(encoding="utf-8")
    weapon_ids = [int(n) for n in re.findall(r"\n\s+id: (\d+),", weapons_src)]
    disks_src = (STUDIO / "src/lib/disks.ts").read_text(encoding="utf-8")
    set_ids = [int(n) for n in re.findall(r"\n\s+id: (\d+),", disks_src.split("export const diskStats")[0])]

    missing_agents = [i for i in agent_ids if i not in avatar_names]
    extra_agents = sorted(set(avatar_names) - set(agent_ids))
    missing_weapon_ids = [i for i in weapon_ids if i not in weapon_names]
    missing_sets = []
    disk_names = {}
    for set_id in set_ids:
        for slot in range(1, 7):
            equip_id = set_id * 100 + 40 + slot
            key = f"Item_Equipment_{equip_id}_name"
            name = texts.get(key) or key
            if key not in texts:
                missing_sets.append(key)
            disk_names[f"{set_id}:{slot}"] = name

    lines = [
        "/** cecilia 1.zon이 읽는 영어 이름. scripts/build_zon_catalog.py 로 다시 만듭니다. */",
        "",
        "export const avatarZonName: Record<number, string> = {",
    ]
    for avatar_id in agent_ids:
        if avatar_id in avatar_names:
            lines.append(f"  {avatar_id}: {ts_string(avatar_names[avatar_id])},")
    lines += [
        "}",
        "",
        "export const weaponZonName: Record<number, string> = {",
    ]
    for weapon_id in weapon_ids:
        if weapon_id in weapon_names:
            lines.append(f"  {weapon_id}: {ts_string(weapon_names[weapon_id])},")
    lines += [
        "}",
        "",
        "/** 키는 `세트ID:슬롯`. S등급 텍스트맵 이름입니다. */",
        "export const diskZonName: Record<string, string> = {",
    ]
    for key, name in disk_names.items():
        lines.append(f"  {ts_string(key)}: {ts_string(name)},")
    lines.append("}")
    lines.append("")
    out = STUDIO / "src/data/zon-catalog.ts"
    out.write_text("\n".join(lines), encoding="utf-8")
    print("avatars", len(avatar_names), "missing studio", missing_agents, "not in studio", extra_agents)
    print("weapons", len(weapon_names), "missing text", missing_weapons[:8], "missing studio", missing_weapon_ids)
    print("disk keys", len(disk_names), "missing text", len(missing_sets))
    print("sample", disk_names.get("336:1"), weapon_names.get(14167), avatar_names.get(1671))

    awaken_path = ASSETS / "TemplateTb" / "AvatarSpecialAwakenTemplateTb.bin"
    awaken_bytes, awaken_rows = read_fbs_list(awaken_path)
    awaken = {}
    for obj, offsets in awaken_rows:
        avatar_id = fbs_u32(awaken_bytes, obj, offsets, 2)
        index = fbs_u32(awaken_bytes, obj, offsets, 4)
        awaken.setdefault(avatar_id, set()).add(index)
    awake_lines = [
        "/** 잠재력 각성 단계. scripts/build_zon_catalog.py 로 다시 만듭니다. 없는 캐릭터는 칸이 없습니다. */",
        "",
        "export const awakenLevels: Record<number, readonly number[]> = {",
    ]
    for avatar_id in agent_ids:
        levels = awaken.get(avatar_id)
        if not levels:
            continue
        shown = ", ".join(str(level) for level in sorted(levels))
        awake_lines.append(f"  {avatar_id}: [{shown}],")
    awake_lines.append("}")
    awake_lines.append("")
    (STUDIO / "src/data/awaken.ts").write_text("\n".join(awake_lines), encoding="utf-8")
    print("awaken", [i for i in agent_ids if i in awaken])


if __name__ == "__main__":
    main()
