import React from "react";

const STATUS_LABELS = {
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Done",
};

function formatDate(dateString) {
  if (!dateString) return null;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function TaskList({
  tasks,
  loading,
  busyTaskId,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="card state-card">
        <p className="muted">Loading tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card state-card">
        <h3>No tasks found</h3>
        <p className="muted">
          Create a new task using the form or clear your active filters.
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => {
        const isBusy = busyTaskId === task._id;
        const formattedDue = formatDate(task.dueDate);

        return (
          <article
            key={task._id}
            className={`card task-card ${
              task.status === "done" ? "task-done" : ""
            }`}
          >
            <div className="task-top">
              <div className="badge-group">
                <span className={`badge badge-status-${task.status}`}>
                  {STATUS_LABELS[task.status] || task.status}
                </span>
                <span className={`badge badge-priority-${task.priority}`}>
                  {task.priority} priority
                </span>
                <span className="badge badge-category">{task.category}</span>
              </div>

              {formattedDue && (
                <span className="due-date">Due {formattedDue}</span>
              )}
            </div>

            <h3 className="task-title">{task.title}</h3>

            {task.description && (
              <p className="task-desc">{task.description}</p>
            )}

            <div className="task-footer">
              <div className="status-switcher">
                <label htmlFor={`status-${task._id}`}>Move to:</label>
                <select
                  id={`status-${task._id}`}
                  value={task.status}
                  disabled={isBusy}
                  onChange={(e) => onStatusChange(task._id, e.target.value)}
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div className="task-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isBusy}
                  onClick={() => onEdit(task)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isBusy}
                  onClick={() => onDelete(task)}
                >
                  {isBusy ? "Working..." : "Delete"}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
