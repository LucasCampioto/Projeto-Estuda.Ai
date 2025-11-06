import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Markdown({ children }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code({inline, children, ...props}) {
          return inline ? (
            <code className="px-1 py-0.5 rounded bg-neutral-800 text-neutral-100" {...props}>{children}</code>
          ) : (
            <pre className="p-3 rounded bg-neutral-900 overflow-auto text-neutral-100"><code {...props}>{children}</code></pre>
          );
        },
        a({children, href}) {
          return <a className="text-purple-400 underline" href={href} target="_blank" rel="noreferrer">{children}</a>;
        }
      }}
      className="prose prose-invert max-w-none"
    >
      {children}
    </ReactMarkdown>
  );
}
