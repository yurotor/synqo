import { useRef } from 'react'

interface Props {
  onSelect: (url: string) => void
}

export function VideoUploader({ onSelect }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('video/')) return
    const url = URL.createObjectURL(file)
    onSelect(url)
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div
      className="uploader"
      onClick={() => inputRef.current?.click()}
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <div className="uploader-icon">🎬</div>
      <p className="uploader-title">Drop a video or tap to pick one</p>
      <p className="uploader-sub">Any short clip with movement. Under 30s works best.</p>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        onChange={onInputChange}
        style={{ display: 'none' }}
      />
    </div>
  )
}
