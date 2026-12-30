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
            Happy Exchange was originally Waqas Qasmi’s idea. He believed in the concept and took
            the initiative to make it happen.
          </p>
          <p className="fx">
            He has supported the platform with his time, financial resources and ideas. His
            encouragement and marketing guidance have also helped us along the way.
          </p>
          <p className="fx">
            His continued support has been an important part of Happy Exchange’s journey, and he
            remains committed to seeing it grow.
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
