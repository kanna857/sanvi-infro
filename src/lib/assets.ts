/**
 * Resolves public-folder asset paths safely across both localhost (`BASE_URL = '/'`)
 * and subpath deployments such as GitHub Pages (`BASE_URL = '/sanvi-infro/'`).
 */
export function assetUrl(path: string): string {
  if (!path) return path
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  const normalized = path.startsWith('/') ? path.slice(1) : path
  return `${import.meta.env.BASE_URL}${normalized}`
}
