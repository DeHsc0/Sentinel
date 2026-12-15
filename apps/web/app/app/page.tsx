"use client";

import { ChatColumn } from "../app-ui/components/ChatColumn";
import { useUi } from "../app-ui/stores/ui";

export default function AppHome() {
  return (
    <ChatColumn
      conversationId={null}
      onOpenMobileNav={() => useUi.getState().setMobileNavOpen(true)}
      onToggleSidebar={() => useUi.getState().toggleSidebar()}
    />
  );
}
