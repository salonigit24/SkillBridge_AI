import { useState, useRef, useEffect } from "react";
import api from "../services/api";

const AIAssistantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "👋 Hi! I'm your SkillBridge AI Placement Copilot. Ask me anything about your readiness score, skill gaps, coding problems, or upcoming company placement drives!",
      suggestions: [
        "How do I improve my readiness score?",
        "Explain optimal approach for Two Sum",
        "How to improve my resume ATS score?",
        "TCS vs Infosys placement pattern",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (messageText) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg = { sender: "user", text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await api.post("/students/assistant-chat", { message: textToSend });
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: data.reply,
          suggestions: data.suggestions || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "I encountered a minor issue communicating with the placement engine. You can practice coding problems, analyze your skill gap, or take an assessment to boost your score!",
          suggestions: ["How do I improve my readiness score?", "Explore Recommended Jobs"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 print:hidden font-sans">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-3 rounded-full shadow-2xl flex items-center gap-2.5 transition transform hover:scale-105 border-2 border-white"
        >
          <span className="text-xl">🤖</span>
          <span className="text-sm font-bold tracking-wide">AI Placement Copilot</span>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
        </button>
      )}

      {isOpen && (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-2xl w-80 sm:w-96 flex flex-col h-[480px] overflow-hidden">
          {/* Header */}
          <div className="bg-primary-700 text-white p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl bg-primary-800 p-1.5 rounded-lg">🤖</span>
              <div>
                <h3 className="text-sm font-bold leading-tight">SkillBridge AI Copilot</h3>
                <p className="text-[11px] text-primary-200">Smart Placement & Interview Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-primary-200 hover:text-white text-lg p-1"
            >
              ✕
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-gray-50 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                    m.sender === "user"
                      ? "bg-primary-600 text-white rounded-br-none shadow-sm"
                      : "bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-sm"
                  }`}
                  style={{ whiteSpace: "pre-line" }}
                >
                  {m.text}
                </div>

                {/* Suggestions Pills */}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {m.suggestions.map((sugg, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleSend(sugg)}
                        className="bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100 px-2.5 py-1 rounded-full text-[10px] font-medium transition"
                      >
                        {sugg}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-1.5 text-gray-400 text-xs italic bg-white p-2.5 rounded-xl border w-fit">
                <span className="animate-spin text-primary-600">●</span> AI Copilot is thinking...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t flex gap-2 items-center"
          >
            <input
              type="text"
              placeholder="Ask about placement, coding, or score..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-primary-600 hover:bg-primary-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold disabled:opacity-50 transition"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AIAssistantWidget;
