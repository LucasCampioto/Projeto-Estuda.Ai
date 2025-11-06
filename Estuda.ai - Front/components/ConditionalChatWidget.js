"use client";
import { usePathname } from "next/navigation";
import AssistantChatWidget from "./chat/AssistantChatWidget";

export default function ConditionalChatWidget() {
  const pathname = usePathname();
  const isPublicPage = pathname === "/" || pathname === "/login" || pathname === "/signup";

  if (isPublicPage) return null;

  return <AssistantChatWidget />;
}

