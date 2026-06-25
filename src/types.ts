// Course Management Types & Shared Schemas

export type Language = "zh" | "en";
export type UserRole = "teacher" | "student";

export interface Course {
  id: string;
  nameZh: string;
  nameEn: string;
}

export interface SyllabusModule {
  id: string;
  title: string;
  hours: number;
  objectives: string;
  description: string;
  topics: string[];
}

export interface Syllabus {
  title: string;
  totalHours: number;
  prerequisites: string[];
  assessment: {
    homework: string;
    exam: string;
    project: string;
    participation: string;
  };
  modules: SyllabusModule[];
}

export interface GraphNode {
  id: string;
  label: string;
  level: number;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  // Visual positions managed in canvas/SVG renderer
  x?: number;
  y?: number;
}

export interface GraphLink {
  source: string;
  target: string;
  label: string;
}

export interface KnowledgeGraph {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface SlideContent {
  title: string;
  points: string[];
  activity: string;
}

export interface TeachingMaterial {
  concept: string;
  intro: string;
  slides: SlideContent[];
  classroomActivity: {
    title: string;
    description: string;
    duration: string;
  };
}

export interface QuizItem {
  id: number;
  question: string;
  options: string[];
  answer: number; // Index 0..3
  explanation: string;
}

export interface QuizData {
  quizzes: QuizItem[];
}

export interface LearningPathStep {
  week: number;
  title: string;
  objectives: string[];
  tasks: string[];
  resources: string[];
  selfCheckQuestion: string;
}

export interface LearningPath {
  persona: string;
  focusArea: string;
  steps: LearningPathStep[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

// Multi-Level Sidebar Menus Configurations
export type ActiveMenu =
  | "dashboard"
  | "syllabus"
  | "graph"
  | "materials"
  | "quizzes"
  | "learningPath"
  | "copilot"
  | "resources"
  | "homework"
  | "classPractice";

// Internationalization Resources Dictionary
export const TRANSLATIONS = {
  zh: {
    // Top Bar
    title: "个人数字课程智能体工作台",
    tagline: "全生命周期数字化转型与智能化升级平台",
    roleTeacher: "教师教研视角 (Teacher Core)",
    roleStudent: "学生自主学习 (Student Core)",
    course: "当前课程",
    lang: "English",

    // Sidebar Category Headers
    catOverview: "课程全局大盘",
    catDesign: "课程顶层设计",
    catDevelop: "智能资源开发",
    catImplement: "教学实施保障",

    // Menu Labels
    menuDashboard: "多维看板与诊断",
    menuSyllabus: "智能大纲生成",
    menuGraph: "知识图谱构建",
    menuMaterials: "多模态讲义教案",
    menuQuizzes: "智能自测题库",
    menuLearningPath: "个性化路径规划",
    menuCopilot: "1-on-1 课程智能体",
    menuResources: "课程教学资源",
    menuHomework: "作业与学业预警",
    menuClassPractice: "随堂训练 & 闭环优化",

    // Dashboard Items
    agentStatus: "课程智能体矩阵状态",
    agentActive: "活跃中",
    agentIdle: "就绪",
    agentReady: "已就绪",
    diagnostics: "课程健康指数与诊断",
    diagnosticAdvice: "智能教学诊断建议",
    activeCourse: "活跃班级人数",
    completionRate: "平均通关率",
    avgScore: "平均概念掌握度",
    lifecycleStage: "全生命周期所处阶段",
    lifecycleDesign: "1. 规划设计阶段",
    lifecycleDevelop: "2. 资源开发阶段",
    lifecycleImplement: "3. 教学实施阶段",
    lifecycleImprove: "4. 持续改进阶段",
    dashboardStats: "核心能力要素覆盖维度",

    // Syllabus Generator Tab
    syllabusFormTitle: "生成课程合规教学大纲",
    syllabusFormCredits: "设置学分 (Credits)",
    syllabusFormLevel: "授课学生层次 (Level)",
    syllabusCreditsUnit: "学分",
    levelBeginner: "本科低年级基础",
    levelIntermediate: "专业核心骨干",
    levelAdvanced: "研究生/高阶学术研究",
    btnGenerateSyllabus: "AI 协同生成/更新教学大纲",
    generating: "智能体正在深思熟虑...",
    prerequisites: "修读先修要求",
    assessmentMethod: "多元考核比例配置",
    assessmentHomework: "平时作业与测验",
    assessmentExam: "期末通关考核",
    assessmentProject: "实战项目研讨",
    assessmentParticipation: "课堂活跃互动",

    // Knowledge Graph
    graphTitle: "智能全景知识图谱构建",
    graphDesc: "点击任意概念节点，激活AI特聘教授在右侧为您在线生成完整的课程教学讲义、多媒体微课活动和翻转课堂挑战。",
    conceptDetails: "概念教学微课工作台",
    conceptSelectCard: "← 在左侧知识图谱画布中点击任意节点以开始设计此概念教学",
    conceptNodeLevel: "概念体系能级",
    nodeLevel1: "基础核心概念",
    nodeLevel2: "应用融合概念",
    nodeLevel3: "高阶前沿前瞻",
    conceptDifficulty: "认知难度",

    // Materials Generator
    materialGeneratorTitle: "多模态讲义与互动方案开发",
    btnGenerateMaterials: "AI 生成高保真讲义教案",
    slidesTab: "精讲讲义大纲",
    workshopTab: "翻转课堂/活动方案",
    step: "幻灯片",

    // Quizzes
    quizGeneratorTitle: "智能作业与试题库自动丰富",
    btnGenerateQuizzes: "AI 自动设计高认知题库",
    revealAnswer: "查看Pedagogical详解",
    hiddenAnswer: "展开详解",
    questionCorrect: "恭喜答对！",
    questionIncorrect: "回答错误，请查阅下方详解。",
    submitQuiz: "提交评阅",

    // Learning Path
    pathTitle: "自适应个性化路线规划",
    pathFormTitle: "一键生成量身定制的学习路径",
    studentProfileLabel: "学生群像特征与背景",
    studentProfilePlaceholder: "例如：跨专业考研学生，有离散数学基础但从未写过代码，希望能结合真实工程案例快速上手...",
    studyWeeksLabel: "自学备考轮次/周数",
    btnGeneratePath: "制定个性化通关路径",
    pathGoal: "个性化备考重心",
    weekLabel: "第",
    weekUnit: "周",
    tasksLabel: "关键实操任务",
    resourcesPlaceholder: "AI 推荐精选文献与仿真实验",
    selfCheckLabel: "概念深度自测追问",

    // AI Copilot
    copilotTitle: "校级专属课程全周期协同智能体",
    copilotSubTeacher: "您现在的身份是 [课程教务负责人]，我将为您的大纲制定、重难点设卡、翻转活动策划提供专家级参考。",
    copilotSubStudent: "您现在的身份是 [主讲助教]，对于本门课程里的生涩概念、论文公式、编程调试问题，我都会用最直观的段子和隐喻教会你。",
    chatPlaceholderTeacher: "问一问：‘帮我设计一个关于分布式系统拜占庭容错的15分钟翻转体验课堂大纲。’",
    chatPlaceholderStudent: "问一问：‘为什么用随机梯度下降而不用全量梯度下降？有什么生动的比喻吗？’",
    btnSend: "发送",
    agentThinking: "智能体正在组织思路...",

    // General Words
    noData: "请输入或者选择左侧某一特定专业课程以激活数字智能体工作台。",
    inputPlaceholder: "输入你想创建/升级的大学本科、研究生或企业课程（如：分布式数据库设计、工程制图基础）",
    courseSelectBtn: "激活智能体",
    saving: "已保存在云端",
  },
  en: {
    // Top Bar
    title: "Digital Course Intelligent Agent",
    tagline: "Full Lifecycle Digital Curriculum Co-Pilot & Workspace",
    roleTeacher: "Instructor View (Curriculum Core)",
    roleStudent: "Student View (Adaptive Learn Core)",
    course: "Active Course",
    lang: "中文",

    // Sidebar Category Headers
    catOverview: "COURSE ANALYTICS",
    catDesign: "TOP-LEVEL DESIGN",
    catDevelop: "SMART AUTHORING",
    catImplement: "LIVED IMPLEMENTATION",

    // Menu Labels
    menuDashboard: "Dashboard & Analysis",
    menuSyllabus: "Syllabus Generation",
    menuGraph: "Knowledge Graph Map",
    menuMaterials: "Lecture Outline Draft",
    menuQuizzes: "Quiz & Bank Matrix",
    menuLearningPath: "Adaptive Learning Roadmaps",
    menuCopilot: "1-on-1 Interactive Agent",
    menuResources: "Course Resources",
    menuHomework: "Homework & Intervention",
    menuClassPractice: "Live Quiz & Classroom Optimization",

    // Dashboard Items
    agentStatus: "Agent Grid Status",
    agentActive: "Computing",
    agentIdle: "Ready",
    agentReady: "Operational",
    diagnostics: "Course Health Index & Action Keys",
    diagnosticAdvice: "AI Pedagogical Diagnoses",
    activeCourse: "Active Enrollment",
    completionRate: "Mean Mastery Progress",
    avgScore: "Core Concept Coverage",
    lifecycleStage: "Current Lifecycle Phase",
    lifecycleDesign: "1. Conceptual Design Phase",
    lifecycleDevelop: "2. Content Development Phase",
    lifecycleImplement: "3. Direct Teaching Phase",
    lifecycleImprove: "4. Feedback & Calibration",
    dashboardStats: "Competency Dimension Radar",

    // Syllabus Generator Tab
    syllabusFormTitle: "Generate Compliant Multi-Level Syllabus",
    syllabusFormCredits: "Syllabus Credits Allocation",
    syllabusFormLevel: "Expected Target Student Level",
    syllabusCreditsUnit: "Credits",
    levelBeginner: "Lower Undergraduate / Basic Core",
    levelIntermediate: "Upper Professional Major Core",
    levelAdvanced: "Postgraduate / High Advanced Spec",
    btnGenerateSyllabus: "AI Generate/Update Syllabus Draft",
    generating: "Intelligent agent is thinking...",
    prerequisites: "Prerequisites Checklist",
    assessmentMethod: "Grade Distribution Scheme",
    assessmentHomework: "Homework & Periodic Tests",
    assessmentExam: "Summative Evaluation / Final",
    assessmentProject: "Hands-on Capstone Project",
    assessmentParticipation: "Class Participation & Interaction",

    // Knowledge Graph
    graphTitle: "Interactive Knowledge Graph Map",
    graphDesc: "Click any dynamic concept bubble in the map to activate the AI Expert Professor panel supporting complete teaching lecture outlines, classroom activities, and flip workshops.",
    conceptDetails: "Active Concept Workshop",
    conceptSelectCard: "← Select any concept bubble on the SVG canvas to authorize digital content generation.",
    conceptNodeLevel: "Taxonomic Depth",
    nodeLevel1: "Fundamental Core Node",
    nodeLevel2: "Derived Context Fusion",
    nodeLevel3: "Advanced Edge Frontier",
    conceptDifficulty: "Cognitive Cost",

    // Materials Generator
    materialGeneratorTitle: "Lecture Slides & Active Learning Schemes",
    btnGenerateMaterials: "AI Create High-Fidelity Slide Set",
    slidesTab: "Slide Bullet Outline",
    workshopTab: "Active Learning Flip Classroom",
    step: "Slide",

    // Quizzes
    quizGeneratorTitle: "Smart Quizzes & Self-Assessment Matrix",
    btnGenerateQuizzes: "AI Author Higher-Order Quizzes",
    revealAnswer: "Reveal Pedagogical Analysis",
    hiddenAnswer: "Hide Analysis",
    questionCorrect: "Brilliant! Safe Answer.",
    questionIncorrect: "Incorrect selection. Read the analysis below.",
    submitQuiz: "Evaluate Answers",

    // Learning Path
    pathTitle: "Adaptive Study Pathway Planner",
    pathFormTitle: "One-Click Personalized Roadmap Authoring",
    studentProfileLabel: "Unique Student Background & Goals",
    studentProfilePlaceholder: "E.g., Second-degree student transitions into tech, strong logic math foundation but zero coding background. Prefers concrete Python examples and progressive lab exercises...",
    studyWeeksLabel: "Planned Active Milestone Duration (Weeks)",
    btnGeneratePath: "Establish Personal Roadmap",
    pathGoal: "Strategic Learning Target Area",
    weekLabel: "Week",
    weekUnit: "",
    tasksLabel: "Core Practical Deliverables",
    resourcesPlaceholder: "AI Recommended Primers & Dynamic Labs",
    selfCheckLabel: "Concept Deep Self-Assessment Query",

    // AI Copilot
    copilotTitle: "Curriculum Lifecycle Expert Co-pilot",
    copilotSubTeacher: "Acting of [Academic Curriculum Dean]. I guide credit allocation, optimal module pacing, active classroom design, and robust slide formulations.",
    copilotSubStudent: "Acting of [Peer Principal Assistant]. I solve code compilation issues, translate advanced algorithms to clear analogies, and clarify difficult notation.",
    chatPlaceholderTeacher: "Ask: 'Draft a 15-minute active presentation syllabus explaining Byzantine Fault Tolerance to sophomores.'",
    chatPlaceholderStudent: "Ask: 'Why utilize Stochastic Gradient Descent instead of batch? Give me a visual analogy.'",
    btnSend: "Engage",
    agentThinking: "Co-pilot is organizing notes...",

    // General Words
    noData: "Please key in a scientific course area to initialize the digital intelligent developer workshop.",
    inputPlaceholder: "Type any academic course topic (e.g., Classical Mechanics, High-Concurrence Database Engineering)",
    courseSelectBtn: "Initialize Workbench",
    saving: "Autosaved in cloud",
  }
};

// Initial preset course examples to seed the UI on load or selection
export const SAMPLE_COURSES: Course[] = [
  { id: "cs101", nameZh: "计算机网络与分布式系统", nameEn: "Computer Networks & Distributed Systems" },
  { id: "ai201", nameZh: "机器学习与工程实战", nameEn: "Machine Learning in Engineering Practice" },
  { id: "soft302", nameZh: "高阶软件工程与微服务设计", nameEn: "Advanced Software Engineering & Microservices" }
];
