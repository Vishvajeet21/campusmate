import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { STORAGE_KEY } from '../hooks/useCampusData'

describe('Accessibility and empty states', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('provides a skip to content link and keyboard navigation in the mobile menu', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    const skipLink = screen.getByRole('link', { name: /Skip to content/i })
    expect(skipLink).toHaveAttribute('href', '#main-content')

    const toggleButton = screen.getByRole('button', { name: /Toggle navigation menu/i })
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggleButton)
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

    const mobileNav = screen.getByRole('navigation', { name: /Mobile navigation/i })
    const firstMobileLink = within(mobileNav).getByRole('link', { name: /Dashboard/i })
    const secondMobileLink = within(mobileNav).getByRole('link', { name: /Attendance/i })

    expect(firstMobileLink).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(secondMobileLink).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(firstMobileLink).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('navigation', { name: /Mobile navigation/i })).not.toBeInTheDocument()
    expect(toggleButton).toHaveFocus()
  })

  it('renders empty states on Attendance, Planner, and Placement when lists are empty', async () => {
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
      <MemoryRouter initialEntries={['/attendance']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText(/No subjects tracked yet/i)).toBeInTheDocument()
    unmount()

    const plannerRender = render(
      <MemoryRouter initialEntries={['/planner']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText(/No study tasks yet/i)).toBeInTheDocument()
    plannerRender.unmount()

    render(
      <MemoryRouter initialEntries={['/placement']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText(/No skills added yet/i)).toBeInTheDocument()
    expect(screen.getByText(/No applications tracked yet/i)).toBeInTheDocument()
  })
})
