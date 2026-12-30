import { useRef } from 'react'

import MarketingLayout from '../../components/marketing/MarketingLayout.jsx'
import { useScrollReveal } from '../../components/marketing/useScrollReveal.js'

export default function PeoplePage({ currentUser }) {
  const containerRef = useRef(null)
  useScrollReveal(containerRef, [])

  return (
    <MarketingLayout currentUser={currentUser}>
      <div className="page" ref={containerRef}>
        <article>
          <h1 className="fx">The People Behind the Dream</h1>

          <h2 className="fx">Waqas Qasmi</h2>
          <p className="role fx">Founder &amp; Market Advisor</p>
          <p className="fx">
            Happy Exchange began as Waqas Qasmi&apos;s dream. He believed in the idea and
            continued to believe in it throughout the journey.
          </p>
          <p className="fx">
            His contribution goes far beyond funding. He invested his hard-earned money, time,
            effort, ideas and, most importantly, his confidence in this dream and in me.
          </p>
          <p className="fx">
            There were moments when I felt low, questioned myself or wasn&apos;t sure how to move
            forward. But he never lost hope. His patience, encouragement and confidence gave me the
            strength to keep learning, building and eventually bring this platform to life.
          </p>
          <p className="fx">
            He continuously supports the initiative financially and has guided its direction with
            valuable ideas and marketing insights. His understanding of the market and his advice
            have been an important part of making Happy Exchange work.
          </p>
          <p className="fx">
            As Co-Founder, I want to express my sincere gratitude to him. I invested my skills,
            learning and time into developing this platform; he invested his hard work, earnings,
            hopes and trust in me.
          </p>
          <p className="fx">
            <strong>
              Some contributions cannot be measured in money or titles. His belief in this dream is
              one of them.
            </strong>
          </p>
          <p className="fx">
            Thank you, Waqas, for not giving up on this dream, and for never giving up on me.
          </p>

          <h2 className="fx">Sarah Ahmed</h2>
          <p className="role fx">Co-Founder &amp; Technical Lead</p>
          <p className="fx">
            Sarah developed the Happy Exchange platform, learning and working through its technical
            challenges along the way. She also took responsibility for its marketing and operations,
            turning an idea into a working platform.
          </p>

          <h2 className="fx">Fahad Javed</h2>
          <p className="role fx">Technical Advisor</p>
          <p className="fx">
            Fahad provided valuable technical guidance throughout the development journey, helping
            Sarah understand challenges and find solutions whenever she got stuck.
          </p>

          <h2 className="fx">A Note of Gratitude</h2>
          <p className="fx">
            Happy Exchange has also been supported by family, friends and everyone who has
            encouraged us along the way.
          </p>
          <p className="fx">
            We may have started with a small team, but we hope this dream will bring together
            thousands of people who believe in helping one another.
          </p>
          <p className="fx">
            To everyone who has contributed, supported or believed in us: thank you for being part
            of this journey.
          </p>
        </article>
      </div>
    </MarketingLayout>
  )
}
