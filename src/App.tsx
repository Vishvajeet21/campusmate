import { Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Navbar } from './components/Navbar'
import { useCampusData } from './hooks/useCampusData'
import { Attendance } from './pages/Attendance'
import { Dashboard } from './pages/Dashboard'
import { NotFound } from './pages/NotFound'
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
    alerts,
    addSubject,
    updateSubject,
    deleteSubject,
    resetSubjects,
    recordAttendance,
    addTask,
    deleteTask,
    resetTasks,
    cycleTaskStatus,
    addSkill,
    updateSkill,
    deleteSkill,
    resetSkills,
    addApplication,
    deleteApplication,
    resetApplications,
    updateApplicationStatus,
    resetToSampleData,
  } = useCampusData()

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to content
      </a>
      <Navbar health={health} />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-7xl px-4 py-6 focus:outline-none sm:px-6 lg:px-8"
      >
        <ErrorBoundary onResetData={resetToSampleData}>
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  health={health}
                  alerts={alerts}
                  subjects={subjects}
                  tasks={tasks}
                  skills={skills}
                  onResetDemo={resetToSampleData}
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
                  onUpdateSubject={updateSubject}
                  onDeleteSubject={deleteSubject}
                  onResetSubjects={resetSubjects}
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
                  onResetTasks={resetTasks}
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
                  onAddSkill={addSkill}
                  onUpdateSkill={updateSkill}
                  onDeleteSkill={deleteSkill}
                  onResetSkills={resetSkills}
                  onUpdateApplicationStatus={updateApplicationStatus}
                  onAddApplication={addApplication}
                  onDeleteApplication={deleteApplication}
                  onResetApplications={resetApplications}
                />
              }
            />
            <Route path="/resume-matcher" element={<ResumeMatcher />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  )
}

export default AppRoutes
