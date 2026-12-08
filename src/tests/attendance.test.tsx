import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { classesCanSkip, classesNeeded, riskLevel } from '../utils/attendance'

describe('classesCanSkip', () => {
  it('returns 0 when attendance is exactly 75%', () => {
    expect(classesCanSkip(15, 20, 75)).toBe(0)
    expect(classesCanSkip(3, 4)).toBe(0)
  })

  it('computes skippable classes when comfortably above minPercent', () => {
    expect(classesCanSkip(18, 20, 75)).toBe(4)
    expect(classesCanSkip(16, 20, 75)).toBe(1)
  })

  it('handles edge cases: zero total, attended > total, and negative numbers', () => {
    expect(classesCanSkip(0, 0, 75)).toBe(0)
    expect(classesCanSkip(12, 10, 75)).toBe(3)
    expect(classesCanSkip(-5, 10, 75)).toBe(0)
    expect(classesCanSkip(5, -10, 75)).toBe(0)
  })
})

describe('classesNeeded', () => {
  it('returns 0 when attendance is exactly 75% or higher', () => {
    expect(classesNeeded(15, 20, 75)).toBe(0)
    expect(classesNeeded(18, 20, 75)).toBe(0)
  })

  it('computes consecutive classes needed when below minPercent', () => {
    expect(classesNeeded(14, 20, 75)).toBe(4)
    expect(classesNeeded(15, 22, 75)).toBe(6)
  })

  it('handles edge cases: zero total, attended > total, and negative numbers', () => {
    expect(classesNeeded(0, 0, 75)).toBe(0)
    expect(classesNeeded(15, 10, 75)).toBe(0)
    expect(classesNeeded(-2, 10, 75)).toBe(30)
    expect(classesNeeded(5, -10, 75)).toBe(0)
  })
})

describe('riskLevel', () => {
  it('classifies >= 80 as safe, 75 to 79.99 as warning, and < 75 as danger', () => {
    expect(riskLevel(80)).toBe('safe')
    expect(riskLevel(92.5)).toBe('safe')
    expect(riskLevel(79.99)).toBe('warning')
    expect(riskLevel(75)).toBe('warning')
    expect(riskLevel(74.99)).toBe('danger')
    expect(riskLevel(0)).toBe('danger')
    expect(riskLevel(-10)).toBe('danger')
  })
})

describe('Attendance page interactions and validation', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('shows field validation errors for add and edit subject forms and updates minimum %', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/attendance']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getAllByText('Safe').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/You can skip \d+ more class/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Attend the next \d+ class/i).length).toBeGreaterThan(0)

    // Test Add Subject validation: empty name & attended > total
    await user.clear(screen.getByLabelText('Subject name'))
    await user.clear(screen.getByLabelText('Attended classes'))
    await user.type(screen.getByLabelText('Attended classes'), '15')
    await user.clear(screen.getByLabelText('Total classes'))
    await user.type(screen.getByLabelText('Total classes'), '10')
    await user.click(screen.getByRole('button', { name: /Add Subject/i }))

    expect(screen.getByText('Subject name is required.')).toBeInTheDocument()
    expect(screen.getByText('Attended classes cannot exceed total classes.')).toBeInTheDocument()

    // Test negative numbers validation
    await user.clear(screen.getByLabelText('Attended classes'))
    await user.type(screen.getByLabelText('Attended classes'), '-1')
    await user.click(screen.getByRole('button', { name: /Add Subject/i }))
    expect(screen.getByText('Attended classes cannot be negative.')).toBeInTheDocument()

    // Test Edit Subject validation
    await user.click(screen.getByRole('button', { name: /Edit Data Structures & Algorithms/i }))
    const editName = screen.getByLabelText('Subject Name')
    await user.clear(editName)
    await user.click(screen.getByRole('button', { name: /Save Changes/i }))
    expect(screen.getAllByText('Subject name is required.')).toHaveLength(2)

    // Cancel edit and test Minimum % setting range validation
    await user.click(screen.getByRole('button', { name: /^Cancel$/i }))
    const minInput = screen.getByLabelText(/Minimum %/i)
    await user.clear(minInput)
    await user.type(minInput, '40')
    expect(screen.getByText('Minimum percentage must be between 50 and 100.')).toBeInTheDocument()

    await user.clear(minInput)
    await user.type(minInput, '80')
    expect(
      screen.queryByText('Minimum percentage must be between 50 and 100.'),
    ).not.toBeInTheDocument()
    expect(screen.getByText(/stay above 80%/i)).toBeInTheDocument()
  })
})
