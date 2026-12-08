export const MAX_CODE_LENGTH = 20
export const MAX_NAME_LENGTH = 100
export const MAX_TITLE_LENGTH = 120
export const MAX_SUBJECT_LENGTH = 80
export const MAX_COMPANY_LENGTH = 80
export const MAX_ROLE_LENGTH = 80
export const MAX_CLASSES_COUNT = 1000
export const MAX_EFFORT_HOURS = 200

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength)
}

export function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return false

  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}
