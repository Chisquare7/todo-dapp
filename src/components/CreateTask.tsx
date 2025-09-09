import { useState } from "react";
import { publicClient } from "../viemClient";
import abi from "../abi/ToDo.json";
import { useWalletContext } from "../context/WalletContext";

const CONTRACT_ADDRESS = import.meta.env
  .VITE_DEPLOYED_CONTRACT_ADDRESS as `0x${string}`;

export function CreateTask() {
  const [desc, setDesc] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { walletClient, isConnected, account } = useWalletContext();

  async function handleCreate() {
    if (!desc) {
      setError("Please enter a task description");
      return;
    }

    if (!isConnected || !walletClient || !account) {
      setError("Please connect your wallet first");
      return;
    }

    try {
      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: "createTask",
        args: [desc],
        account,
        chain: walletClient.chain,
      });

      await publicClient.waitForTransactionReceipt({ hash });
      setDesc("");
      setError(null);
    } catch (err) {
      setError("Failed to create task. Please try again.");
      console.error("Error creating task:", err);
    }
  }

  return (
    <div>
      {error && (
        <div style={{ color: "red", marginBottom: "8px" }}>{error}</div>
      )}

      <input
        id="taskDescription"
        name="taskDescription"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder="Task description"
        aria-label="Task description"
      />

      <button onClick={handleCreate} disabled={!isConnected}>
        Add
      </button>
    </div>
  );
}
