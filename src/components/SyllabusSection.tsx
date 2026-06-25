import React, { useState, useEffect } from "react";
import { TRANSLATIONS, Language, Syllabus, UserRole } from "../types";
import { BookOpen, Sparkles, Award, Clock, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SyllabusSectionProps {
  language: Language;
  courseTitle: string;
  role: UserRole;
}

export default function SyllabusSection({ language, courseTitle, role }: SyllabusSectionProps) {
  const t = TRANSLATIONS[language];
  const [credits, setCredits] = useState<number>(3);
  const [level, setLevel] = useState<string>("Intermediate");
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Student module completion tracking state
  const [completedModules, setCompletedModules] = useState<Record<string, boolean>>({});

  const isTeacher = role === "teacher";

  const generateSyllabus = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const response = await fetch("/api/course/generate-syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: courseTitle,
          credits,
          level,
          language
        }),
      });
      const data = await response.json();
      setSyllabus(data);
      if (data.modules && data.modules.length > 0) {
        setExpandedId(data.modules[0].id);
      }
    } catch (error) {
      console.error("Error generating syllabus:", error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Auto-trigger load on courseTitle/credits/level change, or on mount
  useEffect(() => {
    generateSyllabus(true);
  }, [courseTitle, credits, level]);

  const currentLevelLabel = (lvl: string) => {
    switch (lvl) {
      case "Beginner": return t.levelBeginner;
      case "Intermediate": return t.levelIntermediate;
      case "Advanced": return t.levelAdvanced;
      default: return t.levelIntermediate;
    }
  };

  const toggleModuleCompleted = (moduleId: string) => {
    setCompletedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  // Calculate completed percent
  const totalModulesCount = syllabus?.modules?.length || 0;
  const completedCount = Object.values(completedModules).filter(Boolean).length;
  const completedPercent = totalModulesCount > 0 ? Math.round((completedCount / totalModulesCount) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Controls Box (Differentiated for Teacher vs Student) */}
      <div className={`border-2 border-slate-900 bg-white p-6 rounded-xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-4`}>
        {isTeacher ? (
          <>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold uppercase">
                  教研培养大纲工作台
                </span>
              </div>
              <h3 className="text-lg font-bold font-sans text-slate-900 flex items-center gap-2 mt-1">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                {t.syllabusFormTitle}
              </h3>
              <p className="text-slate-500 text-xs mt-1">
                {language === "zh"
                  ? "作为[教师/教研管理员]，您可以灵活调整学分和学生层次，AI 专家将自动生成符合教学规范的国家一流标准大纲。"
                  : "As an instructor, customize credit weighting and targeting depth. The AI will align standard syllabus modules."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Credits selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-600 font-bold uppercase">{t.syllabusFormCredits}</label>
                <div className="flex gap-2">
                  {[2, 3, 4, 5].map((cred) => (
                    <button
                      key={cred}
                      type="button"
                      id={`credit-btn-${cred}`}
                      onClick={() => setCredits(cred)}
                      className={`flex-1 border-2 border-slate-900 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                        credits === cred 
                          ? "bg-slate-900 text-white shadow-[2px_2px_0px_0px_rgba(99,102,241,1)]" 
                          : "bg-white text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      {cred} {t.syllabusCreditsUnit}
                    </button>
                  ))}
                </div>
              </div>

              {/* Level Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-600 font-bold uppercase">{t.syllabusFormLevel}</label>
                <div className="flex gap-2">
                  {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      id={`level-btn-${lvl}`}
                      onClick={() => setLevel(lvl)}
                      className={`flex-1 border-2 border-slate-900 py-1.5 rounded-lg text-xs font-sans font-medium transition-all ${
                        level === lvl 
                          ? "bg-slate-900 text-white shadow-[2px_2px_0px_0px_rgba(16,185,129,1)]" 
                          : "bg-white text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      {lvl === "Beginner" ? "Bgn" : lvl === "Intermediate" ? "Core" : "Adv"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-4 justify-between">
              <p className="text-xs text-slate-500 font-mono">
                {language === "zh" 
                  ? `大纲规划: 《${courseTitle}》 • 学时: ${credits * 16}学时 • 核心能级: ${currentLevelLabel(level)}`
                  : `Setting: ${courseTitle} • Hours: ${credits * 16}h • Depth: ${currentLevelLabel(level)}`}
              </p>

              <button
                onClick={() => generateSyllabus(false)}
                disabled={loading}
                className={`w-full sm:w-auto px-5 py-2.5 border-2 border-slate-900 rounded-xl text-xs font-sans font-bold flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-none transition-all ${
                  loading 
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                    : "bg-indigo-300 text-slate-950 hover:bg-indigo-400"
                }`}
              >
                <Sparkles className="h-4 w-4 animate-spin-slow" />
                {loading ? t.generating : t.btnGenerateSyllabus}
              </button>
            </div>
          </>
        ) : (
          // Student Syllabus View Header
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  官方培养大纲已锁定 (Official)
                </span>
              </div>
              <h3 className="text-lg font-bold font-sans text-slate-900 flex items-center gap-2 mt-1">
                <BookOpen className="h-5 w-5 text-emerald-600" />
                {language === "zh" ? "《" + courseTitle + "》自学导学大纲" : "Course Syllabus & Study Tracker"}
              </h3>
              <p className="text-slate-500 text-xs">
                {language === "zh"
                  ? "当前大纲及考核比例由主讲教授官方锁定。您可以在下方查看各模块学习要求，并钩选自学进度进行通关跟踪！"
                  : "The official course syllabus is locked. Below, explore milestones, objectives, and tick checkboxes to track your study progress!"}
              </p>
            </div>

            {/* Student Study Progress Ring */}
            <div className="bg-emerald-50/50 border border-emerald-200/60 rounded-xl p-3 flex items-center gap-3 w-full md:w-auto flex-shrink-0">
              <div className="space-y-0.5">
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wide">
                  {language === "zh" ? "我的模块通关率" : "Modules Cleared"}
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {completedCount} / {totalModulesCount} ({completedPercent}%)
                </p>
              </div>
              <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${completedPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Core Display */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 space-y-3"
          >
            <div className="relative">
              <div className="h-10 w-10 border-4 border-slate-900 border-t-indigo-500 rounded-full animate-spin"></div>
              <Sparkles className="h-5 w-5 text-indigo-500 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <p className="text-sm font-bold text-slate-800">{t.generating}</p>
            <p className="text-slate-400 text-xs text-center px-4 max-w-xs leading-relaxed">
              {language === "zh" 
                ? "智能体正在匹配国家精品课程认证数据库，精算学时分配中..." 
                : "Structuring learning elements and matching competency taxonomies..."}
            </p>
          </motion.div>
        ) : syllabus ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left Module Navigation list */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono font-bold text-slate-800 uppercase tracking-widest">
                  {language === "zh" ? "课程里程碑模块安排" : "Course Milestone Modules"}
                </h4>
                <div className="text-xs bg-slate-100 border border-slate-900 px-2 py-0.5 rounded-md font-mono text-slate-800 font-bold">
                  {syllabus.totalHours} {language === "zh" ? "总研讨学时" : "Total Study Hours"}
                </div>
              </div>

              {syllabus.modules.map((mod, idx) => {
                const isOpen = expandedId === mod.id;
                const isCompleted = !!completedModules[mod.id];
                return (
                  <div
                    key={mod.id}
                    className={`border-2 border-slate-900 bg-white rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] overflow-hidden transition-all ${
                      isCompleted ? "border-emerald-600 bg-emerald-50/10 shadow-[4px_4px_0px_0px_rgba(16,185,129,1)]" : ""
                    }`}
                  >
                    <div className="w-full flex justify-between items-center bg-slate-50 hover:bg-slate-100 transition-colors border-b-2 border-slate-900">
                      
                      {/* Checkbox for student mode on left */}
                      {!isTeacher && (
                        <div className="pl-4 pr-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleModuleCompleted(mod.id)}
                            className={`h-5 w-5 border-2 rounded flex items-center justify-center transition-all ${
                              isCompleted 
                                ? "bg-emerald-500 border-emerald-600 text-white font-bold" 
                                : "border-slate-400 bg-white hover:border-slate-600"
                            }`}
                          >
                            {isCompleted && "✓"}
                          </button>
                        </div>
                      )}

                      <button
                        onClick={() => setExpandedId(isOpen ? null : mod.id)}
                        className="flex-1 text-left p-4 flex justify-between items-center"
                      >
                        <div className="space-y-1 pr-4">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                            isCompleted 
                              ? "bg-emerald-100 border-emerald-300 text-emerald-900" 
                              : "bg-indigo-100 border-indigo-200 text-indigo-900"
                          }`}>
                            Module 0{idx + 1} {isCompleted && (language === "zh" ? "• 已通关" : "• Mastered")}
                          </span>
                          <h4 className={`font-bold text-sm mt-1 ${isCompleted ? "text-emerald-900 line-through decoration-emerald-500" : "text-slate-900"}`}>
                            {mod.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-xs border border-slate-900 px-2 py-0.5 bg-white rounded font-mono font-medium text-slate-700 flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-500" />
                            {mod.hours}h
                          </div>
                          <span className="text-xs border border-slate-900 h-5 w-5 flex items-center justify-center rounded-full bg-slate-900 text-white font-mono font-bold leading-none">
                            {isOpen ? "-" : "+"}
                          </span>
                        </div>
                      </button>
                    </div>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          className="overflow-hidden bg-white text-slate-800"
                        >
                          <div className="p-5 space-y-4 text-xs leading-relaxed border-t border-slate-100">
                            <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                              <span className="font-bold text-slate-900 uppercase font-mono tracking-wide text-[10px]">
                                {language === "zh" ? "● 核心知识重难点与学力要求" : "● Competency Objectives"}
                              </span>
                              <p className="text-slate-600 mt-1">{mod.objectives}</p>
                            </div>

                            <div className="space-y-1">
                              <span className="font-bold text-slate-900 uppercase font-mono tracking-wide text-[10px]">
                                {language === "zh" ? "● 模块讲授概述" : "● Description"}
                              </span>
                              <p className="text-slate-600 mt-1">{mod.description}</p>
                            </div>

                            <div className="space-y-2 pt-1">
                              <span className="font-bold text-slate-900 uppercase font-mono tracking-wide text-[10px]">
                                {language === "zh" ? "● 支撑知识点集群" : "● Sub-concept nodes"}
                              </span>
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {mod.topics.map((t, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2.5 py-1 bg-white border border-slate-900 rounded-md text-[11px] font-sans text-slate-800 flex items-center gap-1"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Right Meta Column */}
            <div className="lg:col-span-4 space-y-6">
              {/* Requirements & Prerequisites card */}
              <div className="border-2 border-slate-900 bg-white p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-3.5">
                <h4 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-widest flex items-center gap-1">
                  <ArrowRight className="h-4 w-4 text-emerald-500" />
                  {t.prerequisites}
                </h4>
                <div className="space-y-2">
                  {syllabus.prerequisites.map((pre, idx) => (
                    <div
                      key={idx}
                      className="p-2 border border-slate-200 bg-slate-50 rounded-lg text-xs text-slate-700 flex items-center gap-2"
                    >
                      <span className="h-5 w-5 bg-slate-900 text-white rounded text-[10px] font-mono flex items-center justify-center font-bold">
                        0{idx + 1}
                      </span>
                      {pre}
                    </div>
                  ))}
                </div>
              </div>

              {/* Multi-Criteria Assessment ratio cards with Student-specific study advice! */}
              <div className="border-2 border-slate-900 bg-emerald-50 p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-3">
                <h4 className="text-xs font-mono font-bold text-emerald-950 uppercase tracking-widest flex items-center gap-1">
                  <Award className="h-4 w-4 text-emerald-700" />
                  {t.assessmentMethod}
                </h4>

                <div className="space-y-3 pt-1 text-xs">
                  {[
                    { label: t.assessmentHomework, val: syllabus.assessment.homework, color: "bg-indigo-300", tipZh: "按时钩选自学路径任务，完成微自测通关", tipEn: "Maintain active self-test completion in path." },
                    { label: t.assessmentExam, val: syllabus.assessment.exam, color: "bg-emerald-300", tipZh: "考试范围为图谱概念点，提问助教可查缺补漏", tipEn: "Grounded directly in Knowledge Map definitions." },
                    { label: t.assessmentProject, val: syllabus.assessment.project, color: "bg-amber-300", tipZh: "结合仿真实验教案，动手写代码或发表小论文", tipEn: "Focus heavily on the active flip classroom lab resources." },
                    { label: t.assessmentParticipation, val: syllabus.assessment.participation, color: "bg-rose-300", tipZh: "在 1对1 助教互动中多提学术问题，系统自动积分", tipEn: "Engage with Copilot regarding formulas & system logic." }
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between font-medium text-[11px] text-slate-800">
                        <span>{item.label}</span>
                        <span className="font-mono text-slate-950 font-bold">{item.val}</span>
                      </div>
                      <div className="w-full h-3 border border-slate-900 bg-white rounded overflow-hidden">
                        <div
                          className={`h-full border-r border-slate-900 ${item.color}`}
                          style={{ width: item.val }}
                        />
                      </div>
                      {!isTeacher && (
                        <p className="text-[10px] text-slate-400 italic">
                          💡 {language === "zh" ? item.tipZh : item.tipEn}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-slate-200 bg-white rounded-2xl text-center space-y-3 shadow-inner">
            <BookOpen className="h-10 w-10 text-slate-300 animate-pulse" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-700">
                {language === "zh" ? "高阶智能体学术委员会已上线" : "Academic Syllabus Agent Online"}
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {language === "zh" 
                  ? `点击上方“生成”按钮。将利用服务器端大模型对《${courseTitle}》做完整的国家一流本科标准规划。`
                  : `Please click the button above to authorize the AI engine to generate standard outcomes for "${courseTitle}".`}
              </p>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
