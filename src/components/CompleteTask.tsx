import { useState } from "react";
import { publicClient } from "../viemClient";
import abi from "../abi/ToDo.json";
import { useWalletContext } from "../context/WalletContext";

const CONTRACT_ADDRESS = import.meta.env
  .VITE_DEPLOYED_CONTRACT_ADDRESS as `0x${string}`;

export function CompleteTask() {
  const [id, setId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { walletClient, isConnected, account } = useWalletContext();

  async function handleComplete() {
    if (!id) {
      setError("Please enter a task ID");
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
        functionName: "completeTask",
        args: [BigInt(id)],
        account,
        chain: walletClient.chain,
      });

      await publicClient.waitForTransactionReceipt({ hash });
      setError(null);
      setId("");
    } catch (err) {
      setError("Failed to complete task. Please try again.");
      console.error("Error completing task:", err);
    }
  }

  return (
    <div>
      <h3>Complete Task</h3>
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

      <button onClick={handleComplete} disabled={!isConnected}>
        Complete
      </button>
    </div>
  );
}
