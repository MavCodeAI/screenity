// Only expose completed video exports attributed to this extension.
export function localVideoLibrary(items, extensionId) {
  if (!extensionId || !Array.isArray(items)) return [];
  return items.filter(item => item.byExtensionId === extensionId &&
    item.state === "complete" && item.exists === true &&
    /\.(mp4|webm|gif)$/i.test(item.filename || "") &&
    Number.isInteger(item.id))
    .sort((a,b) => String(b.endTime || b.startTime).localeCompare(String(a.endTime || a.startTime)))
    .slice(0, 100)
    .map(item => ({
      id: item.id,
      name: item.filename.split(/[\\/]/).pop(),
      bytes: Math.max(0, Number(item.fileSize) || 0),
      time: item.endTime || item.startTime || ""
    }));
}
