import { useEffect, useState, type FormEvent } from 'react';
import { CalendarClock, Cloud, HardDrive, LogOut, Trash2, UserCheck, X } from 'lucide-react';
import type { BookingRecord, GradeLevel, UserProfile } from '../types';

interface AuthModalProps {
  open: boolean;
  user: UserProfile | null;
  isConfigured: boolean;
  bookings: BookingRecord[];
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<{ error: string | null }>;
  onSignUp: (input: {
    email: string;
    password: string;
    fullName: string;
    grade: GradeLevel;
  }) => Promise<{ error: string | null; needsConfirm?: boolean }>;
  onUpdateProfile: (input: { fullName: string; grade: GradeLevel }) => Promise<{ error: string | null }>;
  onSignOut: () => Promise<void>;
  onDeleteBooking: (record: BookingRecord) => Promise<void>;
}

const GRADES: GradeLevel[] = ['9 класс', '10 класс', '11 класс'];

export function AuthModal({
  open,
  user,
  isConfigured,
  bookings,
  onClose,
  onSignIn,
  onSignUp,
  onUpdateProfile,
  onSignOut,
  onDeleteBooking,
}: AuthModalProps) {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [profileTab, setProfileTab] = useState<'bookings' | 'profile'>('bookings');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [grade, setGrade] = useState<GradeLevel>('9 класс');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setNotice(null);
    if (user) {
      setFullName(user.fullName);
      setGrade(user.grade);
      setProfileTab('bookings');
    } else {
      setPassword('');
    }
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    if (authTab === 'login') {
      const res = await onSignIn(email, password);
      if (res.error) setError(res.error);
    } else {
      const res = await onSignUp({ email, password, fullName, grade });
      if (res.error) {
        setError(res.error);
      } else if (res.needsConfirm) {
        setNotice('Аккаунт создан! Проверьте почту и подтвердите email для входа.');
        setAuthTab('login');
      }
    }
    setBusy(false);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    const res = await onUpdateProfile({ fullName, grade });
    if (res.error) setError(res.error);
    else setNotice('Профиль обновлён.');
    setBusy(false);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Личный кабинет ученика"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3>{user ? 'Личный кабинет' : 'Аккаунт ученика'}</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 3 }}>
              {user
                ? `${user.email} · ${user.grade}`
                : 'Публикуйте отзывы в общей базе и храните свои заявки на занятия.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть окно">
            <X size={18} />
          </button>
        </div>

        {!user ? (
          <>
            {!isConfigured && (
              <div className="msg-demo-note" style={{ marginTop: 0, marginBottom: 14 }}>
                Облачная база данных пока не подключена. Сейчас отзывы и заявки работают локально на этом устройстве — после подключения Supabase здесь заработают полноценные аккаунты.
              </div>
            )}

            <div className="theme-segment" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className={`theme-seg-btn ${authTab === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setAuthTab('login');
                  setError(null);
                  setNotice(null);
                }}
              >
                Вход
              </button>
              <button
                type="button"
                className={`theme-seg-btn ${authTab === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setAuthTab('signup');
                  setError(null);
                  setNotice(null);
                }}
              >
                Регистрация
              </button>
            </div>

            {error && (
              <div
                style={{
                  fontSize: 13,
                  color: 'var(--danger)',
                  background: 'var(--danger-soft)',
                  padding: '9px 12px',
                  borderRadius: 10,
                  marginBottom: 12,
                }}
              >
                {error}
              </div>
            )}

            {notice && (
              <div
                style={{
                  fontSize: 13,
                  color: 'var(--accent)',
                  background: 'var(--accent-soft)',
                  padding: '9px 12px',
                  borderRadius: 10,
                  marginBottom: 12,
                }}
              >
                {notice}
              </div>
            )}

            <form onSubmit={handleAuthSubmit}>
              {authTab === 'signup' && (
                <div className="modal-row-2">
                  <div className="form-group">
                    <label className="field-label" htmlFor="auth-name">Имя</label>
                    <input
                      id="auth-name"
                      type="text"
                      className="input"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Например: Алина К."
                    />
                  </div>
                  <div className="form-group">
                    <label className="field-label" htmlFor="auth-grade">Класс</label>
                    <select
                      id="auth-grade"
                      className="select"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value as GradeLevel)}
                    >
                      {GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="field-label" htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  className="input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                />
              </div>

              <div className="form-group">
                <label className="field-label" htmlFor="auth-password">Пароль</label>
                <input
                  id="auth-password"
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
                disabled={busy || !isConfigured}
              >
                {busy
                  ? 'Подождите...'
                  : authTab === 'login'
                    ? 'Войти'
                    : 'Создать аккаунт'}
              </button>
            </form>

            {bookings.length > 0 && (
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <HardDrive size={13} color="var(--muted)" />
                  Локальные заявки на этом устройстве ({bookings.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 160, overflowY: 'auto' }}>
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: 'var(--surface-elev)',
                        border: '1px solid var(--border)',
                        fontSize: 12.5,
                      }}
                    >
                      <div>
                        <strong>{b.subject}</strong>
                        <span style={{ color: 'var(--muted)' }}>
                          {b.slot ? ` · ${b.slot}` : ''} · {b.grade}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        onClick={() => onDeleteBooking(b)}
                        aria-label="Удалить заявку"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="theme-segment" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className={`theme-seg-btn ${profileTab === 'bookings' ? 'active' : ''}`}
                onClick={() => setProfileTab('bookings')}
              >
                <CalendarClock size={14} />
                Мои заявки ({bookings.length})
              </button>
              <button
                type="button"
                className={`theme-seg-btn ${profileTab === 'profile' ? 'active' : ''}`}
                onClick={() => setProfileTab('profile')}
              >
                <UserCheck size={14} />
                Профиль
              </button>
            </div>

            {profileTab === 'bookings' ? (
              bookings.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: 'var(--surface-elev)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                        <div>
                          <strong style={{ fontSize: 14 }}>{b.subject}</strong>
                          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                            {b.tutorName} · {b.grade}
                            {b.slot ? ` · ${b.slot}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          onClick={() => onDeleteBooking(b)}
                          aria-label="Удалить заявку"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      {b.topic && (
                        <div style={{ fontSize: 12.5, color: 'var(--text-soft)', marginTop: 6 }}>
                          {b.topic}
                        </div>
                      )}
                      <div style={{ marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span className="local-badge">
                          {b.isCloud ? <Cloud size={11} /> : <HardDrive size={11} />}
                          {b.isCloud ? 'В аккаунте' : 'Локально'}
                        </span>
                        <span className="subj-badge subj-math" style={{ fontSize: 11, padding: '2px 8px' }}>
                          {b.status === 'new' ? 'Новая' : b.status === 'confirmed' ? 'Подтверждена' : b.status === 'done' ? 'Завершена' : 'Отменена'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--muted)', fontSize: 14 }}>
                  У вас пока нет сохранённых заявок. Выберите учителя и удобный слот времени.
                </div>
              )
            ) : (
              <form onSubmit={handleSaveProfile}>
                {error && (
                  <div style={{ fontSize: 13, color: 'var(--danger)', marginBottom: 10 }}>{error}</div>
                )}
                {notice && (
                  <div style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 10 }}>{notice}</div>
                )}
                <div className="form-group">
                  <label className="field-label" htmlFor="prof-name">Имя</label>
                  <input
                    id="prof-name"
                    type="text"
                    className="input"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="field-label" htmlFor="prof-grade">Класс</label>
                  <select
                    id="prof-grade"
                    className="select"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value as GradeLevel)}
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
                  {busy ? 'Сохранение...' : 'Сохранить профиль'}
                </button>
              </form>
            )}

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', marginTop: 14 }}
              onClick={onSignOut}
            >
              <LogOut size={15} />
              Выйти из аккаунта
            </button>
          </>
        )}
      </div>
    </div>
  );
}
