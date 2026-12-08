import { Navigate, Route, Routes } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { useCampusData } from './hooks/useCampusData'
import { Attendance } from './pages/Attendance'
import { Dashboard } from './pages/Dashboard'
import { Placement } from './pages/Placement'
import { Planner } from './pages/Planner'
import { ResumeMatcher } from './pages/ResumeMatcher'

export function AppRoutes() {
  const {
    subjects,
    tasks,
    skills,
    applications,
    health,
    recordAttendance,
    addSubject,
    cycleTaskStatus,
    addTask,
    deleteTask,
    updateSkillProgress,
    updateApplicationStatus,
    addApplication,
    resetDemoData,
  } = useCampusData()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar health={health} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                health={health}
                subjects={subjects}
                tasks={tasks}
                applications={applications}
                onResetDemo={resetDemoData}
              />
            }
          />
          <Route
            path="/attendance"
            element={
              <Attendance
                subjects={subjects}
                onRecordAttendance={recordAttendance}
                onAddSubject={addSubject}
              />
            }
          />
          <Route
            path="/planner"
            element={
              <Planner
                tasks={tasks}
                onCycleStatus={cycleTaskStatus}
                onAddTask={addTask}
                onDeleteTask={deleteTask}
              />
            }
          />
          <Route
            path="/placement"
            element={
              <Placement
                skills={skills}
                applications={applications}
                readinessPercentage={health.readinessPercentage}
                onUpdateSkill={updateSkillProgress}
                onUpdateApplicationStatus={updateApplicationStatus}
                onAddApplication={addApplication}
              />
            }
          />
          <Route path="/resume-matcher" element={<ResumeMatcher />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default AppRoutes
