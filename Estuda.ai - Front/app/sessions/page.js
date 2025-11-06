"use client";
import { useRouter } from "next/navigation";
import HeroCreateSession from "../../components/HeroCreateSession";
import SessionGrid from "../../components/SessionGrid";

export default function SessionsPage() {
  const router = useRouter();
  function handleCreated(sessionId){ 
    router.push(`/sessions/${sessionId}`); 
  }
  
  return (
    <div>
      <HeroCreateSession onCreated={handleCreated} />
      <SessionGrid />
    </div>
  );
}

