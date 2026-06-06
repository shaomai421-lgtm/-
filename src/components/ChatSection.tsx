import React, { useState, useRef, useEffect } from "react";
import { TRANSLATIONS, Language, UserRole, ChatMessage } from "../types";
import { Send, Users, Compass, Bot, Sparkles, User, RefreshCw, Download, Volume2, VolumeX, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChatSectionProps {
  language: Language;
  courseTitle: string;
  role: UserRole;
}

export default function ChatSection({ language, courseTitle, role }: ChatSectionProps) {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [isPlayingId, setIsPlayingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Clean speech synthesis on unmount
  useEffect(() => {
    return () => {
      try {
        if (typeof window !== "undefined" && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch (err) {
        console.error("Speech síntesis cleanup error:", err);
      }
    };
  }, []);

  const toggleSpeech = (id: string, text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    if (isPlayingId === id) {
      window.speechSynthesis.cancel();
      setIsPlayingId(null);
    } else {
      window.speechSynthesis.cancel();
      // Remove speaker headers like [协同智能体] or similar formatting from spoken text
      const speakText = text.replace(/\[.*?\]/g, "").replace(/[`*#_]/g, "");
      const utterance = new SpeechSynthesisUtterance(speakText);
      utterance.lang = language === "zh" ? "zh-CN" : "en-US";
      utterance.onend = () => setIsPlayingId(null);
      utterance.onerror = () => setIsPlayingId(null);
      window.speechSynthesis.speak(utterance);
      setIsPlayingId(id);
    }
  };

  const exportChat = () => {
    let markdown = `# ${courseTitle} - ${language === "zh" ? "1-on-1 协同智能体对话记录" : "1-on-1 Copilot Dialogue Transcript"}\n`;
    markdown += `* ${language === "zh" ? "生成时间" : "Generated on"}: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n`;
    markdown += `* ${language === "zh" ? "运行身份" : "Persona Role"}: ${role === "teacher" ? (language === "zh" ? "教研协同专家" : "Faculty Advisor") : (language === "zh" ? "主讲导师" : "Study Tutor")}\n\n`;
    markdown += `---\n\n`;

    messages.forEach((msg) => {
      const actorName = msg.role === "model" 
        ? (role === "teacher" ? (language === "zh" ? "🤖 协同智能体" : "🤖 Copilot Agent") : (language === "zh" ? "🧑‍🏫 主讲导师" : "🧑‍🏫 Study Tutor"))
        : (language === "zh" ? "👤 我的提问" : "👤 My Query");
      markdown += `### ${actorName} *(${msg.timestamp})*\n\n${msg.text}\n\n`;
    });

    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${courseTitle.replace(/\s+/g, "_")}_copilot_${Date.now()}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Set up initial greeting when course or role shifts
  useEffect(() => {
    const isZh = language === "zh";
    const greeting = role === "teacher"
      ? (isZh 
          ? `[协同智能体] 尊敬的教授，欢迎来到《${courseTitle}》教研工作台。我可以帮您定制专业大纲大框架、设计15分钟翻转学生活动方案、编写重难点讲义案例，或是推荐多元评估分配比例。请告诉我您的具体建设痛点？`
          : `[Copilot Agent] Welcome Professor! I am your curriculum co-design advisor for "${courseTitle}". I stand ready to assist in drafting structured lecture modules, active classroom strategies, rubric configurations, or core concept assessments. To start, how may I support your planning course building blocks?`)
      : (isZh
          ? `[主讲导师] 同学你好！欢迎加入《${courseTitle}》极速通关营。不管是有生涩难懂的概念机制，还是作业试题无从下手，我都擅长通过最通俗幽默的隐喻比喻让你融会贯通。有什么想问我的？`
          : `[Study Tutor] Hello peer scholar! Welcome to "${courseTitle}" interactive camp. If you face compiler bugs, obscure textbook diagrams, mathematical puzzles, or homework assignments, ask me. I communicate via intuitive analogies and concrete, simple examples. Ask me any question to start!`);
    
    setMessages([
      {
        id: "greet-1",
        role: "model",
        text: greeting,
        timestamp: new Date().toLocaleTimeString(),
      }
    ]);
  }, [courseTitle, role, language]);

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle active preset question clicks
  const handlePresetClick = (preset: string) => {
    setInputText(preset);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: inputText,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const chatPayload = [...messages, userMsg].map((m) => ({
        role: m.role,
        text: m.text
      }));

      const response = await fetch("/api/course/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatPayload,
          context: courseTitle,
          role,
          language
        })
      });

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: "model",
          text: data.message || "No model response returned.",
          timestamp: new Date().toLocaleTimeString()
        }
      ]);

    } catch (error) {
      console.error("Error communicating with general copilot:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    const isZh = language === "zh";
    const greeting = role === "teacher"
      ? (isZh 
          ? `[协同智能体] 已重置教研上下文。针对《${courseTitle}》，我们可以重新策划任何模块、课件细节或测评矩阵。您的新想法是？`
          : `[Copilot Agent] Context updated. What brand-new academic module, slide outline, or grade distribution strategy shall we conceptualize for "${courseTitle}"?`)
      : (isZh
          ? `[主讲导师] 内存已经重新刷新！关于《${courseTitle}》有哪些生涩的公式、难编的代码，咱们重新来看，我继续帮您一网打尽。`
          : `[Study Tutor] Memory reset active! Shoot me any code question, dynamic textbook concept, or math theorem of "${courseTitle}".`);
    
    setMessages([
      {
        id: `greet-reset`,
        role: "model",
        text: greeting,
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  };

  // Dual-perspective clickable question presets depending on role status
  const presets = role === "teacher"
    ? (language === "zh"
        ? [
            "帮我编写一个针对该课程最核心重难点的15分钟课堂翻转讨论教案方案。",
            "我该如何对这门课设计差异性平时评估比例？给出一套量规样本学分方案。",
            "如何设计一个有学术挑战力的大学高阶期末实验？写出大纲与指导规范。"
          ]
        : [
            "Draft a 15-minute case study flip workshop explaining active paradoxes.",
            "Formulate alternate grading criteria options with separate weights.",
            "Write a checklist guide for our final advanced hands-on lab sandbox."
          ])
    : (language === "zh"
        ? [
            "该课程最核心、最容易挂科的核心概念是什么？帮我举一个爆笑通俗的比喻解释它。",
            "我完全没有任何写代码的基础，如何合理支配当前图谱周期的学习时间？",
            "帮我把本门课第三周的数学核心公式用大白话和图形连线的方式推演开来。"
          ]
        : [
            "Explain the single most complex core theorem using a super funny analogy.",
            "I have zero coding baseline. Plan my hours to conquer our map landmarks.",
            "Deconstruct the key derivative equations in extremely clear English metrics."
          ]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-[510px]">
      {/* Left Chat Window Box */}
      <div className="xl:col-span-8 border border-slate-200 bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden h-full">
        {/* Chat Header bar */}
        <div className="border-b border-slate-100 px-5 py-4 flex flex-wrap justify-between items-center bg-white gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
              <Bot className="h-5 w-5 text-blue-600 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">{t.copilotTitle}</h4>
              <p className="text-[11px] text-slate-400 font-semibold">
                {role === "teacher" ? t.roleTeacher : t.roleStudent}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportChat}
              disabled={messages.length <= 1}
              className={`px-3 py-1.5 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
              title="Export dialogue history as Markdown (.md)"
            >
              <Download className="h-3.5 w-3.5 text-blue-500" />
              {language === "zh" ? "导出记录" : "Export"}
            </button>
            <button
              onClick={resetChat}
              className="px-3 py-1.5 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase shadow-sm cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Messaging Area container scrollable */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isModel = msg.role === "model";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isModel ? "mr-auto" : "ml-auto flex-row-reverse"}`}
              >
                {/* Avatar Bullet icons */}
                <div className={`h-8 w-8 rounded-full border border-slate-200/55 flex items-center justify-center flex-shrink-0 shadow-sm ${
                  isModel ? "bg-indigo-50 text-indigo-600" : "bg-emerald-50 text-emerald-600"
                }`}>
                  {isModel ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className={`p-3 border rounded-xl leading-relaxed text-xs shadow-sm ${
                    isModel ? "bg-white border-slate-150 text-slate-800" : "bg-blue-600 border-blue-600 text-white"
                  }`}>
                    {msg.text.split("\n").map((line, lIdx) => (
                      <React.Fragment key={lIdx}>
                        {line}
                        <br />
                      </React.Fragment>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between gap-3 px-1 text-[9px] text-slate-400 font-mono tracking-wide">
                    {isModel ? (
                      <button
                        type="button"
                        onClick={() => toggleSpeech(msg.id, msg.text)}
                        className="flex items-center gap-1 text-slate-450 hover:text-blue-600 transition-colors bg-white/70 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 px-2 py-0.5 rounded-lg font-sans font-bold cursor-pointer"
                        title="Play text-to-speech classroom audio reading"
                      >
                        {isPlayingId === msg.id ? (
                          <>
                            <VolumeX className="h-3 w-3 text-rose-500 animate-pulse" />
                            <span className="text-[8px] text-rose-500 uppercase">{language === "zh" ? "停止朗读" : "Stop TTS"}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3 text-blue-500" />
                            <span className="text-[8px] text-blue-600 uppercase">{language === "zh" ? "AI 语音朗读" : "Listen Audio"}</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div />
                    )}
                    <span>{msg.timestamp}</span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {loading && (
            <div className="flex gap-3 pr-[15%]">
              <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 animate-spin border border-blue-105">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="p-3 bg-slate-100/60 border border-slate-200/50 rounded-xl text-xs text-slate-500 font-mono flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                {t.agentThinking}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Sender Action Form bar */}
        <form
          onSubmit={handleSend}
          className="border-t border-slate-100 p-3.5 bg-white flex gap-2.5 flex-shrink-0"
        >
          <input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={role === "teacher" ? t.chatPlaceholderTeacher : t.chatPlaceholderStudent}
            className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
          />
          <button
            type="submit"
            id="chat-send-btn"
            disabled={!inputText.trim() || loading}
            className={`px-4.5 py-2.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-sans font-bold transition-all ${
              !inputText.trim() || loading
                ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-blue-600 border-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-100"
            }`}
          >
            <Send className="h-4 w-4 animate-slow" />
            {t.btnSend}
          </button>
        </form>
      </div>

      {/* Right Presets Sidebar Window */}
      <div className="xl:col-span-4 flex flex-col gap-4 h-full">
        <div className="border border-slate-100 bg-slate-50/50 p-6 rounded-2xl space-y-4 h-full overflow-y-auto flex flex-col justify-between shadow-sm shadow-slate-100/50">
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
              {role === "teacher" ? "教研协同专家预案 (Faculty Presets)" : "高效学习导师导读 (Student Presets)"}
            </h5>
            <p className="text-[11px] text-slate-400 leading-normal">
              {role === "teacher" ? t.copilotSubTeacher : t.copilotSubStudent}
            </p>
          </div>

          <div className="space-y-2.5 flex-1 mt-4">
            {presets.map((preset, pIdx) => (
              <button
                key={pIdx}
                type="button"
                id={`preset-btn-${pIdx}`}
                onClick={() => handlePresetClick(preset)}
                className="w-full text-left p-3.5 border border-slate-200 bg-white rounded-xl text-[11px] font-sans font-medium text-slate-600 hover:text-slate-900 hover:border-blue-200 hover:bg-blue-50/20 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 leading-relaxed"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="border-t border-slate-200/60 pt-3 text-[10px] text-slate-400 font-mono tracking-wide flex items-center gap-1.5 uppercase mt-4">
            <Compass className="h-3.5 w-3.5 text-slate-400" />
            Adaptive Context Active
          </div>
        </div>
      </div>
    </div>
  );
}
