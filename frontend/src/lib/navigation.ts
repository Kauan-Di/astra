import { BookOpen, CalendarCheck, Clock, GitBranch, LayoutDashboard, Map, MessageCircle, ShieldCheck, Trophy, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"

export type NavItem = { to: string; label: string; end: boolean; icon: LucideIcon }

export type NavGroup = { label: string; items: NavItem[] }

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Estudo",
    items: [
      { to: "/dashboard", label: "Dashboard", end: true, icon: LayoutDashboard },
      { to: "/sessions", label: "Sessões", end: false, icon: Clock },
      { to: "/courses", label: "Cursos", end: false, icon: BookOpen },
      { to: "/roadmaps", label: "Roadmaps", end: false, icon: Map },
    ],
  },
  {
    label: "Social",
    items: [
      { to: "/friends", label: "Amigos", end: false, icon: Users },
      { to: "/chat", label: "Chat", end: false, icon: MessageCircle },
      { to: "/ranking", label: "Ranking", end: false, icon: Trophy },
    ],
  },
  {
    label: "Integrações",
    items: [{ to: "/github", label: "GitHub", end: false, icon: GitBranch }],
  },
]

export const ADMIN_GROUP: NavGroup = {
  label: "Administração",
  items: [{ to: "/admin", label: "Admin", end: false, icon: ShieldCheck }],
}

const HABITS_ITEM: NavItem = { to: "/habits", label: "Hábitos", end: false, icon: CalendarCheck }

export function navGroupsFor(user: { role: string; plan: string } | null | undefined) {
  const groups =
    user?.plan === "PRO"
      ? NAV_GROUPS.map((group) =>
          group.label === "Estudo" ? { ...group, items: [...group.items, HABITS_ITEM] } : group,
        )
      : NAV_GROUPS
  return user?.role === "ADMIN" || user?.role === "OWNER" ? [...groups, ADMIN_GROUP] : groups
}

export function isLinkActive(pathname: string, to: string, end: boolean) {
  if (end) return pathname === to
  return pathname === to || pathname.startsWith(`${to}/`)
}
