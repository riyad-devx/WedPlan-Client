export function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.split("@")[0]?.trim() || ""

  if (!source) {
    return "W"
  }

  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
