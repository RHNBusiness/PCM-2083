import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../../components/ui/EmptyState'
import SectionHeading from '../../components/ui/SectionHeading'
import { supabase } from '../../supabase'

type PendingStudent = {
  id: string
  full_name: string
  created_at: string
}

function StudentApprovalQueue() {
  const [students, setStudents] = useState<PendingStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  const loadPendingStudents = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, created_at')
        .eq('role', 'student')
        .eq('account_status', 'pending')
        .order('created_at', { ascending: true })

      if (error) throw error

      const pendingStudents = (data ?? []).filter(
        (profile): profile is PendingStudent =>
          typeof profile.id === 'string' &&
          typeof profile.full_name === 'string' &&
          typeof profile.created_at === 'string'
      )

      setStudents(pendingStudents)
    } catch (error) {
      console.error('Unable to load pending student profiles.', error)
      setErrorMessage('Pending accounts could not be loaded. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPendingStudents()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadPendingStudents])

  const approveStudent = async (studentId: string) => {
    setApprovingId(studentId)
    setLoading(true)
    setErrorMessage('')

    try {
      const { error } = await supabase.rpc('approve_pending_student', {
        target_profile_id: studentId,
      })

      if (error) throw error

      await loadPendingStudents()
    } catch (error) {
      console.error('Unable to approve pending student profile.', error)
      setErrorMessage('This account could not be approved. Refresh the list and try again.')
    } finally {
      setApprovingId(null)
    }
  }

  return (
    <section aria-label="Student account approvals">
      <SectionHeading
        eyebrow="SUPER ADMINISTRATION"
        title="Student account approvals"
        trailing={
          <span className="live-label">
            {loading ? 'Loading…' : `${students.length} pending`}
          </span>
        }
      />

      <div className="content-card">
        {errorMessage && students.length > 0 && (
          <p className="approval-error" role="alert">{errorMessage}</p>
        )}

        {loading ? (
          <p className="approval-message" aria-live="polite">
            Loading pending student accounts…
          </p>
        ) : errorMessage && students.length === 0 ? (
          <div className="approval-retry">
            <p className="approval-error" role="alert">{errorMessage}</p>
            <button
              className="auth-secondary"
              type="button"
              onClick={() => {
                setLoading(true)
                setErrorMessage('')
                void loadPendingStudents()
              }}
            >
              Try again
            </button>
          </div>
        ) : students.length === 0 ? (
          <EmptyState
            icon="✓"
            title="No student accounts awaiting approval"
            description="New pending student accounts will appear here."
          />
        ) : (
          <div className="approval-list">
            {students.map(student => (
              <article className="approval-row" key={student.id}>
                <div className="approval-details">
                  <strong>{student.full_name.trim() || 'Name not provided'}</strong>
                  <span>
                    Requested {new Date(student.created_at).toLocaleDateString()}
                  </span>
                </div>
                <button
                  className="gold-button"
                  type="button"
                  disabled={approvingId !== null}
                  onClick={() => void approveStudent(student.id)}
                >
                  {approvingId === student.id ? 'Approving…' : 'Approve student'}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default StudentApprovalQueue
