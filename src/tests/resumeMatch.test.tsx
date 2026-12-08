import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'
import {
  MAX_RESUME_MATCH_CHARS,
  extractKeywords,
  matchResume,
} from '../utils/resumeMatch'

describe('extractKeywords', () => {
  it('returns empty array for empty or whitespace input', () => {
    expect(extractKeywords('')).toEqual([])
    expect(extractKeywords('   \n\t  ')).toEqual([])
  })

  it('extracts tech and soft skills without false substring matches', () => {
    const text =
      'Built web apps with React, TypeScript, JavaScript, Node.js, C++, CI/CD, PostgreSQL, and strong Communication and Problem Solving.'

    const keywords = extractKeywords(text)
    expect(keywords).toContain('React')
    expect(keywords).toContain('TypeScript')
    expect(keywords).toContain('JavaScript')
    expect(keywords).toContain('Node.js')
    expect(keywords).toContain('C++')
    expect(keywords).toContain('CI/CD')
    expect(keywords).toContain('PostgreSQL')
    expect(keywords).toContain('Communication')
    expect(keywords).toContain('Problem Solving')
    expect(keywords).not.toContain('Java')
  })

  it('enforces the 10,000 character cap cleanly', () => {
    const padding = 'a'.repeat(MAX_RESUME_MATCH_CHARS + 50)
    const keywords = extractKeywords(`${padding} React`)
    expect(keywords).toEqual([])
  })
})

describe('matchResume', () => {
  it('handles empty resume or empty job description safely', () => {
    expect(matchResume('', '')).toEqual({
      matchPercentage: 0,
      matchedKeywords: [],
      missingKeywords: [],
      resumeKeywords: [],
      jdKeywords: [],
    })

    const onlyJd = matchResume('', 'Looking for React, TypeScript, and Communication.')
    expect(onlyJd.matchPercentage).toBe(0)
    expect(onlyJd.matchedKeywords).toEqual([])
    expect(onlyJd.missingKeywords).toEqual(['TypeScript', 'React', 'Communication'])
  })

  it('computes matchPercentage, matchedKeywords, and missingKeywords accurately', () => {
    const resume = 'Experienced in React, TypeScript, Git, and Teamwork.'
    const jd = 'Requires React, TypeScript, Docker, and Communication.'

    const result = matchResume(resume, jd)
    expect(result.matchPercentage).toBe(50)
    expect(result.matchedKeywords).toEqual(['TypeScript', 'React'])
    expect(result.missingKeywords).toEqual(['Docker', 'Communication'])
  })
})

describe('ResumeMatcher page UI', () => {
  it('renders two 10,000-char textareas, handles empty input, and displays live match results', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/resume-matcher']}>
        <App />
      </MemoryRouter>,
    )

    const resumeArea = screen.getByLabelText(/Your Resume Text/i)
    const jdArea = screen.getByLabelText(/Job Description/i)

    expect(resumeArea).toHaveAttribute('maxLength', String(MAX_RESUME_MATCH_CHARS))
    expect(jdArea).toHaveAttribute('maxLength', String(MAX_RESUME_MATCH_CHARS))
    expect(screen.getByText(/runs 100% locally in your browser/i)).toBeInTheDocument()
    expect(screen.getByText(/Paste your resume and a job description above/i)).toBeInTheDocument()

    await user.type(resumeArea, 'React, TypeScript, Communication')
    await user.type(jdArea, 'React, TypeScript, Docker, AWS')

    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText(/Matched Keywords \(2\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Missing Keywords \(2\)/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Clear$/i }))
    expect(resumeArea).toHaveValue('')
    expect(jdArea).toHaveValue('')
    expect(screen.getByText(/Paste your resume and a job description above/i)).toBeInTheDocument()
  })
})
