import Editor from "@monaco-editor/react";
import { useRef, useState, useEffect, useCallback } from "react";
import { Maximize2, Minimize2, RotateCcw } from "lucide-react";
import axiosClient from "../utils/axiosClient";

const STORAGE_PREFIX = "cs_code_";

function getInitialCodeState(problem, lang) {
  if (problem?._id) {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}${problem._id}_${lang}`);
      if (saved !== null) {
        return { code: saved, saveState: "Auto-saved" };
      }
    } catch {
      // ignore storage errors
    }
  }
  const bp = problem?.boilerPlateCode?.find((b) => b.language === lang);
  return { code: bp?.boilerPlate || "", saveState: "Ready" };
}

function EditorArea({
  problem,
  setSubmitResult,
  setRunResult,
  setLoadingRun,
  setLoadingSubmit,
  onRunStart,
  onSubmitStart,
  onRegisterActions,
  onCursorChange,
  isExpanded = false,
  onToggleExpand,
}) {
  const editorRef = useRef(null);
  const [language, setLanguage] = useState("cpp");
  const initial = getInitialCodeState(problem, "cpp");
  const [code, setCode] = useState(initial.code);
  const [fontSize, setFontSize] = useState(13);
  const [saveState, setSaveState] = useState(initial.saveState);

  const getBoilerplate = useCallback(
    (lang) => {
      const bp = problem?.boilerPlateCode?.find((b) => b.language === lang);
      return bp?.boilerPlate || "";
    },
    [problem]
  );

  // Persist code edits locally as auto-saved
  const handleCodeChange = (newVal) => {
    const val = newVal ?? "";
    setCode(val);
    if (problem?._id) {
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${problem._id}_${language}`, val);
        setSaveState("Auto-saved");
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleLanguageChange = (e) => {
    const nextLang = e.target.value;
    setLanguage(nextLang);
    const nextState = getInitialCodeState(problem, nextLang);
    setCode(nextState.code);
    setSaveState(nextState.saveState);
  };

  const handleReset = () => {
    const bp = getBoilerplate(language);
    setCode(bp);
    if (problem?._id) {
      try {
        localStorage.removeItem(`${STORAGE_PREFIX}${problem._id}_${language}`);
      } catch {
        // ignore
      }
    }
    setSaveState("Reset");
  };

  const cycleFontSize = () => {
    setFontSize((prev) => (prev === 13 ? 14 : prev === 14 ? 15 : 13));
  };

  const latestRef = useRef({ language, problem, code });
  useEffect(() => {
    latestRef.current = { language, problem, code };
  }, [language, problem, code]);

  const onRunClick = useCallback(async () => {
    const { language: lang, problem: prob, code: currentCode } = latestRef.current;
    if (!prob?._id) return;
    const value = editorRef.current ? editorRef.current.getValue() : currentCode;
    try {
      if (onRunStart) onRunStart();
      setLoadingRun(true);
      const response = await axiosClient.post(`/submission/run/${prob._id}`, {
        code: value,
        language: lang,
      });
      setRunResult(response.data);
    } catch (error) {
      console.error("Run failed:", error);
    } finally {
      setLoadingRun(false);
    }
  }, [onRunStart, setLoadingRun, setRunResult]);

  const onSubmitClick = useCallback(async () => {
    const { language: lang, problem: prob, code: currentCode } = latestRef.current;
    if (!prob?._id) return;
    const value = editorRef.current ? editorRef.current.getValue() : currentCode;
    try {
      if (onSubmitStart) onSubmitStart();
      if (setLoadingSubmit) setLoadingSubmit(true);
      const response = await axiosClient.post(
        `/submission/submit/${prob._id}`,
        {
          code: value,
          language: lang,
        }
      );
      setSubmitResult(response.data.result);
    } catch (error) {
      console.error("Submit failed:", error);
    } finally {
      if (setLoadingSubmit) setLoadingSubmit(false);
    }
  }, [onSubmitStart, setLoadingSubmit, setSubmitResult]);

  useEffect(() => {
    if (onRegisterActions) {
      onRegisterActions({ run: onRunClick, submit: onSubmitClick });
    }
  }, [onRegisterActions, onRunClick, onSubmitClick]);

  function handleEditorWillMount(monaco) {
    monaco.editor.defineTheme("platform-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "E58F6B" },
        { token: "string", foreground: "A3D17F" },
        { token: "number", foreground: "E3C275" },
        { token: "type", foreground: "86B6E8" },
        { token: "comment", foreground: "5F636B", fontStyle: "italic" },
      ],
      colors: {
        "editor.background": "#111215",
        "editor.foreground": "#E8E6E1",
        "editor.lineHighlightBackground": "#17191D",
        "editorLineNumber.foreground": "#4A4E55",
        "editorLineNumber.activeForeground": "#A3A5AB",
        "editorCursor.foreground": "#C6F135",
        "editor.selectionBackground": "#C6F13533",
      },
    });
  }

  function handleEditorDidMount(editor, monaco) {
    editorRef.current = editor;

    editor.onDidChangeCursorPosition((e) => {
      if (onCursorChange) {
        onCursorChange({
          line: e.position.lineNumber,
          col: e.position.column,
        });
      }
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunClick();
    });
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
      () => {
        onSubmitClick();
      }
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full bg-[#111215] overflow-hidden">
      {/* Editor Chrome Bar */}
      <div className="h-[38px] flex items-center justify-between px-3 bg-[#111215] border-b border-[#24272D] shrink-0">
        <div className="flex items-center gap-3">
          <select
            aria-label="Language"
            className="h-[26px] bg-[#17191D] hover:bg-[#1E2126] border border-[#31353C] text-[#E8E6E1] text-[12px] rounded-[6px] px-2.5 focus:outline-none focus:border-[#C6F135] cursor-pointer font-medium"
            value={language}
            onChange={handleLanguageChange}
          >
            <option value="cpp" className="bg-[#111215]">
              C++
            </option>
            <option value="java" className="bg-[#111215]">
              Java
            </option>
            <option value="python" className="bg-[#111215]">
              Python
            </option>
          </select>

          <span className="font-mono text-[11px] text-[#7A7D84]">
            {saveState}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Reset to starter code"
            className="h-[26px] px-2 rounded-[6px] text-[12px] text-[#7A7D84] hover:text-[#E8E6E1] hover:bg-[#17191D] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={cycleFontSize}
            title="Cycle font size"
            className="h-[26px] px-2 rounded-[6px] font-mono text-[11.5px] text-[#7A7D84] hover:text-[#E8E6E1] hover:bg-[#17191D] cursor-pointer"
          >
            Font {fontSize}
          </button>

          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              title={isExpanded ? "Restore split view" : "Expand editor"}
              className="hidden lg:inline-flex h-[26px] px-2 rounded-[6px] text-[12px] text-[#7A7D84] hover:text-[#E8E6E1] hover:bg-[#17191D] items-center gap-1 cursor-pointer"
            >
              {isExpanded ? (
                <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
              <span>{isExpanded ? "Restore" : "Expand"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 w-full min-h-0 relative overflow-hidden">
        <Editor
          height="100%"
          width="100%"
          beforeMount={handleEditorWillMount}
          onMount={handleEditorDidMount}
          onChange={handleCodeChange}
          language={language}
          value={code || "// Write your solution here"}
          theme="platform-dark"
          options={{
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize,
            fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace',
            fontLigatures: false,
            lineHeight: 20,
            padding: { top: 12, bottom: 12 },
            wordWrap: "on",
            scrollBeyondLastLine: false,
            lineNumbersMinChars: 3,
            renderLineHighlight: "line",
            quickSuggestions: false,
            suggestOnTriggerCharacters: false,
            parameterHints: { enabled: false },
            hover: { enabled: false },
            suggest: { showSuggestions: false },
          }}
        />
      </div>
    </div>
  );
}

export default EditorArea;
