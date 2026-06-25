import React, { useState } from "react";
import { TRANSLATIONS, SAMPLE_COURSES, Language, UserRole, ActiveMenu, Course } from "./types";
import DashboardSection from "./components/DashboardSection";
import SyllabusSection from "./components/SyllabusSection";
import KnowledgeGraphSection from "./components/KnowledgeGraphSection";
import LearningPathSection from "./components/LearningPathSection";
import ChatSection from "./components/ChatSection";
import ResourcesSection from "./components/ResourcesSection";
import HomeworkSection from "./components/HomeworkSection";
import { 
  Compass, 
  Menu, 
  BookOpen, 
  Network, 
  HelpCircle, 
  Layers, 
  Bot, 
  Globe, 
  CheckCircle, 
  Users, 
  GraduationCap, 
  Flame, 
  Cpu, 
  Code,
  Sparkles,
  ArrowRight,
  BookMarked,
  FolderOpen,
  ClipboardCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Global Workspace Configuration State
  const [language, setLanguage] = useState<Language>("zh");
  const [activeCourse, setActiveCourse] = useState<Course>(SAMPLE_COURSES[0]);
  const [customCourseInput, setCustomCourseInput] = useState<string>("");
  const [userIdType, setUserIdType] = useState<UserRole>("teacher");
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>("dashboard");

  const t = TRANSLATIONS[language];

  // Handler to authorize custom courses entered by user
  const handleCustomCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCourseInput.trim()) return;
    
    const newCourse: Course = {
      id: `custom-${Date.now()}`,
      nameZh: customCourseInput,
      nameEn: customCourseInput,
    };
    setActiveCourse(newCourse);
    setCustomCourseInput("");
    // Jump straight to Dashboard to explore diagnostics
    setActiveMenu("dashboard");
  };

  const handlePresetSelect = (course: Course) => {
    setActiveCourse(course);
    setActiveMenu("dashboard");
  };

  // Language switch toggler
  const toggleLanguage = () => {
    setLanguage(language === "zh" ? "en" : "zh");
  };

  // Rendering active frame based on sidebar select
  const renderActiveSection = () => {
    const courseTitle = language === "zh" ? activeCourse.nameZh : activeCourse.nameEn;
    
    switch (activeMenu) {
      case "dashboard":
        return <DashboardSection language={language} courseTitle={courseTitle} role={userIdType} />;
      case "syllabus":
        return <SyllabusSection language={language} courseTitle={courseTitle} role={userIdType} />;
      case "graph":
        return (
          <KnowledgeGraphSection 
            language={language} 
            courseTitle={courseTitle} 
            role={userIdType}
          />
        );
      case "learningPath":
        return <LearningPathSection language={language} courseTitle={courseTitle} role={userIdType} />;
      case "resources":
        return (
          <ResourcesSection 
            language={language} 
            courseTitle={courseTitle} 
            role={userIdType} 
          />
        );
      case "copilot":
        return (
          <ChatSection 
            language={language} 
            courseTitle={courseTitle} 
            role={userIdType} 
          />
        );
      case "homework":
        return (
          <HomeworkSection 
            language={language} 
            courseTitle={courseTitle} 
            role={userIdType} 
          />
        );
      case "classPractice":
        return (
          <HomeworkSection 
            language={language} 
            courseTitle={courseTitle} 
            role={userIdType} 
            defaultTab="classPractice"
          />
        );
      default:
        return <DashboardSection language={language} courseTitle={courseTitle} role={userIdType} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col selection:bg-blue-200 selection:text-slate-900">
      
      {/* 1. TOP UTILITY STATUS HEADER BAR */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-sm flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand titles */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-100">
              <Cpu className="h-5 w-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-display font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                  {t.title}
                </h1>
                <span className="text-[9px] font-mono bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-emerald-600 font-bold uppercase tracking-wider">
                  Live
                </span>
              </div>
              <p className="text-[11px] text-slate-400 tracking-wide font-medium">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Top Utilities (Roles Switcher, Preset Toggles, Language Button) */}
          <div className="flex flex-wrap items-center gap-3.5">
            
            {/* User Role Switch Tabs */}
            <div className="bg-slate-100 p-1 rounded-xl flex gap-1 select-none border border-slate-200/50">
              <button
                type="button"
                id="role-teacher-btn"
                onClick={() => setUserIdType("teacher")}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  userIdType === "teacher" 
                    ? "bg-white text-blue-700 shadow-sm border border-slate-200/20" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <GraduationCap className="h-4 w-4" />
                {language === "zh" ? "教师端" : "Teacher View"}
              </button>
              <button
                type="button"
                id="role-student-btn"
                onClick={() => setUserIdType("student")}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  userIdType === "student" 
                    ? "bg-white text-blue-700 shadow-sm border border-slate-200/20" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Users className="h-4 w-4" />
                {language === "zh" ? "学生端" : "Student View"}
              </button>
            </div>

            {/* Language Toggle Button */}
            <button
              onClick={toggleLanguage}
              className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-sans font-bold flex items-center gap-1.5 shadow-sm hover:border-slate-300 transition-all active:scale-95"
            >
              <Globe className="h-4 w-4 text-slate-400" />
              {t.lang}
            </button>
          </div>

        </div>
      </header>

      {/* 2. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 flex flex-col lg:flex-row gap-6">
        
        {/* Left Control Sidebar */}
        <nav className="w-full lg:w-64 flex flex-col gap-6 flex-shrink-0">
          
          {/* Active Course Selector Panel */}
          <div className="border border-slate-250/60 bg-white p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-250 space-y-4">
            <span className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-widest block border-b border-slate-100 pb-2">
              🎓 {t.course}
            </span>
            
            {/* List presets */}
            <div className="space-y-1.5">
              {SAMPLE_COURSES.map((course) => {
                const isSelected = activeCourse.id === course.id;
                const displayName = language === "zh" ? course.nameZh : course.nameEn;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => handlePresetSelect(course)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs leading-normal transition-all font-semibold ${
                      isSelected 
                        ? "bg-blue-50 border-blue-200 text-blue-700 font-bold shadow-sm" 
                        : "bg-white border-slate-100 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-200"
                    }`}
                  >
                    {displayName}
                  </button>
                );
              })}
            </div>

            {/* Dynamic Custom Course input */}
            <form onSubmit={handleCustomCourseSubmit} className="space-y-1.5 pt-2 border-t border-slate-100">
              <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">
                {language === "zh" ? "创建/更新自定义课程" : "Create custom curriculum"}
              </label>
              <div className="flex gap-1.5">
                <input
                  value={customCourseInput}
                  onChange={(e) => setCustomCourseInput(e.target.value)}
                  placeholder={language === "zh" ? "输入自定义课程..." : "Course title..."}
                  className="flex-1 px-3 py-1.5 border border-slate-200 text-xs rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
                <button
                  type="submit"
                  className="p-1 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl border-none transition-colors shadow-sm"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Interactive Navigation Menu */}
          <div className="border border-slate-250/60 bg-white rounded-2xl shadow-sm overflow-hidden">
            
            {/* Category 1: Overview */}
            <div className="p-4 bg-slate-50/40 border-b border-slate-100">
              <span className="text-[9px] font-mono font-bold text-slate-400 tracking-wider uppercase">
                {t.catOverview}
              </span>
              <button
                onClick={() => setActiveMenu("dashboard")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 mt-2 transition-all border-l-4 ${
                  activeMenu === "dashboard"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <Compass className="h-4 w-4" />
                {t.menuDashboard}
              </button>
            </div>

            {/* Category 2: Design and Architect */}
            <div className="p-4 border-b border-slate-100 space-y-1 bg-white">
              <span className="text-[9px] font-mono font-bold text-slate-400 tracking-wider uppercase block pb-1">
                {t.catDesign}
              </span>
              
              <button
                onClick={() => setActiveMenu("syllabus")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 transition-all border-l-4 ${
                  activeMenu === "syllabus"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                {t.menuSyllabus}
              </button>

              <button
                onClick={() => setActiveMenu("graph")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 transition-all border-l-4 ${
                  activeMenu === "graph"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <Network className="h-4 w-4" />
                {t.menuGraph}
              </button>
            </div>

            {/* Category 3: Resource authoring and pathways */}
            <div className="p-4 space-y-1 bg-white">
              <span className="text-[9px] font-mono font-bold text-slate-400 tracking-wider uppercase block pb-1">
                {t.catImplement}
              </span>

              <button
                onClick={() => setActiveMenu("resources")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 transition-all border-l-4 ${
                  activeMenu === "resources"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <FolderOpen className="h-4 w-4" />
                {t.menuResources}
              </button>

              <button
                onClick={() => setActiveMenu("learningPath")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 transition-all border-l-4 ${
                  activeMenu === "learningPath"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <Layers className="h-4 w-4" />
                {t.menuLearningPath}
              </button>

              <button
                onClick={() => setActiveMenu("copilot")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 transition-all border-l-4 ${
                  activeMenu === "copilot"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <Bot className="h-4 w-4" />
                {t.menuCopilot}
              </button>

              <button
                onClick={() => setActiveMenu("classPractice")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 transition-all border-l-4 ${
                  activeMenu === "classPractice"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <Flame className="h-4 w-4 text-orange-500 animate-pulse" />
                <span className="flex items-center gap-1">
                  {t.menuClassPractice}
                  <span className="text-[8px] bg-red-100 text-red-600 border border-red-200 px-1 py-0.2 rounded font-extrabold uppercase scale-90 origin-left">
                    Live
                  </span>
                </span>
              </button>

              <button
                onClick={() => setActiveMenu("homework")}
                className={`w-full text-left p-2.5 rounded-r-lg text-xs font-bold font-sans flex items-center gap-2.5 transition-all border-l-4 ${
                  activeMenu === "homework"
                    ? "bg-blue-50 text-blue-700 border-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-transparent"
                }`}
              >
                <ClipboardCheck className="h-4 w-4" />
                {t.menuHomework}
              </button>
            </div>

          </div>

        </nav>

        {/* Right Active Frame Segment */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMenu + "-" + activeCourse.id}
              initial={{ opacity: 0, x: 5 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -5 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              {renderActiveSection()}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>

      {/* 3. PLATFORM FOOTER */}
      <footer className="border-t border-slate-205/60 bg-white/60 backdrop-blur-md py-4 text-center text-xs text-slate-400 font-mono flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-2">
          <span>
            {language === "zh" 
              ? "© 2026 数字课程全周期协同智能体工作台 - 教育技术转型工程支持" 
              : "© 2026 Digital Curriculum Lifecycle Smart Agent Workspace - EdTech Engine Labs"}
          </span>
          <span className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px]">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            {t.saving}
          </span>
        </div>
      </footer>

    </div>
  );
}
