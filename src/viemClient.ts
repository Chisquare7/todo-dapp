import { createPublicClient, createWalletClient, http, custom } from "viem";
import { sepolia } from "viem/chains";

const RPC_URL = import.meta.env.VITE_RPC_URL as string;

export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(RPC_URL),
});

export function getWalletClient() {
  if (typeof window === "undefined") {
    throw new Error("This code must run in a browser environment");
  }

  if (!window.ethereum) {
    throw new Error(
      "MetaMask not installed. Please install MetaMask to connect your wallet."
    );
  }

  return createWalletClient({
    chain: sepolia,
    transport: custom(window.ethereum),
  });
}
