// import { useState } from "react";
import { WalletProvider, useWalletContext } from "./context/WalletContext";
import { CreateTask } from "./components/CreateTask";
import { UpdateTask } from "./components/UpdateTask";
import { CompleteTask } from "./components/CompleteTask";
import { TaskList } from "./components/TaskList";

function Header() {
  const { isConnected, account, connectWallet, isConnecting } =
    useWalletContext();

  return (
    <header style={{ marginBottom: "1rem" }}>
      {!isConnected ? (
        <button onClick={connectWallet} disabled={isConnecting}>
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </button>
      ) : (
        <span>Connected: {account}</span>
      )}
    </header>
  );
}

export default function App() {
  return (
    <WalletProvider>
      <Header />
      <CreateTask />
      <UpdateTask />
      <CompleteTask />
      <TaskList />
    </WalletProvider>
  );
}
