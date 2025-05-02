// Type definitions for YouTube Player API
interface Window {
  onYouTubeIframeAPIReady?: () => void
  YT?: {
    Player: typeof YT.Player
    PlayerState: {
      UNSTARTED: number
      ENDED: number
      PLAYING: number
      PAUSED: number
      BUFFERING: number
      CUED: number
    }
  }
}

declare namespace YT {
  class Player {
    constructor(
      elementId: string,
      options: {
        height?: string | number
        width?: string | number
        videoId?: string
        playerVars?: {
          autoplay?: 0 | 1
          controls?: 0 | 1
          disablekb?: 0 | 1
          fs?: 0 | 1
          iv_load_policy?: 1 | 3
          modestbranding?: 0 | 1
          playsinline?: 0 | 1
          rel?: 0 | 1
          showinfo?: 0 | 1
          start?: number
          end?: number
        }
        events?: {
          onReady?: (event: { target: Player }) => void
          onStateChange?: (event: { data: number; target: Player }) => void
          onPlaybackQualityChange?: (event: { data: string; target: Player }) => void
          onPlaybackRateChange?: (event: { data: number; target: Player }) => void
          onError?: (event: { data: number; target: Player }) => void
          onApiChange?: (event: { target: Player }) => void
        }
      },
    )
    playVideo(): void
    pauseVideo(): void
    stopVideo(): void
    seekTo(seconds: number, allowSeekAhead?: boolean): void
    clearVideo(): void
    nextVideo(): void
    previousVideo(): void
    playVideoAt(index: number): void
    mute(): void
    unMute(): void
    isMuted(): boolean
    setVolume(volume: number): void
    getVolume(): number
    setSize(width: number, height: number): object
    getPlaybackRate(): number
    setPlaybackRate(suggestedRate: number): void
    getAvailablePlaybackRates(): number[]
    setLoop(loopPlaylists: boolean): void
    setShuffle(shufflePlaylist: boolean): void
    getVideoLoadedFraction(): number
    getPlayerState(): number
    getCurrentTime(): number
    getPlaybackQuality(): string
    setPlaybackQuality(suggestedQuality: string): void
    getAvailableQualityLevels(): string[]
    getDuration(): number
    getVideoUrl(): string
    getVideoEmbedCode(): string
    getOptions(): string[]
    getOption(option: string): any
    destroy(): void
    addEventListener(event: string, listener: (event: any) => void): void
    removeEventListener(event: string, listener: (event: any) => void): void
  }

  const PlayerState: {
    UNSTARTED: number
    ENDED: number
    PLAYING: number
    PAUSED: number
    BUFFERING: number
    CUED: number
  }
}
