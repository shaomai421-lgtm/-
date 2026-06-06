import React, { useState } from "react";
import { TRANSLATIONS, Language, LearningPath } from "../types";
import { Compass, Sparkles, BookOpen, CheckSquare, Layers, HelpCircle, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LearningPathSectionProps {
  language: Language;
  courseTitle: string;
}

export default function LearningPathSection({ language, courseTitle }: LearningPathSectionProps) {
  const t = TRANSLATIONS[language];
  const [profile, setProfile] = useState<string>("");
  const [weeks, setWeeks] = useState<number>(4);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Checked tasks state map for self-tracking progress
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

  const generatePath = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/course/generate-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: courseTitle,
          studentProfile: profile || "Beginner study path",
          durationWeeks: weeks,
          language
        }),
      });
      const data = await response.json();
      setPath(data);
      setCheckedTasks({});
    } catch (error) {
      console.error("Error generating learning path:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskToggle = (taskKey: string) => {
    setCheckedTasks({
      ...checkedTasks,
      [taskKey]: !checkedTasks[taskKey]
    });
  };

  return (
    <div className="space-y-6">
      {/* Configure Pathways form */}
      <div className="border border-slate-200 bg-white p-6 rounded-2xl shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold font-sans text-slate-900 flex items-center gap-2">
            <Compass className="h-5 w-5 text-blue-600" />
            {t.pathFormTitle}
          </h3>
          <p className="text-slate-400 text-xs mt-1 leading-relaxed">
            {language === "zh"
              ? "输入您独特的知识储备、痛点或就业方向。智能辅导模块将实时调整后续周期的学习路径优先级。"
              : "Generate a fully personalized, outcome-mapped lesson plan designed specifically for your academic goals."}
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 font-bold uppercase">
              {t.studentProfileLabel}
            </label>
            <textarea
              value={profile}
              onChange={(e) => setProfile(e.target.value)}
              placeholder={t.studentProfilePlaceholder}
              className="w-full text-xs p-3.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all leading-relaxed h-20"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-2">
            {/* Setting weeks duration */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-mono text-slate-400 font-bold uppercase pr-2">
                {t.studyWeeksLabel}:
              </span>
              <div className="flex gap-1.5 flex-1">
                {[2, 3, 4, 6].map((w) => (
                  <button
                    key={w}
                    type="button"
                    id={`week-selector-${w}`}
                    onClick={() => setWeeks(w)}
                    className={`px-3.5 py-1.5 border rounded-full text-xs font-mono font-bold transition-all ${
                      weeks === w 
                        ? "bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-100" 
                        : "bg-white border-slate-200 text-slate-650 hover:bg-slate-50"
                    }`}
                  >
                    {w}w
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Action */}
            <button
              onClick={generatePath}
              disabled={loading}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border border-blue-600 text-xs font-sans font-bold flex items-center justify-center gap-2 transition-all ${
                loading 
                  ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed" 
                  : "bg-blue-600 border-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-105"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              {loading ? t.generating : t.btnGeneratePath}
            </button>
          </div>
        </div>
      </div>

      {/* Pathway timeline presentation */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-24 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 flex flex-col items-center justify-center space-y-3 shadow-inner"
          >
            <div className="h-8 w-8 border-2 border-transparent border-t-blue-600 border-r-blue-600 rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-600">{t.generating}</p>
          </motion.div>
        ) : path ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Strategy header Card */}
            <div className="border border-amber-100 bg-amber-50/20 p-5 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-900/80">
                {t.pathGoal}
              </span>
              <h4 className="text-sm font-bold text-slate-800">
                {path.focusArea}
              </h4>
              <p className="text-slate-500 text-xs mt-1 italic">
                {language === "zh" ? "适应性画像匹配反馈: " : "Agent Matching Persona Feedback: "}
                {path.persona}
              </p>
            </div>

            {/* Stepper Timeline list */}
            <div className="relative border-l border-slate-200/80 pl-6 ml-4 space-y-6">
              {path.steps.map((step, idx) => {
                const stepKeyRoot = `w${step.week}-idx${idx}`;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative"
                  >
                    {/* Circle Bullet Badge */}
                    <span className="absolute -left-10 top-0.5 h-8 w-8 rounded-full border border-blue-500 bg-blue-600 font-mono text-xs font-bold flex items-center justify-center text-white shadow-sm shadow-blue-105">
                      W{step.week}
                    </span>

                    {/* Step Content Box */}
                    <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow space-y-4">
                      {/* Week Theme Title */}
                      <div className="border-b border-slate-100 pb-3">
                        <span className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wide">
                          {t.weekLabel} {step.week} {t.weekUnit} • Progress Map
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm mt-1">{step.title}</h4>
                      </div>

                      {/* Flex grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        {/* Tasks Checklist */}
                        <div className="space-y-2">
                          <span className="font-bold text-slate-500 uppercase font-mono tracking-wide text-[10px] flex items-center gap-1.5">
                            <CheckSquare className="h-4 w-4 text-slate-400" />
                            {t.tasksLabel}
                          </span>
                          
                          <div className="space-y-1.5 mt-2">
                            {step.tasks.map((task, tIdx) => {
                              const tKey = `${stepKeyRoot}-t${tIdx}`;
                              const isChecked = !!checkedTasks[tKey];

                              return (
                                <button
                                  key={tIdx}
                                  type="button"
                                  id={`task-toggle-${tIdx}`}
                                  onClick={() => handleTaskToggle(tKey)}
                                  className={`w-full text-left p-2.5 rounded-xl border border-slate-200 flex items-start gap-2.5 transition-colors ${
                                    isChecked 
                                      ? "bg-slate-50 text-slate-400 line-through border-slate-150" 
                                      : "bg-white text-slate-700 hover:bg-slate-50"
                                  }`}
                                >
                                  <span className={`h-4 w-4 border rounded flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                                    isChecked ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-slate-350"
                                  }`}>
                                    {isChecked && <span className="text-[10px] leading-none font-bold">✓</span>}
                                  </span>
                                  <span className="text-[11px] leading-snug font-medium">{task}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Resources Guide */}
                        <div className="space-y-2">
                          <span className="font-bold text-slate-500 uppercase font-mono tracking-wide text-[10px] flex items-center gap-1.5">
                            <BookOpen className="h-4 w-4 text-slate-400" />
                            {t.resourcesPlaceholder}
                          </span>

                          <div className="space-y-2 mt-2">
                            {step.resources.map((res, rIdx) => (
                              <div
                                key={rIdx}
                                className="p-3 border-l-2 border-blue-500 bg-blue-50/30 rounded-r-xl text-[11px] text-slate-600 leading-relaxed font-sans shadow-sm"
                              >
                                {res}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Self Check Reflective Question */}
                      {step.selfCheckQuestion && (
                        <div className="border border-slate-100 bg-slate-50/40 p-3.5 rounded-xl text-xs leading-relaxed">
                          <p className="font-bold text-slate-600 flex items-center gap-1.5 text-[10px] tracking-wide font-mono uppercase mb-1">
                            <HelpCircle className="h-4 w-4 text-blue-500/80" />
                            {t.selfCheckLabel}
                          </p>
                          <p className="text-slate-500 italic">
                            "{step.selfCheckQuestion}"
                          </p>
                        </div>
                      )}

                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <div className="py-24 border border-dashed border-slate-200 bg-white rounded-2xl text-center space-y-3.5 shadow-sm shadow-slate-100/50">
            <Layers className="h-10 w-10 text-slate-350 animate-pulse animate-slow" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-700">
                {language === "zh" ? "定制个人通关备考路径" : "Formulate Adaptive Pathways"}
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {language === "zh"
                  ? `点击上方定制按钮，数字课程智能体将快速为您生成对口周密、带自测任务的复习通路。`
                  : `Input your previous experience to authorize our planning algorithms.`}
              </p>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
