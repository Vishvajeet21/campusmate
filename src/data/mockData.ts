import type {
  CampusState,
  PlacementApplication,
  PlacementSkill,
  StudyTask,
  SubjectAttendance,
} from '../types'

export function getTodayDateString(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDaysToIsoDate(isoDate: string, offsetDays: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return isoDate
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, day + offsetDays))
  const y = utc.getUTCFullYear()
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0')
  const d = String(utc.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const INITIAL_SUBJECTS: SubjectAttendance[] = [
  {
    id: 'sub-1',
    code: 'CS301',
    name: 'Data Structures & Algorithms',
    attended: 26,
    total: 30,
    targetPercentage: 75,
    credits: 4,
  },
  {
    id: 'sub-2',
    code: 'CS302',
    name: 'Operating Systems',
    attended: 18,
    total: 25,
    targetPercentage: 75,
    credits: 4,
  },
  {
    id: 'sub-3',
    code: 'CS303',
    name: 'Database Management Systems',
    attended: 21,
    total: 27,
    targetPercentage: 75,
    credits: 3,
  },
  {
    id: 'sub-4',
    code: 'CS304',
    name: 'Computer Networks',
    attended: 15,
    total: 22,
    targetPercentage: 75,
    credits: 3,
  },
  {
    id: 'sub-5',
    code: 'HS301',
    name: 'Engineering Economics',
    attended: 17,
    total: 20,
    targetPercentage: 75,
    credits: 2,
  },
]

export function buildInitialTasks(today = getTodayDateString()): StudyTask[] {
  return [
    {
      id: 'task-1',
      title: 'Solve Dynamic Programming Sheet (15 problems)',
      subject: 'DSA & Placements',
      dueDate: addDaysToIsoDate(today, 2),
      priority: 'high',
      status: 'in-progress',
      effortHours: 4,
      weightage: 9,
      category: 'revision',
    },
    {
      id: 'task-2',
      title: 'Submit OS Deadlock & Scheduling Lab Report',
      subject: 'Operating Systems',
      dueDate: addDaysToIsoDate(today, 1),
      priority: 'high',
      status: 'todo',
      effortHours: 2.5,
      weightage: 8,
      category: 'assignment',
    },
    {
      id: 'task-3',
      title: 'Normalize BCNF Schema for Term Project',
      subject: 'Database Management Systems',
      dueDate: addDaysToIsoDate(today, 4),
      priority: 'medium',
      status: 'done',
      effortHours: 3,
      weightage: 6,
      category: 'project',
    },
    {
      id: 'task-4',
      title: 'Revise TCP Congestion Control & Routing',
      subject: 'Computer Networks',
      dueDate: addDaysToIsoDate(today, 5),
      priority: 'medium',
      status: 'todo',
      effortHours: 2,
      weightage: 7,
      category: 'exam',
    },
    {
      id: 'task-5',
      title: 'Complete CampusMate Demo Deck',
      subject: 'Hackathon',
      dueDate: addDaysToIsoDate(today, 3),
      priority: 'high',
      status: 'done',
      effortHours: 1.5,
      weightage: 8,
      category: 'project',
    },
  ]
}

export const INITIAL_TASKS: StudyTask[] = buildInitialTasks()

export const INITIAL_PLACEMENT_SKILLS: PlacementSkill[] = [
  {
    id: 'skill-1',
    name: 'DSA Problem Solving',
    category: 'DSA',
    currentLevel: 4,
    targetLevel: 5,
    weight: 5,
  },
  {
    id: 'skill-2',
    name: 'OS / DBMS / CN Fundamentals',
    category: 'CS Fundamentals',
    currentLevel: 3,
    targetLevel: 5,
    weight: 4,
  },
  {
    id: 'skill-3',
    name: 'Quantitative & Logical Aptitude',
    category: 'Aptitude',
    currentLevel: 3,
    targetLevel: 4,
    weight: 3,
  },
  {
    id: 'skill-4',
    name: 'Portfolio & Full-Stack Projects',
    category: 'Projects',
    currentLevel: 4,
    targetLevel: 5,
    weight: 4,
  },
  {
    id: 'skill-5',
    name: 'Behavioral & Technical Communication',
    category: 'Communication',
    currentLevel: 2,
    targetLevel: 4,
    weight: 3,
  },
]

export function buildInitialApplications(
  today = getTodayDateString(),
): PlacementApplication[] {
  return [
    {
      id: 'app-1',
      company: 'Atlassian',
      role: 'SDE Intern',
      status: 'interview',
      deadline: addDaysToIsoDate(today, 7),
    },
    {
      id: 'app-2',
      company: 'Razorpay',
      role: 'Backend Intern',
      status: 'applied',
      deadline: addDaysToIsoDate(today, 10),
    },
    {
      id: 'app-3',
      company: 'Google',
      role: 'STEP / SWE Intern',
      status: 'applied',
      deadline: addDaysToIsoDate(today, 12),
    },
    {
      id: 'app-4',
      company: 'Microsoft',
      role: 'SWE Intern',
      status: 'wishlist',
      deadline: addDaysToIsoDate(today, 16),
    },
  ]
}

export const INITIAL_APPLICATIONS: PlacementApplication[] = buildInitialApplications()

export function createInitialCampusState(today = getTodayDateString()): CampusState {
  return {
    subjects: INITIAL_SUBJECTS.map((item) => ({ ...item })),
    tasks: buildInitialTasks(today),
    skills: INITIAL_PLACEMENT_SKILLS.map((item) => ({ ...item })),
    applications: buildInitialApplications(today),
  }
}
