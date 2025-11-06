"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ConditionalHeader() {
  const pathname = usePathname();
  const isPublicPage = pathname === "/" || pathname === "/login" || pathname === "/signup";

  if (isPublicPage) return null;

  // Verificar se a rota atual corresponde a cada menu
  const isSessionsActive = pathname?.startsWith("/sessions");
  const isAssistantsActive = pathname?.startsWith("/assistants");

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/sessions" className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#3B82F6" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
          </svg>
          <span className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">TranscriptAI</span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link 
            href="/sessions" 
            className={`font-medium hover:text-[#2563EB] transition-colors ${
              isSessionsActive 
                ? "bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent" 
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Sessões
          </Link>
          <Link 
            href="/assistants" 
            className={`font-medium hover:text-[#2563EB] transition-colors ${
              isAssistantsActive 
                ? "bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent" 
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Assistentes
          </Link>
          {/* <button className="text-gray-600 hover:text-gray-900">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
          </button> */}
        </nav>
      </div>
    </header>
  );
}

