"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { GeneratedSchema } from "@/services/ai.service";
import { toast } from "sonner";
import SchemaDiagram from "./SchemaDiagram";

const TABS = [
  { id: "graphql", label: "GraphQL Schema", key: "graphqlSchema" },
  { id: "prisma", label: "Prisma Schema", key: "prismaSchema" },
  { id: "resolver", label: "Resolver Stubs", key: "resolverStubs" },
  { id: "diagram", label: "Schema Diagram", key: "diagram" },
] as const;

export function SchemaOutput({ data }: { data: GeneratedSchema }) {
  const [tab, setTab] = useState<"graphql" | "prisma" | "resolver" | "diagram">(
    "graphql",
  );
  const [copied, setCopied] = useState(false);

  const activeTab = TABS.find((t) => t.id === tab)!;
  const content =
    tab === "diagram"
      ? ""
      : (data[activeTab.key as keyof GeneratedSchema] as string);

  async function copy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function exportAll() {
    const blob = new Blob(
      [
        `// GraphQL Schema\n` +
          data.graphqlSchema +
          "\n\n" +
          `// Prisma Schema\n` +
          data.prismaSchema +
          "\n\n" +
          `// Resolver Stubs\n` +
          data.resolverStubs +
          "\n\n" +
          `// Swagger Spec\n` +
          JSON.stringify(data.swaggerSpec, null, 2),
      ],
      { type: "text/plain" },
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "autobackend-output.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Generated Output</h2>
          <p className="text-sm text-white/40">
            4 artifacts generated · ready to use
          </p>
        </div>
        <button
          onClick={exportAll}
          className="glass rounded-xl border border-white/10 px-4 py-2 text-sm text-white/70 transition-all hover:border-violet-500/50 hover:text-white"
        >
          ↓ Export All
        </button>
      </div>

      {/* Tabs */}
      <div className="glass flex gap-1 rounded-xl p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="relative flex-1 rounded-lg py-2 text-sm transition-colors"
            style={{ color: tab === t.id ? "#fff" : "rgba(255,255,255,0.4)" }}
          >
            {tab === t.id && (
              <motion.div
                layoutId="output-tab"
                className="glass-strong absolute inset-0 rounded-lg"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Code block */}
      {/* <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative">
        
        <button onClick={copy}
          className="glass absolute top-3 right-3 z-10 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-white/50 transition-all hover:text-white">
          {copied ? '✓ Copied' : 'Copy'}
        </button>

        <pre className="glass min-h-[300px] overflow-x-auto rounded-2xl p-5 text-sm leading-relaxed whitespace-pre-wrap text-white/80">
          {content || '// No content generated for this tab'}
        </pre>
      </motion.div> */}

      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        {tab !== "diagram" && (
          <>
            <button
              onClick={copy}
              className="glass absolute top-3 right-3 z-10 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-white/50 hover:text-white"
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>

            <pre className="glass min-h-[300px] overflow-x-auto rounded-2xl p-5 text-sm leading-relaxed whitespace-pre-wrap text-white/80">
              {content || "// No content generated"}
            </pre>
          </>
        )}

        {tab === "diagram" && (
          <SchemaDiagram prismaSchema={data.prismaSchema} />
        )}
      </motion.div>
    </div>
  );
}
