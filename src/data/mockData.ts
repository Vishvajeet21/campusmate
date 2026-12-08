export interface SubjectAttendance {
  id: string
  code: string
  name: string
  attended: number
  total: number
  targetPercentage: number
  credits: number
}

export interface StudyTask {
  id: string
  title: string
  subject: string
  dueDate: string
  priority: 'high' | 'medium' | 'low'
  status: 'todo' | 'in-progress' | 'done'
  estimatedHours: number
  category: 'assignment' | 'exam' | 'project' | 'revision'
}

export interface PlacementSkill {
  id: string
  name: string
  category: 'DSA' | 'Core CS' | 'System Design' | 'Projects' | 'Mock Interviews'
  completed: number
  target: number
}

export interface PlacementApplication {
  id: string
  company: string
  role: string
  status: 'wishlist' | 'applied' | 'interview' | 'offer'
  deadline: string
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

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Solve Dynamic Programming Sheet (15 problems)',
    subject: 'DSA & Placements',
    dueDate: '2026-12-10',
    priority: 'high',
    status: 'in-progress',
    estimatedHours: 4,
    category: 'revision',
  },
  {
    id: 'task-2',
    title: 'Submit OS Deadlock & Scheduling Lab Report',
    subject: 'Operating Systems',
    dueDate: '2026-12-09',
    priority: 'high',
    status: 'todo',
    estimatedHours: 2.5,
    category: 'assignment',
  },
  {
    id: 'task-3',
    title: 'Normalize BCNF Schema for Term Project',
    subject: 'Database Management Systems',
    dueDate: '2026-12-12',
    priority: 'medium',
    status: 'done',
    estimatedHours: 3,
    category: 'project',
  },
  {
    id: 'task-4',
    title: 'Revise TCP Congestion Control & Routing',
    subject: 'Computer Networks',
    dueDate: '2026-12-14',
    priority: 'medium',
    status: 'todo',
    estimatedHours: 2,
    category: 'exam',
  },
  {
    id: 'task-5',
    title: 'Complete CampusMate Demo Deck',
    subject: 'Hackathon',
    dueDate: '2026-12-11',
    priority: 'high',
    status: 'done',
    estimatedHours: 1.5,
    category: 'project',
  },
]

export const INITIAL_PLACEMENT_SKILLS: PlacementSkill[] = [
  { id: 'skill-1', name: 'DSA Problem Solving', category: 'DSA', completed: 115, target: 150 },
  { id: 'skill-2', name: 'OS / DBMS / CN Core Revision', category: 'Core CS', completed: 18, target: 24 },
  { id: 'skill-3', name: 'System Design Case Studies', category: 'System Design', completed: 6, target: 10 },
  { id: 'skill-4', name: 'Portfolio & Full-Stack Projects', category: 'Projects', completed: 3, target: 4 },
  { id: 'skill-5', name: 'Mock Technical Interviews', category: 'Mock Interviews', completed: 4, target: 8 },
]

export const INITIAL_APPLICATIONS: PlacementApplication[] = [
  { id: 'app-1', company: 'Atlassian', role: 'SDE Intern', status: 'interview', deadline: '2026-12-15' },
  { id: 'app-2', company: 'Razorpay', role: 'Backend Intern', status: 'applied', deadline: '2026-12-18' },
  { id: 'app-3', company: 'Google', role: 'STEP / SWE Intern', status: 'applied', deadline: '2026-12-20' },
  { id: 'app-4', company: 'Microsoft', role: 'SWE Intern', status: 'wishlist', deadline: '2026-12-24' },
]
