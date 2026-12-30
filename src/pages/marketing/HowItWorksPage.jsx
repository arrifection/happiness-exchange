import { useRef } from 'react'
import { Link } from 'react-router-dom'

import MarketingLayout from '../../components/marketing/MarketingLayout.jsx'
import {
  StepAccountDrawing,
  StepBrowseDrawing,
  StepConnectDrawing,
  StepRequestDrawing,
  StepWaitDrawing,
} from '../../components/marketing/MarketingIcons.jsx'
import { useScrollReveal } from '../../components/marketing/useScrollReveal.js'

const STEPS = [
  {
    step: 'Step 1',
    title: 'Create an account',
    Icon: StepAccountDrawing,
  },
  {
    step: 'Step 2',
    title: 'Browse items, or post something to give',
    Icon: StepBrowseDrawing,
  },
  {
    step: 'Step 3',
    title: 'Submit a request for an item you need',
    Icon: StepRequestDrawing,
  },
  {
    step: 'Step 4',
    title: 'Wait for the other member to accept',
    Icon: StepWaitDrawing,
  },
  {
    step: 'Step 5',
    title: 'Our team connects you and helps arrange the handover',
    Icon: StepConnectDrawing,
  },
]

export default function HowItWorksPage({ currentUser }) {
  const containerRef = useRef(null)
  useScrollReveal(containerRef, [])

  return (
    <MarketingLayout currentUser={currentUser}>
      <div className="page" ref={containerRef}>
        <h1 className="fx">How It Works</h1>
        <p className="lead fx">Five simple steps.</p>

        <ol className="howfull">
          {STEPS.map(({ step, title, Icon }) => (
            <li key={step} className="fx">
              <Icon />
              <div>
                <b>{step}</b>
                <h2>{title}</h2>
              </div>
            </li>
          ))}
        </ol>

        <Link className="btn fx" to="/signup">
          Create an account
        </Link>
      </div>
    </MarketingLayout>
  )
}
