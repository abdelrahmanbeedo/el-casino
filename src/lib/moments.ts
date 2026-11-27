export async function mountMoments() {
  if (!document.querySelector('[data-moment]')) return
  const url = `${window.location.origin}/assets/moments/moments.js`
  // Keep Vite's import analysis out of the public/ kit copy; the browser loads it as a plain ES module.
  const load = new Function('u', 'return import(u)') as (u: string) => Promise<{ mountAll: (root: Document) => Promise<unknown> }>
  const mod = await load(url)
  await mod.mountAll(document)
}
