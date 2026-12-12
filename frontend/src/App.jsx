import React, { useCallback, useEffect, useState } from "react";
import {
  checkHealth,
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from "./api/tasksApi";
import { FilterBar } from "./components/FilterBar";
import { StatsBar } from "./components/StatsBar";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";

const DEFAULT_FILTERS = {
  search: "",
  status: "all",
  priority: "all",
  category: "all",
};

const DEFAULT_STATS = {
  total: 0,
  todo: 0,
  inProgress: 0,
  done: 0,
  highPriority: 0,
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [error, setError] = useState("");
  const [apiHealth, setApiHealth] = useState("checking");

  const loadTasks = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetchTasks(activeFilters);
      setTasks(response.data || []);
      setStats(response.stats || DEFAULT_STATS);
    } catch (err) {
      setError(
        err.message ||
          "Unable to reach the backend API. Make sure the server is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth()
      .then((res) =>
        setApiHealth(res.database === "connected" ? "online" : "degraded")
      )
      .catch(() => setApiHealth("offline"));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, loadTasks]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setError("");
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        setEditingTask(null);
      } else {
        await createTask(payload);
      }
      await loadTasks(filters);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    setBusyTaskId(taskId);
    setError("");
    try {
      await updateTask(taskId, { status: nextStatus });
      await loadTasks(filters);
    } catch (err) {
      setError(err.message || "Failed to update task status.");
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleDeleteTask(task) {
    const confirmed = window.confirm(`Delete "${task.title}"?`);
    if (!confirmed) return;

    setBusyTaskId(task._id);
    setError("");
    try {
      await deleteTask(task._id);
      if (editingTask?._id === task._id) {
        setEditingTask(null);
      }
      await loadTasks(filters);
    } catch (err) {
      setError(err.message || "Failed to delete task.");
    } finally {
      setBusyTaskId(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">MERN Full-Stack Assessment</p>
          <h1>TrackFlow</h1>
          <p className="subtitle">
            Manage engineering tasks, bugs, and priorities in one clean workflow.
          </p>
        </div>

        <div className={`health-pill health-${apiHealth}`}>
          <span className="health-dot" />
          <span>
            {apiHealth === "online"
              ? "API & MongoDB Connected"
              : apiHealth === "degraded"
              ? "API Online (DB Disconnected)"
              : apiHealth === "checking"
              ? "Checking API..."
              : "API Offline"}
          </span>
        </div>
      </header>

      <main className="main-content">
        <StatsBar stats={stats} />

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => loadTasks(filters)}
            >
              Retry
            </button>
          </div>
        )}

        <div className="workspace-grid">
          <aside className="workspace-sidebar">
            <TaskForm
              editingTask={editingTask}
              onSubmit={handleFormSubmit}
              onCancelEdit={() => setEditingTask(null)}
              submitting={submitting}
            />
          </aside>

          <section className="workspace-main">
            <FilterBar
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
            />
            <TaskList
              tasks={tasks}
              loading={loading}
              busyTaskId={busyTaskId}
              onStatusChange={handleStatusChange}
              onEdit={setEditingTask}
              onDelete={handleDeleteTask}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
