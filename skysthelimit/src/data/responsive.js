// Smaller (600px) versions of the planner covers, used on phones.
// For an image like "merlot-2027.webp" the small one is "merlot-2027-sm.webp" in src/assets.
const small = import.meta.glob("../assets/*-sm.webp", { eager: true, import: "default" });
const byName = Object.fromEntries(
  Object.entries(small).map(([path, url]) => [path.split("/").pop().replace(/-sm\.webp$/, ""), url])
);

function smallFor(url) {
  const file = String(url || "").split("/").pop().split("?")[0].replace(/\.webp$/, "");
  // built files have a hash at the end: "merlot-2027-DcCZDmRt"
  return byName[file] || byName[file.replace(/-[A-Za-z0-9_-]{8}$/, "")];
}

/** srcSet for a cover image, or undefined when there is no small version. */
export function coverSrcSet(url) {
  const sm = smallFor(url);
  return sm ? `${sm} 600w, ${url} 1080w` : undefined;
}
