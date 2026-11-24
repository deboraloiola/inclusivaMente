export function getAssetUrl(modelPath: string): string {
  const base = (import.meta.env.PUBLIC_ASSETS_BASE_URL ?? '').trim().replace(/\/$/, '');
  const cleanPath = modelPath.replace(/^\//, '');
  return base ? `${base}/${cleanPath}` : `/models/${cleanPath}`;
}
