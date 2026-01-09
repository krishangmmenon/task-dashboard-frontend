"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { requireAuth } from "@/lib/auth";

export default function DashboardPage() {
  const router = useRouter();

  // PROFILE
  const [user, setUser] = useState(null);

  // TASKS
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    requireAuth();

    const fetchProfile = async () => {
      try {
        const data = await apiRequest("/user/me");
        setUser(data);
      } catch (err) {
        localStorage.removeItem("token");
        router.push("/login");
      }
    };

    const fetchTasks = async () => {
      try {
        const data = await apiRequest("/task");
        setTasks(data);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoadingTasks(false);
      }
    };

    fetchProfile();
    fetchTasks();
  }, []);

  // ✅ THIS WAS MISSING OR MISNAMED
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      const task = await apiRequest("/task", {
        method: "POST",
        body: JSON.stringify({ title: newTask }),
      });

      setTasks((prev) => [task, ...prev]);
      setNewTask("");
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleTask = async (task) => {
    try {
      const updated = await apiRequest(`/task/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: !task.completed }),
      });

      setTasks((prev) => prev.map((t) => (t._id === task._id ? updated : t)));
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      await apiRequest(`/task/${id}`, {
        method: "DELETE",
      });

      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (!user) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Dashboard</h1>

        <button
          onClick={() => {
            localStorage.removeItem("token");
            router.push("/login");
          }}
          className="text-sm underline"
        >
          Logout
        </button>
      </div>

      {/* PROFILE */}
      <div className="bg-white p-4 rounded shadow">
        <p className="font-medium">Welcome, {user.name}</p>
        <p className="text-sm text-gray-600">{user.email}</p>
      </div>

      {/* TASKS */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold mb-3">Your Tasks</h2>

        <form onSubmit={handleCreateTask} className="flex gap-2 mb-4">
          <input
            className="border p-2 flex-1"
            placeholder="New task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
          <button className="bg-black text-white px-4">Add</button>
        </form>

        {loadingTasks && <p>Loading tasks...</p>}

        {!loadingTasks && tasks.length === 0 && (
          <p className="text-sm text-gray-500">No tasks yet.</p>
        )}

        <ul className="space-y-2">
          {tasks.map((task) => (
            <li
              key={task._id}
              className="flex items-center justify-between border p-2 rounded"
            >
              <span
                onClick={() => toggleTask(task)}
                className={`cursor-pointer ${
                  task.completed ? "line-through text-gray-400" : ""
                }`}
              >
                {task.title}
              </span>

              <button
                onClick={() => deleteTask(task._id)}
                className="text-sm text-red-500 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
