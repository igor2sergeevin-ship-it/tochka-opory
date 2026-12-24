import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Cloud, HardDrive, LogIn, Trash2 } from 'lucide-react';
import { SUBJECT_BADGE_MAP, SUBJECT_LIST } from '../../data/subjects';
import { useReviews } from '../../hooks/useReviews';
import type { GradeLevel, SubjectName, UserProfile } from '../../types';

interface ReviewsSectionProps {
  user: UserProfile | null;
  isSupabaseConfigured: boolean;
  onOpenAuth: () => void;
}

const GRADES: GradeLevel[] = ['9 класс', '10 класс', '11 класс'];

export function ReviewsSection({
  user,
  isSupabaseConfigured,
  onOpenAuth,
}: ReviewsSectionProps) {
  const { reviews, addReview, removeReview } = useReviews(user);
  const [subjectFilter, setSubjectFilter] = useState<'Все' | SubjectName>('Все');
  const [gradeFilter, setGradeFilter] = useState<'Все' | GradeLevel>('Все');

  // Form state
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<GradeLevel>('9 класс');
  const [subject, setSubject] = useState<SubjectName>('Математика');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.fullName);
      setGrade(user.grade);
    }
  }, [user]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
    const recommended = total
      ? Math.round((reviews.filter((r) => r.rating >= 4).length / total) * 100)
      : 0;
    const distribution = [5, 4, 3].map((stars) => {
      const count = reviews.filter((r) => r.rating === stars).length;
      return { stars, count, pct: total ? Math.round((count / total) * 100) : 0 };
    });
    return { total, avg, recommended, distribution };
  }, [reviews]);

  const filtered = useMemo(
    () =>
      reviews.filter(
        (r) =>
          (subjectFilter === 'Все' || r.subject === subjectFilter) &&
          (gradeFilter === 'Все' || r.grade === gradeFilter),
      ),
    [reviews, subjectFilter, gradeFilter],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setBusy(true);
    setError(null);
    setStatusMsg(null);

    const res = await addReview({ name, grade, subject, rating, text });
    setBusy(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setText('');
    setRating(5);
    setStatusMsg(
      res.savedInCloud
        ? '✓ Отзыв опубликован в общей базе Supabase'
        : '✓ Отзыв добавлен и сохранён локально',
    );
    window.setTimeout(() => setStatusMsg(null), 3200);
  };

  return (
    <div className="section-view">
      <div className="page-head">
        <h2>Отзывы учеников</h2>
        <p>
          Честные впечатления ребят 9–11 классов. Можно отфильтровать по предмету или классу и оставить свой отзыв
          {isSupabaseConfigured ? ' через аккаунт ученика.' : '.'}
        </p>
      </div>

      {/* Summary + distribution */}
      <div className="reviews-summary-grid">
        <div className="card stat-card">
          <div className="stat-num">{stats.avg.toFixed(1)}</div>
          <div className="stat-label">Средний рейтинг из 5</div>
        </div>
        <div className="card stat-card">
          <div className="stat-num">{stats.total}</div>
          <div className="stat-label">Всего отзывов</div>
        </div>
        <div className="card stat-card">
          <div className="stat-num">{stats.recommended}%</div>
          <div className="stat-label">Рекомендуют занятия</div>
        </div>
        <div className="card rating-bars">
          {stats.distribution.map((row) => (
            <div className="rating-bar-row" key={row.stars}>
              <span className="mono" style={{ width: 28 }}>{row.stars} ★</span>
              <div className="rating-bar-track">
                <div className="rating-bar-fill" style={{ width: `${row.pct}%` }} />
              </div>
              <span className="mono" style={{ width: 26, textAlign: 'right' }}>
                {row.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="filter-row" style={{ marginBottom: 18 }}>
        <select
          className="select"
          style={{ width: 'auto', minWidth: 180 }}
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value as 'Все' | SubjectName)}
          aria-label="Фильтр по предмету"
        >
          <option value="Все">Все предметы</option>
          {SUBJECT_LIST.filter((s) => s !== 'Все').map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 150 }}
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value as 'Все' | GradeLevel)}
          aria-label="Фильтр по классу"
        >
          <option value="Все">Все классы</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <span className="mono" style={{ fontSize: 12.5, color: 'var(--muted)', marginLeft: 'auto' }}>
          Показано: {filtered.length}
        </span>
      </div>

      <div className="reviews-main-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.length > 0 ? (
            filtered.map((r, idx) => {
              const canDelete = Boolean(r.isLocal || (r.isCloud && user && r.userId === user.id));
              return (
                <article
                  key={r.id}
                  className="card card-stagger"
                  style={{ animationDelay: `${Math.min(idx, 6) * 30}ms` }}
                >
                  <div className="review-card-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong>{r.name}</strong>
                        <span className="subj-badge subj-math" style={{ fontSize: 11, padding: '2px 8px' }}>
                          {r.grade}
                        </span>
                        <span
                          className={`subj-badge ${SUBJECT_BADGE_MAP[r.subject]}`}
                          style={{ fontSize: 11, padding: '2px 8px' }}
                        >
                          {r.subject}
                        </span>
                        {r.isCloud && (
                          <span className="local-badge" style={{ color: 'var(--accent)' }}>
                            <Cloud size={11} />
                            Подтверждённый отзыв
                          </span>
                        )}
                        {r.isLocal && (
                          <span className="local-badge">
                            <HardDrive size={11} />
                            Локальный отзыв
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--faint)', marginTop: 4 }}>
                        {r.date}
                        {r.tutorName ? ` · учитель: ${r.tutorName}` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="review-stars">{'★'.repeat(r.rating)}</span>
                      {canDelete && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          onClick={() => removeReview(r)}
                          title="Удалить отзыв"
                          aria-label="Удалить отзыв"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p style={{ fontSize: 14.2, color: 'var(--text-soft)', lineHeight: 1.6 }}>
                    «{r.text}»
                  </p>
                </article>
              );
            })
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '36px 20px' }}>
              <p style={{ color: 'var(--muted)' }}>По этому фильтру отзывов пока нет.</p>
            </div>
          )}
        </div>

        <aside className="card card-highlight">
          <h3 style={{ marginBottom: 6 }}>Оставить отзыв</h3>

          {isSupabaseConfigured ? (
            user ? (
              <div className="local-badge" style={{ marginBottom: 16, color: 'var(--accent)' }}>
                <Cloud size={12} />
                Аккаунт: {user.fullName} (сохранится в общей базе)
              </div>
            ) : (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
                  Чтобы отзывы сохранялись в общей базе данных для всех учеников, войдите в свой аккаунт.
                </p>
                <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={onOpenAuth}>
                  <LogIn size={16} />
                  Войти или зарегистрироваться
                </button>
              </div>
            )
          ) : (
            <div className="local-badge" style={{ marginBottom: 16 }}>
              <HardDrive size={12} />
              Локальный отзыв (хранится на вашем устройстве)
            </div>
          )}

          {(!isSupabaseConfigured || user) && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="field-label" htmlFor="rev-name">Имя</label>
                <input
                  id="rev-name"
                  type="text"
                  className="input"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Например: Алина К."
                />
              </div>

              <div className="modal-row-2">
                <div className="form-group">
                  <label className="field-label" htmlFor="rev-grade">Класс</label>
                  <select
                    id="rev-grade"
                    className="select"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value as GradeLevel)}
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="field-label" htmlFor="rev-subject">Предмет</label>
                  <select
                    id="rev-subject"
                    className="select"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value as SubjectName)}
                  >
                    {SUBJECT_LIST.filter((s) => s !== 'Все').map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="field-label">Оценка</label>
                <div className="star-picker">
                  {[5, 4, 3].map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={`star-btn ${rating === val ? 'active' : ''}`}
                      onClick={() => setRating(val)}
                    >
                      {val} ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="field-label" htmlFor="rev-text">Впечатление</label>
                <textarea
                  id="rev-text"
                  className="textarea"
                  rows={4}
                  required
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Расскажи, как прошло занятие или что помогло разобраться..."
                />
              </div>

              {error && (
                <div style={{ fontSize: 12.5, color: 'var(--danger)', marginBottom: 10 }}>
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
                {busy ? 'Публикация...' : 'Опубликовать отзыв'}
              </button>

              {statusMsg && (
                <p style={{ marginTop: 10, fontSize: 12.5, color: 'var(--accent)', textAlign: 'center' }}>
                  {statusMsg}
                </p>
              )}
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
