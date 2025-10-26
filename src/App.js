import React, { useState, useEffect } from "react";
import "./App.css";

const COLUMNS = ["todo", "inprogress", "testing", "done"];
const TITLES = {
  todo: "To Do",
  inprogress: "In Progress",
  testing: "Testing",
  done: "Done",
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [restrict, setRestrict] = useState(false);
  const [imgData, setImgData] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("kanbanTasks");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("kanbanTasks", JSON.stringify(tasks));
  }, [tasks]);

  const uid = () => Date.now() + Math.random().toString(36).substring(2, 9);

  function openNewTask() {
    setEditingTask(null);
    setTitle("");
    setDesc("");
    setDueDate("");
    setRestrict(false);
    setImgData("");
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setTitle(task.title || "");
    setDesc(task.desc || "");
    setDueDate(task.dueDate || "");
    setRestrict(!!task.restrict);
    setImgData(task.img || "");
    setModalOpen(true);
  }

  function saveTask(e) {
    e.preventDefault();
    if (!title || !desc) {
      alert("Title and Description are required!");
      return;
    }

    if (editingTask) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingTask.id
            ? { ...t, title, desc, dueDate, restrict, img: imgData }
            : t
        )
      );
    } else {
      setTasks((prev) => [
        {
          id: uid(),
          title,
          desc,
          dueDate,
          restrict,
          img: imgData,
          status: "todo",
        },
        ...prev,
      ]);
    }

    setModalOpen(false);
  }

  function deleteTask(id) {
    if (window.confirm("Delete this task?")) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  }

  function moveTask(task, direction) {
    const idx = COLUMNS.indexOf(task.status);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= COLUMNS.length) return;

    if (
      task.status === "todo" &&
      COLUMNS[newIdx] === "inprogress" &&
      !task.dueDate
    ) {
      alert("Please add a due date before moving to In Progress!");
      return;
    }

    if (direction < 0 && task.restrict) {
      alert("Backflow is restricted for this task!");
      return;
    }

    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id ? { ...t, status: COLUMNS[newIdx] } : t
      )
    );
  }

  function handleImage(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImgData(ev.target.result);
      reader.readAsDataURL(file);
    }
  }

  return (
    <div className="app">
      <h1>Kanban Task Board</h1>
      <button className="new-task-btn" onClick={openNewTask}>
        + Add Task
      </button>

      <div className="board">
        {COLUMNS.map((col) => (
          <div key={col} className={`column ${col}`}>
            <h2>{TITLES[col]}</h2>
            {tasks
              .filter((t) => t.status === col)
              .map((t) => (
                <div key={t.id} className="task-card">
                  <h3>{t.title}</h3>
                  <p>{t.desc}</p>
                  {t.dueDate && <p><b>Due:</b> {t.dueDate}</p>}
                  {t.img && <img src={t.img} alt="task" />}
                  <div className="task-buttons">
                    {col !== "todo" && (
                      <button onClick={() => moveTask(t, -1)}>←</button>
                    )}
                    {col !== "done" && (
                      <button onClick={() => moveTask(t, 1)}>→</button>
                    )}
                    <button onClick={() => openEdit(t)}>✏️</button>
                    <button onClick={() => deleteTask(t.id)}>🗑️</button>
                  </div>
                  <p className="restrict">
                    Restrict Backflow: {t.restrict ? "✅" : "❌"}
                  </p>
                </div>
              ))}
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editingTask ? "Edit Task" : "New Task"}</h2>
            <form onSubmit={saveTask}>
              <label>Title:</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <label>Description:</label>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />

              <label>Due Date:</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />

              <label>Upload Image:</label>
              <input type="file" accept="image/*" onChange={handleImage} />

              <label>
                <input
                  type="checkbox"
                  checked={restrict}
                  onChange={(e) => setRestrict(e.target.checked)}
                />{" "}
                Restrict Backflow
              </label>

              <div className="modal-buttons">
                <button type="submit">Save</button>
                <button type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
