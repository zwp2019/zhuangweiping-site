// The web build uses normal URLs. The single-file edition embeds the same
// resources in inert script elements so it can also run from file://.
const urls = new Map();
export function caseAsset(path) {
  const key = path.split('?')[0];
  if (urls.has(key)) return urls.get(key);
  const embedded = document.getElementById(key);
  if (!embedded) return path;
  const bytes = Uint8Array.fromBase64
    ? Uint8Array.fromBase64(embedded.textContent)
    : Uint8Array.from(atob(embedded.textContent), c => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], {type: embedded.type}));
  embedded.remove();
  urls.set(key, url);
  return url;
}
