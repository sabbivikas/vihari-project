// Convert hex color to RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  // Remove # if present
  hex = hex.replace(/^#/, "")

  // Parse hex values
  const bigint = Number.parseInt(hex, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255

  return { r, g, b }
}

// Convert RGB to hex
export function rgbToHex(r: number, g: number, b: number): string {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)
}

// Interpolate between two colors
export function interpolateColor(color1: string, color2: string, factor: number): string {
  // Ensure factor is between 0 and 1
  factor = Math.max(0, Math.min(1, factor))

  // Convert hex colors to RGB
  const c1 = hexToRgb(color1)
  const c2 = hexToRgb(color2)

  // Interpolate each RGB component
  const r = Math.round(c1.r + factor * (c2.r - c1.r))
  const g = Math.round(c1.g + factor * (c2.g - c1.g))
  const b = Math.round(c1.b + factor * (c2.b - c1.b))

  // Convert back to hex
  return rgbToHex(r, g, b)
}

// Interpolate between two rgba colors
export function interpolateRgba(color1: string, color2: string, factor: number): string {
  // Parse rgba values
  const parseRgba = (rgba: string) => {
    const match = rgba.match(/rgba?$$(\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?$$/)
    if (!match) return { r: 0, g: 0, b: 0, a: 1 }
    return {
      r: Number.parseInt(match[1], 10),
      g: Number.parseInt(match[2], 10),
      b: Number.parseInt(match[3], 10),
      a: match[4] ? Number.parseFloat(match[4]) : 1,
    }
  }

  // Ensure factor is between 0 and 1
  factor = Math.max(0, Math.min(1, factor))

  // Parse colors
  const c1 = parseRgba(color1)
  const c2 = parseRgba(color2)

  // Interpolate each component
  const r = Math.round(c1.r + factor * (c2.r - c1.r))
  const g = Math.round(c1.g + factor * (c2.g - c1.g))
  const b = Math.round(c1.b + factor * (c2.b - c1.b))
  const a = c1.a + factor * (c2.a - c1.a)

  // Return new rgba color
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`
}
