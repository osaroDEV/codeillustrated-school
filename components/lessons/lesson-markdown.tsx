import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Lesson text is written by admins in Markdown. react-markdown doesn't render
// raw HTML, so a stray <script> in a lesson shows as text and never runs.

const components: Components = {
  h1: ({ node: _node, ...p }) => <h2 className="text-2xl font-bold text-ink mt-8 mb-3" {...p} />,
  h2: ({ node: _node, ...p }) => <h3 className="text-xl font-bold text-ink mt-7 mb-3" {...p} />,
  h3: ({ node: _node, ...p }) => <h4 className="text-lg font-semibold text-ink mt-6 mb-2" {...p} />,
  p: ({ node: _node, ...p }) => <p className="text-ink leading-relaxed my-4" {...p} />,
  ul: ({ node: _node, ...p }) => <ul className="list-disc pl-6 my-4 space-y-1.5 text-ink" {...p} />,
  ol: ({ node: _node, ...p }) => <ol className="list-decimal pl-6 my-4 space-y-1.5 text-ink" {...p} />,
  a: ({ node: _node, ...p }) => <a className="text-accent-500 underline underline-offset-2 hover:text-ink" target="_blank" rel="noopener noreferrer" {...p} />,
  // Tips, warnings and recaps: a tinted callout whose first line is its bold title.
  blockquote: ({ node: _node, ...p }) => (
    <blockquote
      className="my-5 rounded-xl border border-surface-amber-line border-l-4 border-l-secondary-400 bg-surface-amber px-5 py-1 [&_p]:my-3 [&_strong:first-child]:text-ink"
      {...p}
    />
  ),
  pre: ({ node: _node, ...p }) => <pre className="bg-surface-night border border-surface-night rounded-xl p-4 my-4 overflow-x-auto text-sm text-white/90 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-white/90" {...p} />,
  code: ({ node: _node, ...p }) => <code className="bg-surface-crimson rounded px-1.5 py-0.5 text-[0.9em] text-primary-700" {...p} />,
  table: ({ node: _node, ...p }) => <div className="overflow-x-auto my-4"><table className="w-full text-sm text-ink border-collapse" {...p} /></div>,
  th: ({ node: _node, ...p }) => <th className="border border-surface-line px-3 py-2 text-left text-ink font-semibold" {...p} />,
  td: ({ node: _node, ...p }) => <td className="border border-surface-line px-3 py-2" {...p} />,
  hr: ({ node: _node, ...p }) => <hr className="border-surface-line my-6" {...p} />,
  img: ({ node: _node, alt, ...p }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ""} className="rounded-xl my-4 max-w-full" {...p} />
  ),
};

export function LessonMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
