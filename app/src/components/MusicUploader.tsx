import { useRef } from 'react'

interface Props {
  onSelect: (url: string, name: string) => void
  fileName?: string
}

export function MusicUploader({ onSelect, fileName }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('audio/')) return
    const url = URL.createObjectURL(file)
    onSelect(url, file.name)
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
      className={`music-uploader${fileName ? ' music-uploader--loaded' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <span className="music-uploader-icon">{fileName ? '🎵' : '🎧'}</span>
      <span className="music-uploader-label">
        {fileName ?? 'Add your soundtrack'}
      </span>
      {!fileName && <span className="music-uploader-sub">Any song — MP3, AAC, WAV</span>}
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        onChange={onInputChange}
        style={{ display: 'none' }}
      />
    </div>
  )
}
