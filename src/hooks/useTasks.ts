import { useEffect, useState } from "react";
import { publicClient } from "../viemClient";
import abi from "../abi/ToDo.json";
import { parseEventLogs } from "viem";

const CONTRACT_ADDRESS = import.meta.env
  .VITE_DEPLOYED_CONTRACT_ADDRESS as `0x${string}`;

export type Task = {
  id: number;
  description: string;
  completed: boolean;
};

interface ParsedEvent {
  args: Record<string, unknown>;
  name: string;
  logIndex: number;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unwatch: (() => void) | undefined;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const logs = await publicClient.getContractEvents({
          address: CONTRACT_ADDRESS,
          abi,
          eventName: "TaskCreated",
          fromBlock: 0n,
        });

        const events = parseEventLogs({ abi, logs }).map((event: unknown) => {
          const typedEvent = event as ParsedEvent;
          return {
            ...typedEvent,
            args: typedEvent.args,
            name: typedEvent.name,
            logIndex: typedEvent.logIndex,
          };
        });

        const ids = events.map((e) => Number(e.args.id));
        const uniqueIds = Array.from(new Set(ids));

        const taskPromises = uniqueIds.map(async (id) => {
          try {
            const result = (await publicClient.readContract({
              address: CONTRACT_ADDRESS,
              abi,
              functionName: "getTask",
              args: [BigInt(id)],
            })) as [bigint, string, boolean];

            return {
              id,
              description: result[1],
              completed: result[2],
            } as Task;
          } catch (err) {
            console.error(`Error fetching task ${id}:`, err);
            return null;
          }
        });

        const resolved = await Promise.all(taskPromises);
        const validTasks = resolved.filter(
          (task): task is Task => task !== null
        );
        setTasks(validTasks);
      } catch (err) {
        console.error("Error initializing tasks:", err);
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unknown error occurred while initializing tasks");
        }
      } finally {
        setLoading(false);
      }

      unwatch = publicClient.watchEvent({
        address: CONTRACT_ADDRESS,
        onLogs: (logs) => {
          try {
            const parsed = parseEventLogs({ abi, logs }).map(
              (event: unknown) => {
                const typedEvent = event as ParsedEvent;
                return {
                  ...typedEvent,
                  args: typedEvent.args,
                  name: typedEvent.name,
                  logIndex: typedEvent.logIndex,
                };
              }
            );

            for (const ev of parsed) {
              if (ev.name === "TaskCreated") {
                const id = Number(ev.args.id);
                setTasks((prev) => [
                  ...prev,
                  {
                    id,
                    description: String(ev.args.description),
                    completed: false,
                  },
                ]);
              } else if (ev.name === "TaskCompleted") {
                const id = Number(ev.args.id);
                setTasks((prev) =>
                  prev.map((task) =>
                    task.id === id ? { ...task, completed: true } : task
                  )
                );
              } else if (ev.name === "TaskUpdated") {
                const id = Number(ev.args.id);
                const desc = String(ev.args.description);
                setTasks((prev) =>
                  prev.map((task) =>
                    task.id === id ? { ...task, description: desc } : task
                  )
                );
              }
            }
          } catch (err) {
            console.error("Error processing event logs:", err);
          }
        },
      });
    })();

    return () => {
      if (unwatch) unwatch();
    };
  }, []);

  return { tasks, loading, error };
}
