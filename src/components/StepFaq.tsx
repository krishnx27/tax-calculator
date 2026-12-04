import { STEP_FAQS } from '../data/stepFaqs';

interface StepFaqProps {
  step: number;
}

export function StepFaq({ step }: StepFaqProps) {
  const items = STEP_FAQS[step];
  if (!items || items.length === 0) return null;

  return (
    <details className="step-faq">
      <summary>Common questions about this</summary>
      <div className="step-faq__list">
        {items.map((item) => (
          <div key={item.q} className="step-faq__item">
            <h4>{item.q}</h4>
            <p>{item.a}</p>
          </div>
        ))}
      </div>
    </details>
  );
}
