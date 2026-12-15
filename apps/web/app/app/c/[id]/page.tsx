"use client";

import { useParams, useRouter } from "next/navigation";
import { ChatColumn } from "../../../app-ui/components/ChatColumn";
import { useUi } from "../../../app-ui/stores/ui";

export default function ConversationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  if (!id) {
    router.replace("/app");
    return null;
  }

  return (
    <ChatColumn
      conversationId={id}
      onOpenMobileNav={() => useUi.getState().setMobileNavOpen(true)}
      onToggleSidebar={() => useUi.getState().toggleSidebar()}
    />
  );
}
