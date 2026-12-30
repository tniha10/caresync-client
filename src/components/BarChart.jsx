export default function BarChart({ data = [], valueKey = "appointments", labelKey = "month", title }) {
  const max = Math.max(1, ...data.map((item) => Number(item[valueKey] || 0)));
  return (
    <div className="chart-card">
      {title && <h3>{title}</h3>}
      {data.length === 0 ? (
        <p className="muted">No data available yet.</p>
      ) : (
        <div className="bar-chart" role="img" aria-label={title || "Bar chart"}>
          {data.map((item) => {
            const value = Number(item[valueKey] || 0);
            return (
              <div className="bar-column" key={item[labelKey]} title={`${item[labelKey]}: ${value}`}>
                <div className="bar-track">
                  <div className="bar-fill" style={{ height: `${Math.max(4, (value / max) * 100)}%` }} />
                </div>
                <span className="bar-value">{value}</span>
                <span className="bar-label">{item[labelKey]}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
