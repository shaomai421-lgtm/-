import React from "react";
import { TRANSLATIONS, Language, UserRole } from "../types";
import { 
  Compass, 
  Users, 
  TrendingUp, 
  Database, 
  CheckCircle, 
  BookOpen, 
  Cpu, 
  Lightbulb, 
  AlertCircle,
  Clock,
  MessageSquare,
  Award,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";

interface DashboardSectionProps {
  language: Language;
  courseTitle: string;
  role: UserRole;
}

export default function DashboardSection({ language, courseTitle, role }: DashboardSectionProps) {
  const t = TRANSLATIONS[language];

  // Simulated metrics based on course name hash
  const getHashValue = (str: string, max: number) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % max;
  };

  const isTeacher = role === "teacher";

  // Role-based Metrics
  const teacherMetrics = [
    { 
      icon: <Users className="h-5 w-5 text-blue-600" />, 
      label: language === "zh" ? "教学班活跃人数" : "Enrolled Class Size", 
      value: 120 + getHashValue(courseTitle, 180), 
      unit: language === "zh" ? "人" : "Students" 
    },
    { 
      icon: <TrendingUp className="h-5 w-5 text-emerald-600" />, 
      label: language === "zh" ? "平均大纲通关率" : "Mean Progress Rate", 
      value: `${78 + getHashValue(courseTitle, 18)}%`, 
      unit: language === "zh" ? "进度" : "Completion" 
    },
    { 
      icon: <CheckCircle className="h-5 w-5 text-amber-600" />, 
      label: language === "zh" ? "图谱概念覆盖率" : "Map Concept Coverage", 
      value: `${82 + getHashValue(courseTitle, 12)}%`, 
      unit: language === "zh" ? "覆盖" : "Coverage" 
    },
    { 
      icon: <Database className="h-5 w-5 text-rose-600" />, 
      label: language === "zh" ? "教学合规健康指数" : "Compliant Health Index", 
      value: `${90 + getHashValue(courseTitle, 9)}%`, 
      unit: language === "zh" ? "健康度" : "Health" 
    }
  ];

  const studentMetrics = [
    { 
      icon: <Clock className="h-5 w-5 text-blue-600" />, 
      label: language === "zh" ? "我的累计自学时长" : "My Active Study Hours", 
      value: `${36 + getHashValue(courseTitle, 40)}学时`, 
      unit: language === "zh" ? "时间" : "Hours" 
    },
    { 
      icon: <TrendingUp className="h-5 w-5 text-emerald-600" />, 
      label: language === "zh" ? "个性路径通关率" : "Personal Path Completion", 
      value: `${65 + getHashValue(courseTitle, 25)}%`, 
      unit: language === "zh" ? "完成" : "Done" 
    },
    { 
      icon: <CheckCircle className="h-5 w-5 text-amber-600" />, 
      label: language === "zh" ? "核心概念自测掌握度" : "Core Concepts Mastery", 
      value: `${70 + getHashValue(courseTitle, 18)}%`, 
      unit: language === "zh" ? "掌握" : "Mastery" 
    },
    { 
      icon: <MessageSquare className="h-5 w-5 text-rose-600" />, 
      label: language === "zh" ? "1对1助教互动次数" : "Copilot Engagements", 
      value: `${12 + getHashValue(courseTitle, 20)}次`, 
      unit: language === "zh" ? "互动" : "Chats" 
    }
  ];

  const metrics = isTeacher ? teacherMetrics : studentMetrics;

  // Role-based competencies list
  const teacherCompetencies = [
    { label: language === "zh" ? "理论讲授深度 (Pedagogical Rigor)" : "Pedagogical Rigor", value: 85 + getHashValue(courseTitle, 10) },
    { label: language === "zh" ? "工程动手支持 (Lab Material Support)" : "Lab Material Support", value: 70 + getHashValue(courseTitle, 20) },
    { label: language === "zh" ? "学术创新探索导引 (Academic Exploration)" : "Academic Exploration", value: 75 + getHashValue(courseTitle, 15) },
    { label: language === "zh" ? "跨学科能力映射 (Cross-domain Mapping)" : "Cross-domain Mapping", value: 65 + getHashValue(courseTitle, 25) },
    { label: language === "zh" ? "多元评估细度 (Assessment Precision)" : "Assessment Precision", value: 80 + getHashValue(courseTitle, 15) },
  ];

  const studentCompetencies = [
    { label: language === "zh" ? "基础概念与原理理解 (Core Concepts)" : "Core Concepts", value: 80 + getHashValue(courseTitle, 15) },
    { label: language === "zh" ? "算法应用与动手实现 (Algorithm & Code)" : "Algorithm & Code", value: 65 + getHashValue(courseTitle, 25) },
    { label: language === "zh" ? "文献文献阅读与理解 (Literature Reading)" : "Literature Reading", value: 70 + getHashValue(courseTitle, 20) },
    { label: language === "zh" ? "复杂问题拆解建模 (Problem Formulation)" : "Problem Formulation", value: 60 + getHashValue(courseTitle, 30) },
    { label: language === "zh" ? "模拟自评与考试表现 (Exam readiness)" : "Exam readiness", value: 75 + getHashValue(courseTitle, 15) },
  ];

  const competencies = isTeacher ? teacherCompetencies : studentCompetencies;

  // Role-based stages
  const teacherStages = [
    { stage: language === "zh" ? "1. 顶层规划设计" : "1. Top-level Curriculum Design", active: true, desc: language === "zh" ? "教学大纲、学分学时、多元评估方案已锁定" : "Course outlines, credits, dynamic weights completed." },
    { stage: language === "zh" ? "2. 知识图谱构建" : "2. Knowledge Mapping", active: true, desc: language === "zh" ? "核心概念节点、难点权重与逻辑连接已设定" : "All interactive concept bubbles structured." },
    { stage: language === "zh" ? "3. 智能资源丰富" : "3. Material Authoring", active: true, desc: language === "zh" ? "配套讲义PDF、翻转活动及AI测验库自动生成" : "High-fidelity slides and workshop guidelines populated." },
    { stage: language === "zh" ? "4. 班级成效校准" : "4. Teaching Feedback Calibration", active: false, desc: language === "zh" ? "等待半期考试后自适应热力学大纲更新" : "Will recalibrate graph logic based on student results." }
  ];

  const studentStages = [
    { stage: language === "zh" ? "1. 大纲导学预习" : "1. Course Syllabus Previewing", active: true, desc: language === "zh" ? "通读AI定制大纲，掌握平时作业、期末、项目比重" : "Examine course grading structure and prerequisite standards." },
    { stage: language === "zh" ? "2. 图谱核心攻坚" : "2. Active Graph Exploration", active: true, desc: language === "zh" ? "逐个攻克图谱节点，查阅讲义，完成微自测" : "Click map nodes to access outlines and instant practice tests." },
    { stage: language === "zh" ? "3. 个性周计划跟进" : "3. Weekly Plan Progression", active: true, desc: language === "zh" ? "定制个人专属学习路径，有序钩选每周实操任务" : "Generate personalized week plans to tackle practical targets." },
    { stage: language === "zh" ? "4. 冲刺复习通关" : "4. Final Exam Readiness", active: false, desc: language === "zh" ? "结合1对1助教不限制追问，扫清错题死角" : "Ask 1-on-1 Copilot to answer complex formulas and code bugs." }
  ];

  const stages = isTeacher ? teacherStages : studentStages;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`border p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm ${
          isTeacher 
            ? "border-blue-100 bg-gradient-to-tr from-indigo-50/70 via-blue-50/40 to-slate-50/50 shadow-indigo-100/20" 
            : "border-emerald-100 bg-gradient-to-tr from-emerald-50/60 via-blue-50/30 to-slate-50/50 shadow-emerald-100/10"
        }`}
      >
        <div className="space-y-1">
          <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${
            isTeacher 
              ? "bg-blue-50 text-blue-800 border-blue-200/50" 
              : "bg-emerald-50 text-emerald-800 border-emerald-200/50"
          }`}>
            {isTeacher 
              ? (language === "zh" ? "全周期教研视角 • 活跃建设中" : "FACULTY WORKSPACE • ACTIVE DEVELOPMENT")
              : (language === "zh" ? "自适应学习视角 • 专属自学通路" : "STUDENT LEARNING SPACE • ROADMAP ACTIVE")}
          </span>
          <h2 className="text-xl font-bold font-sans text-slate-900 mt-2 tracking-tight">
            《{courseTitle}》{isTeacher ? (language === "zh" ? "数字化教学研发看板" : "Digital Curriculum Builder Panel") : (language === "zh" ? "我的个性化自学诊断看板" : "Personalized Study Dashboard")}
          </h2>
          <p className="text-slate-500 text-xs">
            {isTeacher
              ? (language === "zh" 
                ? "多维大模型智能体协同研发中。支持在线生成教学大纲、拓扑图谱结构及多模态讲义配套。" 
                : "Curriculum engineering active. Generate outline, manage concept topology, and authorize custom slides.")
              : (language === "zh"
                ? "大模型私人主讲导师已为您挂载。支持逐个概念图谱精读、微自测打卡、定制个性周学习路径。" 
                : "Personal AI tutor linked. Engage in concept map readings, practice quizzes, and custom week schedules.")}
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="border border-slate-200 bg-white px-3 py-1.5 rounded-xl text-slate-600 text-xs font-mono flex items-center gap-1.5 shadow-sm">
            <span className={`h-2 w-2 rounded-full animate-pulse ${isTeacher ? "bg-blue-500" : "bg-emerald-500"}`}></span>
            {isTeacher ? (language === "zh" ? "大教授智能体活跃" : "Professor Agent Active") : (language === "zh" ? "导师智能体在线" : "Study Tutor Online")}
          </div>
          <div className="border border-slate-200 bg-slate-50 px-3 py-1.5 rounded-xl text-slate-600 text-xs font-mono shadow-sm font-bold">
            {isTeacher ? "FACULTY CORE" : "STUDENT CORE"}
          </div>
        </div>
      </motion.div>

      {/* Grid Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            className="border border-slate-200/85 bg-white p-5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 shadow-slate-100/40"
          >
            <div className="flex items-center justify-between">
              <div className="border border-slate-100 p-2 rounded-xl bg-slate-50">
                {item.icon}
              </div>
              <span className="text-xs font-mono text-slate-400">{item.unit}</span>
            </div>
            <p className="text-slate-400 text-[10px] mt-4 font-bold uppercase tracking-wider">{item.label}</p>
            <h3 className="text-2xl font-bold font-sans text-slate-900 mt-1">{item.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Main Core Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Core Capabilities Flat Bar Graph */}
        <div className="lg:col-span-7 border border-slate-200 bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Compass className={`h-5 w-5 ${isTeacher ? "text-blue-600" : "text-emerald-600"}`} />
              {isTeacher ? (language === "zh" ? "课程培养要素设计评价" : "Curricula Design Elements Outcome") : (language === "zh" ? "我的学习核心技能掌握评估" : "My Core Skill Competencies Map")}
            </h3>
            <p className="text-slate-400 text-[11px] mt-1 font-medium">
              {isTeacher 
                ? (language === "zh" ? "当前课程教学设计及资源储备对培养核心要素的匹配程度" : "Evaluation of active curricula structures matched to academic outcomes.")
                : (language === "zh" ? "通过微测验、提问表现及周进度，多模态导师为您实时评估的技能图谱" : "Live diagnostic evaluations representing your specific academic strengths.")}
            </p>
          </div>

          <div className="space-y-4 mt-6">
            {competencies.map((comp, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700 font-semibold">{comp.label}</span>
                  <span className="font-mono text-slate-900 font-bold">{comp.value}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100/80 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${comp.value}%` }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: idx * 0.1 }}
                    className={`h-full rounded-full bg-gradient-to-r ${
                      isTeacher
                        ? idx === 0 ? "from-blue-500 to-indigo-500" :
                          idx === 1 ? "from-emerald-400 to-teal-500" :
                          idx === 2 ? "from-amber-400 to-orange-500" :
                          idx === 3 ? "from-rose-400 to-pink-500" : "from-sky-400 to-blue-500"
                        : idx === 0 ? "from-emerald-400 to-teal-500" :
                          idx === 1 ? "from-blue-500 to-teal-400" :
                          idx === 2 ? "from-purple-400 to-indigo-500" :
                          idx === 3 ? "from-orange-400 to-pink-500" : "from-sky-400 to-emerald-500"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400 font-mono">
            <TrendingUp className="h-4 w-4 text-emerald-500" />
            {language === "zh" ? "更新时间: 刚才实时同步" : "Synced: Live cloud state synchronized"}
          </div>
        </div>

        {/* Diagnostic Actions & Stage Indicators */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Timeline Lifecycle State */}
          <div className="border border-slate-200 bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-indigo-600" />
              {isTeacher ? (language === "zh" ? "教研建设生命周期阶段" : "Curriculum Construction Stages") : (language === "zh" ? "我的课程自主攻坚阶段" : "My Course Progression Milestones")}
            </h3>
            
            <div className="mt-5 space-y-3">
              {stages.map((step, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className="flex flex-col items-center">
                    <div className={`h-6 w-6 rounded-full border flex items-center justify-center font-mono text-[10px] font-bold ${
                      step.active 
                        ? isTeacher 
                          ? "bg-blue-600 border-blue-500 text-white animate-pulse" 
                          : "bg-emerald-600 border-emerald-500 text-white animate-pulse"
                        : "bg-slate-100 border-slate-200 text-slate-400"
                    }`}>
                      {idx + 1}
                    </div>
                    {idx < 3 && <div className="w-0.5 h-8 bg-slate-100" />}
                  </div>
                  <div>
                    <p className={`text-xs font-bold ${step.active ? "text-slate-800" : "text-slate-400"}`}>{step.stage}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Core AI Diagnostic Advice */}
          <div className={`border p-6 rounded-2xl shadow-sm space-y-4 ${
            isTeacher ? "border-blue-100/50 bg-blue-50/20" : "border-emerald-100/40 bg-emerald-50/15"
          }`}>
            <h4 className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 ${
              isTeacher ? "text-blue-800" : "text-emerald-800"
            }`}>
              <Lightbulb className={`h-4.5 w-4.5 ${isTeacher ? "text-blue-600/80" : "text-emerald-600/80"}`} />
              {isTeacher ? (language === "zh" ? "智能备课与教改诊断" : "AI Faculty Advisories") : (language === "zh" ? "导师自学考点突击建议" : "AI Personal Study Hack")}
            </h4>

            <div className="space-y-4 text-xs text-slate-650 leading-relaxed">
              {isTeacher ? (
                <>
                  <div className="flex gap-2.5 items-start">
                    <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-600 leading-snug">
                      {language === "zh" 
                        ? `当前大纲在“工程动手”维度仍有提升，建议进入[大纲设计/图谱]丰富该课程下的 [翻转课堂小组实践] 及对应讲义。`
                        : `Practical tasks show slight boundaries; recommend accessing the authoring module to authorize dynamic multi-level Lab experiments for core concepts.`}
                    </p>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-600 leading-snug">
                      {language === "zh"
                        ? `检测到部分学生对前置离散逻辑链存在模糊。已在知识图谱画布上动态突出该引导关系，建议下发适配的对口自学路径。`
                        : `Pre-requisite gap detected around graph-line elements. Highlight coordinates have been customized within the Interactive Concept Map.`}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex gap-2.5 items-start">
                    <AlertCircle className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-600 leading-snug">
                      {language === "zh" 
                        ? `检测到您对该课程的“应用实操”维度自评正确率偏低，强烈建议到 [知识图谱] 点击中/高难度节点并完成右侧 [智能自测] 专项突破。`
                        : `Diagnostic test reveals code-practical gaps. Access the Knowledge Graph tab, select medium/hard nodes, and run instant Quiz tests.`}
                    </p>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <AlertCircle className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-600 leading-snug">
                      {language === "zh"
                        ? `您的个性化背景已通过主讲导师评测，推荐进入 [个性路径] 生成一份专属的 week-by-week 阶段自习日程。`
                        : `Custom student profile validated. We suggest accessing 'Adaptive Learning Roadmaps' to generate a tailored weekly schedule.`}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Bento Grid: University Digital Course Agent Pain Points Solutions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="border border-slate-200 bg-slate-50/40 p-6 rounded-2xl shadow-xs space-y-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-slate-200/60 pb-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-bold uppercase tracking-wider">
              {language === "zh" ? "核心突破 • 协同教学方案" : "CORE BREAKTHROUGH • PANORAMIC COLLABORATIVE"}
            </span>
            <h3 className="text-base font-bold font-sans text-slate-900 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-indigo-600" />
              {language === "zh" ? "大学数字课程智能体：攻克传统课堂四大症结" : "Addressing the 4 Critical Bottlenecks of College Curriculums"}
            </h3>
          </div>
          <p className="text-xs text-slate-400 max-w-sm font-medium leading-relaxed">
            {language === "zh" 
              ? "基于知识全息拓扑与大语言生成（LGM）算力，破除传统离线教学中‘数据、进度、能耗、答疑’等结构性梗阻。" 
              : "Powering modern university didactic design through active feedback loop simulation."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4.5">
          {/* Card 1: Map Isolation */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all space-y-3 flex flex-col justify-between group">
            <div className="space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 font-bold group-hover:scale-105 transition-transform">
                01
              </div>
              <h4 className="text-xs font-bold text-slate-800">
                {language === "zh" ? "大纲与图谱割裂 → 全息拓扑映射" : "Syllabus-Map Integration"}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                {language === "zh"
                  ? "传统的静态教学大纲孤立无援，学生难以窥见知识本源和联系。本智能体一键将大纲解构，转化为支持无缝追溯的‘全息级知识脉络’，点击连接瞬间直达配套教案与考点评测。"
                  : "Static textbook outlines often lead to conceptual isolation. The agent automatically restructures flat chapters into recursive, interactive, highly-visible holographic nodes."}
              </p>
            </div>
            <div className="pt-2 text-[10px] font-mono font-bold text-orange-700 uppercase flex items-center gap-1">
              <span>{language === "zh" ? "知识连通效率 +88%" : "Connectivity +88%"}</span>
            </div>
          </div>

          {/* Card 2: One-size-fits-all */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all space-y-3 flex flex-col justify-between group">
            <div className="space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold group-hover:scale-105 transition-transform">
                02
              </div>
              <h4 className="text-xs font-bold text-slate-800">
                {language === "zh" ? "千人一面节奏 → 个性自适应规划" : "Adaptive Pathway Tracing"}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                {language === "zh"
                  ? "全班统一进度往往抹杀了学生的差异化深度。自适应生成器根据个人学科画像、偏好或目标就业方向，快速修订周级重点任务。智能排课引擎为薄弱环节自动补齐先导材料。"
                  : "Rigid weekly schedules fail to accommodate student differences. The adaptive engine constructs personalized roadmap tasks aligned with individual target careers and skill gaps."}
              </p>
            </div>
            <div className="pt-2 text-[10px] font-mono font-bold text-blue-700 uppercase flex items-center gap-1">
              <span>{language === "zh" ? "自主通关率提升 2.4倍" : "Completion Scale 2.4x"}</span>
            </div>
          </div>

          {/* Card 3: Heavy Teacher Burden */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all space-y-3 flex flex-col justify-between group">
            <div className="space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 font-bold group-hover:scale-105 transition-transform">
                03
              </div>
              <h4 className="text-xs font-bold text-slate-800">
                {language === "zh" ? "教师重体力备课 → 备教合一研讨引擎" : "Agile Resource Pipelines"}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                {language === "zh"
                  ? "主讲专家疲于整理精讲课件、配套案例及批改测试。现在一端录入多端触达，教师还能实时下发原创配套 PDF/代码。结合AI出题生成，让教师将80%精力专注到高价值的翻转式研讨中。"
                  : "Educators burn out managing homework logs and slide updates. Standardizing course distribution onto a shared dynamic material drawer trims lesson prep by up to 60%."}
              </p>
            </div>
            <div className="pt-2 text-[10px] font-mono font-bold text-purple-700 uppercase flex items-center gap-1">
              <span>{language === "zh" ? "日常备课教研时长 -60%" : "Prep Fatigue -60%"}</span>
            </div>
          </div>

          {/* Card 4: Post-class Gaps */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all space-y-3 flex flex-col justify-between group">
            <div className="space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 font-bold group-hover:scale-105 transition-transform">
                04
              </div>
              <h4 className="text-xs font-bold text-slate-800">
                {language === "zh" ? "课后难题无感 → 1对1 课程智能体" : "Zero-Hallucination Copilot"}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                {language === "zh"
                  ? "下课即失联，大比例课后难题积压无法当面解决。交互智能体全时不眠，挂载当前大纲，拥有针对该课件高度保真的答疑能力，循循善诱、提供追问交互，打通教学‘最后一公里’。"
                  : "Post-class learning often lacks timely mentorship. Interactive course agents are grounded directly in local slide vectors, eliminating hallucinations and ensuring zero response delay."}
              </p>
            </div>
            <div className="pt-2 text-[10px] font-mono font-bold text-emerald-700 uppercase flex items-center gap-1">
              <span>{language === "zh" ? "答疑即时解决率 98%" : "Support Resolution 98%"}</span>
            </div>
          </div>
        </div>
      </motion.div>

    </div>
  );
}
