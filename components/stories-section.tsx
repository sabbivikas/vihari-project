import { StoryCards } from "./story-cards"

export function StoriesSection() {
  return (
    <section className="w-full bg-amber-900/10 backdrop-blur-sm py-8 sm:py-12 px-3 sm:px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-center font-cormorant text-2xl sm:text-3xl md:text-4xl italic text-amber-800 mb-6 sm:mb-8">
          Stories from This Stop
        </h2>

        <div className="bg-[url('/pinboard-texture.jpg')] bg-cover p-4 sm:p-6 md:p-8 rounded-sm shadow-lg">
          <StoryCards />
        </div>
      </div>
    </section>
  )
}
