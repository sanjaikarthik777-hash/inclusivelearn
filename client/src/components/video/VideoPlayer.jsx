import { useRef, useState, useEffect, useCallback } from 'react'

function formatTime(s) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60).toString().padStart(2, '0')
  return `${m}:${sec}`
}

export default function VideoPlayer({ videoUrl, subtitles = [], onSubtitleChange, subtitlesEnabled = true }) {
  const videoRef = useRef(null)
  const containerRef = useRef(null)
  const progressBarRef = useRef(null)

  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [currentSubtitle, setCurrentSubtitle] = useState(null)
  const [isDragging, setIsDragging] = useState(false)

  // Sync subtitles
  useEffect(() => {
    if (!subtitles.length || !subtitlesEnabled) { setCurrentSubtitle(null); return }
    const active = subtitles.find(s => currentTime >= s.startTime && currentTime <= s.endTime)
    if (active?.text !== currentSubtitle?.text) {
      setCurrentSubtitle(active || null)
      if (active && onSubtitleChange) onSubtitleChange(active)
    }
  }, [currentTime, subtitles, subtitlesEnabled])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const v = videoRef.current
      if (!v) return
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); v.paused ? v.play() : v.pause() }
      if (e.key === 'ArrowRight') v.currentTime = Math.min(v.currentTime + 10, v.duration)
      if (e.key === 'ArrowLeft')  v.currentTime = Math.max(v.currentTime - 10, 0)
      if (e.key === 'ArrowUp')   { v.volume = Math.min(v.volume + 0.1, 1); setVolume(v.volume) }
      if (e.key === 'ArrowDown') { v.volume = Math.max(v.volume - 0.1, 0); setVolume(v.volume) }
      if (e.key === 'm') { v.muted = !v.muted; setMuted(v.muted) }
      if (e.key === 'f') { document.fullscreenElement ? document.exitFullscreen() : containerRef.current?.requestFullscreen() }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    v.paused ? v.play() : v.pause()
  }

  const handleProgress = useCallback((e) => {
    const bar = progressBarRef.current
    if (!bar) return
    const rect = bar.getBoundingClientRect()
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    if (videoRef.current) videoRef.current.currentTime = pct * duration
  }, [duration])

  const pct = duration ? (currentTime / duration) * 100 : 0

  return (
    <div className="video-main-container" ref={containerRef}>
      <video
        ref={videoRef}
        src={videoUrl}
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={() => { const v = videoRef.current; if (v) setCurrentTime(v.currentTime) }}
        onLoadedMetadata={() => { if (videoRef.current) setDuration(videoRef.current.duration) }}
        onProgress={() => {
          const v = videoRef.current
          if (v?.buffered.length) setBuffered((v.buffered.end(0) / v.duration) * 100)
        }}
        style={{ cursor: 'pointer' }}
      />

      {/* Subtitle Overlay */}
      {subtitlesEnabled && (
        <div className="subtitle-overlay">
          <div className="subtitle-text-inner" style={{ opacity: currentSubtitle ? 1 : 0 }}>
            {currentSubtitle?.text || ''}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="video-controls">
        {/* Progress Bar */}
        <div
          ref={progressBarRef}
          className="video-progress-bar"
          onClick={handleProgress}
          onMouseDown={() => setIsDragging(true)}
          style={{ cursor: 'pointer' }}
        >
          <div className="video-buffered" style={{ width: `${buffered}%` }}></div>
          <div className="video-progress-fill" style={{ width: `${pct}%` }}></div>
        </div>

        {/* Controls Row */}
        <div className="controls-row">
          <div className="controls-left">
            <button className="ctrl-btn" onClick={togglePlay} title="Play/Pause (Space)">
              <i className={`bi bi-${playing ? 'pause-fill' : 'play-fill'}`}></i>
            </button>
            <button className="ctrl-btn" onClick={() => { if (videoRef.current) videoRef.current.currentTime -= 10 }} title="Back 10s">
              <i className="bi bi-skip-backward-fill"></i>
            </button>
            <button className="ctrl-btn" onClick={() => { if (videoRef.current) videoRef.current.currentTime += 10 }} title="Forward 10s">
              <i className="bi bi-skip-forward-fill"></i>
            </button>
            <button className="ctrl-btn" onClick={() => { if (videoRef.current) { videoRef.current.muted = !muted; setMuted(!muted) } }} title="Mute (M)">
              <i className={`bi bi-volume-${muted || volume === 0 ? 'mute' : 'up'}-fill`}></i>
            </button>
            <input
              type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume}
              className="volume-slider"
              onChange={e => {
                const v = parseFloat(e.target.value)
                setVolume(v)
                if (videoRef.current) videoRef.current.volume = v
                setMuted(v === 0)
              }}
            />
            <span className="time-display">{formatTime(currentTime)} / {formatTime(duration)}</span>
          </div>
          <div className="controls-right">
            <select
              className="speed-select"
              value={speed}
              onChange={e => {
                const v = parseFloat(e.target.value)
                setSpeed(v)
                if (videoRef.current) videoRef.current.playbackRate = v
              }}
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => <option key={s} value={s}>{s}x</option>)}
            </select>
            <button className="ctrl-btn" onClick={() => {
              document.fullscreenElement ? document.exitFullscreen() : containerRef.current?.requestFullscreen()
            }} title="Fullscreen (F)">
              <i className="bi bi-fullscreen"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
