import qrcode from 'qrcode-generator'

/** A real, scannable code. Always dark on white, whatever the theme. */
export function QrImage({ value, label }: { value: string; label: string }) {
  const code = qrcode(0, 'M')
  code.addData(value)
  code.make()
  const size = code.getModuleCount()
  let path = ''
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`
  return (
    <svg role="img" aria-label={label} viewBox={`-3 -3 ${size + 6} ${size + 6}`} className="size-56 rounded-2xl bg-[#fff]" shapeRendering="crispEdges">
      <path d={path} fill="#0c1f1c" />
    </svg>
  )
}
