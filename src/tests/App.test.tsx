import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { STORAGE_KEY } from '../hooks/useCampusData'

describe('CampusMate App', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the Dashboard with matching Navbar score, Today Focus alerts, and navigates across pages', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Unified Student Dashboard/i })).toBeInTheDocument()
    expect(screen.getByText(/^Student Health Score$/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Today's Focus/i })).toBeInTheDocument()

    // Navbar score badge and Dashboard score use the same calculation
    const navBadge = screen.getByLabelText(/Student Health Score \d+ out of 100/i)
    const match = navBadge.textContent?.match(/(\d+)\/100/)
    expect(match).not.toBeNull()
    const scoreText = match![1]
    expect(screen.getAllByText(scoreText).length).toBeGreaterThanOrEqual(1)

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

  it('shows friendly empty state when no data exists and positive message when there are no alerts', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        subjects: [],
        tasks: [],
        skills: [],
        applications: [],
      }),
    )

    const { unmount } = render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Welcome to CampusMate/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Load Sample Data/i })).toBeInTheDocument()
    unmount()

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        subjects: [
          {
            id: 's1',
            code: 'CS301',
            name: 'DSA',
            attended: 18,
            total: 20,
            targetPercentage: 75,
            credits: 4,
          },
        ],
        tasks: [
          {
            id: 't1',
            title: 'Completed task',
            subject: 'DSA',
            dueDate: '2099-01-01',
            priority: 'medium',
            status: 'done',
            effortHours: 2,
            weightage: 5,
            category: 'revision',
          },
        ],
        skills: [
          {
            id: 'sk1',
            name: 'DSA',
            category: 'DSA',
            currentLevel: 5,
            targetLevel: 5,
            weight: 5,
          },
        ],
        applications: [],
      }),
    )

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText(/You're on track!/i)).toBeInTheDocument()
  })
})
