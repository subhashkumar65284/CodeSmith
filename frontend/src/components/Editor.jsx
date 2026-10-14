import Editor from "@monaco-editor/react";
import { useRef, useState,useEffect } from "react";
import { Play, Send, Code2 } from "lucide-react";
import axiosClient from "../utils/axiosClient";

function EditorArea({ problem, setSubmitResult, setRunResult, loadingRun, loadingSubmit, setLoadingRun, setLoadingSubmit }) {
  const editorRef = useRef(null);
  const [language, setLanguage] = useState("cpp");
  const [code, setCode] = useState("");

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    if (problem?.boilerPlateCode) {
      const bp = problem.boilerPlateCode.find((b) => b.language === newLang);
      setCode(bp.boilerPlate);
    }
  };

  useEffect(() => {
    if (problem?.boilerPlateCode?.length > 0 && code === "") {
      const defaultBp = problem.boilerPlateCode.find(
        (bp) => bp.language === "cpp"
      );

      if (defaultBp) {
        setCode(defaultBp.boilerPlate || "");
      }
    }
  }, [problem]);

  function handleEditorDidMount(editor) {
    editorRef.current = editor;
  }

  const onRunClick = async () => {
    try {
      setLoadingRun(true);
      const response = await axiosClient.post(`/submission/run/${problem._id}`, {
        code: editorRef.current.getValue(),
        language: language
      });
      setRunResult(response.data);
    } catch (error) {
      console.error("Run failed:", error);
    } finally {
      setLoadingRun(false);
    }
  };

  const onSubmitClick = async () => {
    try {
      if (setLoadingSubmit) setLoadingSubmit(true);
      const response = await axiosClient.post(`/submission/submit/${problem._id}`, {
        code: editorRef.current.getValue(),
        language: language
      });
      setSubmitResult(response.data.result);
    } catch (error) {
      console.error("Submit failed:", error);
    } finally {
      if (setLoadingSubmit) setLoadingSubmit(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full overflow-hidden">
      {/* Editor Top Bar */}
      <div className="flex h-12 sm:h-14 items-center justify-between px-3 sm:px-4 bg-[#252526] border-b border-[#333333] shadow-md z-10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <Code2 className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0" />
          <div className="relative">
            <select
              className="appearance-none bg-[#3C3C3C] border border-[#454545] text-slate-200 text-xs sm:text-sm rounded-md pl-2.5 sm:pl-3 pr-7 sm:pr-8 py-1 sm:py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer font-medium"
              value={language}
              onChange={handleLanguageChange}
            >
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="python">Python</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 sm:px-2 text-slate-400">
              <svg
                className="fill-current h-3.5 w-3.5 sm:h-4 sm:w-4"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
              >
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onRunClick}
            disabled={loadingRun}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 bg-slate-700/60 hover:bg-slate-600 disabled:opacity-50 text-slate-200 text-xs sm:text-sm font-medium rounded-md transition-colors border border-slate-600 cursor-pointer disabled:cursor-not-allowed"
          >
            {loadingRun ? (
              <span className="loading loading-spinner loading-xs text-emerald-400"></span>
            ) : (
              <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            )}
            <span>{loadingRun ? "Running..." : "Run"}</span>
          </button>
          <button
            onClick={onSubmitClick}
            disabled={loadingSubmit}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-medium rounded-md transition-colors shadow-lg shadow-emerald-900/20 cursor-pointer disabled:cursor-not-allowed"
          >
            {loadingSubmit ? (
              <span className="loading loading-spinner loading-xs text-white"></span>
            ) : (
              <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            )}
            <span>{loadingSubmit ? "Submitting..." : "Submit"}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 w-full min-h-0 relative overflow-hidden">
        <Editor
          height="100%"
          width="100%"
          onMount={handleEditorDidMount}
          onChange={(newVal) => setCode(newVal || "")}
          language={language}
          value={code || "// some comment"}
          theme="vs-dark"
          options={{
            automaticLayout: true,
            minimap: { enabled: false },
            fontSize: 13,
            wordWrap: "on",
            scrollBeyondLastLine: false,
            lineNumbersMinChars: 3,
            quickSuggestions: false,
            suggestOnTriggerCharacters: false,
            parameterHints: {
              enabled: false,
            },
            hover: {
              enabled: false,
            },
            suggest: {
              showSuggestions: false,
            },
          }}
        />
      </div>
    </div>
  );
}

export default EditorArea;
