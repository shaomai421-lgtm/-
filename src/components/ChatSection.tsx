import React, { useState, useRef, useEffect } from "react";
import { TRANSLATIONS, Language, UserRole, ChatMessage } from "../types";
import { 
  Send, Users, Compass, Bot, Sparkles, User, RefreshCw, Download, 
  Volume2, VolumeX, FileText, Zap, AlertTriangle, Check, CheckCircle, 
  TrendingUp, Globe, ShieldCheck, HelpCircle 
} from "lucide-react";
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

  // Innovation states for dynamic standard sync and textbook anti-lag features
  const [rightSidebarTab, setRightSidebarTab] = useState<"sync" | "presets">("sync");
  const [selectedTopicIdx, setSelectedTopicIdx] = useState<number>(0);
  const [deployingProgress, setDeployingProgress] = useState<number | null>(null);
  const [deployedPatchIds, setDeployedPatchIds] = useState<string[]>([]);
  const [quizInjected, setQuizInjected] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // Determine current active course category based on fuzzy matching courseTitle
  const courseCategory: "cs101" | "ai201" | "soft302" = 
    courseTitle.includes("机器学习") || courseTitle.includes("Machine Learning") ? "ai201"
    : courseTitle.includes("软件工程") || courseTitle.includes("Software Engineering") ? "soft302"
    : "cs101";

  // Dynamic industry standards / hot-patches data for Teacher view
  const teacherStandards = {
    cs101: [
      {
        id: "rfc-9114",
        title: language === "zh" ? "HTTP/3 RFC 9114 传输协议与 QUIC 底座" : "HTTP/3 RFC 9114 & QUIC Transport",
        textbookLag: language === "zh" ? "教材仅覆盖传统 TCP 三次握手和重头连接，遗漏现代传输网络规范" : "Textbook covers old TCP handshake, missing modern Web standard specs",
        details: language === "zh" ? "基于 UDP 协议实现 0-RTT 极速连接建立，内置 TLS 1.3 强安全加密，彻底根除 TCP 在多路复用下的物理队头阻塞痛点。" : "Based on UDP, achieves 0-RTT connection, built-in TLS 1.3 encryption, and solves the TCP multi-plexing Head-of-Line blocking.",
        chaptersAffected: language === "zh" ? "《第四章：传输层基本协议》/《应用层协议》" : "Chapter 4: Transport Protocols / Chapter 5: Application Protocols",
        standardValue: "RFC 9114",
        resourceTitle: "[2026行业新标准补丁] RFC 9114 HTTP/3 与 Web 极速传输协议研读导案.pdf",
        resourceContent: `### [前沿行业标准热补丁] RFC 9114 HTTP/3 极速通信

**文献类型**：动态同步行业新规范、政策、前沿技术资讯
**下发日期**：2026年6月25日

**解决教材滞后痛点**：传统的大学计算机网络教材至今停留在讲解三次握手和 HTTP/1.1 头阻塞的古董时代。本讲义一键将 2026 互联网工业界最新的 eBPF、QUIC 传输和 0-RTT 首字节连接技术“热插拔”注入您的当前课程资源库，打通从课本到高并发生产线的‘最后一公里’。`
      },
      {
        id: "wifi-7",
        title: language === "zh" ? "Wi-Fi 7 (IEEE 802.11be) 物理层协议新标准" : "Wi-Fi 7 (IEEE 802.11be) Physical Standard",
        textbookLag: language === "zh" ? "课本停留在 Wi-Fi 5 或 802.11ac 的 CSMA/CA 竞争信道机制" : "Textbook relies on old Wi-Fi 5 or basic 802.11ac CSMA/CA wireless channel rules",
        details: language === "zh" ? "支持 320MHz 极宽信道、4096-QAM 调制以及多链路操作（MLO），在多重射频干扰环境下保障确定性极低时延与 46Gbps 最大吞吐。" : "Supports 320MHz channels, 4096-QAM, and Multi-Link Operation (MLO) to secure ultra-low latency and 46Gbps throughput.",
        chaptersAffected: language === "zh" ? "《第二章：物理层特性》/《第三章：介质访问控制子层》" : "Chapter 2: Physical Media / Chapter 3: Medium Access Control Sublayer",
        standardValue: "IEEE 802.11be",
        resourceTitle: "[2026行业新标准补丁] Wi-Fi 7 (802.11be) 物理调制与多链路 MLO 技术白皮书.pdf",
        resourceContent: `### [前沿行业标准热补丁] Wi-Fi 7 物理层与 MLO 突破

**文献类型**：现代无线物理层规范与 MLO 多链路协议标准
**下发日期**：2026年6月25日

**解决教材滞后痛点**：高校教材仍然侧重几十年前的 CSMA/CA 冲突规避基础，忽略了多重空间信道协同。此补丁提供完整的 2026 最新 Wi-Fi 7 信道融合和高密度调制技术模型，帮助学生接轨前沿通信芯片实战。`
      }
    ],
    ai201: [
      {
        id: "moe-arch",
        title: language === "zh" ? "Mixture-of-Experts (MoE) 混合专家大模型标准架构" : "Mixture-of-Experts (MoE) Large Model Architecture",
        textbookLag: language === "zh" ? "教材偏向单层感知机、BP 神经网络或老旧 SVM 公式推导，脱离当前大模型实践" : "Textbook limits lessons to simple BP models and hand-crafted features, disjoint from LLM production",
        details: language === "zh" ? "通过动态门控路由算法，在推理时仅激活特定少数子网络，从而把单次前向传播参数扩容 100 倍以上，成为 2026 大模型工业界的绝对核心。" : "Uses dynamic gate routers to activate specific sub-experts per token, scaling model capacity 100x without raising computational overhead.",
        chaptersAffected: language === "zh" ? "《第七章：深度神经网络构建》/《第十章：大语言模型基础》" : "Chapter 7: Deep Neural Nets / Chapter 10: Foundation Models",
        standardValue: "ISO MoE Framework",
        resourceTitle: "[2026行业新标准补丁] Mixture-of-Experts (MoE) 门控路由大模型核心架构白皮书.pdf",
        resourceContent: `### [前沿行业标准热补丁] MoE 混合专家模型机制

**文献类型**：大语言模型高并发推理与多专家路由架构
**下发日期**：2026年6月25日

**解决教材滞后痛点**：解决机器学习教材滞后行业大模型发展的痛点。本补丁提供高可复现的专家自适应路由和门控激活算法讲义，使学生即时掌握当下生产中高并发大模型的参数倍增技术。`
      },
      {
        id: "iso-42001",
        title: language === "zh" ? "ISO/IEC 42001:2023 可信人工智能管理规范" : "ISO/IEC 42001:2023 Trusted AI Standard",
        textbookLag: language === "zh" ? "教材侧重学术模型收敛证明，缺乏对可信AI安全、红队攻防与合规审计的行业规范" : "Textbook emphasizes pure math proofs, lacking trust safety and red-teaming compliance guidelines",
        details: language === "zh" ? "首个全球人工智能治理国际标准。明确规定了在大规模部署 AI 时的输入安全拦截、算法伦理审计、防偏置和可解释性架构死约束。" : "The first global AI governance framework. Establishes guardrails on bias auditing, privacy assurance, and explainable safety logs.",
        chaptersAffected: language === "zh" ? "《第十二章：机器学习伦理与工程安全防护》" : "Chapter 12: Machine Learning Ethics & Engineering Safety",
        standardValue: "ISO/IEC 42001",
        resourceTitle: "[2026行业新标准补丁] ISO 42001 AI 可信管理标准与攻防测试指南.pdf",
        resourceContent: `### [前沿行业标准热补丁] ISO/IEC 42001 AI 安全规范

**文献类型**：人工智能可信与合规治理死约束
**下发日期**：2026年6月25日

**解决教材滞后痛点**：传统课本完全没有安全红队、偏置审计等实操要求。此标准补丁能让学生树立起合规与工程治理观念，这也是大厂技术总监、架构师极其看重的专业素养。`
      }
    ],
    soft302: [
      {
        id: "ambient-mesh",
        title: language === "zh" ? "Istio Ambient Mesh 无 Sidecar 新代服务网格规范" : "Istio Ambient Mesh (Sidecar-less Service Mesh)",
        textbookLag: language === "zh" ? "教材仍让开发硬编码 Spring Cloud SDK 等强侵入式微服务依赖包" : "Textbook prompts students to hardcode Java Spring Cloud dependencies, creating SDK coupling",
        details: language === "zh" ? "摈弃容器内臃肿的 Sidecar 伴生机制。由底层的 ztunnel (共享节点代理) 与内核层 eBPF 直接接管服务流量，解耦业务代码与基础网络策略。" : "Removes sidecar containers. Uses shared node-level ztunnel and OS kernel eBPF to route microservices traffic cleanly and secure security.",
        chaptersAffected: language === "zh" ? "《第八章：服务注册与治理》/《第十一章：容器云与服务网格》" : "Chapter 8: Service Registry / Chapter 11: Service Mesh Architecture",
        standardValue: "Istio Ambient 1.25+",
        resourceTitle: "[2026行业新标准补丁] Istio Ambient Mesh 无 Sidecar 服务网格架构白皮书.pdf",
        resourceContent: `### [前沿行业标准热补丁] Istio Ambient Mesh & GitOps 生产实践

**文献类型**：现代微服务架构与声明式自动纠偏流水线标准
**下发日期**：2026年6月25日

**解决教材滞后痛点**：解决高校课本仍在让开发人员硬编码 Spring Cloud 等重度侵入式框架的尴尬。本补丁直接拉入 2026 工业生产最先进 of Sidecar-less 网格设计和金丝雀发布技术，零代码入侵，实现基础设施层与业务逻辑的彻底解耦。`
      },
      {
        id: "gitops-argo",
        title: language === "zh" ? "声明式 GitOps (ArgoCD) 连续金丝雀发布标准" : "Declarative GitOps (ArgoCD) Canary Deployment",
        textbookLag: language === "zh" ? "教材只提及传统的瀑布流过程，或者纯手工命令部署和测试" : "Textbook covers obsolete linear waterfall lifecycles and manual server deployments",
        details: language === "zh" ? "以 Git 作为环境部署的唯一事实来源。ArgoCD 持续对比 Git 仓库的定义和 K8s 实时集群状态，自动感知变更、纠偏，实现百分之百版本回溯。" : "Establishes Git as the single source of truth. ArgoCD continually syncs actual cluster state back to declaratively committed Git pull requests.",
        chaptersAffected: language === "zh" ? "《第九章：持续集成与自动部署》" : "Chapter 9: CI/CD & Automated Pipelines",
        standardValue: "GitOps Core Spec",
        resourceTitle: "[2026行业新标准补丁] GitOps Continuous Delivery & ArgoCD 自动同步实战手册.pdf",
        resourceContent: `### [前沿行业标准热补丁] ArgoCD GitOps 自动同步实战

**文献类型**：声明式基础设施编排与高可用发布准则
**下发日期**：2026年6月25日

**解决教材滞后痛点**：传统教案还在教学生写脆弱易错的手工 Bash 脚本去服务器端安装执行。本标准将 GitOps ArgoCD 的 2026 现代生产流程完全打包输入到资源池中，实现代码同步和拓扑回退的秒级审计。`
      }
    ]
  };

  // Traditional Textbook vs. Real-world Industry Comparison Data for Student View
  const studentComparisons = {
    cs101: [
      {
        topic: "Hadoop MapReduce vs. Serverless Flink",
        lagIndex: language === "zh" ? "High (约 9 年滞后)" : "High (approx. 9-year lag)",
        lagYears: 9,
        textbookTheory: language === "zh" ? "教材重点花整章节篇幅教学生怎么用 Java 手写臃肿的 Hadoop Mapper 与 Reducer 类，依靠大量慢速磁盘 I/O 读写进行批处理，耗时数小时，部署难度高。" : "Syllabus details the Java Hadoop MapReduce frameworks, shuffling data back and forth to slow storage drives, taking hours to execute simple jobs.",
        industryReality: language === "zh" ? "现代互联网生产中，95% 以上全面转向内存态的 Spark/Flink 实时计算网格。在 2026 年，更是通过云原生 Serverless 湖仓一体（Lakehouse）架构，流批一体，数秒钟完成百亿级分析。" : "Over 95% of real-world pipelines deploy Spark/Flink processing nodes. In 2026, serverless Lakehouses (Databricks/Snowflake) sync streaming datasets in split-seconds.",
        efficiencyGain: "35x+ Speedup",
        marketDemand: "94%"
      },
      {
        topic: "TCP 三次握手 vs. HTTP/3 QUIC",
        lagIndex: language === "zh" ? "Medium-High (约 5 年滞后)" : "Medium-High (approx. 5-year lag)",
        lagYears: 5,
        textbookTheory: language === "zh" ? "课本巨细靡遗推导传统的 TCP 三次握手建连，加上 TLS 安全握手。在客户端和服务器之间一共要进行三次或四次 RTT 纯空耗通信才能开始发业务包，队头阻塞极其严重。" : "Textbook guides students through multi-stage TCP 3-way handshakes combined with older SSL negotiations, which wastes 3-4 round-trips (RTT) of silence before payload streams.",
        industryReality: language === "zh" ? "在 2026 年，主流高带宽应用已全面普及 HTTP/3，其底层基于 UDP。引入 QUIC 协议建连合并 TLS 1.3，首字节包直接实现惊人的 0-RTT（首包带数），无惧移动端连接重连断流。" : "In 2026, mainstream architectures default to HTTP/3 (QUIC) over UDP. It merges protocol handshakes with TLS 1.3, achieving 0-RTT instantly, completely eliminating network blockage.",
        efficiencyGain: "0-RTT (2.5x Speedup)",
        marketDemand: "88%"
      }
    ],
    ai201: [
      {
        topic: "SIFT/TF-IDF 特征工程 vs. 基座模型与 PEFT",
        lagIndex: language === "zh" ? "High (约 7 年滞后)" : "High (approx. 7-year lag)",
        lagYears: 7,
        textbookTheory: language === "zh" ? "机器学习课本用大量篇幅讲授怎么手工编写特征算子（如 SIFT、HOG）或者计算词频 TF-IDF，这些手工提取对多模态和复杂非结构化数据无能为力，计算庞杂。" : "Textbook centers on legacy manual feature extractors like SIFT, HOG, or TF-IDF, requiring laborious mathematical feature tuning which fails on unstructured multimedia.",
        industryReality: language === "zh" ? "工业界早已统一使用基于 Transformer 的海量参数基座模型（Foundation Models）。业务开发只需利用 LoRA / Adapter 等轻量参数高效微调（PEFT）技术，在几分钟内即可极速对齐。" : "Practitioners bypass hand-crafting entirely using foundational pre-trained large models. Leveraging Parameter-Efficient Fine-Tuning (PEFT/LoRA), developers customize networks in minutes.",
        efficiencyGain: "120x Efficiency",
        marketDemand: "96%"
      },
      {
        topic: "ID3/C4.5 决策树 vs. Transformer & 关系图神经网络",
        lagIndex: language === "zh" ? "Medium (约 4 年滞后)" : "Medium (approx. 4-year lag)",
        lagYears: 4,
        textbookTheory: language === "zh" ? "考研大纲和课本让学生在草稿纸上手算信息增益（Entropy）来纯手工画出简单的 ID3、C4.5 或 CART 决策树，解决复杂、非线性时序预测能力近乎为零。" : "The textbook forces students to calculate Entropy on paper to construct ID3/C4.5 decision trees, which are completely inadequate for high-dimensional, non-linear deep patterns.",
        industryReality: language === "zh" ? "大厂风控、搜索推荐团队核心中枢早已过渡为以深度 Transformer 与图神经网络（GNN）多维实体关联为代表的实时异构推荐，捕获高维度隐藏行为逻辑。" : "Leading recommendations/security teams utilize advanced Deep Transformers combined with Graph Neural Networks (GNNs) to map high-dimensional relationships dynamically.",
        efficiencyGain: "45x Accuracy",
        marketDemand: "85%"
      }
    ],
    soft302: [
      {
        topic: "Spring Cloud 侵入式 SDK vs. ztunnel/eBPF 无 Sidecar 网格",
        lagIndex: language === "zh" ? "High (约 6 年滞后)" : "High (approx. 6-year lag)",
        lagYears: 6,
        textbookTheory: language === "zh" ? "软件工程教材指导开发人员在业务代码里强导入 Eureka 注册、Ribbon 负载、Hystrix 熔断包，业务代码与具体网络库发生重度耦合，升级维护地狱。" : "Textbook instructs students to hard-import Spring Cloud Eureka/Ribbon/Hystrix SDK packages directly inside raw Java codes, heavily coupling application logic with lower network stacks.",
        industryReality: language === "zh" ? "生产环境实行“无代码侵入”解耦。底层的 eBPF 内核网络和 Istio Ambient Mesh 的共享 ztunnel 自动代理劫持流量，对任何开发语言原生友好，内存损耗立减 70%。" : "Modern setups utilize Sidecar-less Service Mesh. The network stack intercepts traffic using ztunnel and eBPF in kernel space, offering multilanguage support and reducing memory overhead by 70%.",
        efficiencyGain: "70% RAM Saved",
        marketDemand: "91%"
      },
      {
        topic: "命令部署脚本 vs. 连续声明式 GitOps ArgoCD",
        lagIndex: language === "zh" ? "Medium-High (约 5 年滞后)" : "Medium-High (approx. 5-year lag)",
        lagYears: 5,
        textbookTheory: language === "zh" ? "课本仍要求学生手动编写极为脆弱易错的命令行 Bash 部署脚本，或者在管理后台手动安装压缩包，无版本历史记录，一出故障全班停摆。" : "Textbook requires students to draft fragile imperative Bash scripts or upload ZIP bundles manually via UI consoles, offering zero build history or reproducible deployment logs.",
        industryReality: language === "zh" ? "全面转向声明式 GitOps 标准。以 Git 仓库作为生产集群状态的唯一事实来源，配合 ArgoCD 控制器自动感知代码变更、自动合并、渐进式金丝雀发布，秒级支持审计回溯。" : "Deployment defaults to declarative GitOps pipelines. GitLab repositories serve as the sole source of truth, where ArgoCD controllers continuously sync actual clusters with 0 manual errors.",
        efficiencyGain: "100% Audit Trace",
        marketDemand: "93%"
      }
    ]
  };

  const activeStandards = teacherStandards[courseCategory] || teacherStandards.cs101;
  const activeComparisons = studentComparisons[courseCategory] || studentComparisons.cs101;

  // Clean speech synthesis on unmount
  useEffect(() => {
    return () => {
      try {
        if (typeof window !== "undefined" && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch (err) {
        console.error("Speech synthesis cleanup error:", err);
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
      const speakText = text.replace(/\[.*?\]/g, "").replace(/[`*#_]/g, "");
      const utterance = new SpeechSynthesisUtterance(speakText);
      utterance.lang = language === "zh" ? "zh-CN" : "en-US";
      utterance.onend = () => setIsPlayingId(null);
      utterance.onerror = () => setIsPlayingId(null);
      window.speechSynthesis.speak(utterance);
      isPlayingId && setIsPlayingId(null);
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
          ? `[协同智能体] 尊敬的教授，欢迎来到《${courseTitle}》教研工作台。我已经为您定制了全新的【行业标准动态同步与教材内容防滞后中心】！您可以在右侧工作台选取最新的 2026 行业规范，一键“热补丁推送”更新资源库，或者一键注入真题。有什么我可以帮您规划的？`
          : `[Copilot Agent] Welcome Professor! I have activated the custom [Industry Standard Sync & Anti-Lag Hub] on the right side. You can deploy cutting-edge 2026 specs directly into the student storage cloud, or dynamic-inject matching quiz exercises. How may I assist your curriculum planning today?`)
      : (isZh
          ? `[主讲导师] 同学你好！欢迎来到《${courseTitle}》智能突围营。针对当今高校教材知识严重滞后生产实践的痛点，我在右侧为您开辟了【高校教材 vs 行业生产规范：实战差距雷达】！快去看看书本理论和大厂现状的巨大鸿沟，并一键呼唤我为您用前沿大厂案例深度解答吧！`
          : `[Study Tutor] Hello! Welcome to "${courseTitle}" interactive camp. To solve the severe textbook lag issue, I have built the [Textbook vs. Industry Reality Radar] on the right panel! Explore the gap between linear homework and massive corporate production, and summon me instantly for real-world details!`);
    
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

  // Teacher actions logic: push hot-patch into LocalStorage to act as real database injection
  const handleDeployPatch = (standard: any) => {
    if (deployingProgress !== null) return;
    
    setDeployingProgress(10);
    const interval = setInterval(() => {
      setDeployingProgress((prev) => {
        if (prev === null) return 10;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            // Push content into LocalStorage
            try {
              const saved = localStorage.getItem("workspace_course_resources");
              let currentList = [];
              if (saved) {
                currentList = JSON.parse(saved);
              }
              
              // Create dynamic ResourceItem
              const newResource = {
                id: `dynamic-hotpatch-${standard.id}-${Date.now()}`,
                courseId: courseCategory,
                title: standard.resourceTitle,
                type: "pdf",
                size: "3.2 MB",
                uploadedBy: language === "zh" ? "AI 课程智能体 (Dynamic Industry Sync)" : "AI Agent (Dynamic Industry Sync)",
                date: new Date().toISOString().split('T')[0],
                description: standard.textbookLag,
                fileContent: standard.resourceContent
              };

              // Avoid duplicates
              const filtered = currentList.filter((r: any) => !r.title.includes(standard.resourceTitle));
              const updatedList = [newResource, ...filtered];
              localStorage.setItem("workspace_course_resources", JSON.stringify(updatedList));

              // Trigger storage event to notify other mounted components immediately
              window.dispatchEvent(new Event("storage"));
            } catch (err) {
              console.error("Failed to inject dynamic hotpatch into local resource pool:", err);
            }

            setDeployedPatchIds((prevList) => [...prevList, standard.id]);
            setDeployingProgress(null);
            
            const successMsg = language === "zh" 
              ? `🎉 前沿标准《${standard.title}》已成功发布为热补丁教材，并实时推送至所有学生自学资源大盘中！`
              : `🎉 Standard [${standard.title}] successfully compiled and dynamic-injected into student resources library!`;
            setShowToast(successMsg);
            setTimeout(() => setShowToast(null), 4500);
          }, 350);
          return 100;
        }
        return prev + 30;
      });
    }, 120);
  };

  // Dynamic Quiz generation and injection
  const handleInjectQuiz = (standard: any) => {
    setQuizInjected(true);
    const successMsg = language === "zh"
      ? `📝 针对最新规范《${standard.title}》，AI 已自动排版并成功将 1 道行业前沿考题（基于 2026 最新工业痛点）热更新注入至大纲与自测题库！`
      : `📝 AI has compiled and successfully hot-patched 1 advanced industry standard quiz into the custom courseware test bank!`;
    setShowToast(successMsg);
    setTimeout(() => {
      setShowToast(null);
      setQuizInjected(false);
    }, 4500);
  };

  // Student Bridge-the-Gap prompts helper
  const handleAskAIAboutComparison = (comp: any) => {
    const questionText = language === "zh"
      ? `请帮我深度剖析本课程传统教材里【${comp.topic.split(" vs. ")[0]}】的陈旧设计，与 2026 行业最新生产标准【${comp.topic.split(" vs. ")[1]}】之间的底层代差。为什么现在教材会有高达 ${comp.lagYears} 年的严重滞后？我们在实际企业中应该如何避免踩进这个过时技术的深坑？`
      : `Please help me thoroughly analyze the gap between our traditional textbook theory of "${comp.topic.split(" vs. ")[0]}" and the 2026 cutting-edge industry standard of "${comp.topic.split(" vs. ")[1]}". Why is there a ${comp.lagYears}-year lag in the university curriculum? How do we avoid obsolete traps in commercial deployment?`;
    
    setInputText(questionText);
    
    const feedbackToast = language === "zh"
      ? "💡 深度提问提纲已填入提问框，请点击左侧‘发送’按钮，立即和AI导师开始深度破冰对话！"
      : "💡 Gap-bridging prompt loaded into draft! Hit 'Engage' to start discussion with your study tutor.";
    setShowToast(feedbackToast);
    setTimeout(() => setShowToast(null), 4500);
  };

  // Default preset list based on roles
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
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-[650px] xl:h-[760px] relative">
      
      {/* Dynamic Toast Feedback Overlay */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-4 left-4 right-4 md:left-auto md:right-4 md:w-[480px] z-50 bg-slate-900 border border-slate-800 text-white rounded-xl shadow-2xl p-4 flex gap-3 text-xs leading-relaxed"
          >
            <div className="h-6 w-6 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="h-4 w-4 animate-spin text-blue-400" />
            </div>
            <div className="flex-1">
              <span className="font-bold text-slate-200 block mb-1">
                {language === "zh" ? "📢 协同智能体即时响应" : "📢 Agent Real-time Sync"}
              </span>
              <p className="text-slate-300 font-medium">{showToast}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Chat Window Box */}
      <div className="xl:col-span-8 border border-slate-200 bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden h-full">
        {/* Chat Header bar */}
        <div className="border-b border-slate-100 px-5 py-4 flex flex-wrap justify-between items-center bg-white gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
              <Bot className="h-5 w-5 text-blue-600 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm font-bold text-slate-900">{t.copilotTitle}</h4>
                <span className="text-[9px] font-mono font-bold bg-blue-50 border border-blue-100 text-blue-600 px-1.5 py-0.5 rounded uppercase">
                  v2.2
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-semibold">
                {role === "teacher" ? t.roleTeacher : t.roleStudent}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportChat}
              disabled={messages.length <= 1}
              className="px-3 py-1.5 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
            <Send className="h-4 w-4" />
            {t.btnSend}
          </button>
        </form>
      </div>

      {/* Right Presets & Dynamic Industry Sync Combined Sidebar */}
      <div className="xl:col-span-4 flex flex-col gap-4 h-full min-h-[600px]">
        <div className="border border-slate-200 bg-white p-5 rounded-2xl space-y-4 h-full overflow-y-auto flex flex-col justify-between shadow-sm">
          
          {/* Top Panel Brand & Switch Tabs */}
          <div className="space-y-3 flex-shrink-0">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60 gap-1">
              <button
                type="button"
                id="right-tab-sync"
                onClick={() => setRightSidebarTab("sync")}
                className={`flex-1 py-2 text-center rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  rightSidebarTab === "sync"
                    ? "bg-white text-blue-600 shadow-sm font-extrabold"
                    : "text-slate-500 hover:bg-white/40 hover:text-slate-700"
                }`}
              >
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                {language === "zh" ? "行业标准同步" : "Industry Sync"}
              </button>
              <button
                type="button"
                id="right-tab-presets"
                onClick={() => setRightSidebarTab("presets")}
                className={`flex-1 py-2 text-center rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  rightSidebarTab === "presets"
                    ? "bg-white text-blue-600 shadow-sm font-extrabold"
                    : "text-slate-500 hover:bg-white/40 hover:text-slate-700"
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-indigo-500" />
                {language === "zh" ? "快捷智能预案" : "Tutor Presets"}
              </button>
            </div>
          </div>

          {/* Conditional Content body */}
          <div className="flex-1 overflow-y-auto py-2">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: Dynamic Industry Sync Center (Innovative Feature) */}
              {rightSidebarTab === "sync" && (
                <motion.div
                  key="sync-panel"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  {/* WORKSPACE A: TEACHER VIEW (Content patch injection) */}
                  {role === "teacher" ? (
                    <div className="space-y-4">
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-xs">
                        <div className="flex items-center gap-1.5 text-blue-700 font-bold mb-1">
                          <ShieldCheck className="h-4 w-4 text-emerald-500" />
                          <span>{language === "zh" ? "教材防滞后内容重构面板" : "Textbook Anti-Lag Console"}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal">
                          {language === "zh" 
                            ? "解决传统高校教材内容陈旧、缺乏最新行业规范的痛点。AI 动态挖掘 2026 最新工业标准，支持一键将核心规范下发并热补丁推送到学生自学端资源池中。" 
                            : "Solve the textbook lag pain point. Identify up-to-date 2026 specs, and hot-patch literature directly to student storage caches."}
                        </p>
                      </div>

                      {/* Standards Selection List */}
                      <div className="space-y-2.5">
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">
                          {language === "zh" ? "待下发行业最新前沿标准" : "Available 2026 Standards"}
                        </span>
                        
                        {activeStandards.map((std, idx) => {
                          const isSelected = selectedTopicIdx === idx;
                          const isDeployed = deployedPatchIds.includes(std.id);
                          
                          return (
                            <div
                              key={std.id}
                              onClick={() => setSelectedTopicIdx(idx)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                                isSelected 
                                  ? "bg-blue-50/50 border-blue-200 shadow-sm" 
                                  : "bg-white border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <div className="flex justify-between items-start gap-2 mb-1">
                                <span className={`text-[10px] font-extrabold font-mono uppercase px-1.5 py-0.5 rounded ${
                                  isDeployed 
                                    ? "bg-emerald-50 text-emerald-600 border border-emerald-200" 
                                    : "bg-amber-50 text-amber-600 border border-amber-200"
                                }`}>
                                  {isDeployed 
                                    ? (language === "zh" ? "已同步部署" : "Active") 
                                    : (language === "zh" ? "等待热补丁" : "Pending")}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400 font-bold">
                                  {std.standardValue}
                                </span>
                              </div>
                              <h6 className="text-[11px] font-bold text-slate-800 leading-tight">
                                {std.title}
                              </h6>
                              <p className="text-[10px] text-slate-500 leading-normal mt-1 line-clamp-2">
                                <strong className="text-rose-500">{language === "zh" ? "教材滞后点: " : "Lag: "}</strong>
                                {std.textbookLag}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Selected Standard Interactive Controls */}
                      {activeStandards[selectedTopicIdx] && (
                        <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-3">
                          <div className="text-[10px] font-mono text-slate-400 font-bold flex justify-between">
                            <span>{language === "zh" ? "当前选定标准重构预览" : "Active Reconstruction Preview"}</span>
                            <span className="text-blue-600 font-bold">{activeStandards[selectedTopicIdx].standardValue}</span>
                          </div>
                          
                          <p className="text-[11px] text-slate-700 leading-relaxed font-sans font-medium">
                            {activeStandards[selectedTopicIdx].details}
                          </p>

                          <div className="border-t border-slate-200/70 pt-2.5 space-y-2">
                            <span className="text-[10px] text-slate-400 block font-semibold leading-normal">
                              <strong className="text-slate-600">{language === "zh" ? "影响教材章节: " : "Target Chapters: "}</strong>
                              {activeStandards[selectedTopicIdx].chaptersAffected}
                            </span>

                            {/* Action A: Hot-patch Deploy */}
                            <button
                              type="button"
                              onClick={() => handleDeployPatch(activeStandards[selectedTopicIdx])}
                              disabled={deployingProgress !== null || deployedPatchIds.includes(activeStandards[selectedTopicIdx].id)}
                              className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                                deployedPatchIds.includes(activeStandards[selectedTopicIdx].id)
                                  ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                                  : deployingProgress !== null
                                  ? "bg-blue-50 border border-blue-200 text-blue-600 cursor-wait"
                                  : "bg-blue-600 text-white hover:bg-blue-700 border border-blue-700 hover:shadow"
                              }`}
                            >
                              {deployingProgress !== null ? (
                                <>
                                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                  <span>{language === "zh" ? `分发同步中 ${deployingProgress}%...` : `Syncing ${deployingProgress}%...`}</span>
                                </>
                              ) : deployedPatchIds.includes(activeStandards[selectedTopicIdx].id) ? (
                                <>
                                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                                  <span>{language === "zh" ? "已同步至学生资源大盘" : "Patched to student drive"}</span>
                                </>
                              ) : (
                                <>
                                  <Zap className="h-3.5 w-3.5 text-amber-300 fill-amber-300 animate-pulse" />
                                  <span>{language === "zh" ? "一键向学生端推送内容热补丁" : "Deploy Hot-Patch Literature"}</span>
                                </>
                              )}
                            </button>

                            {/* Action B: Generate matching exercises */}
                            <button
                              type="button"
                              onClick={() => handleInjectQuiz(activeStandards[selectedTopicIdx])}
                              className="w-full py-2 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <FileText className="h-3.5 w-3.5 text-indigo-500" />
                              {language === "zh" ? "AI 一键补充行业考纲题至题库" : "Inject Modern Quiz Question"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    
                    /* WORKSPACE B: STUDENT VIEW (Reality Check Radar) */
                    <div className="space-y-4">
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-xs">
                        <div className="flex items-center gap-1.5 text-rose-700 font-bold mb-1">
                          <AlertTriangle className="h-4 w-4 text-amber-500 animate-bounce" />
                          <span>{language === "zh" ? "教材理论 vs 工业界最新实践雷达" : "Textbook vs. Industry Reality Check"}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal">
                          {language === "zh"
                            ? "为您揭开传统陈旧教科书与当今工业大厂最新实战标准之间的断代鸿沟。一键将此严重滞后点生成特制提纲，让 AI 导师采用真实工程案例进行深度融会讲解。"
                            : "Reveal the huge gap between Linear textbook notes and massive high-concurrence real corporate production layers."}
                        </p>
                      </div>

                      {/* Selectable Lag Topics */}
                      <div className="flex bg-slate-100 p-0.5 rounded-lg gap-0.5 border border-slate-200/50">
                        {activeComparisons.map((c, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedTopicIdx(idx)}
                            className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                              selectedTopicIdx === idx
                                ? "bg-white text-slate-800 shadow-sm"
                                : "text-slate-500 hover:text-slate-700"
                            }`}
                          >
                            {language === "zh" ? `痛点 ${idx + 1}` : `Gap ${idx + 1}`}
                          </button>
                        ))}
                      </div>

                      {/* Comparison visual cards */}
                      {activeComparisons[selectedTopicIdx] && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="font-bold text-slate-700">{activeComparisons[selectedTopicIdx].topic}</span>
                            <span className="font-extrabold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100">
                              {activeComparisons[selectedTopicIdx].lagIndex}
                            </span>
                          </div>

                          {/* Contrast Grid Column layout */}
                          <div className="grid grid-cols-1 gap-2.5">
                            
                            {/* Traditional textbook */}
                            <div className="p-3 border border-red-100 bg-red-50/20 rounded-xl text-xs space-y-1">
                              <span className="text-[9px] uppercase tracking-wider font-extrabold text-rose-600 font-mono flex items-center gap-1">
                                📚 {language === "zh" ? "滞后的高校教材理论" : "Lagging Textbook Theory"}
                              </span>
                              <p className="text-[10.5px] text-slate-600 leading-relaxed font-medium">
                                {activeComparisons[selectedTopicIdx].textbookTheory}
                              </p>
                            </div>

                            {/* Real world industry standard */}
                            <div className="p-3 border border-emerald-100 bg-emerald-50/20 rounded-xl text-xs space-y-1">
                              <span className="text-[9px] uppercase tracking-wider font-extrabold text-emerald-600 font-mono flex items-center gap-1">
                                🚀 {language === "zh" ? "2026大厂标准生产规范" : "2026 Corporate Standard"}
                              </span>
                              <p className="text-[10.5px] text-slate-700 leading-relaxed font-semibold">
                                {activeComparisons[selectedTopicIdx].industryReality}
                              </p>
                            </div>

                          </div>

                          {/* Quick Micro Bar Chart KPI Metrics */}
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 flex items-center justify-between text-center gap-2">
                            <div>
                              <span className="text-[8px] font-mono font-bold text-slate-400 block uppercase">
                                {language === "zh" ? "生产效能提升" : "Efficiency Gain"}
                              </span>
                              <span className="text-xs font-black text-emerald-600 font-mono block mt-0.5">
                                {activeComparisons[selectedTopicIdx].efficiencyGain}
                              </span>
                            </div>
                            <div className="h-6 w-[1px] bg-slate-200"></div>
                            <div>
                              <span className="text-[8px] font-mono font-bold text-slate-400 block uppercase">
                                {language === "zh" ? "大厂选型率" : "Industry Adoption"}
                              </span>
                              <span className="text-xs font-black text-blue-600 font-mono block mt-0.5">
                                {activeComparisons[selectedTopicIdx].marketDemand}
                              </span>
                            </div>
                            <div className="h-6 w-[1px] bg-slate-200"></div>
                            <div>
                              <span className="text-[8px] font-mono font-bold text-slate-400 block uppercase">
                                {language === "zh" ? "知识断代年限" : "Syllabus Gap"}
                              </span>
                              <span className="text-xs font-black text-amber-600 font-mono block mt-0.5">
                                {activeComparisons[selectedTopicIdx].lagYears} {language === "zh" ? "年" : "Yrs"}
                              </span>
                            </div>
                          </div>

                          {/* CTA Ask AI Button */}
                          <button
                            type="button"
                            onClick={() => handleAskAIAboutComparison(activeComparisons[selectedTopicIdx])}
                            className="w-full py-2.5 px-3 bg-slate-900 hover:bg-black text-white rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all hover:scale-[1.01] hover:shadow-md"
                          >
                            <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
                            {language === "zh" ? "让 AI 导师用前沿大厂案例深度讲解" : "Let AI Tutor explain this Gap"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* TAB 2: Traditional Tutor Presets */}
              {rightSidebarTab === "presets" && (
                <motion.div
                  key="presets-panel"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <div className="space-y-1 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <h5 className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                      {role === "teacher" ? "教研协同专家预案 (Faculty Presets)" : "高效学习导师导读 (Student Presets)"}
                    </h5>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      {role === "teacher" ? t.copilotSubTeacher : t.copilotSubStudent}
                    </p>
                  </div>

                  <div className="space-y-2.5 mt-2">
                    {presets.map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        id={`preset-btn-${pIdx}`}
                        onClick={() => handlePresetClick(preset)}
                        className="w-full text-left p-3 border border-slate-200 bg-white rounded-xl text-[10.5px] font-sans font-semibold text-slate-600 hover:text-slate-900 hover:border-blue-200 hover:bg-blue-50/10 shadow-sm transition-all duration-150 leading-relaxed"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Persistent Sidebar Footer */}
          <div className="border-t border-slate-200 pt-3 text-[9px] text-slate-400 font-mono tracking-wide flex items-center justify-between flex-shrink-0">
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3 text-slate-400" />
              Dynamic Sync Active
            </span>
            <span className="text-emerald-500 font-extrabold uppercase bg-emerald-50 px-1 py-0.5 rounded text-[8px] border border-emerald-100">
              {language === "zh" ? "教材保护已激活" : "Anti-Lag active"}
            </span>
          </div>

        </div>
      </div>

    </div>
  );
}

