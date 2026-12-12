import React, { useEffect, useState } from "react";

const INITIAL_FORM = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  category: "feature",
  dueDate: "",
};

function formatDateInput(dateValue) {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().split("T")[0];
}

export function TaskForm({ editingTask, onSubmit, onCancelEdit, submitting }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [errorDetails, setErrorDetails] = useState([]);

  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || "",
        description: editingTask.description || "",
        status: editingTask.status || "todo",
        priority: editingTask.priority || "medium",
        category: editingTask.category || "feature",
        dueDate: formatDateInput(editingTask.dueDate),
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setFormError("");
    setErrorDetails([]);
  }, [editingTask]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setErrorDetails([]);

    const trimmedTitle = formData.title.trim();
    if (trimmedTitle.length < 3) {
      setFormError("Please enter a title with at least 3 characters.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: formData.description.trim(),
      status: formData.status,
      priority: formData.priority,
      category: formData.category,
      dueDate: formData.dueDate || null,
    };

    try {
      await onSubmit(payload);
      if (!editingTask) {
        setFormData(INITIAL_FORM);
      }
    } catch (err) {
      setFormError(err.message || "Could not save task.");
      setErrorDetails(Array.isArray(err.details) ? err.details : []);
    }
  }

  return (
    <section className="card form-card">
      <div className="card-header">
        <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
        {editingTask && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancelEdit}
            disabled={submitting}
          >
            Cancel Edit
          </button>
        )}
      </div>

      {formError && (
        <div className="alert alert-error" role="alert">
          <strong>{formError}</strong>
          {errorDetails.length > 0 && (
            <ul>
              {errorDetails.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="task-form" noValidate>
        <div className="field">
          <label htmlFor="title">
            Title <span className="required">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            placeholder="e.g., Add input validation on login form"
            value={formData.title}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={3}
            placeholder="Optional context, acceptance criteria, or reproduction steps"
            value={formData.description}
            onChange={handleChange}
            maxLength={1000}
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="feature">Feature</option>
              <option value="bug">Bug</option>
              <option value="improvement">Improvement</option>
              <option value="chore">Chore</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="dueDate">Due Date</label>
            <input
              id="dueDate"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting}
        >
          {submitting
            ? "Saving..."
            : editingTask
            ? "Save Changes"
            : "Add Task"}
        </button>
      </form>
    </section>
  );
}
