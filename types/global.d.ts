interface Window {
  YT: any
  onYouTubeIframeAPIReady: () => void
  storyActions?: {
    loadStories: () => Promise<void>
    addNewStory: (story: import("@/lib/story-service").Story) => void
  }
}
