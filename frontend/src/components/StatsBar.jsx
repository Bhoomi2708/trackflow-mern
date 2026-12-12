import React from "react";

export function StatsBar({ stats }) {
  const cards = [
    { label: "Total Tasks", value: stats.total, tone: "neutral" },
    { label: "To Do", value: stats.todo, tone: "todo" },
    { label: "In Progress", value: stats.inProgress, tone: "progress" },
    { label: "Completed", value: stats.done, tone: "done" },
    { label: "Open High Priority", value: stats.highPriority, tone: "high" },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {cards.map((card) => (
        <article key={card.label} className={`stat-card stat-${card.tone}`}>
          <span className="stat-label">{card.label}</span>
          <strong className="stat-value">{card.value}</strong>
        </article>
      ))}
    </section>
  );
}
