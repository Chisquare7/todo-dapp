import { useState } from "react";
import { publicClient } from "../viemClient";
import abi from "../abi/ToDo.json";
import { useWalletContext } from "../context/WalletContext";

const CONTRACT_ADDRESS = import.meta.env
  .VITE_DEPLOYED_CONTRACT_ADDRESS as `0x${string}`;

export function UpdateTask() {
  const [id, setId] = useState("");
  const [desc, setDesc] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { walletClient, isConnected, account } = useWalletContext();

  async function handleUpdate() {
    if (!id || !desc) {
      setError("Please enter task ID and new description");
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
        functionName: "updateTask",
        args: [BigInt(id), desc],
        account,
        chain: walletClient.chain,
      });

      await publicClient.waitForTransactionReceipt({ hash });
      setError(null);
      setId("");
      setDesc("");
    } catch (err) {
      setError("Failed to update task. Please try again.");
      console.error("Error updating task:", err);
    }
  }

  return (
    <div>
      <h3>Update Task</h3>
      {error && (
        <div style={{ color: "red", marginBottom: "8px" }}>{error}</div>
      )}

      <input
        type="number"
        placeholder="Task ID"
        value={id}
        onChange={(e) => setId(e.target.value)}
        style={{ marginRight: "8px" }}
      />
      <input
        type="text"
        placeholder="New Description"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />

      <button onClick={handleUpdate} disabled={!isConnected}>
        Update
      </button>
    </div>
  );
}
