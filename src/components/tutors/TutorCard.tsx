import { GraduationCap, Star } from 'lucide-react';
import { SUBJECT_BADGE_MAP } from '../../data/subjects';
import type { BookingPrefill, Tutor } from '../../types';

interface TutorCardProps {
  tutor: Tutor;
  index: number;
  onBook: (prefill: BookingPrefill) => void;
}

export function TutorCard({ tutor, index, onBook }: TutorCardProps) {
  const badgeClass = SUBJECT_BADGE_MAP[tutor.subject];

  return (
    <article
      className="card card-interactive tutor-card card-stagger"
      style={{ animationDelay: `${Math.min(index, 8) * 38}ms` }}
    >
      <div className="tutor-header">
        <div className="tutor-identity">
          <div className={`tutor-avatar ${badgeClass}`}>{tutor.initials}</div>
          <div>
            <h3 className="tutor-name">{tutor.name}</h3>
            <span className={`subj-badge ${badgeClass}`} style={{ marginTop: 5 }}>
              {tutor.subject}
            </span>
          </div>
        </div>
        <div className="tutor-rating" title={`${tutor.reviewsCount} отзывов`}>
          <Star size={14} fill="currentColor" strokeWidth={1.6} />
          <span>{tutor.rating.toFixed(1)}</span>
        </div>
      </div>

      <div className="tutor-meta">
        {tutor.experienceLabel} · {tutor.city} · ответ {tutor.responseTime}
      </div>

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12.2,
          color: 'var(--faint)',
          marginBottom: 10,
        }}
      >
        <GraduationCap size={14} />
        <span>{tutor.education}</span>
      </div>

      <p className="tutor-desc">{tutor.desc}</p>

      <div className="tutor-tags">
        {tutor.goals.map((g) => (
          <span className="topic-pill" key={g}>
            {g}
          </span>
        ))}
      </div>

      <div className="tutor-slots-label">Ближайшие свободные слоты (нажми для выбора):</div>
      <div className="tutor-slots">
        {tutor.slots.map((slot) => (
          <button
            key={slot}
            type="button"
            className="slot-btn"
            onClick={() =>
              onBook({
                tutorName: tutor.name,
                subject: tutor.subject,
                slot,
              })
            }
          >
            {slot}
          </button>
        ))}
      </div>

      <div className="tutor-footer">
        <div className="tutor-price">
          {tutor.price.toLocaleString('ru-RU')} ₸
          <span className="tutor-price-sub">{tutor.durationMin} минут · онлайн</span>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            onBook({
              tutorName: tutor.name,
              subject: tutor.subject,
              slot: tutor.slots[0],
            })
          }
        >
          Записаться
        </button>
      </div>
    </article>
  );
}
