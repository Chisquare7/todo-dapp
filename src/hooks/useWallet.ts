import { useState } from "react";
import { createWalletClient, custom } from "viem";
import { sepolia } from "viem/chains";

export function useWallet() {
  const [walletClient, setWalletClient] = useState<ReturnType<
    typeof createWalletClient
  > | null>(null);
  const [account, setAccount] = useState<`0x${string}` | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function connectWallet() {
    try {
      setIsConnecting(true);

      if (!window.ethereum) {
        throw new Error("MetaMask not installed");
      }

      const client = createWalletClient({
        chain: sepolia,
        transport: custom(window.ethereum),
      });

      const chainId = await client.getChainId();
      if (chainId !== sepolia.id) {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: `0x${sepolia.id.toString(16)}` }],
        });
      }

      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];

      const address = accounts[0] as `0x${string}`;

      setWalletClient(client);
      setAccount(address as `0x${string}`);
      setIsConnected(true);
      setError(null);
    } catch (err) {
      console.error("Wallet connection error:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsConnecting(false);
    }
  }

  return {
    walletClient,
    account,
    isConnected,
    isConnecting,
    error,
    connectWallet,
  };
}
