import LucideIcon from '../../components/common/LucideIcon';

export default function AIInsightCard({ title, insight, loading, error, onRefresh }) {
  return (
    <article className="admin-ext-ai-card">
      <div className="admin-ext-ai-card__head">
        <div className="admin-ext-ai-card__title">
          <LucideIcon name="sparkles" className="admin-ext-ai-card__icon" />
          <span>{title}</span>
        </div>
        {onRefresh ? (
          <button type="button" className="admin-ext-ai-card__refresh" onClick={onRefresh}>
            Refresh
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="admin-ext-ai-skeleton" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </div>
      ) : (
        <p className="admin-ext-ai-card__text">{error || insight || 'AI insight will appear here.'}</p>
      )}
    </article>
  );
}
