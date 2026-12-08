import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'

describe('CampusMate App', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the Dashboard with Student Health Score and navigates across pages', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Unified Student Dashboard/i })).toBeInTheDocument()
    expect(screen.getByText(/^Student Health Score$/i)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /^Attendance$/i }))
    expect(
      screen.getByRole('heading', { name: /Attendance Risk Predictor/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /^Planner$/i }))
    expect(
      screen.getByRole('heading', { name: /Study & Deadline Planner/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /^Placement$/i }))
    expect(
      screen.getByRole('heading', { name: /Placement Readiness Tracker/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /Resume Matcher/i }))
    expect(screen.getByRole('heading', { name: /Resume Matcher/i })).toBeInTheDocument()
  })
})
