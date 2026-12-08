export type RiskLevel = 'safe' | 'warning' | 'danger'

export interface SubjectAttendance {
  id: string
  code: string
  name: string
  attended: number
  total: number
  targetPercentage: number
  credits: number
}

export interface AttendancePrediction {
  percentage: number
  riskLevel: RiskLevel
  safeToSkip: number
  classesNeeded: number
}

export type TaskPriority = 'high' | 'medium' | 'low'
export type TaskStatus = 'todo' | 'in-progress' | 'done'
export type TaskCategory = 'assignment' | 'exam' | 'project' | 'revision'

export interface StudyTask {
  id: string
  title: string
  subject: string
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
  estimatedHours: number
  category: TaskCategory
}

export type SkillCategory =
  | 'DSA'
  | 'Core CS'
  | 'System Design'
  | 'Projects'
  | 'Mock Interviews'

export interface PlacementSkill {
  id: string
  name: string
  category: SkillCategory
  completed: number
  target: number
}

export type ApplicationStatus = 'wishlist' | 'applied' | 'interview' | 'offer'

export interface PlacementApplication {
  id: string
  company: string
  role: string
  status: ApplicationStatus
  deadline: string
}

export type StudentHealthStatus =
  | 'Thriving'
  | 'On Track'
  | 'Needs Attention'
  | 'At Risk'

export interface StudentHealthBreakdown {
  overall: number
  attendanceScore: number
  plannerScore: number
  placementScore: number
  status: StudentHealthStatus
  atRiskSubjectsCount: number
  pendingTasksCount: number
  readinessPercentage: number
}

export interface CampusState {
  subjects: SubjectAttendance[]
  tasks: StudyTask[]
  skills: PlacementSkill[]
  applications: PlacementApplication[]
}
