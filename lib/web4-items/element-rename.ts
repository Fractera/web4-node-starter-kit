import "server-only"
import { spawnSync } from "node:child_process"
import { join } from "node:path"
import { revalidatePath } from "next/cache"
import { addressOf } from "@/lib/web4-items/element-address"
import { moveSubdomain } from "@/lib/web4-items/element-subdomain"
import { renameElementRepo } from "@/lib/web4-items/element-github"
import { saveNodeMap } from "@/lib/web4-items/node-map"
import { refreshCatalog } from "@/lib/web4-items/catalog-push"

// EVERYTHING THAT FOLLOWS A NEW ADDRESS OF AN ELEMENT — one place for the panel's door (`/api/architect/items/<id>/address`) and the
// element's own (`/api/node/my-domain`, 951-4). `setAddress` has already written the name; here: the subdomain, the repository, the node's
// map, the pages, the folder (343, detached: the move stops the element's server), the catalog.
const ROOT = process.cwd()

export async function followRename(id: string, previous: string | undefined) {
  // 2026-10-01 (the owner: «переноси поддомен при переименовании»): a connected subdomain moves to the new name, the old one is taken away.
  const subdomain = previous ? await moveSubdomain(id, previous, addressOf(id)) : null
  // 384-4: a repository named by the node follows the element; before the folder moves — `origin` is edited in the old one.
  const repo = previous ? await renameElementRepo(id, previous, addressOf(id)) : { state: "none" as const }
  if (repo.state === "renamed") saveNodeMap()
  revalidatePath("/[lang]", "layout")
  // 343 («Папка = адрес»): the folder moves outside the core's process tree; the outcome — `data/services/<id>/move.json`.
  spawnSync(process.execPath, [join(ROOT, "scripts", "spawn-free.mjs"), join(ROOT, "scripts", "element-move.mjs"), id], {
    cwd: ROOT, windowsHide: true, stdio: "ignore", timeout: 10_000,
  })
  void refreshCatalog("address") // 553: the card in «Все проекты» under the new address; nobody waits for the catalog
  return { subdomain, repo }
}
