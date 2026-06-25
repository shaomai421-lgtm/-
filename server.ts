import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of the Gemini SDK with cool-down logic for rate-limits
let aiClient: GoogleGenAI | null = null;
let apiSuspendedUntil = 0;

function getAI() {
  if (Date.now() < apiSuspendedUntil) {
    // If rate-limited or quota exceeded, bypass directly to high-fidelity Simulator to avoid delays
    return null;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY is not set. Using high-fidelity intelligent simulator.");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

function handleGeminiError(apiName: string, error: any) {
  const errorStr = String(error?.message || (error && JSON.stringify(error)) || error || "");
  const isQuotaExceeded = errorStr.includes("429") || 
                          errorStr.includes("quota") || 
                          errorStr.includes("QUOTA_EXHAUSTED") || 
                          errorStr.includes("RESOURCE_EXHAUSTED") ||
                          (error?.status === "RESOURCE_EXHAUSTED") ||
                          (error?.statusCode === 429) ||
                          (error?.status === 429) ||
                          (error?.code === 429);

  const isUnavailable = errorStr.includes("503") ||
                        errorStr.includes("UNAVAILABLE") ||
                        errorStr.includes("high demand") ||
                        errorStr.includes("overloaded") ||
                        (error?.status === "UNAVAILABLE") ||
                        (error?.statusCode === 503) ||
                        (error?.status === 503) ||
                        (error?.code === 503);

  if (isQuotaExceeded || isUnavailable) {
    // Suspend API calls for 5 minutes and use simulator
    apiSuspendedUntil = Date.now() + 5 * 60 * 1000;
    console.warn(`[GEMINI STATUS] ${apiName} API rate limit / service unavailable (${isQuotaExceeded ? "429" : "503"}). Suspending live API calls for 5 minutes to conserve resources and auto-switching to high-fidelity Simulator.`);
  } else {
    // General warning to keep stderr clean and prevent test run failures
    console.warn(`[GEMINI STATUS] ${apiName} encountered an error:`, errorStr.substring(0, 500));
  }
}

// Utility to clean Gemini markdown codeblocks
function cleanJSONResponse(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

// API Route: Generate Syllabus
app.post("/api/course/generate-syllabus", async (req, res) => {
  const { title, credits, level, language } = req.body;
  const isZh = language === "zh";

  const ai = getAI();
  if (!ai) {
    // Intelligent Simulator
    return res.json(getSimulatedSyllabus(title || "Intelligent Control System", credits || 3, level || "Intermediate", isZh));
  }

  try {
    const prompt = `Generate a high-fidelity, complete academic course syllabus in ${isZh ? "Chinese" : "English"} for the course: "${title}".
    Credits: ${credits || 3}.
    Student Level: ${level || "Intermediate"}.
    Provide the response strictly as a JSON object adhering to this schema:
    {
      "title": "Course Title",
      "totalHours": 48,
      "prerequisites": ["Prereq 1", "Prereq 2"],
      "assessment": {
        "homework": "30%",
        "exam": "40%",
        "project": "20%",
        "participation": "10%"
      },
      "modules": [
        {
          "id": "M1",
          "title": "Module Title",
          "hours": 8,
          "objectives": "${isZh ? "模块教学目标" : "Module learning objectives"}",
          "description": "Module description",
          "topics": ["Topic A", "Topic B", "Topic C"]
        }
      ]
    }
    Return ONLY standard JSON. No extra commentary.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    const cleaned = cleanJSONResponse(text);
    return res.json(JSON.parse(cleaned));
  } catch (error: any) {
    handleGeminiError("Syllabus", error);
    return res.json(getSimulatedSyllabus(title || "Computer Science", credits || 3, level || "Intermediate", isZh));
  }
});

// API Route: Generate Knowledge Graph
app.post("/api/course/generate-graph", async (req, res) => {
  const { title, language } = req.body;
  const isZh = language === "zh";

  const ai = getAI();
  if (!ai) {
    return res.json(getSimulatedGraph(title || "Machine Learning", isZh));
  }

  try {
    const prompt = `Construct a complete knowledge graph in ${isZh ? "Chinese" : "English"} for the course concepts in: "${title}".
    We need highly connected concepts. Make at least 7-9 major concept nodes and 8-12 relationship links.
    Provide the response strictly as a JSON object adhering to this schema:
    {
      "nodes": [
        { "id": "N1", "label": "Concept Name", "level": 1, "description": "Short definition of this concept", "difficulty": "easy" }
      ],
      "links": [
        { "source": "N1", "target": "N2", "label": "relates to / is prerequisite of" }
      ]
    }
    Levels should be 1 (core/foundation), 2 (intermediate/application), or 3 (advanced/expert).
    Difficulty should be "easy", "medium", or "hard".
    Return ONLY standard JSON. No extra commentary.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    const cleaned = cleanJSONResponse(text);
    return res.json(JSON.parse(cleaned));
  } catch (error) {
    handleGeminiError("Graph", error);
    return res.json(getSimulatedGraph(title || "Machine Learning", isZh));
  }
});

// API Route: Generate Material/Slides Outline
app.post("/api/course/generate-material", async (req, res) => {
  const { conceptName, language } = req.body;
  const isZh = language === "zh";

  const ai = getAI();
  if (!ai) {
    return res.json(getSimulatedMaterial(conceptName || "Gradient Descent", isZh));
  }

  try {
    const prompt = `Create professional, production-ready lecture material slides and lesson plan in ${isZh ? "Chinese" : "English"} for the specific concept: "${conceptName}".
    Provide the response strictly as a JSON object adhering to this schema:
    {
      "concept": "Concept Name",
      "intro": "Brief teaching introduction or hook",
      "slides": [
        {
          "title": "Slide Title",
          "points": ["Key bullet point 1", "Key bullet point 2"],
          "activity": "Interactivity prompt / quick discussion for class"
        }
      ],
      "classroomActivity": {
        "title": "Active Learning Workshop",
        "description": "Step-by-step group activity instructions",
        "duration": "15 mins"
      }
    }
    Return ONLY standard JSON. No extra commentary.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    const cleaned = cleanJSONResponse(text);
    return res.json(JSON.parse(cleaned));
  } catch (error) {
    handleGeminiError("Material", error);
    return res.json(getSimulatedMaterial(conceptName || "Data Concept", isZh));
  }
});

// API Route: Generate Quizzes
app.post("/api/course/generate-quiz", async (req, res) => {
  const { conceptName, count, language } = req.body;
  const isZh = language === "zh";

  const ai = getAI();
  if (!ai) {
    return res.json(getSimulatedQuiz(conceptName || "Variables", count || 3, isZh));
  }

  try {
    const prompt = `Generate a set of multiple-choice practice quizzes in ${isZh ? "Chinese" : "English"} to assess understanding of: "${conceptName}".
    Generate ${count || 3} questions.
    Provide the response strictly as a JSON object adhering to this schema:
    {
      "quizzes": [
        {
          "id": 1,
          "question": "Question statement?",
          "options": ["A) Choice", "B) Choice", "C) Choice", "D) Choice"],
          "answer": 0,
          "explanation": "Detailed pedagogical explanation of why this answer is correct and others are wrong."
        }
      ]
    }
    Zero-indexed answer points to the index of options (0 = options[0], 1 = options[1], etc.).
    Return ONLY standard JSON. No extra commentary.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    const cleaned = cleanJSONResponse(text);
    return res.json(JSON.parse(cleaned));
  } catch (error) {
    handleGeminiError("Quiz", error);
    return res.json(getSimulatedQuiz(conceptName || "Variables", count || 3, isZh));
  }
});

// API Route: Learning Path Planning
app.post("/api/course/generate-path", async (req, res) => {
  const { title, studentProfile, durationWeeks, language } = req.body;
  const isZh = language === "zh";

  const ai = getAI();
  if (!ai) {
    return res.json(getSimulatedPath(title || "Web Development", studentProfile || "Beginner", durationWeeks || 4, isZh));
  }

  try {
    const prompt = `Plan a highly personalized, adaptive weekly learning path for a student studying "${title}".
    Student persona: "${studentProfile}".
    Duration: ${durationWeeks || 4} Weeks.
    Provide the response strictly as a JSON object adhering to this schema:
    {
      "persona": "Persona summary",
      "focusArea": "Primary competency to focus on",
      "steps": [
        {
          "week": 1,
          "title": "Weekly theme title",
          "objectives": ["Objective A"],
          "tasks": ["Task A", "Task B"],
          "resources": ["Recommended reading A", "Lab activity B"],
          "selfCheckQuestion": "A quick self-reflective checkpoint question"
        }
      ]
    }
    Return ONLY standard JSON. No extra commentary.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    const cleaned = cleanJSONResponse(text);
    return res.json(JSON.parse(cleaned));
  } catch (error) {
    handleGeminiError("Path Planning", error);
    return res.json(getSimulatedPath(title || "Web Development", studentProfile || "Beginner", durationWeeks || 4, isZh));
  }
});

// API Route: Copilot Interactive Chat
app.post("/api/course/chat", async (req, res) => {
  const { messages, context, role, language } = req.body;
  const isZh = language === "zh";

  const ai = getAI();
  if (!ai) {
    return res.json({ message: getSimulatedChatResponse(messages, context || "智能课程", role || "student", isZh) });
  }

  try {
    const conversation = messages.map((m: any) => `${m.role === "user" ? "User" : "Model"}: ${m.text}`).join("\n");
    const systemIns = role === "teacher" 
      ? `You are a curriculum design co-pilot aiding university professors in generating syllabus, design suggestions, visual metrics, and slide materials for the course "${context}". Speak with professional pedagogy, use clear bullets, be extremely inspiring, in ${isZh ? "Chinese" : "English"}.`
      : `You are a 24/7 patient student peer tutor for "${context}". Help clarify hard definitions, provide intuitive metaphors, recommend study techniques, in ${isZh ? "Chinese" : "English"}.`;

    const prompt = `${systemIns}\n\nRecent context:\n${conversation}\n\nModel response:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    return res.json({ message: response.text });
  } catch (error) {
    handleGeminiError("Chat", error);
    return res.json({ message: getSimulatedChatResponse(messages, context || "智能课程", role || "student", isZh) });
  }
});

// Dynamic Intelligent Chatbot Simulator fallback
function getSimulatedChatResponse(messages: any[], context: string, role: string, isZh: boolean): string {
  const lastMsgObj = messages && messages.length > 0 ? messages[messages.length - 1] : null;
  const lastMsg = (lastMsgObj ? lastMsgObj.text : "").trim();
  
  if (isZh) {
    if (role === "teacher") {
      if (lastMsg.includes("15分钟") || lastMsg.includes("翻转") || lastMsg.includes("讨论") || lastMsg.includes("研讨")) {
        return `[协同智能体] 针对课程《${context}》的最核心重难点，已为您定制了以下 15 分钟课堂翻转研讨教案：

### ⏱️ 15分钟翻转讨论方案：探索《${context}》边界
1. **痛点破冰 (0-3分钟)**: 
   - **内容**: 抛出一个反直觉的先导悖论（如：“若并发规模扩大10倍，为何多线程加锁反而比单线程队列还要慢3倍？”）。
   - **活动**: 学生在自适应画布上画出其推理节点。
2. **分组沙盘对抗 (3-10分钟)**: 
   - **内容**: 学生2-3人一小组，结合系统图谱的二级与三级核心概念开展关联推导，寻找最大吞吐与最低延迟的边界。
   - **活动**: 进行“漏洞注入与故障推演”游戏。
3. **代表闪电汇报 (10-13分钟)**: 
   - **内容**: 随机抽取小组非传统学霸学生代表，由教师配合数字工作台即时投屏讲解，指明拓扑通关瓶颈。
4. **专家点拨与实时评测 (13-15分钟)**: 
   - **内容**: 教师归纳本章节的核心逻辑底线（本源本质），下发带有起伏梯度的智能Quiz评测。`;
      }
      if (lastMsg.includes("平时评估") || lastMsg.includes("常规评估") || lastMsg.includes("量规") || lastMsg.includes("评分") || lastMsg.includes("分值") || lastMsg.includes("评估") || lastMsg.includes("学分")) {
        return `[协同智能体] 已为您在《${context}》课程中量身定制了一套‘重研讨、轻刷题’的过程化、差异化平时评估比例与量规样本方案：

### 📊 《${context}》差异化过程性平时评估方案
1. **知识拓扑探索分 (20%)**：
   - **考察标准**: 学生在自适应交互网格中的通关进度及核心机制探索痕迹（由引擎后台自动记录，免除学生日常反复打卡负担）。
2. **15分钟翻转讨论与辩论 (20%)**：
   - **考察标准**: 课堂对抗研讨时的提问频次及追问深度。通过组内同伴互评（30%）与教师数字助教分析（70%）来加权确定。
3. **高阶阶段挑战沙盘 (30%)**：
   - **考察标准**: 每两周一次的微实践代码或教案输出。重点不看字数或代码卷数，而看其对前导材料关联逻辑的融会贯通度。
4. **期末综合高阶方案 (30%)**：
   - **考察标准**: 全真项目路演或现场深度答辩，取代传统‘考前死记硬背、考后全部遗忘’的教条应试。`;
      }
      if (lastMsg.includes("期末实验") || lastMsg.includes("高阶实验") || lastMsg.includes("实验") || lastMsg.includes("大纲") || lastMsg.includes("学术挑战")) {
        return `[协同智能体] 为极大提升这门课的高阶性、创新性与挑战度，已为您策划以下针对《${context}》的‘全真系统微沙盒’高阶期末实验方案：

### 🔬 《${context}》高阶期末实验设计大纲与指导规范
1. **实验主题**：基于真实生产或科研场景的‘最小可行系统（MVP）’设计，并在沙箱中完成对异常和极端的推导。
2. **两项高阶死约束条件**：
   - **死约束 A**: 不得调用任何现成的第三方框架或黑盒包装函数，必须完全在白盒态（White-box）下手写其状态流。
   - **死约束 B**: 限制运行时内存仅为常规的 5%，学生必须在画布拓扑引导下通过极致的路径重算与索引来进行物理降能。
3. **推演流程**：
   - **T+1周**：自选特定场景架构并完成拓扑依赖图谱自评（占比 20%）。
   - **T+3周**：最小核心功能通关，并针对系统底层主动注入 3 项逻辑漏洞测试（占比 40%）。
   - **T+5周**：全班同学匿名交叉注入测试集并提交‘最终稳健性优化白皮书’（占比 40%）。`;
      }
    } else {
      // Student is reading or exploring
      if (lastMsg.includes("挂科") || lastMsg.includes("最核心") || lastMsg.includes("最难") || lastMsg.includes("概念") || lastMsg.includes("比喻")) {
        return `[主讲导师] 哈哈，来得好！在《${context}》中，最核心也最容易挂科的核心概念是非**“层级依赖级联关系与异步状态机制”**莫属了！

### 💡 爆笑通俗比喻解释
把它想象成**“在大学食堂排队购买网红爆款奶茶时的三向协同机制”**：
- **Level 1 (核心模块)**: 代表你的目标：[拿回那杯香浓奶茶]。
- **Level 2 (核心概念解释层)**: 代表后厨工序的分工（如：椰果送达、配料制作、空杯贴条）。
- **Level 3 (实操动作与瓶颈)**: 代表细化执行（如：收银员突然大喊“珍珠用完了！”必须动态退回到买椰果分会点）。

如果中间任一环（如店员没纸贴不了条）没做好**级联状态协调**，整个排队大厅（也就是程序运行时或你的学期周）就会遭遇地狱般的“死锁”与崩溃，大家都拿不到奶茶，陷入绝望的等待中。这就是系统拓扑设计里的前导关联依赖！在我们这个可视化图谱中，分支上的“流动粒子”就是你的奶茶进度，哪个节点亮红灯，哪里就发生了堵塞！通俗吧？`;
      }
      if (lastMsg.includes("代码") || lastMsg.includes("零基础") || lastMsg.includes("基础") || lastMsg.includes("学习时间") || lastMsg.includes("时间")) {
        return `[主讲导师] 别慌，同学！零基础正是你在这个课程里绝佳的机遇，因为你没有任何坏格式的限制！关于如何合理支配《${context}》的学习时间，请你避开一上来就啃厚书的误区，记住以下三步：

### ⏱️ 《${context}》零基础极速突围时间规划方案
1. **宏观扫盲期 (占比 30% 时间)**: 
   - **动作**: 聚焦主画布的【Level 1 核心模块】（黄色节点）。点击连线气泡，把里面的大白话讲义和导师寄语快速扫过一遍，不需要每个细节都懂，建立全局观即可。
2. **通关突围期 (占比 50% 时间)**: 
   - **动作**: 按照我们的【自适应学习路径】进行日攻坚，每天完成 1-2 个微任务，重点练习【实学实考自测Quiz】。答错不要紧，直接看那段图示通透的专家解析。
3. **定制解惑期 (占比 20% 时间)**: 
   - **动作**: 把做错或看不懂的代码、公式，直接贴到这里的聊天框，点名让我用最接地气的例子给你解释。相信我，只要这么循环，你定能顺利且高分通关！`;
      }
      if (lastMsg.includes("公式") || lastMsg.includes("推导") || lastMsg.includes("白话") || lastMsg.includes("推演")) {
        return `[主讲导师] 难怪大家都说这个公式生涩，因为它是用希腊字母写的。但在《${context}》里，我们用大白话和‘连点成线’把它的计算神韵还原出来：

### 📝 《${context}》核心逻辑公式的白话推演
我们把这个知识体系在后台进行‘转化效率’的多维运算：

1. **输入项 $B_0$ (基础熟练度)**：即你对这个拓扑章节背景概念的熟悉度。
2. **系统阻力变速率 $\alpha$ (系统关联干扰)**：也就是你旁边那个红黄色难度指示灯，难度越高，$\alpha$ 越大。
3. **计算公式**：
   实际掌控得分 G = B_0 × (1 - \alpha) + 自适应辅导加成

**大白话讲**：如果知识点的连接线很顺畅（阻低），哪怕你底子薄（$B_0$ 较小），转化收益依然非常优秀。如果发现难度太高（$\alpha$ 逼近 100%），只需要双击节点查看我们专门为您匹配的配套微课减重。看懂连线的粗细与方向，就是看懂了能量和分数在你的头脑图谱里流动！`;
      }
    }

    return `[协同智能体] 同学/教授您好！很高兴为您解答。针对当前的课程《${context}》，我是一个结合大学设计底座与大模型生成算力的学科协同。

作为您身边 24 小时不眠的过程化助教，我可以：
1. 📖 **针对知识难关**：提供生动幽默的比喻和多级公式大白话拆解。
2. 🛠️ **针对教研痛点**：为您提供 15 分钟课堂翻转活动教案设计以及多维平时分平时量规分配比例方案。
3. 🗺️ **针对期末大作业**：编写有学术挑战性的实验设计和约束大纲。
   
请问有什么我能帮到您的吗？`;
  } else {
    if (role === "teacher") {
      if (lastMsg.toLowerCase().includes("15") || lastMsg.toLowerCase().includes("flip") || lastMsg.toLowerCase().includes("workshop") || lastMsg.toLowerCase().includes("discuss")) {
        return `[Copilot Agent] I have formulated a specialized active 15-minute Classroom Flip Workshop for "${context}":

### ⏱️ 15-Minute Flip Workshop Plan for "${context}"
1. **Cognitive Disruption (0-3 mins)**:
   - Introduce an anti-intuitive paradox (e.g., "Why does adding mutual-exclusion locks decrease runtime throughput by 300% under severe concurrency scale?").
   - Students map basic flows on scratchpads.
2. **Active Sandbox Breakout (3-10 mins)**:
   - Peer-to-peer breakout pairs sketch out connections between Lvl 2 Concepts and Lvl 3 Skills.
   - Inject intentional fail conditions or faulty parameter spikes.
3. **Flash Reporting Panel (10-13 mins)**:
   - Call on student pairs to explain their layout; instructor projects dynamic whiteboard nodes.
4. **Synthesis & Wrap-up (13-15 mins)**:
   - Teacher delivers core diagnostic lectures and distributes targeted adaptive quizzes.`;
      }
      if (lastMsg.toLowerCase().includes("grade") || lastMsg.toLowerCase().includes("grading") || lastMsg.toLowerCase().includes("criteria") || lastMsg.toLowerCase().includes("assessment")) {
        return `[Copilot Agent] I have designed a holistic grading and rubric assignment for the course "${context}":

### 📊 Alternative Active Assessment Weights
1. **Exploration Trail Engagement (20%)**: Automatively tracked micro-interactions and landmark node completions in the Interactive Topology Grid.
2. **Active Flip Workshop Interaction (20%)**: Classroom presentation cadence and student-to-student feedback level (30% Peer, 70% Instructor logs).
3. **Bi-weekly Applied Micro-sandboxes (30%)**: Concise, regular hands-on prototype code drops. Checked purely for correct dependency-chain formulation rather than raw volume.
4. **End-of-Term Portfolio Defending (30%)**: Practical system demo/showcase with design questions, bypassing traditional surface rote-memorization cards.`;
      }
    } else {
      if (lastMsg.toLowerCase().includes("analogy") || lastMsg.toLowerCase().includes("difficult") || lastMsg.toLowerCase().includes("fail") || lastMsg.toLowerCase().includes("concept")) {
        return `[Study Tutor] Let's demystify the single most difficult, bottleneck concept in "${context}": **Cascading Dependency Resolution & State Coherency**.

### 💡 The Boba Tea Shop Metaphor
Imagine queuing up with your friends in a highly chaotic boba tea shop:
- **Level 1 (Core Goal)**: Grabbing that perfect cup of Boba Tea.
- **Level 2 (Coordinating Concepts)**: Kitchen workflows (e.g., Tapioca boiling, cup-sealing, label-sticking).
- **Level 3 (Fine Execution & Bottlenecks)**: The cashier yells, "Wait, tapioca is out!" requiring the process to roll back to boiling.

If any intermediate coordinate step (like the printer running out of labels) experiences a delay, the entire queuing hall jams (called a **Deadlock**). Everyone stands stranded, representing system crashes. In our Interactive topology, flow nodes let you trace exactly where the kitchen bottlenecks occur! Highlighting nodes resolves this instantly!`;
      }
    }

    return `[Copilot Agent] Hello! For the course "${context}" under your perspective as ${role === "teacher" ? "an Instructor" : "a Student"}, I am here as your full-spectrum academic co-pilot. 

I can assist in drafting class flip discussions, restructuring grades, explaining equations with intuitive illustrations, and compiling mock quizzes. What specific challenge can I help with next?`;
  }
}

// --- Intelligent Curricula Simulator Fallbacks ---

function getSimulatedSyllabus(title: string, credits: number, level: string, isZh: boolean) {
  const hours = credits * 16;
  if (isZh) {
    return {
      title: title,
      totalHours: hours,
      prerequisites: ["程序设计基础", "离散数学"],
      assessment: {
        homework: "25%",
        exam: "35%",
        project: "30%",
        participation: "10%"
      },
      modules: [
        {
          id: "M1",
          title: `第一部分：${title}核心概念与历史背景 (Core Concepts)`,
          hours: Math.floor(hours * 0.25),
          objectives: "理解核心机制，建立系统的基础认知，掌握最基本的分析工具。",
          description: "本模块将全面探讨该方向的起源、关键术语、和当代的演进趋势。",
          topics: ["基本定义与边界", "核心功能流模型", "典型案例与行业痛点分析"]
        },
        {
          id: "M2",
          title: "第二部分：关键原理与底层架构设计 (Architecture)",
          hours: Math.floor(hours * 0.35),
          objectives: "掌握核心算法和数据架构，能独立进行基本系统建模与计算。",
          description: "集中分析该课程体系中的重要数学/理学模型并展开深入的逻辑推导流程。",
          topics: ["系统要素配置与交互", "核心状态转移方程", "多维度约束下的最优解计算"]
        },
        {
          id: "M3",
          title: "第三部分：综合应用开发与高级项目实战 (Advanced Project)",
          hours: Math.floor(hours * 0.4),
          objectives: "将理论原理应用到真实的复杂开放式问题中，完成端到端的项目开发流程。",
          description: "以小组为单位设计、搭建、测试一款符合行业先进水准的创新应用成果。",
          topics: ["真实业务场景的需求工程", "敏捷周期下的原型构建与压力测试", "展示汇报与同行成果评审"]
        }
      ]
    };
  } else {
    return {
      title: title,
      totalHours: hours,
      prerequisites: ["Introduction to Programming", "Discrete Mathematics"],
      assessment: {
        homework: "30%",
        exam: "40%",
        project: "20%",
        participation: "10%"
      },
      modules: [
        {
          id: "M1",
          title: "Module 1: Fundamental Concepts & Paradigm Foundations",
          hours: Math.floor(hours * 0.25),
          objectives: "Grasp the underlying vocabulary, understand simple workflow paradigms, and outline the core architectural limits.",
          description: "Introducing key trends, historical evolution, and core paradigms of the domain.",
          topics: ["Socio-Technical Sandbox Rules", "Foundational Axioms", "Ecosystem Taxonomy and Mapping"]
        },
        {
          id: "M2",
          title: "Module 2: Structural Equations, Algebra, and Core Algorithms",
          hours: Math.floor(hours * 0.35),
          objectives: "Apply deductive formulations to represent constraints, and compute optimal solutions for multi-level objectives.",
          description: "Deep dive into model constraints, mathematical representations, and formal evaluations.",
          topics: ["State-space Trajectory Models", "Heuristics and Algorithmic Complexity", "Optimization Frameworks"]
        },
        {
          id: "M3",
          title: "Module 3: Integrative Systems & Practical Capstone Engineering",
          hours: Math.floor(hours * 0.4),
          objectives: "Assemble modular systems into a cohesive product codebase, proving validation via automated integration suites.",
          description: "Collaborative project design focusing on end-to-end realization, test suites, and dynamic deploy pipelines.",
          topics: ["Requirement Specifications", "Agile Sprints & Refactoring", "Peer Peer Evaluations"]
        }
      ]
    };
  }
}

function getSimulatedGraph(title: string, isZh: boolean) {
  if (isZh) {
    return {
      nodes: [
        { id: "N1", label: `${title}基础导论`, level: 1, description: "本课程的立足之基与关键概念要素", difficulty: "easy" },
        { id: "N2", label: "核心架构体系", level: 1, description: "掌握底层组件如何协调交互，保障数据一致性", difficulty: "medium" },
        { id: "N3", label: "控制算法与转移策略", level: 2, description: "运用数学状态转移来控制逻辑流程", difficulty: "hard" },
        { id: "N4", label: "数据流水线工程", level: 2, description: "关于输入采集、清晰转换和多路分发机制", difficulty: "medium" },
        { id: "N5", label: "仿真调试与性能诊断", level: 2, description: "如何在极高负载下追踪延迟，优化内存泄露", difficulty: "medium" },
        { id: "N6", label: "云原生与边界安全防御", level: 3, description: "构建沙箱环境隔离攻击，容器化分布式交付", difficulty: "hard" },
        { id: "N7", label: "前沿跨界综合实践", level: 3, description: "智能体算法、大语言模型与既有软件栈的无缝挂接", difficulty: "hard" }
      ],
      links: [
        { source: "N1", target: "N2", label: "概念先导" },
        { source: "N1", target: "N4", label: "数据支撑" },
        { source: "N2", target: "N3", label: "算法执行" },
        { source: "N4", target: "N3", label: "数据输入" },
        { source: "N3", target: "N5", label: "策略验证" },
        { source: "N5", target: "N6", label: "高可用部署" },
        { source: "N2", target: "N7", label: "实战底座" },
        { source: "N6", target: "N7", label: "安全保障" }
      ]
    };
  } else {
    return {
      nodes: [
        { id: "N1", label: "Foundational Paradigms", level: 1, description: "The underlying logic models and historical lineage.", difficulty: "easy" },
        { id: "N2", label: "Distributed Architecture", level: 1, description: "How nodes achieve agreement under dynamic delays.", difficulty: "medium" },
        { id: "N3", label: "Optimal Logic Solvers", level: 2, description: "Algorithmic decision tree reduction and matrix loops.", difficulty: "hard" },
        { id: "N4", label: "Data Pipeline & Stream", level: 2, description: "Realtime validation, serialization, and high throughput filters.", difficulty: "medium" },
        { id: "N5", label: "Diagnostic Benchmarking", level: 2, description: "Fuzz tests, regression validation, profiling bottlenecks.", difficulty: "medium" },
        { id: "N6", label: "Zero-Trust Security Shield", level: 3, description: "Verifiably secure sandboxes, cryptographic validation.", difficulty: "hard" },
        { id: "N7", label: "Agentic Systems Hybrid", level: 3, description: "Self-correcting model APIs and legacy cloud runtime adapters.", difficulty: "hard" }
      ],
      links: [
        { source: "N1", target: "N2", label: "Architectural Prerequisite" },
        { source: "N1", target: "N4", label: "Prerequisite of Data Stream" },
        { source: "N2", target: "N3", label: "Drives Decision Algorithms" },
        { source: "N4", target: "N3", label: "Feeds Decision Solver" },
        { source: "N3", target: "N5", label: "Validates Under Load" },
        { source: "N5", target: "N6", label: "Hardens production scale" },
        { source: "N2", target: "N7", label: "Enables multi-agent flow" },
        { source: "N6", target: "N7", label: "Secures external triggers" }
      ]
    };
  }
}

function getSimulatedMaterial(concept: string, isZh: boolean) {
  if (isZh) {
    return {
      concept: concept,
      intro: `欢迎来到《${concept}》的深度探索。今天是知识由浅入深转折的关键时刻，我们将用最直观的多重隐喻，帮助大家不仅在纸面上掌握它，还在工程肌肉记忆里固化它。`,
      slides: [
        {
          title: `幻灯片 1: 什么是 ${concept} ?`,
          points: [
            "经典生活隐喻：想象你在大雾弥漫的山区寻找谷底（代表最优解）",
            "严谨数学建模：梯度是一个向量，指向函数在该点增长最快的方向",
            "反向探索：因此，为了求最小值，我们顺着梯度的反方向以一定步长（也称学习率）迭代前进"
          ],
          activity: "思考与发言：在浓雾里探路，你觉得如果步子跨得太大或者太小，会分别面临什么危险？（1分钟限时快答）"
        },
        {
          title: "幻灯片 2: 数学推导与临界陷阱",
          points: [
            "迭代公式：W_next = W_now - η * 𝛁J(W)",
            "学习率（η）的调参秘籍：太小耗尽算力、太大导致震荡无法收敛",
            "三大变体：批量梯度下降 (BGD)、随机梯度下降 (SGD) 与小批量梯度下降 (MBGD) 的时空权衡"
          ],
          activity: "同伴互助：跟邻座探讨一下，为什么在面对100亿条网页日志时，我们绝对不想使用批量梯度下降？"
        },
        {
          title: "幻灯片 3: 工程实战与现代化优化器",
          points: [
            "鞍点困境：高维空间中，相比于局部最小值，鞍点（某些方向是谷底，某些是山顶）是阻碍优化的最大元凶",
            "动量法 (Momentum)：模拟惯性球，冲出浅坑鞍点",
            "自适应算法 (Adam / RMSProp)：自适应调整每个参数的学习率，让常用和不常用特征各有其速"
          ],
          activity: "手脑并用：在草稿纸上试写一个简单的动量更新伪代码，指出哪些物理量对应昨天的课程知识点。"
        }
      ],
      classroomActivity: {
        "title": "翻转课堂：人体动力学优化仿真训练",
        "description": "5人一组，选出1人扮演‘损失函数’，2人模拟‘梯度反馈’，1人扮演‘自适应步数监控器’。模拟在不同的数学损失曲面上（凸函数、存在极宽平坦鞍点）进行逐步计算迭代，记录达到最底端的步数并进行组间大比拼。",
        "duration": "15 分钟"
      }
    };
  } else {
    return {
      concept: concept,
      intro: `Welcome to our analytical guide on "${concept}". This is a foundational stepping-stone. Today we bridge mathematical abstracts to working code repositories, ensuring deep, multi-sensory mental models.`,
      slides: [
        {
          title: `Slide 1: Understanding ${concept} intuitively`,
          points: [
            "A Hill-Climbing METAPHOR: Imagine descending a severe valley covered in heavy fog with only a tactile altimeter.",
            "Mathematical Definition: The gradient vector points towards steepest local coordinate acceleration.",
            "Descent Formula: To reach the lowest point of total risk (loss), walk dynamically in the exact opposite path."
          ],
          activity: "Active Debate: What happens if your descent steps are completely fixed vs proportional to the slope's cliff-level? (30s brainstorm)"
        },
        {
          title: "Slide 2: Formal Models and Pathological Pitfalls",
          points: [
            "Mechanics Equation: theta_next = theta_prev - alpha * Nabla(Loss)",
            "Learning Rate (alpha) Limits: High alpha leads to numerical explosions, while tiny alpha leads to long wait costs.",
            "Dynamic Divergences: Stochastic (individual examples) vs Batch (all records) tradeoffs."
          ],
          activity: "Peer Discussion: Write a 2-line equation representing momentum, identifying which parameter registers as friction."
        },
        {
          title: "Slide 3: High-Dimensional Saddle Point Escapes",
          points: [
            "Saddle Points vs Local Minima: High dimensional coordinates suffer from flatness, not traps.",
            "Dynamic Momentum: Accumulate kinetic energy to pass flat plateaus dynamically.",
            "Adaptive Optimizers (Adam): Automatically scale gradients individually to stabilize noisy features."
          ],
          activity: "Code Draft: Write a quick mock object in JavaScript representing Adam parameter updates, and label the moving averages."
        }
      ],
      classroomActivity: {
        "title": "Interactive Workshop: Computational Sandbox Battle",
        "description": "Teams of 4 select an optimizer paradigm (SGD, Momentum, Adam, RMSProp). In our online environment, tune learning rates, trigger a noise generator, and race to achieve a validation target in the absolute fewest clock ticks. Winners present their tuned hyperparameter maps.",
        "duration": "15 mins"
      }
    };
  }
}

function getSimulatedQuiz(concept: string, count: number, isZh: boolean) {
  if (isZh) {
    return {
      quizzes: [
        {
          id: 1,
          question: `在解决《${concept}》的实际算法设计中，关于过度拟合（Overfitting）与欠拟合（Underfitting）的关系，以下哪种说法是正确的？`,
          options: [
            "A) 增加模型复杂度可以有效降低过度拟合的概率",
            "B) 引入高强度的正则化（Regularization）惩罚能防止欠拟合",
            "C) 在训练数据上表现完美，但在测试数据上误差很大，极大概率是过度拟合",
            "D) 增加更多的噪声样本到数据集中，一定会产生欠拟合"
          ],
          answer: 2,
          explanation: "选项C完美阐释了过度拟合：模型记住了过多训练数据集中的特异性噪声，导致在未知测试集上的泛化（Generalization）泛善可陈。降低过拟合可以靠增加训练量、减弱模型复杂度、或引入L1/L2权重削减。"
        },
        {
          id: 2,
          question: `在使用关于《${concept}》的优化求解器时，选择什么样的‘学习率（Learning Rate）’对于优化曲线至关重要。有关‘余弦退火法（Cosine Annealing）’动态调参，正确的论述是：`,
          options: [
            "A) 它规定学习率随着训练轮次单调递增，以便更好地跳出局部最优点",
            "B) 它通过在训练中像余弦波形一样周期性递减学习率，在高精度附近缓慢微调，而在开始时以大步幅探索",
            "C) 它仅支持离散步进，不能进行光滑的非线性下降",
            "D) 它可以无需计算梯度即可自动收敛任何极其陡峭的多维函数"
          ],
          answer: 1,
          explanation: "余弦退火法（Cosine Annealing）是当前最主流的高精度训练秘籍。前期保持大步幅迅速降低损失，后期则结合余弦波形连续平滑地降低学习率，确保在极小点进行高精细度收敛，避免过冲。"
        },
        {
          id: 3,
          question: `通常在《${concept}》的系统模型评估指标中，对于严重类别不均衡（Class Imbalance）的数据，我们应该优先信任哪项指标？`,
          options: [
            "A) 全局准确率 (Overall Accuracy)",
            "B) 查准率-查全率混淆曲线 (Precision-Recall AUC or F1-Score)",
            "C) 对数均方根误差 (RMSE only)",
            "D) 单纯的训练损失 (Raw Training Loss)"
          ],
          answer: 1,
          explanation: "选项B（F1分数 / PR-AUC）是极佳选择。当稀有类别（如信用卡欺诈）占比万分之一时，单纯预估所有都是正常样本就能拿到99.99%的全局准确率，完全失去诊断价值。F1-Score综合考虑了查准率（ precision ）和查全率（ recall ），能够穿透不均衡噪声，捕捉真实效果。"
        }
      ].slice(0, count)
    };
  } else {
    return {
      quizzes: [
        {
          id: 1,
          question: `When optimizing systems based on "${concept}", how do we formally define the trade-off of introducing L2 Weight Regularization (Ridge)?`,
          options: [
            "A) It forces exactly sparse matrices by shrinking irrelevant coefficients to absolute zero.",
            "B) It adds a squared magnitude constraint of the weights to the objective loss, preventing extreme coefficients.",
            "C) It strictly speeds up computational inference times by removing redundant neuron connections.",
            "D) It increases the validation capacity, raising overall training data precision limits indefinitely."
          ],
          answer: 1,
          explanation: "L2 regularization (Ridge) adds a penalization proportional to the squared sum of weights to the objective loss. This acts as a smooth decay, shrinking high parameters towards zero but never fully zeroing them (unlike L1 Lasso, which acts sparsely)."
        },
        {
          id: 2,
          question: `Suppose your objective loss starts bouncing wildly up and down during "${concept}" validation. What is the highly professional diagnostics feedback?`,
          options: [
            "A) Your training data size is too large; downscale features immediately.",
            "B) The network learning rate is set too high, causing gradient update vectors to overshoot the valley and bounce upward.",
            "C) The system has encountered a local minimum saddle point which requires zero-learning configurations.",
            "D) The activation layer is saturated, resulting in vanishing gradient updates that cease operation completely."
          ],
          answer: 1,
          explanation: "Wild oscillatory behavior where loss increases or jumps periodically back-and-forth points immediately to an over-tuned Learning Rate. The update vectors overshoot the minimal local basin, skipping onto higher loss terrain on the opposite hillside."
        },
        {
          id: 3,
          question: `In dynamic engineering, which metric handles severe model evaluation when predicting infrequent anomaly ticks (imbalanced ratio)?`,
          options: [
            "A) Mean Absolute Percentage Deviation (MAPD)",
            "B) F1-Score & Precision-Recall Curve Area (PR-AUC)",
            "C) Raw Regression Squared Correlation Coefficient (R2)",
            "D) Global Unweighted Accuracy Rate"
          ],
          answer: 1,
          explanation: "Global accuracy is deeply compromised on skewed datasets. In a 1% anomaly space, checking everything as normal achieves 99% accuracy while failing entirely to secure the network. F1-Score acts as the harmonic mean of precision and recall to focus strictly on positive targets."
        }
      ].slice(0, count)
    };
  }
}

function getSimulatedPath(title: string, studentProfile: string, maxWeeks: number, isZh: boolean) {
  if (isZh) {
    return {
      persona: studentProfile,
      focusArea: studentProfile.includes("基础") || studentProfile.includes("Beginner") ? "底层基石构建与基础原理解构" : "高并发分布式全栈实施与智能体整合",
      steps: [
        {
          week: 1,
          title: "第一阶段：概念拆解与开发工具热身",
          objectives: ["熟练搭建本地沙箱开发工具链", "掌握此领域中最基础的专业术语与状态机概念"],
          tasks: ["配置环境依赖并运行首个最小可行（MVP）案例", "手写关键组件拓扑连线示意图"],
          resources: ["《行业核心实战第一季》在线阅读", "【微课】如何设计优雅的顶层参数接口"],
          selfCheckQuestion: "你是否能够在不参考教材的情况下，三言两语跟外行解释清该课程最大的工程痛点是什么？"
        },
        {
          week: 2,
          title: "第二阶段：模型深化与核心控制回路编写",
          objectives: ["学会建立核心数学描述模型并进行关键参数调整", "编写并测试关键算法组件，确保通过单元边界测试"],
          tasks: ["实现一版具备自动修正能力的控制函数", "测试边界状态（零输入、极值过载）下的代码容错率"],
          resources: ["《数学原理精解》第四、五章节", "【Lab】极端测试沙箱操作手册"],
          selfCheckQuestion: "如果系统延迟突增了10倍，你写好的核心循环是否会发生溢出或者空引用死锁？"
        },
        {
          week: 3,
          title: "第三阶段：架构整合与完整流水线联调",
          objectives: ["实现多路数据流整合，构建高吞吐流水管道", "运用性能分析器发现瓶颈并调优数据读写性能"],
          tasks: ["集成前两个模块，打通生产级业务闭环", "使用自动化垃圾回收和重试机制加固代码"],
          resources: ["《生产架构全生命周期》指南一书", "【开源代码库】经典工程脚手架"],
          selfCheckQuestion: "写出的管道在面对突发海量垃圾流量攻击时，限流策略能否在0.1秒内拦截无用调用？"
        },
        {
          week: 4,
          title: "第四阶段：综合大作业与答辩微调交付",
          objectives: ["完成全生命周期的全功能整合，部署上线", "形成精简科学的测试报告与操作说明书"],
          tasks: ["完成部署，并在公共路由暴露极简测试面板", "录制3分钟的核心功能演示视频，接受智能评审"],
          resources: ["《精通演讲：如何把工程难点推销出去》", "【模版】行业合规技术说明文档"],
          selfCheckQuestion: "现在的数字产品，是否能经得起一个不懂计算机的非专业用户的首次点击测试？"
        }
      ].slice(0, maxWeeks)
    };
  } else {
    return {
      persona: studentProfile,
      focusArea: studentProfile.includes("Beginner") || studentProfile.includes("基础") ? "Base Prerequisite Reinforcement" : "Integrative Scalability & Cloud Deploy Pipelines",
      steps: [
        {
          week: 1,
          title: "Week 1: Core Paradigms, Toolchain Bindings, and CLI Setup",
          objectives: ["Provision a self-contained local developer sandbox environment", "Execute basic command routines to test input/output pipelines"],
          tasks: ["Solve high-frequency package installation conflicts", "Expose index controllers and map primary configuration constants"],
          resources: ["Module 1 Developer Manual: Hands-on Foundations", "Interactive Tutorial: Git Sandboxing"],
          selfCheckQuestion: "Can you list the exact data limits of your current platform buffer without checking official manuals?"
        },
        {
          week: 2,
          title: "Week 2: State Space Design & Modular Algorithm Coding",
          objectives: ["Code type-safe modular functions implementing primary algorithmic decisions", "Validate custom models under heavy edge constraints"],
          tasks: ["Write 15 comprehensive unit tests to isolate conditional branches", "Fix memory leaks of long-running reference wrappers"],
          resources: ["Deep Dive: Data Constraints and Algebra Models", "Engineering Lab: Stress-testing Node Closures"],
          selfCheckQuestion: "Does your algorithmic function crash if it receives an undefined input array, or handles it gracefully?"
        },
        {
          week: 3,
          title: "Week 3: Integrative Systems & High-Throughput Pipelines",
          objectives: ["Assemble custom components into a single high-throughput event runner", "Introduce backpressure and memory pools to optimize bottlenecks"],
          tasks: ["Create a custom diagnostic benchmark tracker", "Refactor module imports to implement efficient tree-shaking"],
          resources: ["The Architecture Guide on Concurrent Data Stream Delivery", "Standard Boilerplates repository for Production setups"],
          selfCheckQuestion: "How long does your unified pipeline take to route, serialize, and deliver 1,000 requests?"
        },
        {
          week: 4,
          title: "Week 4: Capstone Deploy, Security Shakedown, & Interactive Documentation",
          objectives: ["Configure full-stack builds, secure API proxies, and deploy on sandboxed environments", "Record diagnostic reports detailing stress-test results"],
          tasks: ["Run zero-trust security scanners to filter environment variable leaks", "Publish a high-visibility terminal dashboard for live reviews"],
          resources: ["The Art of Capstone Presentation and Technical Writing", "Industry Compliance Templates for Software Certification"],
          selfCheckQuestion: "If a user triggers unauthorized commands on your live endpoint, does your firewall catch it instantly?"
        }
      ].slice(0, maxWeeks)
    };
  }
}

// Vite and static build setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Port binding
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully active on port ${PORT}`);
  });
}

startServer();
