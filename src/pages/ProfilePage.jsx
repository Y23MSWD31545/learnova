import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TbUser,
  TbMail,
  TbCalendar,
  TbShield,
  TbLogout,
  TbArrowLeft,
  TbCheck,
  TbEdit,
  TbLoader2,
  TbAlertCircle,
} from 'react-icons/tb'
import { RiSparklingFill } from 'react-icons/ri'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import { getStudentProfile, updateStudentProfile } from '../services/api'

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const formatDate = (str) => {
  if (!str) return '—'
  try {
    return new Date(str).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    })
  } catch {
    return '—'
  }
}

/**
 * ProfilePage — /profile
 *
 * Displays and allows updating the logged-in student's profile via
 * GET /api/auth/profile/{studentId} and PUT /api/auth/profile/{studentId},
 * keeping localStorage ('learnovaUser') synchronized.
 */
const ProfilePage = () => {
  const navigate = useNavigate()
  const [user, setUser]             = useState(() => getStoredUser())
  const [editing, setEditing]       = useState(false)
  const [fullName, setFullName]     = useState(user?.fullName ?? '')
  const [saving, setSaving]         = useState(false)
  const [saveError, setSaveError]   = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [logoutConfirm, setLogoutConfirm] = useState(false)

  useEffect(() => {
    const stored = getStoredUser()
    if (!stored?.id) return
    getStudentProfile(stored.id)
      .then((fresh) => {
        if (fresh?.id) {
          setUser(fresh)
          setFullName(fresh.fullName ?? '')
          localStorage.setItem('learnovaUser', JSON.stringify(fresh))
        }
      })
      .catch(() => {
        // Keep stored user if backend unreachable
      })
  }, [])

  const initial = user?.fullName?.charAt(0).toUpperCase() ?? 'U'

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    const trimmed = fullName.trim()
    if (trimmed.length < 2) {
      setSaveError('Full name must be at least 2 characters.')
      return
    }
    if (!user?.id) {
      setSaveError('Student session not found.')
      return
    }

    setSaving(true)
    setSaveError('')
    setSaveSuccess('')
    try {
      const updated = await updateStudentProfile(user.id, { fullName: trimmed })
      setUser(updated)
      setFullName(updated.fullName ?? trimmed)
      localStorage.setItem('learnovaUser', JSON.stringify(updated))
      window.dispatchEvent(new Event('storage'))
      setEditing(false)
      setSaveSuccess('Profile updated successfully.')
    } catch (err) {
      setSaveError(err?.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('learnovaUser')
    navigate('/login', { replace: true })
  }

  return (
    <DashboardLayout pageTitle="Profile">
      <div className="profile-page">

        {/* Back */}
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => navigate('/dashboard')}
          style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <TbArrowLeft size={16} aria-hidden="true" />
          Back to Dashboard
        </button>

        {/* Profile card */}
        <div className="profile-page__card">

          {/* Avatar */}
          <div className="profile-page__avatar-wrap" aria-hidden="true">
            <div className="profile-page__avatar">
              {initial}
            </div>
            <div className="profile-page__avatar-badge">
              <RiSparklingFill size={14} />
            </div>
          </div>

          <h1 className="profile-page__name">{user?.fullName ?? 'Student'}</h1>
          <p className="profile-page__role">
            {user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : 'Student'}
          </p>

          {saveSuccess && (
            <div className="lesson-article__done-badge" role="status" style={{ marginBottom: '1rem', justifyContent: 'center' }}>
              <TbCheck size={16} />
              {saveSuccess}
            </div>
          )}

          {saveError && (
            <div className="asmt-q__error" role="alert" style={{ marginBottom: '1rem' }}>
              <TbAlertCircle size={16} />
              {saveError}
            </div>
          )}

          {/* Details list or edit form */}
          {editing ? (
            <form onSubmit={handleSaveProfile} className="profile-page__details" style={{ textAlign: 'left' }}>
              <label htmlFor="profile-fullname" style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
                maxLength={100}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  marginBottom: '1rem',
                }}
              />
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
                  {saving ? <><TbLoader2 size={14} className="asmt-intro__spinner" /> Saving…</> : <><TbCheck size={14} /> Save Changes</>}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setEditing(false)
                    setFullName(user?.fullName ?? '')
                    setSaveError('')
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-page__details">
              <div className="profile-page__detail-row">
                <div className="profile-page__detail-icon" aria-hidden="true">
                  <TbUser size={18} />
                </div>
                <div className="profile-page__detail-body">
                  <span className="profile-page__detail-label">Full Name</span>
                  <span className="profile-page__detail-value">{user?.fullName ?? '—'}</span>
                </div>
              </div>

              <div className="profile-page__detail-row">
                <div className="profile-page__detail-icon" aria-hidden="true">
                  <TbMail size={18} />
                </div>
                <div className="profile-page__detail-body">
                  <span className="profile-page__detail-label">Email Address</span>
                  <span className="profile-page__detail-value">{user?.email ?? '—'}</span>
                </div>
              </div>

              <div className="profile-page__detail-row">
                <div className="profile-page__detail-icon" aria-hidden="true">
                  <TbShield size={18} />
                </div>
                <div className="profile-page__detail-body">
                  <span className="profile-page__detail-label">Account Role</span>
                  <span className="profile-page__detail-value">
                    {user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : '—'}
                  </span>
                </div>
              </div>

              {user?.createdAt && (
                <div className="profile-page__detail-row">
                  <div className="profile-page__detail-icon" aria-hidden="true">
                    <TbCalendar size={18} />
                  </div>
                  <div className="profile-page__detail-body">
                    <span className="profile-page__detail-label">Member Since</span>
                    <span className="profile-page__detail-value">{formatDate(user.createdAt)}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="profile-page__actions" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {!editing && (
              <button
                type="button"
                className="btn btn--secondary btn--md"
                onClick={() => {
                  setSaveSuccess('')
                  setEditing(true)
                }}
              >
                <TbEdit size={16} aria-hidden="true" />
                Edit Profile
              </button>
            )}

            {!logoutConfirm ? (
              <button
                type="button"
                className="btn btn--secondary btn--md"
                onClick={() => setLogoutConfirm(true)}
              >
                <TbLogout size={16} aria-hidden="true" />
                Sign Out
              </button>
            ) : (
              <div className="profile-page__confirm">
                <p>Are you sure you want to sign out?</p>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={handleLogout}
                  >
                    Yes, Sign Out
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => setLogoutConfirm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ProfilePage
