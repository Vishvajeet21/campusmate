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
  effortHours: number
  weightage: number
  category: TaskCategory
}

export interface ClashWarning {
  date: string
  totalHours: number
  examCount: number
  exceedsHours: boolean
  multipleExams: boolean
  reasons: string[]
  taskIds: string[]
}

export interface StudyPlanAllocation {
  taskId: string
  title: string
  subject: string
  dueDate: string
  hours: number
}

export interface StudyPlanDay {
  date: string
  plannedHours: number
  capacityHours: number
  allocations: StudyPlanAllocation[]
}

export interface UnscheduledTaskHours {
  taskId: string
  title: string
  dueDate: string
  unscheduledHours: number
}

export interface StudyPlanResult {
  days: StudyPlanDay[]
  totalPlannedHours: number
  totalUnscheduledHours: number
  unscheduledTasks: UnscheduledTaskHours[]
}

export interface PlanProgressSummary {
  completedHours: number
  plannedHours: number
  remainingHours: number
  percentage: number
}

export type SkillCategory =
  | 'DSA'
  | 'Aptitude'
  | 'Projects'
  | 'Communication'
  | 'CS Fundamentals'

export interface PlacementSkill {
  id: string
  name: string
  category: SkillCategory
  currentLevel: number
  targetLevel: number
  weight: number
}

export interface SkillGapItem extends PlacementSkill {
  gap: number
}

export interface WeeklyPlanItem {
  skillId: string
  name: string
  category: SkillCategory
  gap: number
  hours: number
}

export interface WeeklySkillPlanResult {
  hoursPerWeek: number
  totalAllocatedHours: number
  items: WeeklyPlanItem[]
}

export interface CategoryReadinessItem {
  category: SkillCategory
  readiness: number
  skillCount: number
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
  | 'Excellent'
  | 'Good'
  | 'Needs Focus'
  | 'At Risk'

export type AlertSeverity = 'high' | 'medium' | 'low'

export interface DashboardAlert {
  id: string
  severity: AlertSeverity
  message: string
  link: '/attendance' | '/planner' | '/placement'
  reason?: string
}

export interface TodaysPlanItem {
  id: string
  label: string
  link: '/attendance' | '/planner' | '/placement'
  hours?: number
}

export interface StudentHealthContributions {
  attendance: number
  planner: number
  placement: number
}

export interface StudentHealthResult {
  score: number
  label: StudentHealthStatus
  attendanceScore: number
  plannerScore: number
  placementScore: number
  contributions: StudentHealthContributions
}

export interface StudentHealthBreakdown extends StudentHealthResult {
  overall: number
  status: StudentHealthStatus
  atRiskSubjectsCount: number
  pendingTasksCount: number
  readinessPercentage: number
}

export interface ResumeMatchResult {
  matchPercentage: number
  matchedKeywords: string[]
  missingKeywords: string[]
  resumeKeywords: string[]
  jdKeywords: string[]
}

export interface CampusState {
  subjects: SubjectAttendance[]
  tasks: StudyTask[]
  skills: PlacementSkill[]
  applications: PlacementApplication[]
}
