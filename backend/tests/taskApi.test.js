import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it, mock } from "node:test";
import { createApp } from "../src/app.js";
import { Task } from "../src/models/Task.js";

describe("TrackFlow Task API", () => {
  let server;
  let baseUrl;

  before(async () => {
    process.env.NODE_ENV = "test";
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    mock.restoreAll();
  });

  it("GET /api/health returns service status", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.service, "trackflow-backend");
  });

  it("GET /api/unknown returns 404 JSON error", async () => {
    const res = await fetch(`${baseUrl}/api/unknown`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.match(body.message, /Route not found/);
  });

  it("POST /api/tasks rejects invalid title and enum values", async () => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Hi",
        priority: "urgent",
        status: "blocked",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.message, "Validation failed");
    assert.equal(body.errors.length, 3);
  });

  it("POST /api/tasks creates a task when payload is valid", async () => {
    const fakeTask = {
      _id: "507f1f77bcf86cd799439011",
      title: "Configure MongoDB Atlas",
      description: "Set up free cluster and whitelist IP",
      status: "todo",
      priority: "high",
      category: "chore",
    };

    mock.method(Task, "create", async (payload) => ({
      ...fakeTask,
      ...payload,
    }));

    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "  Configure MongoDB Atlas  ",
        description: "Set up free cluster and whitelist IP",
        priority: "high",
        category: "chore",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.title, "Configure MongoDB Atlas");
    assert.equal(body.data.priority, "high");
  });

  it("GET /api/tasks returns tasks and summary stats", async () => {
    const sampleTasks = [
      { _id: "1", title: "Build REST API", status: "done", priority: "high" },
      { _id: "2", title: "Create React UI", status: "todo", priority: "medium" },
    ];

    mock.method(Task, "find", () => ({
      sort: async () => sampleTasks,
    }));

    let countCall = 0;
    const countResults = [2, 1, 0, 1, 0];
    mock.method(Task, "countDocuments", async () => countResults[countCall++]);

    const res = await fetch(`${baseUrl}/api/tasks?search=API`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 2);
    assert.deepEqual(body.stats, {
      total: 2,
      todo: 1,
      inProgress: 0,
      done: 1,
      highPriority: 0,
    });
  });

  it("GET /api/tasks rejects invalid filter values", async () => {
    const res = await fetch(`${baseUrl}/api/tasks?status=invalid_status`);
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.match(body.message, /Invalid status filter/);
  });

  it("PATCH /api/tasks/:id rejects empty updates", async () => {
    const res = await fetch(`${baseUrl}/api/tasks/507f1f77bcf86cd799439011`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  it("DELETE /api/tasks/:id returns 404 when task does not exist", async () => {
    mock.method(Task, "findByIdAndDelete", async () => null);

    const res = await fetch(`${baseUrl}/api/tasks/507f1f77bcf86cd799439011`, {
      method: "DELETE",
    });
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.message, "Task not found");
  });
});
