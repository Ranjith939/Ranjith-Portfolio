import { About } from './About'
import { Contact } from './Contact'
import { Hero } from './Hero'
import { SystemSection } from './SystemSection'
import { Work } from './Work'

/** The home story: 00 hero → 01–08 project chapters → 09 the system → 10 about → 11 contact. */
export function Home({ ready }: { ready: boolean }) {
  return (
    <>
      <Hero ready={ready} />
      <Work />
      <SystemSection />
      <About />
      <Contact />
    </>
  )
}
