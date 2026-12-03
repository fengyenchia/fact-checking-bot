import { Conversation } from "@/components/threads/conversation";
import { ThreadsShell } from "@/components/threads/shell";

export default function Home() {
  return (
    <ThreadsShell active="messages">
      <Conversation />
    </ThreadsShell>
  );
}
