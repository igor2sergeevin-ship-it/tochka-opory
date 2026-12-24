import { Check } from 'lucide-react';
import { PRICING_PLANS } from '../../data/content';
import type { BookingPrefill } from '../../types';

interface PricingSectionProps {
  onSelectPlan: (prefill: BookingPrefill) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  return (
    <section className="block-section">
      <div className="block-head">
        <div>
          <h2>Прозрачные форматы и цены в ₸</h2>
          <p className="block-sub">
            Никаких скрытых подписок и автоматических списаний — оплата только после согласования времени с учителем.
          </p>
        </div>
      </div>

      <div className="grid-3">
        {PRICING_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`card card-interactive pricing-card ${plan.highlighted ? 'card-highlight' : ''}`}
          >
            {plan.badge && <span className="popular-pill">{plan.badge}</span>}
            <h3>{plan.name}</h3>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 6 }}>{plan.desc}</p>

            <div className="pricing-price">
              {plan.price.toLocaleString('ru-RU')} ₸
            </div>
            <div className="pricing-unit">
              {plan.perLesson ? <span className="mono" style={{ color: 'var(--accent)' }}>{plan.perLesson} · </span> : null}
              {plan.unit}
            </div>

            <ul className="pricing-features">
              {plan.features.map((feat) => (
                <li key={feat}>
                  <Check size={16} />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
              style={{ width: '100%' }}
              onClick={() => onSelectPlan({ topic: plan.topicPrefill })}
            >
              Выбрать формат
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
