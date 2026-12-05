import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react'

const AudioPlayerContext = createContext(null)

const VOLUME_KEY = 'media-portal-volume'

/**
 * Глобальный аудиоплеер.
 * Живёт выше роутера, поэтому музыка продолжает играть при переходе
 * между страницами (трек не перезапускается).
 */
export function AudioPlayerProvider({ children }) {
  const audioRef = useRef(null)

  const [queue, setQueue] = useState([])          // список треков
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [volume, setVolumeState] = useState(() => {
    const saved = parseFloat(localStorage.getItem(VOLUME_KEY))
    return Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 1
  })
  const [muted, setMuted] = useState(false)

  // Актуальные значения для обработчиков событий без stale closure
  const queueRef = useRef(queue)
  const indexRef = useRef(currentIndex)
  useEffect(() => { queueRef.current = queue }, [queue])
  useEffect(() => { indexRef.current = currentIndex }, [currentIndex])

  const currentTrack = currentIndex >= 0 ? queue[currentIndex] : null

  /** Ленивое создание единственного <audio> */
  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio()
      audio.preload = 'metadata'
      audioRef.current = audio
    }
    return audioRef.current
  }, [])

  /** Воспроизвести трек по индексу в очереди */
  const playIndex = useCallback(
    (index, shouldPlay = true) => {
      const list = queueRef.current
      if (index < 0 || index >= list.length) return
      const audio = getAudio()
      audio.src = list[index].file_url
      audio.currentTime = 0
      setCurrentIndex(index)
      setCurrentTime(0)
      setDuration(0)
      if (shouldPlay) {
        setLoading(true)
        audio
          .play()
          .catch(() => setIsPlaying(false))
          .finally(() => setLoading(false))
      }
    },
    [getAudio]
  )

  const playIndexRef = useRef(playIndex)
  useEffect(() => { playIndexRef.current = playIndex }, [playIndex])

  /** Play/Pause текущего трека */
  const toggle = useCallback(() => {
    const audio = getAudio()
    if (!audio.src) return
    if (audio.paused) {
      setLoading(true)
      audio.play().catch(() => setIsPlaying(false)).finally(() => setLoading(false))
    } else {
      audio.pause()
    }
  }, [getAudio])

  /** Включить трек (и очередь) или переключить, если он уже активен */
  const playTrack = useCallback(
    (item, list = []) => {
      const newQueue = Array.isArray(list) && list.length ? list : [item]
      const idx = newQueue.findIndex((x) => x.id === item.id)
      const target = idx >= 0 ? idx : 0

      // Тот же трек уже выбран — просто переключаем воспроизведение
      if (
        indexRef.current === target &&
        queueRef.current[target]?.id === item.id &&
        getAudio().src
      ) {
        toggle()
        return
      }

      setQueue(newQueue)
      queueRef.current = newQueue
      playIndexRef.current(target)
    },
    [getAudio, toggle]
  )

  const next = useCallback(() => {
    const list = queueRef.current
    const i = indexRef.current
    if (!list.length) return
    const nextIndex = (i + 1) % list.length
    playIndexRef.current(nextIndex)
  }, [])

  const prev = useCallback(() => {
    const list = queueRef.current
    const i = indexRef.current
    if (!list.length) return
    // Если трек проигран больше 3 сек — вернуться в начало
    const audio = getAudio()
    if (audio.currentTime > 3) {
      audio.currentTime = 0
      setCurrentTime(0)
      return
    }
    const prevIndex = (i - 1 + list.length) % list.length
    playIndexRef.current(prevIndex)
  }, [getAudio])

  const seek = useCallback((time) => {
    const audio = getAudio()
    if (!audio.src) return
    audio.currentTime = time
    setCurrentTime(time)
  }, [getAudio])

  const setVolume = useCallback((value) => {
    const v = Math.min(1, Math.max(0, value))
    setVolumeState(v)
    setMuted(v === 0)
    localStorage.setItem(VOLUME_KEY, String(v))
  }, [])

  const toggleMute = useCallback(() => setMuted((m) => !m), [])

  /** Полностью остановить и убрать мини-плеер */
  const close = useCallback(() => {
    const audio = getAudio()
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    setQueue([])
    setCurrentIndex(-1)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setLoading(false)
  }, [getAudio])

  // Подписка на события аудио (один раз)
  useEffect(() => {
    const audio = getAudio()

    const onTime = () => setCurrentTime(audio.currentTime || 0)
    const onLoaded = () => setDuration(audio.duration || 0)
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onWaiting = () => setLoading(true)
    const onPlaying = () => setLoading(false)
    const onEnded = () => {
      const list = queueRef.current
      const i = indexRef.current
      if (i >= 0 && i < list.length - 1) {
        playIndexRef.current(i + 1)
      } else {
        setIsPlaying(false)
        setCurrentTime(0)
      }
    }

    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onLoaded)
    audio.addEventListener('durationchange', onLoaded)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onLoaded)
      audio.removeEventListener('durationchange', onLoaded)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('ended', onEnded)
      audio.pause()
    }
  }, [getAudio])

  // Синхронизация громкости/звука
  useEffect(() => {
    const audio = getAudio()
    audio.volume = volume
    audio.muted = muted
  }, [volume, muted, getAudio])

  const value = {
    queue,
    currentTrack,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    loading,
    playTrack,
    toggle,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    close,
    hasTrack: Boolean(currentTrack),
  }

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
    </AudioPlayerContext.Provider>
  )
}

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext)
  if (!ctx) throw new Error('useAudioPlayer must be used within AudioPlayerProvider')
  return ctx
}
