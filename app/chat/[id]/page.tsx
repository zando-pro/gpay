import { ChatScreen } from "./ChatScreen";

export default function ChatPage({ params }: { params: { id: string } }) {
  return <ChatScreen contactId={params.id} />;
}
