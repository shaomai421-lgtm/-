import React, { useState, useEffect } from "react";
import { TRANSLATIONS, Language, LearningPath, UserRole } from "../types";
import { Compass, Sparkles, BookOpen, CheckSquare, Layers, HelpCircle, ArrowRight, ShieldCheck, Users, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LearningPathSectionProps {
  language: Language;
  courseTitle: string;
  role: UserRole;
}

export default function LearningPathSection({ language, courseTitle, role }: LearningPathSectionProps) {
  const t = TRANSLATIONS[language];
  const [profile, setProfile] = useState<string>("");
  const [weeks, setWeeks] = useState<number>(4);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Checked tasks state map for self-tracking progress
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

  // Teacher specific state: Active student group cohort targeting
  const [cohortTarget, setCohortTarget] = useState<"standard" | "remedial" | "honors">("standard");
  const [isPublished, setIsPublished] = useState<boolean>(false);

  const isTeacher = role === "teacher";

  // Pre-populate student profile or teacher cohort requirements
  useEffect(() => {
    if (isTeacher) {
      setProfile(
        cohortTarget === "remedial"
          ? (language === "zh" ? "面向编程及数理背景薄弱、需重点巩固前置基础概念的学生的分层自学路径。" : "Syllabus cohort for students requiring remedial logic foundation.")
          : cohortTarget === "honors"
            ? (language === "zh" ? "面向对学术前沿前瞻性研究有兴趣、需高强度攻坚论文阅读与复杂工程实践的学生路径。" : "Honors pathway focusing on cutting-edge research literature analysis.")
            : (language === "zh" ? "面向全班常规平均教学进度的标准教学路径推荐。" : "Standard baseline student learning pathway.")
      );
    } else {
      setProfile(language === "zh" ? "我需要通关考试，我的数学算法较弱，希望重点突击应用实战和微测验。" : "Student aiming for exam readiness with emphasis on hands-on lab practice.");
    }
  }, [cohortTarget, isTeacher, language]);

  const generatePath = async (silent = false) => {
    if (!silent) setLoading(true);
    setIsPublished(false);
    try {
      const response = await fetch("/api/course/generate-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: courseTitle,
          studentProfile: profile || "Standard baseline study schedule",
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
      if (!silent) setLoading(false);
    }
  };

  // Auto trigger default path load to guarantee content
  useEffect(() => {
    generatePath(true);
  }, [courseTitle, cohortTarget]);

  const handleTaskToggle = (taskKey: string) => {
    setCheckedTasks({
      ...checkedTasks,
      [taskKey]: !checkedTasks[taskKey]
    });
  };

  const publishToCohort = () => {
    setIsPublished(true);
    setTimeout(() => {
      setIsPublished(false);
      alert(language === "zh" ? "🎉 路径方案成功下发并发布至班级指定学生分组看板！" : "🎉 Learning pathway successfully published to selected student grouping boards!");
    }, 850);
  };

  return (
    <div className="space-y-6">
      
      {/* Configure Pathways form (Differentiated by role) */}
      <div className={`border-2 border-slate-900 bg-white p-6 rounded-xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-4`}>
        {isTeacher ? (
          <>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded font-bold uppercase">
                  班级分层教学设计台
                </span>
              </div>
              <h3 className="text-lg font-bold font-sans text-slate-900 flex items-center gap-2 mt-1">
                <Users className="h-5 w-5 text-indigo-600" />
                班级自适应路线设计与学情发布
              </h3>
              <p className="text-slate-500 text-xs">
                {language === "zh"
                  ? "作为教授，您可在此设计契合不同学生分组（骨干、基础巩固、科研高阶拔尖）的专属通关日程，并一键广播下发至其对应的自习端中。"
                  : "As an instructor, define multi-tiered learning expectations for students of different skill baselines."}
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-600 font-bold uppercase">1. 选择该自学大纲要触达的学生分组 (Target Group)</label>
                <div className="flex gap-2">
                  {[
                    { id: "standard", label: language === "zh" ? "标准中坚组" : "Standard Core", color: "shadow-[2px_2px_0px_0px_rgba(59,130,246,1)]" },
                    { id: "remedial", label: language === "zh" ? "基础强化组" : "Remedial Lab", color: "shadow-[2px_2px_0px_0px_rgba(245,158,11,1)]" },
                    { id: "honors", label: language === "zh" ? "高阶科研创新组" : "Honors Thesis", color: "shadow-[2px_2px_0px_0px_rgba(168,85,247,1)]" }
                  ].map((cohort) => (
                    <button
                      key={cohort.id}
                      type="button"
                      onClick={() => setCohortTarget(cohort.id as any)}
                      className={`flex-1 border-2 border-slate-900 py-1.5 rounded-lg text-xs font-sans font-bold transition-all ${
                        cohortTarget === cohort.id 
                          ? `bg-slate-900 text-white ${cohort.color}` 
                          : "bg-white text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      {cohort.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-600 font-bold uppercase">2. 分组特色备课导语与重难点设定 (Notes Draft)</label>
                <textarea
                  value={profile}
                  onChange={(e) => setProfile(e.target.value)}
                  className="w-full text-xs p-3 border-2 border-slate-900 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-500 font-bold uppercase">规划时长:</span>
                  <div className="flex gap-1">
                    {[2, 3, 4, 6].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWeeks(w)}
                        className={`px-3 py-1 border-2 border-slate-900 rounded-lg text-xs font-mono font-bold ${
                          weeks === w ? "bg-slate-900 text-white" : "bg-white text-slate-700"
                        }`}
                      >
                        {w}周
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => generatePath(false)}
                    disabled={loading}
                    className="flex-1 sm:flex-none px-4 py-2 border-2 border-slate-900 rounded-lg text-xs font-bold bg-white text-slate-800 hover:bg-slate-50"
                  >
                    {loading ? "设计中..." : "重新设计路径"}
                  </button>
                  <button
                    onClick={publishToCohort}
                    disabled={loading || !path || isPublished}
                    className="flex-1 sm:flex-none px-4 py-2 border-2 border-slate-900 rounded-lg text-xs font-bold bg-indigo-300 text-slate-950 hover:bg-indigo-400 flex items-center justify-center gap-1.5 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {isPublished ? "正在广播下发..." : "广播下发给本组学生"}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  自学路径推荐引擎
                </span>
              </div>
              <h3 className="text-lg font-bold font-sans text-slate-900 flex items-center gap-2 mt-1">
                <Compass className="h-5 w-5 text-emerald-600" />
                {t.pathFormTitle}
              </h3>
              <p className="text-slate-500 text-xs">
                {language === "zh"
                  ? "在自学端，您可以输入您当前的数理/工程功底，或是想突击攻克的目标。AI 主讲导师会实时优化并编排您的周复习日程表。"
                  : "Tailor your week-by-week active self-study timeline. Update goals or weak concepts, and get instant task lists."}
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-600 font-bold uppercase">
                  {t.studentProfileLabel}
                </label>
                <textarea
                  value={profile}
                  onChange={(e) => setProfile(e.target.value)}
                  placeholder={t.studentProfilePlaceholder}
                  className="w-full text-xs p-3 border-2 border-slate-900 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-500 font-bold uppercase">学习时间 (Weeks):</span>
                  <div className="flex gap-1.5">
                    {[2, 3, 4, 6].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWeeks(w)}
                        className={`px-3 py-1 border-2 border-slate-900 rounded-lg text-xs font-mono font-bold ${
                          weeks === w ? "bg-slate-900 text-white" : "bg-white text-slate-700"
                        }`}
                      >
                        {w}w
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => generatePath(false)}
                  disabled={loading}
                  className="w-full sm:w-auto px-5 py-2.5 border-2 border-slate-900 rounded-xl text-xs font-sans font-bold bg-emerald-300 text-slate-950 hover:bg-emerald-400 flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
                >
                  <Sparkles className="h-4 w-4" />
                  {loading ? t.generating : t.btnGeneratePath}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Pathway timeline presentation */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading-path"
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
            key="loaded-path"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Strategy header Card */}
            <div className={`border-2 border-slate-900 p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-1.5 ${
              isTeacher ? "bg-indigo-50/60" : "bg-emerald-50/60"
            }`}>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-600 block">
                {isTeacher ? "下发的教学成果与大图景 (Outcome Vision)" : t.pathGoal}
              </span>
              <h4 className="text-sm font-bold text-slate-900">
                {path.focusArea}
              </h4>
              <p className="text-slate-600 text-xs mt-1 italic">
                {language === "zh" ? "适配方案学情综述: " : "Cohort Diagnosis: "}
                {path.persona}
              </p>
            </div>

            {/* Stepper Timeline list */}
            <div className="relative border-l-2 border-slate-900 pl-6 ml-4 space-y-6">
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
                    <span className="absolute -left-10 top-0.5 h-8 w-8 rounded-full border-2 border-slate-900 bg-slate-900 font-mono text-xs font-bold flex items-center justify-center text-white shadow-sm shadow-blue-105">
                      W{step.week}
                    </span>

                    {/* Step Content Box */}
                    <div className="border-2 border-slate-900 bg-white p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
                      {/* Week Theme Title */}
                      <div className="border-b border-slate-100 pb-3">
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-wide ${
                          isTeacher ? "text-indigo-600" : "text-emerald-600"
                        }`}>
                          {t.weekLabel} {step.week} {t.weekUnit} • {isTeacher ? "本周教研考核要点" : "自学通关进度"}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm mt-1">{step.title}</h4>
                      </div>

                      {/* Flex grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                        {/* Tasks Checklist */}
                        <div className="space-y-2">
                          <span className="font-bold text-slate-900 uppercase font-mono tracking-wide text-[10px] flex items-center gap-1.5">
                            <CheckSquare className="h-4 w-4 text-slate-500" />
                            {isTeacher ? "本周学生核心考核任务 (Checklist)" : t.tasksLabel}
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
                                  onClick={() => {
                                    if (!isTeacher) handleTaskToggle(tKey);
                                  }}
                                  className={`w-full text-left p-2.5 rounded-lg border border-slate-200 flex items-start gap-2.5 transition-colors ${
                                    isTeacher ? "cursor-default bg-slate-50/50" : "cursor-pointer hover:bg-slate-50"
                                  } ${
                                    isChecked 
                                      ? "bg-slate-50 text-slate-400 line-through border-slate-150" 
                                      : "bg-white text-slate-700"
                                  }`}
                                >
                                  {!isTeacher && (
                                    <span className={`h-4 w-4 border rounded flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                                      isChecked ? "bg-emerald-500 border-emerald-600 text-white" : "bg-white border-slate-300"
                                    }`}>
                                      {isChecked && <span className="text-[10px] leading-none font-bold">✓</span>}
                                    </span>
                                  )}
                                  <span className="text-[11px] leading-snug font-medium">{task}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Resources Guide */}
                        <div className="space-y-2">
                          <span className="font-bold text-slate-900 uppercase font-mono tracking-wide text-[10px] flex items-center gap-1.5">
                            <BookOpen className="h-4 w-4 text-slate-500" />
                            {isTeacher ? "配套推荐推荐教材/实验教案" : t.resourcesPlaceholder}
                          </span>

                          <div className="space-y-2 mt-2">
                            {step.resources.map((res, rIdx) => (
                              <div
                                key={rIdx}
                                className={`p-3 border-l-2 rounded-r-lg text-[11px] text-slate-700 leading-relaxed font-sans shadow-sm bg-slate-50 ${
                                  isTeacher ? "border-indigo-500" : "border-emerald-500"
                                }`}
                              >
                                {res}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Self Check Reflective Question */}
                      {step.selfCheckQuestion && (
                        <div className="border border-slate-200 bg-slate-50/40 p-3.5 rounded-lg text-xs leading-relaxed">
                          <p className="font-bold text-slate-700 flex items-center gap-1.5 text-[10px] tracking-wide font-mono uppercase mb-1">
                            <HelpCircle className="h-4 w-4 text-slate-500" />
                            {isTeacher ? "本阶段教学成效质询思考 (Audit Reflection)" : t.selfCheckLabel}
                          </p>
                          <p className="text-slate-650 italic">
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
            <Layers className="h-10 w-10 text-slate-350 animate-pulse" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-700">
                {language === "zh" ? "自适应课程规划加载中" : "Adaptive Pathway Loading"}
              </p>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
