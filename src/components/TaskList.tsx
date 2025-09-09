import { useEffect, useState } from "react";
import { publicClient } from "../viemClient";
import abi from "../abi/ToDo.json";

const CONTRACT_ADDRESS = import.meta.env
  .VITE_DEPLOYED_CONTRACT_ADDRESS as `0x${string}`;

type Task = {
  id: bigint;
  description: string;
  completed: boolean;
};

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);

  // Fetch tasks from the contract
  async function fetchTasks() {
    const all: Task[] = [];
    for (let i = 0n; i < 100n; i++) {
      try {
        const task = await publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi,
          functionName: "getTask",
          args: [i],
        });
        all.push(task as Task);
      } catch {
        break; // stop if "Task does not exist"
      }
    }
    setTasks(all);
  }

  useEffect(() => {
    fetchTasks();

    // Watch all task-related events
    const unwatchers = [
      publicClient.watchContractEvent({
        address: CONTRACT_ADDRESS,
        abi,
        eventName: "TaskCreated",
        onLogs: () => fetchTasks(),
      }),
      publicClient.watchContractEvent({
        address: CONTRACT_ADDRESS,
        abi,
        eventName: "TaskUpdated",
        onLogs: () => fetchTasks(),
      }),
      publicClient.watchContractEvent({
        address: CONTRACT_ADDRESS,
        abi,
        eventName: "TaskCompleted",
        onLogs: () => fetchTasks(),
      }),
    ];

    return () => {
      unwatchers.forEach((unwatch) => unwatch());
    };
  }, []);

  return (
    <div>
      <h3>Tasks</h3>
      {tasks.length === 0 ? (
        <p>No tasks found</p>
      ) : (
        <ul>
          {tasks.map((t) => (
            <li key={t.id.toString()}>
              #{t.id.toString()} – {t.description} {t.completed ? "✅" : "❌"}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
