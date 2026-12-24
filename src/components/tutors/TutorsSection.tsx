import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { SUBJECT_LIST } from '../../data/subjects';
import { GOAL_FILTERS, TUTORS } from '../../data/tutors';
import type { BookingPrefill, SubjectName, TutorGoal } from '../../types';
import { TutorCard } from './TutorCard';

interface TutorsSectionProps {
  initialSubject?: 'Все' | SubjectName;
  onBook: (prefill: BookingPrefill) => void;
}

type SortKey = 'rating' | 'price-asc' | 'exp-desc';

export function TutorsSection({ initialSubject = 'Все', onBook }: TutorsSectionProps) {
  const [subject, setSubject] = useState<'Все' | SubjectName>(initialSubject);
  const [goal, setGoal] = useState<'Все цели' | TutorGoal>('Все цели');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('rating');

  useEffect(() => {
    setSubject(initialSubject);
  }, [initialSubject]);

  const filteredTutors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TUTORS.filter((t) => {
      if (subject !== 'Все' && t.subject !== subject) return false;
      if (goal !== 'Все цели' && !t.goals.includes(goal)) return false;
      if (
        q &&
        !`${t.name} ${t.subject} ${t.desc} ${t.education} ${t.goals.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'exp-desc') return b.experienceYears - a.experienceYears;
      return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
    });
  }, [subject, goal, search, sortBy]);

  const hasFilters = subject !== 'Все' || goal !== 'Все цели' || search.trim() !== '';

  const resetFilters = () => {
    setSubject('Все');
    setGoal('Все цели');
    setSearch('');
  };

  return (
    <div className="section-view">
      <div className="page-head">
        <h2>Выбери своего учителя</h2>
        <p>
          Отфильтруй преподавателей по предмету, цели занятия или бюджету. Нажми на любой слот времени — он сразу подставится в форму записи.
        </p>
      </div>

      <div className="card tutors-toolbar">
        <div className="toolbar-top">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по имени, предмету или вузу..."
              aria-label="Поиск преподавателя"
            />
          </div>

          <div className="sort-wrap">
            <span className="mono" style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              Найдено: {filteredTutors.length}
            </span>
            <select
              className="select"
              style={{ width: 'auto', minWidth: 185 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Сортировка"
            >
              <option value="rating">Сначала высокий рейтинг</option>
              <option value="price-asc">Сначала дешевле (₸)</option>
              <option value="exp-desc">Сначала больше опыта</option>
            </select>
          </div>
        </div>

        <div className="filter-row">
          <span className="filter-label">Предмет:</span>
          {SUBJECT_LIST.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip ${subject === s ? 'active' : ''}`}
              onClick={() => setSubject(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="filter-row">
          <span className="filter-label">Цель:</span>
          {GOAL_FILTERS.map((g) => (
            <button
              key={g}
              type="button"
              className={`chip ${goal === g ? 'active' : ''}`}
              onClick={() => setGoal(g)}
            >
              {g}
            </button>
          ))}
          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-xs" onClick={resetFilters}>
              <RotateCcw size={13} />
              Сбросить
            </button>
          )}
        </div>
      </div>

      {filteredTutors.length > 0 ? (
        <div className="grid-3">
          {filteredTutors.map((tutor, idx) => (
            <TutorCard
              key={`${tutor.id}-${subject}-${goal}-${sortBy}`}
              tutor={tutor}
              index={idx}
              onBook={onBook}
            />
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <h3 style={{ marginBottom: 8 }}>По выбранным фильтрам учителя не найдены</h3>
          <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>
            Попробуй выбрать «Все цели» или сбросить поиск.
          </p>
          <button type="button" className="btn btn-secondary" onClick={resetFilters}>
            Сбросить фильтры
          </button>
        </div>
      )}
    </div>
  );
}
