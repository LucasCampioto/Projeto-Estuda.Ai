
// import "./globals.css";
// import AssistantChatWidget from "../components/chat/AssistantChatWidget";

// export default function RootLayout({ children }) {
//   return (
//     <html lang="pt-BR">
//       <body className="bg-[#0a0a10] text-neutral-200">
//         {children}
//         <AssistantChatWidget />
//       </body>
//     </html>
//   );
// }

// app/layout.js
import "./globals.css";
import ConditionalHeader from "../components/ConditionalHeader";
import ConditionalChatWidget from "../components/ConditionalChatWidget";

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#F8FAFC] text-gray-900">
        <ConditionalHeader />
        <main className="min-h-screen">{children}</main>
        <ConditionalChatWidget />
      </body>
    </html>
  );
}
