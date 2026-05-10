// "use client";

// import { useState } from "react";

// export default function MigrateButton({
//   schema,
// }: {
//   schema: string;
// }) {
//   const [logs, setLogs] = useState<string[]>([]);
//   const [loading, setLoading] = useState(false);

//   async function runMigration() {
//     setLoading(true);
//     setLogs([]);

//     const result = await fetch("/api/migrate", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({ schema }),
//     });

//     const reader = result.body?.getReader();
//     const decoder = new TextDecoder();

//     if (!reader) {
//       setLoading(false);
//       return;
//     }

//     while (true) {
//       const { done, value } = await reader.read();
//       if (done) break;

//       const chunk = decoder.decode(value);

//       chunk
//         .split("\n")
//         .filter((line) => line.startsWith("data: "))
//         .forEach((line) => {
//           setLogs((prev) => [
//             ...prev,
//             line.replace("data: ", ""),
//           ]);
//         });
//     }

//     setLoading(false);
//   }

//   return (
//     <div className="space-y-4">
//       <button
//         onClick={runMigration}
//         disabled={loading}
//         className="rounded bg-blue-600 px-4 py-2 text-white"
//       >
//         {loading ? "Running..." : "One Click Migration"}
//       </button>

//       <div className="h-72 overflow-auto rounded bg-black p-4 font-mono text-sm text-green-400">
//         {logs.map((log, i) => (
//           <div key={i}>{log}</div>
//         ))}
//       </div>
//     </div>
//   );
// }

"use client";

import { useState } from "react";

export default function MigrateButton({
  schema,
}: {
  schema: string;
}) {
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function runMigration() {
    setLoading(true);
    setLogs([]);

    const res = await fetch("/api/migrate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ schema }),
    });

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      setLoading(false);
      return;
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);

      chunk
        .split("\n")
        .filter((line) => line.startsWith("data: "))
        .forEach((line) => {
          setLogs((prev) => [...prev, line.replace("data: ", "")]);
        });
    }

    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <button
        onClick={runMigration}
        disabled={loading}
        className="rounded bg-blue-600 px-4 py-2 text-white"
      >
        {loading ? "Running..." : "One Click Migration"}
      </button>

      <div className="h-72 overflow-auto rounded bg-black p-4 font-mono text-sm text-green-400">
        {logs.map((log, i) => (
          <div key={i}>{log}</div>
        ))}
      </div>
    </div>
  );
}