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
  AlertCircle 
} from "lucide-react";
import { motion } from "motion/react";

interface DashboardSectionProps {
  language: Language;
  courseTitle: string;
}

export default function DashboardSection({ language, courseTitle }: DashboardSectionProps) {
  const t = TRANSLATIONS[language];

  // Simulated metrics based on course name hash
  const getHashValue = (str: string, max: number) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % max;
  };

  const studentCount = 120 + getHashValue(courseTitle, 180);
  const completionPercent = 78 + getHashValue(courseTitle, 18);
  const masteryPercent = 82 + getHashValue(courseTitle, 12);
  const safetyFactor = 90 + getHashValue(courseTitle, 9);

  // Pure SVG Flat Chart Competencies
  const competencies = [
    { label: language === "zh" ? "理论深度 (Theory)" : "Mathematical rigor", value: 85 + getHashValue(courseTitle, 15) },
    { label: language === "zh" ? "工程动手 (Engineering)" : "Engineering Lab Hours", value: 70 + getHashValue(courseTitle, 25) },
    { label: language === "zh" ? "创新探索 (Exploration)" : "Open-ended Exploration", value: 75 + getHashValue(courseTitle, 20) },
    { label: language === "zh" ? "跨学科融合 (Integration)" : "Cross-domain Adaptation", value: 65 + getHashValue(courseTitle, 30) },
    { label: language === "zh" ? "同行互评 (Collaboration)" : "Peer evaluation scale", value: 80 + getHashValue(courseTitle, 15) },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="border border-slate-100 bg-gradient-to-tr from-indigo-50/70 via-blue-50/40 to-slate-50/50 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm shadow-indigo-100/20"
      >
        <div className="space-y-1">
          <span className="text-[10px] font-mono px-2.5 py-1 bg-blue-50 text-blue-800 rounded-full font-bold uppercase tracking-wider border border-blue-200/50">
            {language === "zh" ? "全生命周期状态: 活跃研讨" : "Lifecycle state: Active Design"}
          </span>
          <h2 className="text-xl font-bold font-sans text-slate-900 mt-2 tracking-tight">
            《{courseTitle}》{language === "zh" ? "数字化建设诊断空间" : "Digitalization Diagnostic Panel"}
          </h2>
          <p className="text-slate-500 text-xs">
            {language === "zh" 
              ? "多维智能体协同作业中。已连接大纲、图谱、自测和个性路径四大核心模型单元。" 
              : "Intelligent agent matrix active. Connected to core syllabus, concept map, self-tests, and pathways."}
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="border border-slate-200 bg-white px-3 py-1.5 rounded-xl text-slate-600 text-xs font-mono flex items-center gap-1.5 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            {t.agentActive}
          </div>
          <div className="border border-slate-200 bg-slate-50 px-3 py-1.5 rounded-xl text-slate-600 text-xs font-mono shadow-sm font-semibold">
            API v2.4
          </div>
        </div>
      </motion.div>

      {/* Grid Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: <Users className="h-5 w-5 text-blue-605 text-blue-600" />, label: t.activeCourse, value: studentCount, unit: language === "zh" ? "人" : "Enrolled" },
          { icon: <TrendingUp className="h-5 w-5 text-emerald-600" />, label: t.completionRate, value: `${completionPercent}%`, unit: language === "zh" ? "通关" : "Progress" },
          { icon: <CheckCircle className="h-5 w-5 text-amber-600" />, label: t.avgScore, value: `${masteryPercent}%`, unit: language === "zh" ? "掌握" : "Completeness" },
          { icon: <Database className="h-5 w-5 text-rose-600" />, label: language === "zh" ? "资源指数" : "Coverage index", value: `${safetyFactor}%`, unit: language === "zh" ? "合规" : "Compliant" },
        ].map((item, index) => (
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
              <Compass className="h-5 w-5 text-blue-605 text-blue-600" />
              {t.dashboardStats}
            </h3>
            <p className="text-slate-400 text-[11px] mt-1 font-medium">
              {language === "zh" ? "当前课程教学设计及资源储备对培养核心要素的匹配程度" : "Evaluation of active curricula structures matched to academic outcomes."}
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
                      idx === 0 ? "from-blue-500 to-indigo-500" :
                      idx === 1 ? "from-emerald-400 to-teal-500" :
                      idx === 2 ? "from-amber-400 to-orange-500" :
                      idx === 3 ? "from-rose-400 to-pink-500" : "from-sky-400 to-blue-500"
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
              <Cpu className="h-5 w-5 text-blue-600" />
              {t.lifecycleStage}
            </h3>
            
            <div className="mt-5 space-y-3">
              {[
                { stage: t.lifecycleDesign, active: true, desc: language === "zh" ? "教学大纲、学时规划、前置链条已设定" : "Course outlines, credits, requirements locked." },
                { stage: t.lifecycleDevelop, active: true, desc: language === "zh" ? "知识图谱覆盖率达到90%，多模态教案生成中" : "Concepts mapped. Interactive slides fully operational." },
                { stage: t.lifecycleImplement, active: true, desc: language === "zh" ? "个性化路径已开启，学生1-on-1助教服务正常" : "Adaptive pathways ready. Assistant serving user queries." },
                { stage: t.lifecycleImprove, active: false, desc: language === "zh" ? "等待半期学生考试诊断，智能大纲校准" : "Will calibrate database structures based on midterm test results." }
              ].map((step, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className="flex flex-col items-center">
                    <div className={`h-6 w-6 rounded-full border flex items-center justify-center font-mono text-[10px] font-bold ${
                      step.active ? "bg-blue-600 border-blue-500 text-white animate-pulse" : "bg-slate-100 border-slate-200 text-slate-400"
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
          <div className="border border-blue-100/50 bg-blue-50/20 p-6 rounded-2xl shadow-sm space-y-4">
            <h4 className="text-[10px] font-bold text-blue-800 uppercase tracking-widest flex items-center gap-1.5">
              <Lightbulb className="h-4.5 w-4.5 text-blue-600/80" />
              {t.diagnosticAdvice}
            </h4>

            <div className="space-y-4 text-xs text-slate-650 leading-relaxed">
              <div className="flex gap-2.5 items-start">
                <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-slate-600">
                  {language === "zh" 
                    ? `当前课程在“工程动手”维度仍有提升，建议进入开发模块，重点丰富并下发针对该课程的 [翻转课堂小组实践] 及仿真案例。`
                    : `Practical tasks show slight performance boundaries; recommend accessing the authoring module to authorize dynamic multi-level Lab experiments for core concepts.`}
                </p>
              </div>

              <div className="flex gap-2.5 items-start">
                <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-slate-600">
                  {language === "zh"
                    ? `学生对先修概念《离散数学与图论》的连接存在盲区，已在知识图谱模块中将此先导连接标注为高光，建议下发适配版的自适应预热路径。`
                    : `Pre-requisite gap detected around graph-line elements. Highlight coordinates have been customized within the Interactive Concept Map.`}
                </p>
              </div>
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
              {language === "zh" ? "核心突破 • 教学大盘视角" : "CORE BREAKTHROUGH • PANORAMIC INSIGHT"}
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
