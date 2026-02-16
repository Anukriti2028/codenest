import React, { useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";

export default function CodeEditor({ light = false, onClose }) {
  const langs = useMemo(
    () => [
      {
        label: "JavaScript",
        value: "javascript",
        ext: "js",
        code: `// JavaScript
function greet(){
  return "Hello CodeNest!";
}
console.log(greet());
`,
      },
      {
        label: "C++",
        value: "cpp",
        ext: "cpp",
        code: `// C++
#include <bits/stdc++.h>
using namespace std;

int main(){
  int x, y;
  cin >> x >> y;
  cout << (x + y) << endl;
  return 0;
}
`,
      },
      {
        label: "Python",
        value: "python",
        ext: "py",
        code: `# Python
x = input().strip()
print(x)
`,
      },
      {
        label: "Java",
        value: "java",
        ext: "java",
        code: `// Java
import java.util.*;
public class Main {
  public static void main(String[] args){
    Scanner sc = new Scanner(System.in);
    String s = sc.nextLine();
    System.out.println(s);
  }
}
`,
      },
    ],
    []
  );

  const [lang, setLang] = useState(langs[1].value); // default C++
  const [code, setCode] = useState(langs[1].code);

  const [stdin, setStdin] = useState("");
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState("Terminal ready. Click Run ▶");

  const editorRef = useRef(null);

  const active = langs.find((l) => l.value === lang) || langs[0];
  const fileName = `main.${active.ext}`;

  const onLangChange = (e) => {
    const next = e.target.value;
    setLang(next);
    const found = langs.find((l) => l.value === next);
    if (found) setCode(found.code);
    setOutput("Terminal ready. Click Run ▶");
  };

  // ✅ Robust response parsing (prevents "Unexpected end of JSON input")
  const safeParseJSON = async (res) => {
    const text = await res.text();
    if (!text) return { __empty: true };
    try {
      return JSON.parse(text);
    } catch {
      return { __raw: text };
    }
  };

  const runCode = async () => {
    try {
      setRunning(true);
      setOutput("Running...\n");

      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: lang, code, input: stdin }),
      });

      const data = await safeParseJSON(res);

      if (data?.__empty) {
        setOutput(
          `❌ Backend returned empty response.\n\nFix:\n• Ensure backend is running\n• Check /api proxy to port 5000\n• Check backend terminal for errors`
        );
        return;
      }

      if (data?.__raw) {
        setOutput(
          `❌ Backend did not return JSON.\n\nRaw response:\n${data.__raw}`
        );
        return;
      }

      if (!res.ok) {
        setOutput(`❌ ${data?.error || "Something went wrong on backend."}`);
        return;
      }

      const compile = data?.compile_output || "";
      const stderr = data?.stderr || "";
      const stdout = data?.stdout || "";

      const blocks = [];

      if (compile.trim()) blocks.push(`❌ Compile Error\n${compile}`);
      if (stderr.trim()) blocks.push(`❌ Runtime Error\n${stderr}`);
      if (stdout.trim()) blocks.push(`✅ Output\n${stdout}`);
      if (!compile.trim() && !stderr.trim() && !stdout.trim()) {
        blocks.push("✅ Output\n(no output)");
      }

      setOutput(blocks.join("\n\n-------------------------\n\n"));
    } catch (e) {
      setOutput(`❌ Request Failed\n${String(e)}`);
    } finally {
      setRunning(false);
    }
  };

  // ✅ Monaco editor mount: turn on VS Code-ish suggestion behavior
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;

    // Make suggestions appear faster/more often
    editor.updateOptions({
      quickSuggestions: { other: true, comments: false, strings: true },
      suggestOnTriggerCharacters: true,
      wordBasedSuggestions: "currentDocument",
      tabCompletion: "on",
      snippetSuggestions: "inline",
      parameterHints: { enabled: true },
      autoClosingBrackets: "always",
      autoClosingQuotes: "always",
      formatOnType: true,
      formatOnPaste: true,
      acceptSuggestionOnEnter: "on",
      inlineSuggest: { enabled: true },
    });

    // Ctrl+Enter to Run
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runCode();
    });
  };

  return (
    <div className="ide-shell">
      {/* Top Toolbar */}
      <div className="ide-topbar">
        <div className="ide-left">
          <div className="ide-dots">
            <span className="ide-dot red" />
            <span className="ide-dot yellow" />
            <span className="ide-dot green" />
          </div>
          <div className="ide-title">
            Live Coding <span className="ide-badge">CodeNest</span>
          </div>
        </div>

        <div className="ide-right">
          <div className="ide-field">
            <span className="ide-label">Language</span>
            <div className="ide-select-wrap">
              <select className="ide-select" value={lang} onChange={onLangChange}>
                {langs.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
              <i className="bx bx-chevron-down ide-arrow"></i>
            </div>
          </div>

          <button className="ide-btn run" onClick={runCode} disabled={running}>
            <i className="bx bx-play"></i>
            {running ? "Running" : "Run"}
          </button>

          <button className="ide-btn ghost" onClick={onClose}>
            <i className="bx bx-x"></i> Close
          </button>
        </div>
      </div>

      {/* Tabs bar */}
      <div className="ide-tabs">
        <div className="ide-tab active">
          <i className="bx bx-code-alt"></i>
          {fileName}
          <span className="ide-dot-mini" />
          <span className="ide-kbd">Ctrl + Enter</span>
        </div>
      </div>

      {/* Main split */}
      <div className="ide-main ide-main-terminal">
        {/* Editor */}
        <div className="ide-editor">
          <Editor
            height="100%"
            language={lang}
            value={code}
            onChange={(v) => setCode(v ?? "")}
            theme={light ? "vs" : "vs-dark"}
            onMount={handleEditorDidMount}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              smoothScrolling: true,
              scrollBeyondLastLine: false,
              padding: { top: 14, bottom: 14 },
              roundedSelection: true,
              cursorSmoothCaretAnimation: "on",
              // remove orange highlight line
              renderLineHighlight: "none",
              selectionHighlight: false,
              occurrencesHighlight: "off",
              overviewRulerBorder: false,
              hideCursorInOverviewRuler: true,
              scrollbar: {
                verticalScrollbarSize: 10,
                horizontalScrollbarSize: 10,
              },
            }}
          />
        </div>

        {/* ✅ Terminal (single panel with stdin + output like real platforms) */}
        <div className="term-wrap">
          <div className="term-head">
            <div className="term-title">
              <i className="bx bx-terminal"></i> Terminal
            </div>
            <div className="term-actions">
              <button
                className="term-mini"
                onClick={() => {
                  setStdin("");
                  setOutput("Terminal cleared. Click Run ▶");
                }}
                title="Clear"
              >
                <i className="bx bx-trash"></i>
                Clear
              </button>
            </div>
          </div>

          <div className="term-body">
            <div className="term-stdin">
              <div className="term-label">STDIN (Input)</div>
              <textarea
                className="term-textarea"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder={`Example:\n10 20\n(or multi-line input)`}
              />
            </div>

            <div className="term-out">
              <div className="term-label">STDOUT / STDERR (Output)</div>
              <pre className="term-output">{output}</pre>
            </div>
          </div>

          <div className="term-foot">
            <span className="term-hint">
              Tip: Put program input in STDIN box → press Run or Ctrl+Enter
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

