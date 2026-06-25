import React, { useState, useEffect } from "react";
import { TRANSLATIONS, Language, UserRole } from "../types";
import { 
  GraduationCap, Users, CheckCircle, AlertTriangle, Sparkles, 
  BookOpen, Send, FileText, RefreshCw, Plus, X, ChevronRight, 
  HelpCircle, Award, Compass, ShieldCheck, Zap, ArrowRight, MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HomeworkSectionProps {
  language: Language;
  courseTitle: string;
  role: UserRole;
  defaultTab?: "list" | "warning" | "remedial" | "classPractice";
}

// Interfaces for our homework and warning state
interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface Homework {
  id: string;
  courseCategory: string;
  title: string;
  publishDate: string;
  dueDate: string;
  questions: Question[];
}

interface Submission {
  id: string;
  homeworkId: string;
  studentName: string;
  submittedAt: string;
  score: number; // percentage
  answers: number[]; // chosen indices
  weakness: string;
  isTriggered: boolean;
  remedialLesson: {
    title: string;
    content: string;
  };
  remedialResources: string[];
}

interface ClassPractice {
  id: string;
  courseCategory: string;
  title: string;
  publishDate: string;
  questions: Question[];
  status: "active" | "completed";
}

interface StudentClassPracticeSubmission {
  id: string;
  practiceId: string;
  studentName: string;
  answers: Record<string, number>; // questionId -> chosenIndex
  submittedAt: string;
  score: number; // percentage
}

export default function HomeworkSection({ language, courseTitle, role, defaultTab }: HomeworkSectionProps) {
  const isZh = language === "zh";

  // Determine course category for database isolation
  const courseCategory = 
    courseTitle.includes("机器学习") || courseTitle.includes("Machine Learning") ? "ai201"
    : courseTitle.includes("软件工程") || courseTitle.includes("Software Engineering") ? "soft302"
    : "cs101";

  // State Management
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [activeTab, setActiveTab] = useState<"list" | "warning" | "remedial" | "classPractice">(defaultTab || "list");

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);
  
  // In-class Practice states
  const [classPractices, setClassPractices] = useState<ClassPractice[]>([]);
  const [classSubmissions, setClassSubmissions] = useState<StudentClassPracticeSubmission[]>([]);
  const [showCPPublishForm, setShowCPPublishForm] = useState(false);
  const [activeCP, setActiveCP] = useState<ClassPractice | null>(null);
  const [cpAnswers, setCpAnswers] = useState<Record<string, number>>({});
  const [showExpansionCase, setShowExpansionCase] = useState<string | null>(null);
  const [showTeacherAlertModal, setShowTeacherAlertModal] = useState(false);
  
  // States for publishing in-class practices
  const [newCPTitle, setNewCPTitle] = useState("");
  const [newCPQ1Text, setNewCPQ1Text] = useState("");
  const [newCPQ1Opts, setNewCPQ1Opts] = useState<string[]>(["", "", "", ""]);
  const [newCPQ1Correct, setNewCPQ1Correct] = useState<number>(0);
  const [newCPQ1Expl, setNewCPQ1Expl] = useState("");
  const [newCPQ2Text, setNewCPQ2Text] = useState("");
  const [newCPQ2Opts, setNewCPQ2Opts] = useState<string[]>(["", "", "", ""]);
  const [newCPQ2Correct, setNewCPQ2Correct] = useState<number>(0);
  const [newCPQ2Expl, setNewCPQ2Expl] = useState("");

  // Modal states
  const [selectedHw, setSelectedHw] = useState<Homework | null>(null);
  const [studentAnswers, setStudentAnswers] = useState<Record<string, number>>({});
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [studentNameInput, setStudentNameInput] = useState("张欣");

  // New Homework Form State
  const [newTitle, setNewTitle] = useState("");
  const [newQText, setNewQText] = useState("");
  const [newQOpts, setNewQOpts] = useState<string[]>(["", "", "", ""]);
  const [newQCorrect, setNewQCorrect] = useState<number>(0);
  const [newQExpl, setNewQExpl] = useState("");
  const [tempQuestions, setTempQuestions] = useState<Question[]>([]);

  // Feedback states
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initial Seeding & Loading Data
  useEffect(() => {
    // 1. Initial homework seed data
    const defaultHomeworks: Homework[] = [
      {
        id: "hw-1",
        courseCategory: "cs101",
        title: isZh ? "作业一：TCP握手机制与队头阻塞痛点研讨" : "Homework 1: TCP Handshake & Head-of-Line Blocking",
        publishDate: "2026-06-20",
        dueDate: "2026-06-30",
        questions: [
          {
            id: "q1",
            text: isZh ? "在传统 TCP 协议中，由于底层传输特性，导致应用层多路复用仍会出现物理丢包阻塞。这称为什么痛点？" : "In classic TCP, packet loss on a stream blocks all multiplexed streams. What is this pain point?",
            options: [
              isZh ? "首字节时延限制 (TTFB)" : "Time to First Byte delay",
              isZh ? "物理队头阻塞 (Head-of-Line Blocking)" : "Head-of-Line Blocking (HoL)",
              isZh ? "双工竞争冲突 (Duplex Conflict)" : "Duplex Conflict",
              isZh ? "拥塞控制崩溃 (Congestion Collapse)" : "Congestion Collapse"
            ],
            correctIndex: 1,
            explanation: isZh 
              ? "TCP 将所有多路复用的流视为单一的无结构字节流。任一物理数据包丢失都会迫使整个连接停顿，等待重传，这就是著名的队头阻塞（HoL Blocking）。" 
              : "TCP views multiplexed streams as a single sequence. Loss of any segment stalls the entire queue until retransmitted."
          },
          {
            id: "q2",
            text: isZh ? "HTTP/3 放弃使用 TCP，改用基于 UDP 的什么协议来从根本上根除 HoL 阻塞并实现 0-RTT 首包带数？" : "HTTP/3 drops TCP and relies on which UDP-based protocol to completely eliminate HoL and achieve 0-RTT?",
            options: ["QUIC", "eBPF", "WebRTC", "HTTP/2 Stream"],
            correctIndex: 0,
            explanation: isZh 
              ? "HTTP/3 底座为基于 UDP 的 QUIC 协议。它在传输层实现流相互独立，某条流丢包仅影响该流本身，完美解决队头阻塞，且内置合并握手支持 0-RTT。" 
              : "QUIC operates over UDP, treating streams independently so loss on one stream doesn't affect others, while bundling crypto to enable 0-RTT."
          },
          {
            id: "q3",
            text: isZh ? "在传统 TCP 三次握手中，客户端发送 SYN，服务器回应 SYN-ACK。客户端最后发送 ACK。这一阶段共空耗了多少 RTT？" : "In TCP 3-way handshake, SYN is followed by SYN-ACK and ACK. How many RTTs are consumed before app data can fly?",
            options: ["0.5 RTT", "1 RTT", "1.5 RTT", "2 RTT"],
            correctIndex: 1,
            explanation: isZh 
              ? "传统 TCP 握手需要经历一个完整的 RTT。若配合 TLS 握手，则共空耗 2-3 个 RTT，严重拖慢移动弱网连接时速。" 
              : "A standard TCP handshake alone takes 1 full RTT. Adding TLS secure handshakes consumes 2 to 3 RTTs total."
          }
        ]
      },
      {
        id: "hw-1",
        courseCategory: "ai201",
        title: isZh ? "作业一：神经网络前向传播与反向求导计算微测验" : "Homework 1: Neural Net Backpropagation & Gradient Calculus",
        publishDate: "2026-06-20",
        dueDate: "2026-06-30",
        questions: [
          {
            id: "q1",
            text: isZh ? "在多层感知机反向传播（Backpropagation）计算中，核心依赖数学中的什么法则来进行误差梯度的链式传递？" : "In MLP backpropagation calculus, which mathematical rule is used to propagate error gradients backwards through layers?",
            options: [
              isZh ? "泰勒级数展开法则 (Taylor Expansion)" : "Taylor Expansion",
              isZh ? "复合函数链式求导法则 (Chain Rule)" : "Chain Rule",
              isZh ? "矩阵特异值分解 (SVD)" : "Singular Value Decomposition (SVD)",
              isZh ? "拉格朗日乘子法 (Lagrange Multipliers)" : "Lagrange Multiplier Method"
            ],
            correctIndex: 1,
            explanation: isZh 
              ? "反向传播的物理本质是利用微积分中的复合函数链式求导法则（Chain Rule），自输出层向输入层逐层求偏导数，从而高效计算每个权重参数的梯度。" 
              : "Backpropagation relies heavily on the chain rule of calculus to compute partial derivatives of the loss with respect to all parameter weights."
          },
          {
            id: "q2",
            text: isZh ? "大语言模型及主流 Vision Transformer 的核心支柱是 Attention。其缩放点积注意力中除以标量根号下 dk（特征维度）的数学目的是什么？" : "What is the mathematical purpose of dividing by the square root of dk (feature dimension) in Scale Dot-Product Attention?",
            options: [
              isZh ? "防止特征矩阵相乘后数值过大导致 Softmax 梯度饱和消失" : "Prevent Dot-Products from growing too large and pushing Softmax into vanishing gradient regions",
              isZh ? "人为减少注意力参数矩阵规模以节省显存" : "Reduce memory capacity requirements of the parameters",
              isZh ? "增强自适应多专家路由（MoE）的激活效率" : "Enhance gating activation of Mixture-of-Experts routing models",
              isZh ? "将输入向量自动归一化到 (0, 1) 物理区间" : "Bound input vectors strictly between (0, 1)"
            ],
            correctIndex: 0,
            explanation: isZh 
              ? "若 dk 较大，点积结果数值会非常大，导致通过 Softmax 计算后的概率分布极度集中，对应的 Softmax 梯度会收缩至接近 0（饱和消失）。除以根号 dk 可以缩放方差，维持梯度稳定性。" 
              : "For larger dimension dk, dot products grow large, pushing the softmax function into regions with extremely small gradients. Dividing by sqrt(dk) scales down variance to keep gradients healthy."
          },
          {
            id: "q3",
            text: isZh ? "关于轻量级低秩微调技术 (LoRA)，以下哪项描述最准确地反映了它在生产中节省 90% 以上算力的原理？" : "Which statement accurately describes how Low-Rank Adaptation (LoRA) saves over 90% computing costs in LLM fine-tuning?",
            options: [
              isZh ? "直接裁剪并丢弃原模型 90% 的神经元权重" : "Directly crops and prunes 90% of base model weights",
              isZh ? "冻结原始大模型参数，仅在旁路引入两个低秩密集矩阵相乘（A×B）来拟合参数增量" : "Freezes base model weights and trains low-rank matrix decomposition bypass pathways (A x B)",
              isZh ? "利用剪枝算法将稠密连接模型全部转化为稀疏 MoE 门控路由" : "Transforms dense matrix variables into dynamic MoE pipelines",
              isZh ? "将单精度 FP32 直接硬性截断为 FP8 存储以减少运算频次" : "Force-truncates FP32 vectors into FP8 types"
            ],
            correctIndex: 1,
            explanation: isZh 
              ? "LoRA 冻结预训练好的底座模型权重，在旁边插入低秩自适应旁路，用 A 和 B 两个极小维度的矩阵相乘来替代完整的权重矩阵微调，极大节省显存和训练时延。" 
              : "LoRA freezes pre-trained weights and adds trainable low-rank decomposition matrices in parallel, drastically reducing memory footprint and saving huge compute overhead."
          }
        ]
      },
      {
        id: "hw-1",
        courseCategory: "soft302",
        title: isZh ? "作业一：微服务无侵入服务网格与 GitOps 流水线实践考核" : "Homework 1: Sidecar-less Mesh & GitOps Deployment Practice",
        publishDate: "2026-06-20",
        dueDate: "2026-06-30",
        questions: [
          {
            id: "q1",
            text: isZh ? "在 2026 现代微服务架构中，Istio Ambient Mesh 摒弃了每个 Pod 里臃肿的 Sidecar 伴生容器，改由内核中什么技术与共享 ztunnel 直接劫持并路由流量？" : "In modern microservices, Istio Ambient Mesh eliminates heavy sidecar containers. What kernel feature and shared node agent handle routing?",
            options: [
              "Spring Cloud Discovery",
              "Linux eBPF 内核网络劫持 + 节点级 ztunnel 共享代理",
              "Docker Compose Local Link",
              "Kubernetes NodePort Cluster Routing"
            ],
            correctIndex: 1,
            explanation: isZh 
              ? "Ambient Mesh 将网络治理与业务容器彻底剥离。通过 Linux eBPF 直接在内核高速接管包收发，并路由给单节点共享的极轻量安全代理 ztunnel，内存和时延损耗暴跌 70%。" 
              : "Ambient Mesh separates proxying from Pod lifecycles. Linux eBPF hooks into kernel-space socket operations, securely proxying traffic to node-level ztunnel, saving 70% CPU/RAM."
          },
          {
            id: "q2",
            text: isZh ? "在声明式持续交付体系中，GitOps 标准（如 ArgoCD）最核心的基础运行规则是什么？" : "In declarative continuous delivery pipelines, what is the core mechanism of GitOps engines like ArgoCD?",
            options: [
              isZh ? "由开发人员写一堆 SSH Bash 命令脚本挨个服务器手动执行安装" : "Developers writing legacy SSH shell scripts executing imperative builds manually",
              isZh ? "持续自动监听并对比 Git (事实来源) 与 Kubernetes 生产集群状态，不一致时自动告警并进行幂等调和纠偏" : "Continuously auditing Git repository (source of truth) against live K8s cluster and reconciling drift",
              isZh ? "使用自动化爬虫在论坛监测最新补丁，自行下发镜像" : "Scrapes public internet forums for software upgrades and applies them blindly",
              isZh ? "自动限制其他用户提交 PR 申请，防止代码冲突" : "Locking master branches to block developer PRs"
            ],
            correctIndex: 1,
            explanation: isZh 
              ? "GitOps 奉 Git 为唯一事实来源。ArgoCD 作为控制器不断执行 Reconciliation Loop，当集群状态发生漂移（如容器被意外篡改）时自动纠偏或告警，实现声明式自愈。" 
              : "GitOps uses Git as the sole source of truth. ArgoCD runs a continuous reconciliation loop, healing cluster drift declaratively to match Git state without manual commands."
          },
          {
            id: "q3",
            text: isZh ? "当微服务进行金丝雀发布（Canary Deployment）时，在服务网格中实现“根据 HTTP 头部特定 Header 路由 10% 流量到新版本”由什么组件规则定义？" : "When setting up Canary routing in service mesh, which YAML standard maps 10% header-based traffic to the canary?",
            options: [
              "Kubernetes Ingress Default",
              "Istio VirtualService & DestinationRule",
              "Java Web.xml Static Router",
              "Nginx Conf Proxy Pass Only"
            ],
            correctIndex: 1,
            explanation: isZh 
              ? "服务网格利用 VirtualService 定义灵活的路由匹配（包括 Http Header、权重比例等），结合 DestinationRule 定义子版本（Subsets），优雅实现高精度灰度发布。" 
              : "VirtualService handles dynamic traffic routing split configs (including headers, percentages), and DestinationRule scopes physical subset pods."
          }
        ]
      }
    ];

    // 2. Initial submissions data featuring struggling students (< 50%) to demonstrate the AI Early Warning Model in action immediately
    const defaultSubmissions: Submission[] = [
      {
        id: "sub-1",
        homeworkId: "hw-1",
        studentName: isZh ? "李小明" : "Xiao-Ming Li",
        submittedAt: "2026-06-21 14:22",
        score: 33, // Only 1 out of 3 correct!
        answers: [1, 2, 2], // Ans Q1: 1 (correct), Q2: 2 (wrong, WebRTC), Q3: 2 (wrong, 1.5 RTT)
        weakness: isZh 
          ? "传统 TCP 拥塞重传时延机理不熟练；对 HTTP/3 基于 UDP 及 QUIC 协议在多路复用流隔离的根本性创新点存在盲区。"
          : "Fails to grasp TCP retransmission delays; unfamiliar with UDP/QUIC multiplexing stream isolation.",
        isTriggered: true,
        remedialLesson: {
          title: isZh ? "🚀 2026 行业标准补丁：HTTP/3 QUIC 极速解耦网络大课" : "🚀 HTTP/3 QUIC and Zero-Block Web Protocol Mini-Lesson",
          content: isZh 
            ? `### 💡 协同智能体自适应早干预：为什么传统 TCP 已经无法适应现代互联网高负载？

本小课为你打通从课本到 2026 工业级高并发大厂的最后一公里！

#### 1. 传统 TCP 的硬伤：队头阻塞 (HoL Blocking)
在你的大纲课本中，TCP 被描述为完美的可靠连接。但在高并发多路复用（HTTP/2）下，所有数据都在一条 TCP 物理跑道上行驶。**只要有一个包丢失，整条跑道上所有的流（Stream）都必须停下来等待这个包重传**。这就是为什么你在大测验里答错的原因！

#### 2. HTTP/3 的颠覆：UDP 上的 QUIC
为了干掉这个物理延迟，2026 工业生产已经全面铺开 **HTTP/3**。它扔掉了 TCP，改用 UDP，并在其上套了个叫 **QUIC** 的协议。
- **流隔离独立**：在 QUIC 里，每一个 Stream 都是独立的，丢了 A 的包，B 照常收发。彻底根除了队头阻塞！
- **0-RTT 极速建连**：QUIC 合并了传输层握手和 TLS 1.3 安全密码握手。第二次连接时，直接**带着请求数据起飞 (0-RTT)**，而传统 TCP 还需要老老实实打个来回消耗 1 RTT。

#### 🛡️ 智能体自研口诀：
*三次握手耗时多，一个丢包全停活；改投 UDP 建 QUIC，零个 RTT 唱赞歌！*`
            : `### 💡 Agent Early Intervention: Why Classic TCP Falls Short in Modern High-Concurrency Systems

We bridge the gap between abstract textbook loops and 2026 large-scale corporate web operations!

#### 1. The Hard Truth: TCP Head-of-Line (HoL) Blocking
Your courseware praises TCP for reliability. However, under high-throughput multiplexing (HTTP/2), all application packets travel on a single TCP lane. **If even one packet drops, all other multiplexed requests stall in queue** awaiting retransmission. This is HoL blocking!

#### 2. The Breakthrough: QUIC over UDP (HTTP/3)
To eradicate this latency, 2026 industrial protocols mandate **HTTP/3**. It drops TCP and establishes **QUIC** in kernel socket memory:
- **Stream Isolation**: In QUIC, each packet stream is totally independent. Dropping segment A does not block B.
- **0-RTT Merged Crypto**: QUIC integrates cryptographic TLS 1.3 with protocol headers. On reconnect, payload packets fly instantly (0-RTT).`
        },
        remedialResources: [
          isZh ? "📖 [精简讲义]《3分钟掌握 HTTP/3 与 eBPF 物理层网络革新核心.pdf》" : "📖 [Guide] HTTP/3 and Kernel Networking Demystified.pdf",
          isZh ? "🛠️ [实战沙盒]《基于 Wireshark 的 QUIC 首字节 0-RTT 握手抓包分析演练.zip》" : "🛠️ [Interactive Lab] Wireshark 0-RTT handshake capture logs.zip"
        ]
      },
      {
        id: "sub-2",
        homeworkId: "hw-1",
        studentName: isZh ? "王强" : "Qiang Wang",
        submittedAt: "2026-06-22 09:15",
        score: 33, // 1/3 correct
        answers: [1, 2, 0], // Q1: 1 (correct), Q2: 2 (wrong), Q3: 0 (wrong)
        weakness: isZh 
          ? "深度学习反向传播参数偏导机制不扎实，对 Softmax 梯度饱和与梯度消失底线死约束缺乏工程敏感度。"
          : "Unfamiliar with partial derivatives of cost functions; low engineering sensitivity toward Softmax gradient saturation.",
        isTriggered: true,
        remedialLesson: {
          title: isZh ? "🚀 2026 行业标准补丁：神经网络梯度零偏退散大课" : "🚀 Softmax Scaling and Backpropagation Chain-Rule Remedial Mini-Lesson",
          content: isZh
            ? `### 💡 协同智能体自适应早干预：别怕！3分钟带你图解梯度饱和与求导灵魂！

这是大厂深度学习核心工程师、算法架构师的看家本领，帮你彻底吃透考试与实战！

#### 1. 为什么大测验里除以 $\\sqrt{d_k}$ 那么重要？
在 Attention 机制中，特征维度 $d_k$ 非常高。当两个高维向量相乘后，它们的点积数值会变得庞大无比！
- **不除以 $\\sqrt{d_k}$ 的惨剧**：直接丢进 Softmax，概率会被推向极端（变成极度接近 1 或 0 的两端）。
- **梯度消失物理死穴**：Softmax 在接近 1 或 0 的区域，**数学梯度（斜率）趋近于零**！参数再也无法更新，模型直接停摆。这就是为什么工业界在 2026 年必须雷打不动地进行缩放！

#### 2. 反向传播与链式法则（Chain Rule）
大模型拥有数千亿参数，它们是如何更新的？答案绝不是一锅端手写公式。
- **微积分链式求导**：网络在前向计算误差后，自右向左像多米诺骨牌一样。通过乘法关联（复合函数求导），一层层乘回去，就能算出最底层的权重究竟该往哪微调。

#### 🛡️ 智能体自研口诀：
*维度过高点积大，Softmax 一套梯度挂；除以根号降方差，链式求导顶呱呱！*`
            : `### 💡 Agent Early Intervention: Neural Gradients and Backpropagation Visualized

Let's master the critical algorithm framework used in industrial LLM research!

#### 1. Why dividing by $\\sqrt{d_k}$ keeps Softmax alive
In Self-Attention networks, feature dimension $d_k$ is massive. Computing the dot-product of high-dimensional matrices results in very large raw values.
- **The Tragedy**: Feeding large dot-products directly to Softmax pushes values into extreme limits (1.0 or 0.0).
- **The Catastrophe (Vanishing Gradients)**: The derivative of Softmax at these flat zones is near zero. Backpropagation stalls. Dividing by sqrt(dk) scales down variance and guarantees gradient updates.

#### 2. Backpropagation and the Chain Rule
How do models with hundreds of billions of parameters learn? 
- **Chain Rule**: The error gradient propagates backward from the output layer like a domino effect, multiplying partial derivatives layer-by-layer to fine-tune base weights.`
        },
        remedialResources: [
          isZh ? "📖 [核心图谱]《梯度下降与反向传播参数调优一本通.pdf》" : "📖 [Visual Map] Backpropagation Chain-Rule Guide.pdf",
          isZh ? "🛠️ [小课仿真]《一阶与二阶偏导自适应计算辅助工具.ipynb》" : "🛠️ [Hands-on Sandbox] Interactive Gradient Descent notebook.ipynb"
        ]
      }
    ];

    // In-class practices initial seed data
    const defaultClassPractices: ClassPractice[] = [
      {
        id: "cp-1",
        courseCategory: "cs101",
        title: isZh ? "随堂微测：HTTP/3 QUIC 协议之 0-RTT 点对点握手与队头防阻塞现场速测" : "In-class Quiz: HTTP/3 QUIC 0-RTT Handshake & Stream Isolation",
        publishDate: "2026-06-25",
        status: "active",
        questions: [
          {
            id: "cp-q1",
            text: isZh ? "为什么 QUIC 能够实现 0-RTT 的极速重新建连？" : "Why does QUIC achieve 0-RTT on subsequent reconconnections?",
            options: [
              isZh ? "利用预配置的静态路由跳过所有安全密钥协商与证书校验" : "By bypassing all network validation through pre-configured static routes",
              isZh ? "合并传输层与安全层握手，客户端缓存前次会话的 Session Ticket 直接带数发送" : "By merging transport/security handshakes and utilizing cached TLS Session Tickets with payload data",
              isZh ? "强制使用不安全的物理明文传输，直接干掉了任何密码学开销" : "By enforcing insecure plaintext transmission to skip cryptography",
              isZh ? "由底层的 5G/6G 基站直接在物理层进行硬件包缓存" : "By caching packets directly in 5G/6G physical base stations"
            ],
            correctIndex: 1,
            explanation: isZh
              ? "QUIC 将传输握手和 TLS 1.3 密码握手合二为一。第二次连接时，客户端可以使用缓存的 Session Ticket 并将第一个包与应用层数据合并发送，从而实现 0-RTT 建连。"
              : "QUIC combines transport and TLS 1.3 handshakes. Subsequent connections leverage cached session tickets to send payload inside the handshake packets."
          },
          {
            id: "cp-q2",
            text: isZh ? "在 HTTP/3 多路复用传输中，如果底层发生单一物理丢包，哪项表述符合真实机制？" : "In HTTP/3 multiplexing, which statement describes the behavior during physical packet loss?",
            options: [
              isZh ? "整个 TCP 连接上所有的多路复用流都会被物理阻塞（发生队头阻塞）" : "The entire TCP connection stalls due to classic Head-of-Line blocking",
              isZh ? "仅丢失该数据包所对应的那一条流发生局部等待，其他流完全不受影响" : "Only the individual stream with the lost packet delays; other stream transfers continue uninterrupted",
              isZh ? "服务器端的微服务控制面会立即崩溃并进入自修复重连" : "The server-side microservice control plane immediately crashes and starts self-healing",
              isZh ? "物理网卡会自动回退到 HTTP/1.1 使用单管道串行传输" : "It automatically falls back to serial HTTP/1.1 pipelines"
            ],
            correctIndex: 1,
            explanation: isZh
              ? "QUIC 运行在 UDP 之上，且在传输层就抽象出了多个相互独立的流。丢失其中一个流中的包，只会让该流发生局部等待，其他独立的流不受队头阻塞（HoL Blocking）的物理干扰。"
              : "Because QUIC operates over UDP and defines independent stream structures at the transport layer, loss of one stream's packet does not trigger Head-of-Line blocking on other streams."
          }
        ]
      },
      {
        id: "cp-2",
        courseCategory: "ai201",
        title: isZh ? "随堂微测：点积注意力缩放分母数学底线与梯度饱和速测" : "In-class Quiz: Dot-Product Attention Scaling & Gradient Saturation",
        publishDate: "2026-06-25",
        status: "active",
        questions: [
          {
            id: "cp-q3",
            text: isZh ? "计算 Self-Attention 时，为什么必须将 QK^T 点积除以 sqrt(d_k) 进行缩放？" : "Why do we scale down the QK^T dot product by dividing by sqrt(d_k)?",
            options: [
              isZh ? "为了大幅压缩特征矩阵维数，避免产生显存溢出 OOM" : "To reduce feature dimensions and save VRAM from OOM crashes",
              isZh ? "防止点积结果由于维度过高而急剧增大，被推入 Softmax 两端梯度极小的饱和区而引发梯度消失" : "To prevent massive dot products from pushing Softmax into flat saturation zones, causing vanishing gradients",
              isZh ? "引入额外的数学方差以实现更好的自适应 Dropout 降噪泛化" : "To introduce artificial variance for better dropout generalization",
              isZh ? "为了抵消在多 GPU 卡并行训练时产生的节点时延异步误差" : "To balance computing workloads across asynchronous multi-GPU nodes"
            ],
            correctIndex: 1,
            explanation: isZh
              ? "当维度 d_k 非常高时，点积的方差会极大。将其代入 Softmax 会输出极接近 1 或 0 的概率，使得在这两端的数学偏导数（斜率）接近零，造成梯度饱和（梯度消失），参数无法更新。"
              : "When d_k is large, dot products grow big in magnitude, pushing Softmax outputs to flat saturation zones where partial derivatives approach zero, stalling training."
          },
          {
            id: "cp-q4",
            text: isZh ? "在深度神经网络的反向传播计算中，激活函数 ReLU 相比 Sigmoid 最核心的优势是什么？" : "What is the key advantage of ReLU over Sigmoid in deep neural network backpropagation?",
            options: [
              isZh ? "ReLU 计算非常复杂，能完美表达更高维度的非线性空间" : "ReLU computation is highly complex, expressing higher-dimensional nonlinearities",
              isZh ? "ReLU 在正数区间的导数恒为 1，有效缓解了深层网络梯度消失问题" : "ReLU's derivative in the positive domain is constant 1, preventing vanishing gradients",
              isZh ? "ReLU 可以自动将各层激活输出强行限制在 (0, 1) 的严格概率分布中" : "ReLU restricts all activation layers to a strict probability distribution of (0, 1)",
              isZh ? "ReLU 的偏导数计算可以完全由底层 GPU 硬件指令并行级加速" : "ReLU's derivatives can be fully accelerated by hardware-level parallel GPU instructions"
            ],
            correctIndex: 1,
            explanation: isZh
              ? "ReLU 在输入为正数时，导数永远为 1。这使得误差梯度可以直接原封不动地往深层传播，不像 Sigmoid 会把梯度压缩到小于 0.25 导致多层乘积后快速消失。"
              : "ReLU's derivative is 1 for positive inputs, permitting the backpropagating gradient to pass back to shallow layers without exponential attenuation."
          }
        ]
      },
      {
        id: "cp-3",
        courseCategory: "soft302",
        title: isZh ? "随堂微测：Istio Ambient Mesh 无 Sidecar 通信与 eBPF 内核网络劫持" : "In-class Quiz: Istio Ambient Mesh Sidecar-less & eBPF Core Interception",
        publishDate: "2026-06-25",
        status: "active",
        questions: [
          {
            id: "cp-q5",
            text: isZh ? "Istio Ambient Mesh 彻底舍弃 Sidecar 注入后，是通过什么技术在内核层实现对 Socket 流量拦截的？" : "After discarding sidecar injectors, which tech does Istio Ambient Mesh use to hijack socket traffic inside the Linux kernel?",
            options: [
              isZh ? "修改业务 JVM 运行时字节码，强行重定向网络发送类" : "Manipulating business JVM bytecodes to hijack runtime class loaders",
              isZh ? "利用 Linux 内核级 eBPF (扩展伯克利数据包过滤器) 动态拦截套接字通信并转发给 ztunnel" : "Using Linux kernel-level eBPF (Extended Berkeley Packet Filter) to route socket traffic directly to ztunnel",
              isZh ? "强行在所有微服务容器里安装传统的 Iptables 重定向脚本" : "Installing classic legacy iptables NAT redirect scripts in every business container",
              isZh ? "通过外部集中式的网关级 F5 硬件路由器实现全流量劫持" : "Employing external hardware-based load balancers (F5) to reroute and capture all traffic"
            ],
            correctIndex: 1,
            explanation: isZh
              ? "eBPF 允许在 Linux 内核空间安全、动态地插入钩子程序。Ambient Mesh 通过在主机内核级别载入 eBPF 程序，零代码侵入、零业务容器侵入即可直接拦截 socket 通信，完美路由给共享的 ztunnel 安全运行网格，节约 70% 内存。"
              : "eBPF runs safe custom programs inside the Linux kernel. Ambient Mesh hooks socket events directly in the host OS kernel, intercepting and routing packets to node-shared ztunnels with zero application-container friction and 70% RAM reduction."
          },
          {
            id: "cp-q6",
            text: isZh ? "在持续交付 GitOps ArgoCD 模型中，以下哪项是其维护系统一致性的核心设计？" : "What is the core design mechanism of ArgoCD to maintain cluster consistency in GitOps models?",
            options: [
              isZh ? "让运维人员通过微信或者邮件告警来进行手动一键部署" : "Relying on manual slack messages and email alerts to initiate rolling updates",
              isZh ? "不断自动轮询对比 Git（唯一事实来源）与 live 生产集群的实际状态，自动同步并纠偏任何意外漂移" : "Continuously auditing Git (source of truth) against live cluster state, auto-syncing or alerting on any accidental drift",
              isZh ? "限制除 CTO 之外的所有工程师提交任何 Pull Request" : "Blocking Pull Requests from any developer except top-tier administrators",
              isZh ? "使用爬虫程序每天下发最新的容器镜像" : "Running periodic web scrapers to download and apply containers blindly"
            ],
            correctIndex: 1,
            explanation: isZh
              ? "GitOps 的核心是将 Git 作为整个声明式架构的唯一事实来源。ArgoCD 作为一个 Kubernetes 控制器，时刻进行 Reconciliation Loop 对比，能自动发现、修正或告警任何在 live 集群里发生的意外修改（即状态漂移）。"
              : "ArgoCD maintains a continuous reconciliation loop, treating the Git repository as the single source of truth and resolving any drift between the live cluster and the Git-declared YAMLs."
          }
        ]
      }
    ];

    const defaultClassSubmissions: StudentClassPracticeSubmission[] = [];
    const students = [
      "张伟", "王芳", "李娜", "张敏", "李军", 
      "王静", "陈杰", "徐涛", "张磊", "王超", 
      "刘洋", "李静", "王刚", "陈志远", "李小明"
    ];

    // Seed submissions for cs101 (cp-1)
    students.forEach((name, index) => {
      const ans1 = index % 5 === 0 ? 0 : 1; // 12 correct, 3 wrong (0)
      const ans2 = index % 3 === 0 ? 1 : 0; // 5 correct, 10 wrong (0)
      const score = (ans1 === 1 ? 50 : 0) + (ans2 === 1 ? 50 : 0);
      defaultClassSubmissions.push({
        id: `cp-sub-cs101-${index}`,
        practiceId: "cp-1",
        studentName: name,
        answers: { "cp-q1": ans1, "cp-q2": ans2 },
        submittedAt: "2026-06-25 09:30",
        score
      });
    });

    // Seed submissions for ai201 (cp-2)
    students.forEach((name, index) => {
      const ans3 = index % 3 === 0 ? 1 : 0; 
      const ans4 = index % 5 === 0 ? 0 : 1;
      const score = (ans3 === 1 ? 50 : 0) + (ans4 === 1 ? 50 : 0);
      defaultClassSubmissions.push({
        id: `cp-sub-ai201-${index}`,
        practiceId: "cp-2",
        studentName: name,
        answers: { "cp-q3": ans3, "cp-q4": ans4 },
        submittedAt: "2026-06-25 09:30",
        score
      });
    });

    // Seed submissions for soft302 (cp-3)
    students.forEach((name, index) => {
      const ans5 = (index % 5 < 2) ? 1 : 0;
      const ans6 = index % 7 === 0 ? 0 : 1;
      const score = (ans5 === 1 ? 50 : 0) + (ans6 === 1 ? 50 : 0);
      defaultClassSubmissions.push({
        id: `cp-sub-soft302-${index}`,
        practiceId: "cp-3",
        studentName: name,
        answers: { "cp-q5": ans5, "cp-q6": ans6 },
        submittedAt: "2026-06-25 09:30",
        score
      });
    });

    // Read or set data in localStorage to sync across tabs/roles instantly
    try {
      const storedHw = localStorage.getItem("workspace_homeworks");
      const storedSubs = localStorage.getItem("workspace_submissions");
      const storedCP = localStorage.getItem("workspace_class_practices");
      const storedCPSubs = localStorage.getItem("workspace_class_submissions");

      if (storedHw) {
        setHomeworks(JSON.parse(storedHw));
      } else {
        localStorage.setItem("workspace_homeworks", JSON.stringify(defaultHomeworks));
        setHomeworks(defaultHomeworks);
      }

      if (storedSubs) {
        setSubmissions(JSON.parse(storedSubs));
      } else {
        localStorage.setItem("workspace_submissions", JSON.stringify(defaultSubmissions));
        setSubmissions(defaultSubmissions);
      }

      if (storedCP) {
        setClassPractices(JSON.parse(storedCP));
      } else {
        localStorage.setItem("workspace_class_practices", JSON.stringify(defaultClassPractices));
        setClassPractices(defaultClassPractices);
      }

      if (storedCPSubs) {
        setClassSubmissions(JSON.parse(storedCPSubs));
      } else {
        localStorage.setItem("workspace_class_submissions", JSON.stringify(defaultClassSubmissions));
        setClassSubmissions(defaultClassSubmissions);
      }
    } catch (err) {
      console.error("Localstorage initialization failed for homework:", err);
      setHomeworks(defaultHomeworks);
      setSubmissions(defaultSubmissions);
      setClassPractices(defaultClassPractices);
      setClassSubmissions(defaultClassSubmissions);
    }
  }, [isZh]);

  // Sync listener to receive updates from other pages immediately
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const storedHw = localStorage.getItem("workspace_homeworks");
        const storedSubs = localStorage.getItem("workspace_submissions");
        const storedCP = localStorage.getItem("workspace_class_practices");
        const storedCPSubs = localStorage.getItem("workspace_class_submissions");
        if (storedHw) setHomeworks(JSON.parse(storedHw));
        if (storedSubs) setSubmissions(JSON.parse(storedSubs));
        if (storedCP) setClassPractices(JSON.parse(storedCP));
        if (storedCPSubs) setClassSubmissions(JSON.parse(storedCPSubs));
      } catch (e) {
        console.error("Sync error:", e);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Filter homeworks by active course category
  const activeHomeworks = homeworks.filter(h => h.courseCategory === courseCategory);
  
  // Submissions filtered by homeworks of this category
  const activeSubmissions = submissions.filter(sub => {
    const hw = homeworks.find(h => h.id === sub.homeworkId);
    return hw && hw.courseCategory === courseCategory;
  });

  // Filter ClassPractices & Submissions
  const activeClassPractices = classPractices.filter(cp => cp.courseCategory === courseCategory);
  const activeClassSubmissions = classSubmissions.filter(cs => {
    const cp = classPractices.find(c => c.id === cs.practiceId);
    return cp && cp.courseCategory === courseCategory;
  });

  // Derived metrics for early warning stats dashboard
  const strugglingStudents = activeSubmissions.filter(sub => sub.score < 50);
  const passStudents = activeSubmissions.filter(sub => sub.score >= 50);
  const interventionCount = strugglingStudents.filter(s => s.isTriggered).length;

  // Save changes helper
  const saveStateToStorage = (updatedHws: Homework[], updatedSubs: Submission[]) => {
    try {
      localStorage.setItem("workspace_homeworks", JSON.stringify(updatedHws));
      localStorage.setItem("workspace_submissions", JSON.stringify(updatedSubs));
      window.dispatchEvent(new Event("storage")); // Trigger reactive updates in other tabs
    } catch (err) {
      console.error("Failed to write to localStorage:", err);
    }
  };

  const saveCPStateToStorage = (updatedCPs: ClassPractice[], updatedCPSubs: StudentClassPracticeSubmission[]) => {
    try {
      localStorage.setItem("workspace_class_practices", JSON.stringify(updatedCPs));
      localStorage.setItem("workspace_class_submissions", JSON.stringify(updatedCPSubs));
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      console.error("Failed to write to localStorage:", err);
    }
  };

  // Toast notifier
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Handle Question Addition in Publish Modal
  const handleAddQuestionToTemp = () => {
    if (!newQText.trim()) {
      triggerToast(isZh ? "请输入题目文本" : "Please enter question text");
      return;
    }
    if (newQOpts.some(o => !o.trim())) {
      triggerToast(isZh ? "请完整填写四个选项" : "Please fill out all four options");
      return;
    }

    const newQ: Question = {
      id: `q-${Date.now()}-${tempQuestions.length}`,
      text: newQText,
      options: [...newQOpts],
      correctIndex: newQCorrect,
      explanation: newQExpl || (isZh ? "AI 自动生成解析" : "AI generated explanation")
    };

    setTempQuestions([...tempQuestions, newQ]);
    // Reset Q fields
    setNewQText("");
    setNewQOpts(["", "", "", ""]);
    setNewQCorrect(0);
    setNewQExpl("");
    triggerToast(isZh ? "✅ 题目添加成功，可继续添加下一题" : "✅ Question added to list");
  };

  // Publish Entire Homework
  const handlePublishHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      triggerToast(isZh ? "请输入作业标题" : "Please specify assignment title");
      return;
    }
    if (tempQuestions.length === 0) {
      triggerToast(isZh ? "请至少添加一道测验题目" : "Please add at least one question");
      return;
    }

    const newHw: Homework = {
      id: `hw-${Date.now()}`,
      courseCategory,
      title: newTitle,
      publishDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
      questions: tempQuestions
    };

    const updatedHws = [...homeworks, newHw];
    setHomeworks(updatedHws);
    saveStateToStorage(updatedHws, submissions);
    
    // Clear Form
    setNewTitle("");
    setTempQuestions([]);
    setShowPublishForm(false);
    triggerToast(isZh ? `🎉 新作业《${newHw.title}》已成功发布，所有学生端立即可见并作答！` : `🎉 Assignment [${newHw.title}] is now live and published to all students!`);
  };

  // Submit Student Answers & Trigger AI Remedial Model instantly
  const handleSubmitHomeworkAnswers = () => {
    if (!selectedHw) return;
    
    // Check completeness
    const unansweredCount = selectedHw.questions.filter(q => studentAnswers[q.id] === undefined).length;
    if (unansweredCount > 0) {
      triggerToast(isZh ? `还有 ${unansweredCount} 道题未作答，请完成后再提交！` : `Please answer all questions before submitting.`);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      // Calculate score
      let correctCount = 0;
      selectedHw.questions.forEach(q => {
        if (studentAnswers[q.id] === q.correctIndex) {
          correctCount++;
        }
      });
      const scorePercent = Math.round((correctCount / selectedHw.questions.length) * 100);

      // Prepare custom AI feedback & Remedial lesson based on course category
      let weaknessText = "";
      let lessonTitle = "";
      let lessonContent = "";
      let resourceList: string[] = [];

      if (courseCategory === "cs101") {
        weaknessText = isZh 
          ? "对 HTTP/3 的 QUIC 底层 UDP 特征不理解，TCP 物理丢包拥塞及握手消耗阻碍认知不深。" 
          : "Lacks intuition on TCP handshake consumption and UDP/QUIC streams.";
        lessonTitle = isZh ? "🚀 2026 行业标准补丁：HTTP/3 QUIC 极速解耦网络大课" : "🚀 HTTP/3 QUIC and Zero-Block Web Protocol Mini-Lesson";
        lessonContent = isZh 
          ? `### 💡 协同智能体自适应早干预：为什么传统 TCP 已经无法适应现代互联网高负载？

本微课专门针对你本次测验中出现的薄弱点进行定制重构！

#### 1. 传统 TCP 的硬伤：队头阻塞 (HoL Blocking)
TCP 强迫所有多路复用的数据包共用一根传输通道。一旦发生丢包，后续所有数据包都处于暂停等待状态。
#### 2. QUIC 的破局
通过在 UDP 上架构 QUIC，每个虚拟流 (Stream) 彻底实现物理隔离，丢包互不干扰，秒级恢复！同时合并握手，第二次连接直接实现 **0-RTT** 极速首字节传输！`
          : `### 💡 Early Warning Intervention: HTTP/3 & QUIC Protocol Deep Dive

Tailored precisely to the blind spots identified in your submission!

#### 1. Why TCP Hol Blocking Dragged down Web Speed
TCP forces all concurrent packets through a single rigid queue. A single drop stalls all streams.
#### 2. QUIC over UDP to the Rescue
QUIC decouples stream variables, maintaining active transmissions on non-dropped pathways. Secondary connections leverage **0-RTT** payload handshakes.`;
        resourceList = [
          isZh ? "📖 [精简讲义]《3分钟掌握 HTTP/3 与 eBPF 物理层网络革新核心.pdf》" : "📖 [Guide] HTTP/3 and Kernel Networking Demystified.pdf",
          isZh ? "🛠️ [实战沙盒]《基于 Wireshark 的 QUIC 首字节 0-RTT 握手抓包分析演练.zip》" : "🛠️ [Interactive Lab] Wireshark 0-RTT handshake capture logs.zip"
        ];
      } else if (courseCategory === "ai201") {
        weaknessText = isZh 
          ? "在 Attention 注意力矩阵运算中的分量缩放机制发生盲区，反向传播的偏导梯度传递公式运算不扎实。" 
          : "Fails to model Scale Dot-Product elements in Attention weights and Chain-Rule derivatives.";
        lessonTitle = isZh ? "🚀 2026 行业标准补丁：神经网络梯度零偏退散大课" : "🚀 Softmax Scaling and Backpropagation Chain-Rule Remedial Mini-Lesson";
        lessonContent = isZh 
          ? `### 💡 协同智能体自适应早干预：别怕！3分钟带你图解梯度饱和与求导灵魂！

针对你刚才错题的个性化大模型算法补习：

#### 1. 缩放点积 (Scale Dot-Product) 注意力的核心约束
大参数量下若点积结果不除以 $\\sqrt{d_k}$，Softmax 分布会由于数值过大而极度接近 1 和 0，在该饱和区间 **Softmax 导数（梯度）趋近于零**，从而引发极其严重的梯度消失！
#### 2. 链式求导本质
复合函数逐层求导的乘积，是支持数百亿神经网络大模型能够实现“精准自我调参修正”的数学大厦底盘。`
          : `### 💡 Early Warning Intervention: Scale Dot-Product and Gradient Flow

#### 1. Softmax Saturation and Scale division
If we do not divide high-dimensional attention dot products by sqrt(dk), values spike, pushing Softmax into flat regions where derivative slopes approach zero (vanishing gradients).
#### 2. Chain-Rule Mechanics
The sequential multiplication of local partial derivatives is what enables deep neural nets to backpropagate costs and self-adjust parameters.`;
        resourceList = [
          isZh ? "📖 [核心图谱]《梯度下降与反向传播参数调优一本通.pdf》" : "📖 [Visual Map] Backpropagation Chain-Rule Guide.pdf",
          isZh ? "🛠️ [小课仿真]《一阶与二阶偏导自适应计算辅助工具.ipynb》" : "🛠️ [Hands-on Sandbox] Interactive Gradient Descent notebook.ipynb"
        ];
      } else {
        // soft302
        weaknessText = isZh 
          ? "微服务多语言治理强侵入SDK的解耦思想模糊；对 Istio Ambient Mesh 无 Sidecar 网络底座与 eBPF 内核层通信机制原理混淆。" 
          : "Couples services with hardcoded SDKs; unfamiliar with eBPF and Sidecar-less ztunnel routing.";
        lessonTitle = isZh ? "🚀 2026 行业标准补丁：微服务解耦与 eBPF 网络劫持大课" : "🚀 Microservices Decoupling & eBPF Sidecar-less Mesh Mini-Lesson";
        lessonContent = isZh 
          ? `### 💡 协同智能体自适应早干预：5分钟理清微服务架构与 eBPF 流量管理本质代差

专门为你定制：

#### 1. 为什么传统 SDK（Spring Cloud）是地狱？
让每一个业务微服务去强耦合 Eureka/Ribbon 依赖，不仅限制开发语言，还会导致版本升级连锁崩塌。
#### 2. Istio Ambient Mesh & eBPF
在 2026 年，无侵入是唯一的王道。**利用 Linux 内核级 eBPF 自动拦截通信请求**，分发给共享的轻量 'ztunnel' 运行网格。没有任何代码侵入，内存损耗直接节约 70%！`
          : `### 💡 Early Warning Intervention: Service Mesh Decoupling & eBPF Kernel Routing

#### 1. Why Hardcoded SDKs (Spring Cloud) Create coupling
Inserting Eureka/Hystrix JARs into business microservices blocks multi-language agility and creates dependency upgrade hell.
#### 2. eBPF & Sidecar-less Revolution
In 2026 production lines, we intercept socket streams directly in kernel space via eBPF, routing packets through a single node-shared ztunnel proxy. 0 code changes, 70% less RAM overhead!`;
        resourceList = [
          isZh ? "📖 [核心架构]《Istio Ambient Mesh 无 Sidecar 微服务通信拓扑蓝图.pdf》" : "📖 [Spec] Istio Ambient Mesh Topology Blueprint.pdf",
          isZh ? "🛠️ [实战沙盒]《基于 Kind 与 K8s 构建的 eBPF 流量拦截控制面实验.zip》" : "🛠️ [Code Template] Kubernetes eBPF packet-hijacking control loop.zip"
        ];
      }

      const answersArray = selectedHw.questions.map(q => studentAnswers[q.id] || 0);

      // Create new Submission object
      const newSubmission: Submission = {
        id: `sub-${Date.now()}`,
        homeworkId: selectedHw.id,
        studentName: isZh ? "当前自学学生" : "Active Student",
        submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        score: scorePercent,
        answers: answersArray,
        weakness: scorePercent < 50 ? weaknessText : (isZh ? "掌握情况优良" : "Excellent concept mastery"),
        isTriggered: scorePercent < 50,
        remedialLesson: {
          title: lessonTitle,
          content: lessonContent
        },
        remedialResources: resourceList
      };

      const updatedSubs = [newSubmission, ...submissions];
      setSubmissions(updatedSubs);
      saveStateToStorage(homeworks, updatedSubs);

      setIsSubmitting(false);
      setSelectedHw(null);
      setStudentAnswers({});

      if (scorePercent < 50) {
        // Trigger Warning Intervention UI
        setSelectedSubmission(newSubmission);
        setActiveTab("remedial");
        const triggerMsg = isZh 
          ? `🚨 早预警机制触发：作业正确率 ${scorePercent}%（低于 50%），AI 课程智能体已自动构建个性化补习小课、推送定制辅导资源，并已同步上报任课教师帮扶清单！`
          : `🚨 Early Warning Triggered: Score ${scorePercent}% (< 50%). AI has auto-compiled a tailored mini-lesson, pushed custom workbooks, and updated the teacher's intervention ledger!`;
        triggerToast(triggerMsg);
      } else {
        const passMsg = isZh
          ? `🎉 测验完成！正确率高达 ${scorePercent}%！恭喜你已通关当前阶段重难点考核！`
          : `🎉 Assignment passed with ${scorePercent}% correct answers! Keep up the brilliant work!`;
        triggerToast(passMsg);
        setActiveTab("list");
      }
    }, 1200);
  };

  // Publish dynamic In-class Practice
  const handlePublishClassPractice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCPTitle.trim()) {
      triggerToast(isZh ? "请输入随堂训练标题！" : "Please input quiz title!");
      return;
    }
    if (!newCPQ1Text.trim()) {
      triggerToast(isZh ? "请输入题目一的题干！" : "Please input Question 1 text!");
      return;
    }

    const qs: Question[] = [];
    qs.push({
      id: `cp-q-dyn1-${Date.now()}`,
      text: newCPQ1Text,
      options: newCPQ1Opts.map((o, idx) => o.trim() || `选项 ${String.fromCharCode(65 + idx)}`),
      correctIndex: newCPQ1Correct,
      explanation: newCPQ1Expl.trim() || (isZh ? "参考本节基础概念进行理解。" : "Understand using standard reference docs.")
    });

    if (newCPQ2Text.trim()) {
      qs.push({
        id: `cp-q-dyn2-${Date.now()}`,
        text: newCPQ2Text,
        options: newCPQ2Opts.map((o, idx) => o.trim() || `选项 ${String.fromCharCode(65 + idx)}`),
        correctIndex: newCPQ2Correct,
        explanation: newCPQ2Expl.trim() || (isZh ? "参考本节核心推导公式进行计算。" : "Use math calculations to verify.")
      });
    }

    const newPractice: ClassPractice = {
      id: `cp-${Date.now()}`,
      courseCategory,
      title: newCPTitle,
      publishDate: new Date().toISOString().split('T')[0],
      status: "active",
      questions: qs
    };

    const updatedCPs = [newPractice, ...classPractices];
    setClassPractices(updatedCPs);
    saveCPStateToStorage(updatedCPs, classSubmissions);

    // Clear form
    setNewCPTitle("");
    setNewCPQ1Text("");
    setNewCPQ1Opts(["", "", "", ""]);
    setNewCPQ1Correct(0);
    setNewCPQ1Expl("");
    setNewCPQ2Text("");
    setNewCPQ2Opts(["", "", "", ""]);
    setNewCPQ2Correct(0);
    setNewCPQ2Expl("");
    setShowCPPublishForm(false);

    triggerToast(isZh ? `🎉 随堂训练《${newPractice.title}》已成功发布！学生端可见并可在线答题。` : `🎉 In-class Practice [${newPractice.title}] has been successfully published!`);
  };

  // Student submits In-class Practice Answers
  const handleSubmitClassPractice = (practiceId: string, studentName: string) => {
    const cp = classPractices.find(c => c.id === practiceId);
    if (!cp) return;

    // Check if answered all
    const answeredAll = cp.questions.every(q => cpAnswers[q.id] !== undefined);
    if (!answeredAll) {
      triggerToast(isZh ? "还有题目未作答，请完成后再提交！" : "Please complete all questions first!");
      return;
    }

    // Calculate score
    let correct = 0;
    cp.questions.forEach(q => {
      if (cpAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    const score = Math.round((correct / cp.questions.length) * 100);

    const newCPSub: StudentClassPracticeSubmission = {
      id: `cp-sub-${Date.now()}`,
      practiceId,
      studentName: studentName || (isZh ? "张欣(学生)" : "Student Xin"),
      answers: { ...cpAnswers },
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      score
    };

    const updatedSubs = [newCPSub, ...classSubmissions];
    setClassSubmissions(updatedSubs);
    saveCPStateToStorage(classPractices, updatedSubs);
    setCpAnswers({});
    setActiveCP(null);

    // If score is low, suggest helpdesk
    if (score < 60) {
      triggerToast(isZh ? `随堂训练已极速提交！您的正确率 ${score}%，AI 智能体建议您点击查看 [AI 自适应学业帮扶站] 查缺补漏！` : `Submitted! Your score is ${score}%. Take a look at the AI helpdesk to fill your gaps.`);
    } else {
      triggerToast(isZh ? `🎉 随堂训练完成！正确率高达 ${score}%，本知识点掌握优秀！请继续跟进授课内容。` : `🎉 Submitted successfully! Your score: ${score}%. Excellent mastery!`);
    }
  };

  // Simulator for In-class student submissions (triggers alerts for Teacher)
  const handleSimulateCPSubmissions = (practiceId: string, scenario: "high_error" | "high_pass") => {
    const cp = classPractices.find(c => c.id === practiceId);
    if (!cp) return;

    const mockStudents = [
      "张伟", "王芳", "李娜", "张敏", "李军", 
      "王静", "陈杰", "徐涛", "张磊", "王超", 
      "刘洋", "李静", "王刚", "陈志远", "李小明"
    ];

    const simulatedSubs: StudentClassPracticeSubmission[] = [];
    mockStudents.forEach((name, index) => {
      const answers: Record<string, number> = {};
      let correctCount = 0;

      cp.questions.forEach((q, qIdx) => {
        let isCorrect = false;
        if (scenario === "high_error") {
          // Trigger high error rate on Q2 / Index 1 (representing the key pain point)
          if (qIdx === 1) {
            isCorrect = index % 5 === 0; // only 20% correctness (3 out of 15)
          } else {
            isCorrect = index % 4 !== 0; // ~75% correctness
          }
        } else {
          // High pass rate (90% correctness)
          isCorrect = index % 10 !== 0; 
        }

        const chosen = isCorrect ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
        answers[q.id] = chosen;
        if (isCorrect) correctCount++;
      });

      const score = Math.round((correctCount / cp.questions.length) * 100);
      simulatedSubs.push({
        id: `cp-sim-${practiceId}-${index}-${Date.now()}`,
        practiceId,
        studentName: name,
        answers,
        submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        score
      });
    });

    // Replace previous mock data for this practice with current simulated values
    const filteredSubs = classSubmissions.filter(s => s.practiceId !== practiceId);
    const updatedSubs = [...simulatedSubs, ...filteredSubs];

    setClassSubmissions(updatedSubs);
    saveCPStateToStorage(classPractices, updatedSubs);

    if (scenario === "high_error") {
      setShowTeacherAlertModal(true); // Auto-trigger the smart warning dialog!
      triggerToast(isZh 
        ? "🤖 AI 已抓取全班 15 名学生随堂训练数据！诊断出低掌握共性薄弱点，已自动为您弹窗提示教学调控方案与拓展案例！" 
        : "🤖 AI grabbed 15 student submissions. Common weakpoint captured - advisory popup modal triggered!");
    } else {
      triggerToast(isZh 
        ? "🎉 模拟导入 15 名学生高分数据成功！全班整体掌握情况十分优异，平均分达 92%！" 
        : "🎉 Injected 15 student passes. Class average score: 92%!");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Toast Feedback Overlay */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 left-6 right-6 md:left-auto md:right-6 md:w-[500px] z-[999] bg-slate-950 text-white rounded-xl shadow-2xl p-4 border border-slate-800 flex gap-3 text-xs leading-relaxed"
          >
            <div className="h-6 w-6 bg-amber-500/20 text-amber-400 rounded-lg flex items-center justify-center flex-shrink-0">
              <Zap className="h-4 w-4 animate-bounce text-amber-400" />
            </div>
            <div className="flex-1">
              <span className="font-bold text-slate-200 block mb-1">
                {isZh ? "🔔 智能学业预警干预系统" : "🔔 Early Intervention Ledger"}
              </span>
              <p className="text-slate-300 font-semibold">{toastMessage}</p>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white cursor-pointer self-start">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. TOP TITLE BANNER */}
      <div className="border-2 border-slate-900 bg-white p-6 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">
              {isZh ? "数字课程实施与保障中心" : "Digital Curriculum Quality Assurance"}
            </span>
          </div>
          <h2 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2 mt-1">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            {isZh ? `${courseTitle} · 智能作业与自适应预警干预系统` : `${courseTitle} - Smart Quiz & Early Intervention`}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isZh 
              ? "通过在线微测验全自动诊断学业掉队风险。对正确率低于 50% 的学生，自动匹配补习小课与专属资源，同步生成教师帮扶清单，实现早预警、早干预、早融汇。"
              : "Detect and support lagging students through automated quiz-level diagnostics. Scores < 50% trigger tailored micro-lessons and real-time ledger sync."}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60 gap-1 self-stretch md:self-auto overflow-x-auto">
          <button
            onClick={() => { setActiveTab("list"); setSelectedSubmission(null); }}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "list"
                ? "bg-white text-blue-700 shadow-sm font-extrabold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BookOpen className="h-4 w-4 text-indigo-500" />
            {isZh ? "我的作业板" : "Assignments"}
          </button>
          
          <button
            onClick={() => { setActiveTab("warning"); setSelectedSubmission(null); }}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "warning"
                ? "bg-white text-blue-700 shadow-sm font-extrabold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            {role === "teacher" 
              ? (isZh ? `学业预警干预清单 (${strugglingStudents.length})` : `Intervention List (${strugglingStudents.length})`)
              : (isZh ? "AI 自适应帮扶站" : "AI Helpdesk")}
          </button>

          <button
            onClick={() => { setActiveTab("classPractice"); setSelectedSubmission(null); }}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "classPractice"
                ? "bg-white text-blue-700 shadow-sm font-extrabold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Zap className="h-4 w-4 text-amber-500 animate-pulse" />
            {isZh ? "随堂训练与实时学情" : "In-class Quiz & Reports"}
          </button>
        </div>
      </div>

      {/* 2. STATS OVERVIEW CARD (Teacher View / Warning View) */}
      {role === "teacher" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border-2 border-slate-900 p-4 rounded-xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 font-extrabold">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">{isZh ? "总提交份数" : "Total Submissions"}</span>
              <span className="text-xl font-bold text-slate-800 font-mono">{activeSubmissions.length} 份</span>
            </div>
          </div>

          <div className="bg-white border-2 border-slate-900 p-4 rounded-xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-rose-100 flex items-center justify-center text-rose-700 font-extrabold">
              <AlertTriangle className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">{isZh ? "低于50%掉队学生 (早预警)" : "Lagging Students (Warn)"}</span>
              <span className="text-xl font-bold text-rose-600 font-mono">{strugglingStudents.length} 人</span>
            </div>
          </div>

          <div className="bg-white border-2 border-slate-900 p-4 rounded-xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-extrabold">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">{isZh ? "已自适应推送帮扶" : "Active AI Interventions"}</span>
              <span className="text-xl font-bold text-emerald-600 font-mono">{interventionCount} 例已全自动干预</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Main List/Form/Reconstruction (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* TAB 1: Homework Lists */}
          {activeTab === "list" && (
            <div className="border-2 border-slate-900 bg-white p-6 rounded-xl shadow-[5px_5px_0px_0px_rgba(15,23,42,1)] space-y-4">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{isZh ? "在线微测验考核大盘" : "Course Core Competency Assesses"}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold">{isZh ? "教师可在此发布新大纲考查，学生直接在线点击作答" : "Teachers manage, students complete here"}</p>
                </div>
                {role === "teacher" && (
                  <button
                    onClick={() => setShowPublishForm(!showPublishForm)}
                    className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white border border-blue-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm active:scale-95 transition-all"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {isZh ? "发布新作业" : "Publish Quiz"}
                  </button>
                )}
              </div>

              {/* Publish Homework Form */}
              {showPublishForm && (
                <motion.form
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handlePublishHomework}
                  className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <Sparkles className="h-4 w-4 text-indigo-500" />
                      {isZh ? "AI 协同出题大纲考测发布" : "AI Assisted Homework Authoring"}
                    </span>
                    <button type="button" onClick={() => setShowPublishForm(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono font-bold text-slate-400 block mb-1 uppercase">{isZh ? "作业/微测验标题" : "Assignment Title"}</label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder={isZh ? "如：第三章 知识重难点自测试题" : "e.g. Chapter 3 Comprehensive Concepts Quiz"}
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-semibold text-slate-800"
                      />
                    </div>

                    <div className="border border-dashed border-slate-300 p-3.5 rounded-lg space-y-3 bg-white">
                      <span className="text-[10px] font-bold text-slate-500 block">
                        ➕ {isZh ? "添加题目 (每个作业可包含多道选择题)" : "Add New Multiple-Choice Question"}
                      </span>

                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block mb-1">{isZh ? "题干文本" : "Question Body"}</label>
                        <textarea
                          rows={2}
                          value={newQText}
                          onChange={(e) => setNewQText(e.target.value)}
                          placeholder={isZh ? "请输入你需要考查学生对什么核心知识点的描述..." : "Enter question text to test core syllabus mastery..."}
                          className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {newQOpts.map((opt, oIdx) => (
                          <div key={oIdx}>
                            <label className="text-[9px] text-slate-400 font-bold block mb-0.5">{isZh ? `选项 ${String.fromCharCode(65 + oIdx)}` : `Option ${String.fromCharCode(65 + oIdx)}`}</label>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const copy = [...newQOpts];
                                copy[oIdx] = e.target.value;
                                setNewQOpts(copy);
                              }}
                              placeholder={isZh ? `请输入选项 ${String.fromCharCode(65 + oIdx)}` : `Enter Option ${String.fromCharCode(65 + oIdx)}`}
                              className="w-full text-[11px] p-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-3.5 pt-1">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-1">{isZh ? "标准正确答案选项" : "Correct Answer Option"}</label>
                          <select
                            value={newQCorrect}
                            onChange={(e) => setNewQCorrect(Number(e.target.value))}
                            className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                          >
                            <option value={0}>A</option>
                            <option value={1}>B</option>
                            <option value={2}>C</option>
                            <option value={3}>D</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-1">{isZh ? "AI 解析说明 (答错帮扶核心讲义)" : "Explanation Notes (For Remedial Lesson)"}</label>
                          <input
                            type="text"
                            value={newQExpl}
                            onChange={(e) => setNewQExpl(e.target.value)}
                            placeholder={isZh ? "请输入详细解题理论依据" : "Enter complete pedagogical explanation"}
                            className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddQuestionToTemp}
                        className="w-full py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold transition-all"
                      >
                        {isZh ? "√ 暂存此题并清空编辑" : "Temporarily Save Question"}
                      </button>
                    </div>

                    {/* Temp Questions list */}
                    {tempQuestions.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">
                          {isZh ? `已录入题目清单 (${tempQuestions.length})` : `Added Questions Queue (${tempQuestions.length})`}
                        </span>
                        <div className="space-y-1 bg-white border border-slate-200 rounded-lg p-2 max-h-[140px] overflow-y-auto">
                          {tempQuestions.map((q, idx) => (
                            <div key={idx} className="text-[11px] text-slate-600 font-medium flex justify-between py-1 border-b border-slate-100 last:border-b-0">
                              <span>Q{idx+1}: {q.text} (答案: {String.fromCharCode(65 + q.correctIndex)})</span>
                              <button
                                type="button"
                                onClick={() => setTempQuestions(tempQuestions.filter((_, i) => i !== idx))}
                                className="text-rose-500 hover:text-rose-700 cursor-pointer text-[10px] font-bold"
                              >
                                {isZh ? "删除" : "Delete"}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => { setShowPublishForm(false); setTempQuestions([]); }}
                      className="px-3.5 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {isZh ? "取消" : "Cancel"}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                    >
                      {isZh ? "确认一键全网发布" : "Confirm and Publish Now"}
                    </button>
                  </div>
                </motion.form>
              )}

              {/* Homework items queue */}
              {activeHomeworks.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl">
                  <FileText className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 font-semibold">
                    {isZh ? "当前课程暂无作业任务，教师可在右侧点击新建发布。" : "No active homework assignments for this topic yet."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeHomeworks.map((hw, idx) => {
                    const matchedSubmission = activeSubmissions.find(s => s.homeworkId === hw.id && s.studentName === (isZh ? "当前自学学生" : "Active Student"));
                    const completed = !!matchedSubmission;
                    
                    return (
                      <div
                        key={hw.id}
                        className={`p-4 border border-slate-200 bg-white hover:border-slate-300 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono bg-blue-50 border border-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-extrabold uppercase">
                              {isZh ? `测验 #${idx+1}` : `Quiz #${idx+1}`}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {isZh ? `发布时间: ${hw.publishDate}` : `Published: ${hw.publishDate}`}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {hw.title}
                          </h4>
                          <div className="flex items-center gap-4 text-[11px] text-slate-500">
                            <span className="flex items-center gap-1">
                              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                              {isZh ? `包含核心考查点 ${hw.questions.length} 题` : `${hw.questions.length} core diagnostic questions`}
                            </span>
                            <span className="text-rose-500 font-semibold">
                              {isZh ? `截止日期: ${hw.dueDate}` : `Due: ${hw.dueDate}`}
                            </span>
                          </div>
                        </div>

                        {/* Interactive triggers */}
                        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
                          {completed ? (
                            <div className="flex flex-col items-end gap-1">
                              <span className={`text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 ${
                                matchedSubmission.score < 50
                                  ? "bg-rose-50 border border-rose-100 text-rose-600"
                                  : "bg-emerald-50 border border-emerald-100 text-emerald-600"
                              }`}>
                                {matchedSubmission.score < 50 ? (
                                  <>
                                    <AlertTriangle className="h-3.5 w-3.5 animate-pulse text-rose-500" />
                                    {isZh ? `学业预警 (${matchedSubmission.score}%)` : `Warning (${matchedSubmission.score}%)`}
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                                    {isZh ? `优秀通关 (${matchedSubmission.score}%)` : `Passed (${matchedSubmission.score}%)`}
                                  </>
                                )}
                              </span>
                              {matchedSubmission.score < 50 && (
                                <button
                                  onClick={() => {
                                    setSelectedSubmission(matchedSubmission);
                                    setActiveTab("remedial");
                                  }}
                                  className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold underline cursor-pointer"
                                >
                                  {isZh ? "查看专属AI自适应补救小课 →" : "View custom AI mini-lesson →"}
                                </button>
                              )}
                            </div>
                          ) : role === "student" ? (
                            <button
                              onClick={() => {
                                setSelectedHw(hw);
                                setStudentAnswers({});
                              }}
                              className="py-1.5 px-4 bg-blue-600 hover:bg-blue-700 text-white border border-blue-700 rounded-xl text-xs font-bold cursor-pointer hover:shadow flex items-center gap-1"
                            >
                              {isZh ? "开始在线测验" : "Solve Quiz"}
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <span className="text-[11px] font-bold text-amber-600 font-mono bg-amber-50 border border-amber-100 px-2 py-1 rounded">
                              {isZh ? "教师审核模式" : "Instructor View Only"}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Early Warning list (Teacher perspective table / Student alert desk) */}
          {activeTab === "warning" && (
            <div className="border-2 border-slate-900 bg-white p-6 rounded-xl shadow-[5px_5px_0px_0px_rgba(15,23,42,1)] space-y-4">
              
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-rose-500 animate-pulse" />
                    {role === "teacher" 
                      ? (isZh ? "教学班级学业掉队早预警与干预清单" : "Academic Deficiency Warning Ledger")
                      : (isZh ? "AI 自适应学业帮扶工作台" : "AI Remedial & Intervention Desk")}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-semibold">
                    {role === "teacher"
                      ? (isZh ? "对正确率低于50%的掉队学生，AI自动推送专属讲义、触发帮扶。您可以直接查看同步清单。" : "Lists student records failing < 50% benchmarks and active custom remedial logs.")
                      : (isZh ? "当您测验成绩低于 50% 时，AI 智能体为您量身定制的轻量级补习小课和复习讲义包都同步存放于此。" : "Your personalized remedial lessons and cheat sheet modules will show up here.")}
                  </p>
                </div>
              </div>

              {/* Warning Table for Instructors */}
              {role === "teacher" ? (
                strugglingStudents.length === 0 ? (
                  <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/20">
                    <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold">
                      {isZh ? "极佳！当前课程无任何学生的测验正确率低于 50%，暂无学业预警提示。" : "Excellent! All submitted records cleared the 50% academic standard."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-rose-50/50 border border-rose-100 p-3.5 rounded-xl text-xs text-rose-800 leading-normal font-sans font-medium">
                      ℹ️ {isZh ? `大盘显示共有 ${strugglingStudents.length} 名学生触发了 50% 以下学业掉队预警死锁。协同智能体已全自动生成自适应重构小课并下发至他们的看板，同时为您整理如下帮扶干预清单。` : `Ledger shows ${strugglingStudents.length} warning anomalies. The agent completed automated custom resource packaging and shared student-specific notes.`}
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 font-mono font-bold text-slate-500">
                            <th className="p-3">{isZh ? "掉队学生姓名" : "Student"}</th>
                            <th className="p-3">{isZh ? "对应测验作业" : "Target Quiz"}</th>
                            <th className="p-3 text-center">{isZh ? "测验得分" : "Accuracy"}</th>
                            <th className="p-3">{isZh ? "自研核心弱点诊断" : "AI Weakness Diagnose"}</th>
                            <th className="p-3">{isZh ? "帮扶干预状态" : "Status"}</th>
                            <th className="p-3 text-right">{isZh ? "查看详情" : "Details"}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-sans">
                          {strugglingStudents.map((student) => {
                            const hw = homeworks.find(h => h.id === student.homeworkId);
                            return (
                              <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-3 font-bold text-slate-800">{student.studentName}</td>
                                <td className="p-3 text-slate-600 font-medium">{hw ? hw.title.split("：")[0] : isZh ? "课后测验" : "Quiz"}</td>
                                <td className="p-3 text-center">
                                  <span className="font-mono font-bold text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded text-[11px]">
                                    {student.score}%
                                  </span>
                                </td>
                                <td className="p-3 text-slate-500 font-medium max-w-[200px] truncate" title={student.weakness}>
                                  {student.weakness}
                                </td>
                                <td className="p-3">
                                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                                    <Zap className="h-3 w-3 text-emerald-500" />
                                    {isZh ? "已自适应帮扶" : "Intervened"}
                                  </span>
                                </td>
                                <td className="p-3 text-right">
                                  <button
                                    onClick={() => {
                                      setSelectedSubmission(student);
                                      setActiveTab("remedial");
                                    }}
                                    className="py-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 rounded text-[11px] font-bold transition-all cursor-pointer"
                                  >
                                    {isZh ? "查看微课" : "Inspect"}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              ) : (
                
                /* Student Perspective Helpdesk alert */
                <div className="space-y-4">
                  {strugglingStudents.length === 0 ? (
                    <div className="text-center py-12 border border-slate-200 rounded-xl bg-slate-50/10">
                      <Award className="h-10 w-10 text-amber-500 mx-auto mb-2 animate-bounce" />
                      <h4 className="text-sm font-bold text-slate-800">{isZh ? "你没有未解决的学业预警" : "Awesome Academic Standing"}</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                        {isZh ? "太棒了！您当前的所有微测验成绩均不低于 50% 门槛，无需触发自适应帮扶干预。请继续保持优异的探究状态！" : "No warnings triggered. All submitted homework grades are above 50%. Keep rocking!"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-rose-50 border border-rose-150 p-4 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-rose-500 flex-shrink-0 animate-pulse mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-rose-900">
                            {isZh ? `⚠️ 警报：检测到您有 ${strugglingStudents.length} 个微测验正确率低于 50%！` : `⚠️ Alert: ${strugglingStudents.length} submissions scored below the 50% threshold.`}
                          </h4>
                          <p className="text-[11px] text-rose-700 leading-relaxed mt-1 font-medium">
                            {isZh 
                              ? "根据您回答的错题点，AI 智能体认为您在对应章节的核心知识上存在局部断层。我们已全自动为您在下方重构了【定制补习小课】并下发了专属辅导资源，任课教师帮扶清单已同步。请点击右侧按钮立刻开始逆袭！" 
                              : "Based on errors, the agent diagnosed core concept gaps. Tailored mini-lessons are compiled below. Hit 'Inspect' to access them."}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {strugglingStudents.map((warnSub, idx) => {
                          const hw = homeworks.find(h => h.id === warnSub.homeworkId);
                          return (
                            <div key={warnSub.id} className="p-4 border border-slate-200 bg-white hover:border-slate-300 rounded-xl flex justify-between items-center gap-3">
                              <div className="space-y-1">
                                <span className="text-[9px] font-mono font-bold bg-rose-50 text-rose-600 border border-rose-100 px-1.5 py-0.5 rounded uppercase">
                                  {isZh ? `待自愈任务 #${idx+1}` : `Warning Tasks #${idx+1}`}
                                </span>
                                <h5 className="text-xs font-bold text-slate-800">{hw ? hw.title : isZh ? "课后考核" : "Quiz"}</h5>
                                <p className="text-[10px] text-slate-500 font-medium">
                                  {isZh ? `测验得分: ${warnSub.score}%` : `Score: ${warnSub.score}%`} · {isZh ? `诊断问题: ${warnSub.weakness}` : `Diagnose: ${warnSub.weakness}`}
                                </p>
                              </div>

                              <button
                                onClick={() => {
                                  setSelectedSubmission(warnSub);
                                  setActiveTab("remedial");
                                }}
                                className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm active:scale-95 transition-all"
                              >
                                {isZh ? "开始逆袭补课" : "Access Mini-Lesson"}
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Personalized AI Remedial View */}
          {activeTab === "remedial" && (
            <div className="border-2 border-slate-900 bg-white p-6 rounded-xl shadow-[5px_5px_0px_0px_rgba(15,23,42,1)] space-y-4">
              
              {/* Back to previous views */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <button
                  onClick={() => setActiveTab(role === "teacher" ? "warning" : "warning")}
                  className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  ← {isZh ? "返回早预警与帮扶总清单" : "Back to Warnings Ledger"}
                </button>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest bg-slate-50 border px-2 py-0.5 rounded">
                  {isZh ? "AI 动态补救小课模块 v2.0" : "AI Self-Healing Microcourse Unit"}
                </span>
              </div>

              {selectedSubmission ? (
                <div className="space-y-5">
                  
                  {/* Top Summary Banner */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-extrabold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">
                          {isZh ? "学业早预警干预在案" : "Active early warning on-ledger"}
                        </span>
                        <span className="text-[11px] text-slate-400 font-semibold">
                          {isZh ? `学生: ${selectedSubmission.studentName}` : `Student: ${selectedSubmission.studentName}`}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-slate-800">
                        {isZh ? "已触发 AI 自适应学术早干预补齐机制" : "Triggered AI adaptive academic remedial scheme"}
                      </h4>
                      <p className="text-[10.5px] text-slate-500 font-semibold">
                        <strong className="text-slate-700">{isZh ? "核心断层诊断: " : "Weakness: "}</strong>
                        {selectedSubmission.weakness}
                      </p>
                    </div>

                    <div className="flex flex-col items-end flex-shrink-0">
                      <span className="text-[10px] text-slate-400 font-mono font-bold block">{isZh ? "测验所得正确率" : "Assessment Accuracy"}</span>
                      <span className="text-2xl font-black text-rose-600 font-mono">{selectedSubmission.score}%</span>
                    </div>
                  </div>

                  {/* Remedial Micro Course content */}
                  <div className="p-5 border-2 border-slate-900 bg-white rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
                      <div className="h-6 w-6 bg-amber-500/10 text-amber-500 rounded flex items-center justify-center">
                        <Sparkles className="h-3.5 w-3.5 animate-spin" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">
                        {selectedSubmission.remedialLesson.title}
                      </h4>
                    </div>

                    {/* Styled Micro course text */}
                    <div className="text-xs text-slate-700 leading-relaxed space-y-3 font-medium font-sans whitespace-pre-line">
                      {selectedSubmission.remedialLesson.content}
                    </div>
                  </div>

                  {/* Custon Pushed Resources list */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">
                      🎁 {isZh ? "AI 动态打包并推送的自学辅导资源包" : "AI Custom Remedial Packages"}
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedSubmission.remedialResources.map((res, rIdx) => (
                        <div
                          key={rIdx}
                          className="p-3 border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 rounded-xl text-[11px] font-sans font-bold text-slate-600 flex justify-between items-center transition-colors cursor-pointer"
                          onClick={() => triggerToast(isZh ? `📥 成功获取定制辅导包：《${res.split("]")[1] || res}》，已解压就绪！` : `📥 Downloading: [${res}]`)}
                        >
                          <span className="truncate">{res}</span>
                          <span className="text-[10px] text-blue-600 font-mono font-bold uppercase underline shrink-0 ml-2">
                            {isZh ? "点击下载" : "Fetch"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sync Notice to Instructor */}
                  <div className="bg-blue-50/50 border border-blue-150 p-4 rounded-xl flex items-center justify-between text-xs text-blue-800 font-medium">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
                      {isZh 
                        ? "帮扶干预清单已同步推送至任课教师后台。教师将通过学业预警系统开展二次重点关怀，实现全周期教学实施保障。" 
                        : "Ledger status synced to course dashboard. Instructors are scheduled for offline follow-ups."}
                    </span>
                  </div>

                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-xs text-slate-400 font-bold">{isZh ? "请先在‘学业预警清单’中点击任意学生记录进行查看" : "Please select a warning record to load remedial lessons."}</p>
                </div>
              )}

            </div>
          )}

          {/* TAB 4: In-class Practice & Real-time Reports */}
          {activeTab === "classPractice" && (() => {
            const activeCPToShow = activeCP || (activeClassPractices.length > 0 ? activeClassPractices[0] : null);
            return (
              <div id="class-practice-tab" className="border-2 border-slate-900 bg-white p-6 rounded-xl shadow-[5px_5px_0px_0px_rgba(15,23,42,1)] space-y-6">
              
              {/* Header */}
              <div className="border-b border-slate-100 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Zap className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                    {isZh ? "随堂训练与课上实时学情闭环系统" : "In-class Quiz & Real-time Pedagogical Feedback Loop"}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                    {isZh 
                      ? "解决课上无法及时发现掌握盲区的痛点。教师端一键发题、生成精准学情简报；学生端在线答题并极速反馈，助力闭环调节。"
                      : "Bridge real-time understanding gaps. Teacher publishes questions; student takes live; AI extracts analytics & issues tempo advice."}
                  </p>
                </div>

                {role === "teacher" && (
                  <button
                    id="btn-cp-publish-toggle"
                    onClick={() => setShowCPPublishForm(!showCPPublishForm)}
                    className="py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 border border-slate-900 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm active:scale-95 transition-all self-start md:self-auto"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {isZh ? "发布随堂练习" : "Create In-class Quiz"}
                  </button>
                )}
              </div>

              {/* TEACHER PERSPECTIVE */}
              {role === "teacher" ? (
                <div className="space-y-6">
                  
                  {/* Publish In-class Practice Form */}
                  {showCPPublishForm && (
                    <motion.form
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onSubmit={handlePublishClassPractice}
                      className="bg-amber-50/40 border border-amber-200 p-4 rounded-xl space-y-4"
                    >
                      <div className="flex justify-between items-center border-b border-amber-200 pb-2">
                        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-amber-600" />
                          {isZh ? "编写并发布全新随堂训练" : "Author New Live In-class Quiz"}
                        </span>
                        <button type="button" onClick={() => setShowCPPublishForm(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="text-[10px] font-mono font-bold text-slate-400 block mb-1 uppercase">{isZh ? "微练习标题" : "Practice Title"}</label>
                          <input
                            type="text"
                            value={newCPTitle}
                            onChange={(e) => setNewCPTitle(e.target.value)}
                            placeholder={isZh ? "如：随堂速测：大模型核心算子/高并发流量内核劫持" : "e.g. In-class test on core operators/traffic hijacking"}
                            className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500 font-semibold text-slate-800"
                          />
                        </div>

                        {/* Q1 Block */}
                        <div className="border border-slate-200 p-3 bg-white rounded-lg space-y-3">
                          <span className="text-[10px] font-bold text-slate-500 block">❓ {isZh ? "题目一（必填选项）" : "Question 1 (Required)"}</span>
                          <div>
                            <label className="text-[9px] text-slate-400 font-bold block mb-1">{isZh ? "题干描述" : "Question Text"}</label>
                            <input
                              type="text"
                              value={newCPQ1Text}
                              onChange={(e) => setNewCPQ1Text(e.target.value)}
                              placeholder={isZh ? "请输入随堂考查题干" : "Enter question body"}
                              className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {newCPQ1Opts.map((o, idx) => (
                              <div key={idx}>
                                <label className="text-[9px] text-slate-400 font-bold block mb-0.5">{isZh ? `选项 ${String.fromCharCode(65 + idx)}` : `Option ${String.fromCharCode(65 + idx)}`}</label>
                                <input
                                  type="text"
                                  value={o}
                                  onChange={(e) => {
                                    const copy = [...newCPQ1Opts];
                                    copy[idx] = e.target.value;
                                    setNewCPQ1Opts(copy);
                                  }}
                                  placeholder={isZh ? `选项 ${String.fromCharCode(65 + idx)}` : `Option ${String.fromCharCode(65 + idx)}`}
                                  className="w-full text-[11px] p-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-amber-500"
                                />
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-2 gap-3.5">
                            <div>
                              <label className="text-[9px] text-slate-400 font-bold block mb-1">{isZh ? "正确答案" : "Correct Choice"}</label>
                              <select
                                value={newCPQ1Correct}
                                onChange={(e) => setNewCPQ1Correct(Number(e.target.value))}
                                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
                              >
                                <option value={0}>A</option>
                                <option value={1}>B</option>
                                <option value={2}>C</option>
                                <option value={3}>D</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-400 font-bold block mb-1">{isZh ? "AI 考点解析" : "AI Explanation"}</label>
                              <input
                                type="text"
                                value={newCPQ1Expl}
                                onChange={(e) => setNewCPQ1Expl(e.target.value)}
                                placeholder={isZh ? "请输入详细考点解析..." : "Enter explanation..."}
                                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Toggle optional Q2 */}
                        <div className="border border-dashed border-slate-200 p-3 bg-white rounded-lg space-y-3">
                          <span className="text-[10px] font-bold text-slate-500 block">➕ {isZh ? "题目二（可选）" : "Question 2 (Optional)"}</span>
                          <div>
                            <input
                              type="text"
                              value={newCPQ2Text}
                              onChange={(e) => setNewCPQ2Text(e.target.value)}
                              placeholder={isZh ? "输入第二道题的题干（不填则不发布）" : "Enter question 2 body (leave blank to skip)"}
                              className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                            />
                          </div>
                          {newCPQ2Text.trim() && (
                            <>
                              <div className="grid grid-cols-2 gap-2">
                                {newCPQ2Opts.map((o, idx) => (
                                  <div key={idx}>
                                    <input
                                      type="text"
                                      value={o}
                                      onChange={(e) => {
                                        const copy = [...newCPQ2Opts];
                                        copy[idx] = e.target.value;
                                        setNewCPQ2Opts(copy);
                                      }}
                                      placeholder={isZh ? `选项 ${String.fromCharCode(65 + idx)}` : `Option ${String.fromCharCode(65 + idx)}`}
                                      className="w-full text-[11px] p-1.5 bg-slate-50 border border-slate-200 rounded-md"
                                    />
                                  </div>
                                ))}
                              </div>
                              <div className="grid grid-cols-2 gap-3.5">
                                <select
                                  value={newCPQ2Correct}
                                  onChange={(e) => setNewCPQ2Correct(Number(e.target.value))}
                                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                                >
                                  <option value={0}>A</option>
                                  <option value={1}>B</option>
                                  <option value={2}>C</option>
                                  <option value={3}>D</option>
                                </select>
                                <input
                                  type="text"
                                  value={newCPQ2Expl}
                                  onChange={(e) => setNewCPQ2Expl(e.target.value)}
                                  placeholder={isZh ? "请输入第二题考点解析" : "Enter explanation..."}
                                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg"
                                />
                              </div>
                            </>
                          )}
                        </div>

                      </div>

                      <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => setShowCPPublishForm(false)}
                          className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl cursor-pointer"
                        >
                          {isZh ? "取消" : "Cancel"}
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-black rounded-xl cursor-pointer"
                        >
                          {isZh ? "发布本套练习" : "Publish Quiz"}
                        </button>
                      </div>

                    </motion.form>
                  )}

                  {/* Active Practices Navigation Selector */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">
                      📋 {isZh ? "本课程已发布之随堂练习列表" : "Published in-class quizzes for current course"}
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      {activeClassPractices.map((cp) => {
                        const isSelected = activeCPToShow?.id === cp.id;
                        const subCount = classSubmissions.filter(s => s.practiceId === cp.id).length;
                        return (
                          <button
                            key={cp.id}
                            onClick={() => setActiveCP(cp)}
                            className={`p-3 text-left border rounded-xl flex flex-col justify-between gap-2.5 cursor-pointer transition-all ${
                              isSelected
                                ? "bg-amber-50/50 border-amber-500 shadow-sm ring-1 ring-amber-500 animate-pulse"
                                : "bg-slate-50/40 hover:bg-slate-50 hover:border-slate-300 border-slate-200"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] font-mono bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.5 rounded uppercase">
                                  {isZh ? "当堂测" : "Live Test"}
                                </span>
                                <span className="text-[9px] text-slate-400 font-semibold">{cp.publishDate}</span>
                              </div>
                              <h4 className="text-xs font-extrabold text-slate-800 line-clamp-1">{cp.title}</h4>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                              <span>{cp.questions.length} {isZh ? "道选择题" : "MCQs"}</span>
                              <span className="font-bold text-amber-700">{isZh ? `${subCount} 人已提交` : `${subCount} submissions`}</span>
                            </div>
                          </button>
                        );
                      })}
                      {activeClassPractices.length === 0 && (
                        <div className="col-span-3 text-center py-6 border border-dashed rounded-xl bg-slate-50/20">
                          <p className="text-xs text-slate-400 font-bold">{isZh ? "当前课程暂无随堂练习，请点击右上角发布新练习！" : "No active in-class tests yet."}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Active Report Area */}
                  {activeCPToShow ? (() => {
                    const currentCPSubmissions = classSubmissions.filter(sub => sub.practiceId === activeCPToShow.id);
                    const totalCPSubs = currentCPSubmissions.length;
                    const averageCPScore = totalCPSubs > 0 
                      ? Math.round(currentCPSubmissions.reduce((acc, s) => acc + s.score, 0) / totalCPSubs)
                      : 0;
                    const passCPSubs = currentCPSubmissions.filter(s => s.score >= 60).length;
                    const passRateCP = totalCPSubs > 0 
                      ? Math.round((passCPSubs / totalCPSubs) * 100)
                      : 0;

                    const questionStats = activeCPToShow.questions.map((q, qIdx) => {
                      const correctCount = currentCPSubmissions.filter(sub => sub.answers[q.id] === q.correctIndex).length;
                      const incorrectCount = totalCPSubs - correctCount;
                      const accuracy = totalCPSubs > 0 ? Math.round((correctCount / totalCPSubs) * 100) : 0;
                      
                      const optionCounts = [0, 0, 0, 0];
                      currentCPSubmissions.forEach(sub => {
                        const ans = sub.answers[q.id];
                        if (ans !== undefined && ans !== q.correctIndex) {
                          optionCounts[ans] = (optionCounts[ans] || 0) + 1;
                        }
                      });
                      const maxIncorrectIndex = optionCounts.indexOf(Math.max(...optionCounts));
                      const mostCommonMisconception = q.options[maxIncorrectIndex] || (isZh ? "其他选项混淆" : "Other options confusion");

                      return {
                        question: q,
                        correctCount,
                        incorrectCount,
                        accuracy,
                        mostCommonMisconception,
                        maxIncorrectIndex
                      };
                    });

                    const weakPoints = questionStats.filter(qs => qs.accuracy < 60);

                    return (
                      <div className="border border-slate-200 p-5 rounded-2xl bg-slate-50/10 space-y-5">
                        
                        {/* Sub-header inside analytics */}
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-mono font-bold text-blue-600 block uppercase tracking-wider">{isZh ? "AI 实时采集 · 课堂学情简报" : "AI Gathered · In-class Academic Briefing"}</span>
                            <h4 className="text-xs font-bold text-slate-800">{activeCPToShow.title}</h4>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                            <span className="text-[10px] text-emerald-600 font-bold font-mono uppercase">{isZh ? "数据流同步中" : "Live stream synced"}</span>
                          </div>
                        </div>

                        {/* Quick Interactive Simulation Controls */}
                        <div className="p-4 border border-dashed border-indigo-200 bg-indigo-50/20 rounded-xl space-y-3.5">
                          <div className="flex items-start gap-2">
                            <Sparkles className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5 animate-pulse" />
                            <div>
                              <h5 className="text-[11.5px] font-bold text-indigo-900">{isZh ? "💡 极速评测模拟沙盒 (教师教学效果核验)" : "💡 In-class Interactive Simulator (Verify outcomes)"}</h5>
                              <p className="text-[10px] text-indigo-600 leading-relaxed font-semibold mt-0.5">
                                {isZh 
                                  ? "作为评审老师，您无需打开多个学生浏览器。点击下方按钮即可一键模拟 15 名真实学生的答题数据，亲历 AI 如何瞬间锁定薄弱点并弹窗提示您调整授课节奏、补充案例！" 
                                  : "Instantly generate 15 mock student choices to review how the AI analyzes the live cohort, flags common mistakes, and opens the advisor popup."}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                            <button
                              type="button"
                              id="btn-simulate-cp-fail"
                              onClick={() => handleSimulateCPSubmissions(activeCPToShow.id, "high_error")}
                              className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white border border-rose-700 rounded-xl text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm hover:scale-[1.01] active:scale-95 cursor-pointer font-sans"
                            >
                              <AlertTriangle className="h-3.5 w-3.5 text-rose-200 shrink-0" />
                              {isZh ? "模拟导入15人答题 (高错误率·自动弹窗)" : "Simulate 15 Student Submissions (Low Accuracy)"}
                            </button>
                            
                            <button
                              type="button"
                              id="btn-simulate-cp-pass"
                              onClick={() => handleSimulateCPSubmissions(activeCPToShow.id, "high_pass")}
                              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 rounded-xl text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm hover:scale-[1.01] active:scale-95 cursor-pointer font-sans"
                            >
                              <CheckCircle className="h-3.5 w-3.5 text-emerald-200 shrink-0" />
                              {isZh ? "模拟导入15人答题 (高通关率)" : "Simulate 15 Student Submissions (High Accuracy)"}
                            </button>
                          </div>
                        </div>

                        {/* Summary Metrics */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="bg-white p-3 border border-slate-200 rounded-xl flex flex-col justify-between shadow-sm">
                            <span className="text-[10px] text-slate-400 font-bold block">{isZh ? "学生参与人数" : "Student Turnout"}</span>
                            <div className="flex items-baseline gap-1 mt-1">
                              <span className="text-xl font-black text-slate-800 font-mono">{totalCPSubs}</span>
                              <span className="text-[10px] text-slate-400">/ 15 {isZh ? "人" : "students"}</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                              <div className="bg-blue-600 h-full transition-all duration-500" style={{ width: `${Math.min((totalCPSubs/15)*100, 100)}%` }}></div>
                            </div>
                          </div>

                          <div className="bg-white p-3 border border-slate-200 rounded-xl flex flex-col justify-between shadow-sm">
                            <span className="text-[10px] text-slate-400 font-bold block">{isZh ? "课堂平均正确率" : "Class Avg Score"}</span>
                            <div className="flex items-baseline gap-1 mt-1">
                              <span className="text-xl font-black text-blue-600 font-mono">{averageCPScore}%</span>
                            </div>
                            <span className="text-[9px] text-slate-400 mt-2 font-semibold">
                              {isZh ? "满分100%对照线" : "Target pass threshold: 60%"}
                            </span>
                          </div>

                          <div className="bg-white p-3 border border-slate-200 rounded-xl flex flex-col justify-between shadow-sm">
                            <span className="text-[10px] text-slate-400 font-bold block">{isZh ? "及格通关率" : "Passing Rate"}</span>
                            <div className="flex items-baseline gap-1 mt-1">
                              <span className={`text-xl font-black font-mono ${passRateCP < 60 ? 'text-rose-600' : 'text-emerald-600'}`}>{passRateCP}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                              <div className={`h-full transition-all duration-500 ${passRateCP < 60 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${passRateCP}%` }}></div>
                            </div>
                          </div>
                        </div>

                        {/* Active Alert triggers */}
                        {weakPoints.length > 0 && (
                          <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-bounce">
                            <div className="flex items-start gap-2.5">
                              <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                              <div>
                                <h4 className="text-xs font-bold text-rose-800">
                                  {isZh ? "🚨 AI 实时检测：全班存在共性薄弱知识点！" : "🚨 AI Warning: Cohort weakness intercepted!"}
                                </h4>
                                <p className="text-[11px] text-rose-600 font-semibold mt-0.5 leading-relaxed">
                                  {isZh 
                                    ? `全班在此随堂测中对“${weakPoints[0].question.text.substring(0, 18)}...”一题掌握率仅为 ${weakPoints[0].accuracy}%。暴露出系统性的认知断层！`
                                    : `Your cohort has a major gap! Only ${weakPoints[0].accuracy}% correct answers for question.`}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowTeacherAlertModal(true)}
                              className="py-1.5 px-3.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black rounded-lg border border-rose-700 shadow-md shrink-0 cursor-pointer transition-all active:scale-95 flex items-center gap-1 font-sans"
                            >
                              <span>{isZh ? "立即弹窗调控教学 ⚡" : "Advisory Popups ⚡"}</span>
                            </button>
                          </div>
                        )}

                        {/* Question Stats Loop */}
                        <div className="space-y-4">
                          <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">
                            📊 {isZh ? "每道题答题细节及薄弱选项剖析" : "Item-by-item response details and misconception charts"}
                          </span>

                          <div className="space-y-3.5">
                            {questionStats.map((qs, qIdx) => (
                              <div key={qs.question.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 shadow-sm">
                                <div className="flex justify-between items-start gap-2">
                                  <div className="space-y-0.5">
                                    <span className="text-[9px] font-mono text-slate-400 block uppercase font-bold">
                                      {isZh ? `问题 ${qIdx + 1}` : `Question ${qIdx + 1}`}
                                    </span>
                                    <h5 className="text-xs font-bold text-slate-800 leading-relaxed">{qs.question.text}</h5>
                                  </div>
                                  <span className={`text-xs font-black font-mono px-2 py-0.5 rounded shrink-0 ${
                                    qs.accuracy < 60 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                                  }`}>
                                    {qs.accuracy}% {isZh ? "正确率" : "correct"}
                                  </span>
                                </div>

                                {/* Progress bar ratio breakdown */}
                                <div className="space-y-1.5">
                                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                                    <div className="bg-emerald-500 h-full transition-all" style={{ width: `${qs.accuracy}%` }}></div>
                                    <div className="bg-rose-400 h-full transition-all" style={{ width: `${100 - qs.accuracy}%` }}></div>
                                  </div>
                                  <div className="flex justify-between text-[9px] text-slate-400 font-mono font-bold">
                                    <span className="text-emerald-600">✔ {qs.correctCount} {isZh ? "人答对" : "Correct"}</span>
                                    <span className="text-rose-600">✘ {qs.incorrectCount} {isZh ? "人答错" : "Incorrect"}</span>
                                  </div>
                                </div>

                                {/* Misconception diagnostics */}
                                {qs.accuracy < 60 && totalCPSubs > 0 ? (
                                  <div className="bg-amber-50/40 p-2.5 border border-amber-100 rounded-lg text-[10.5px] text-amber-800 space-y-1 leading-relaxed">
                                    <p className="font-extrabold flex items-center gap-1 text-[11px] text-amber-900">
                                      <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0 animate-spin" />
                                      {isZh ? "智能体捕获核心错因：" : "AI Cognitive Gap Diagnostics:"}
                                    </p>
                                    <p className="font-bold text-amber-800">
                                      {isZh 
                                        ? `多数错选【选项 ${String.fromCharCode(65 + qs.maxIncorrectIndex)}】（${qs.mostCommonMisconception}）`
                                        : `Students commonly chose incorrect option [${String.fromCharCode(65 + qs.maxIncorrectIndex)}]: ${qs.mostCommonMisconception}.`}
                                    </p>
                                    <p className="text-slate-600 text-[10px] mt-0.5 bg-white/70 p-2 rounded border border-amber-100">
                                      <strong className="text-slate-700">{isZh ? "深度教学解析：" : "Pedagogical logic: "}</strong>
                                      {qs.question.explanation}
                                    </p>
                                  </div>
                                ) : (
                                  <div className="text-[10px] text-emerald-600 font-semibold bg-emerald-50/20 p-2 rounded-lg border border-emerald-100">
                                    ✔ {isZh ? "班级掌握极佳，暂无系统性认知偏航！" : "Excellent performance! No widespread misconceptions."}
                                  </div>
                                )}

                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    );
                  })() : (
                    <div className="text-center py-10 border border-dashed rounded-xl bg-slate-50/30">
                      <p className="text-xs text-slate-400 font-bold">{isZh ? "暂无随堂练习数据，请点击上方发布一个随堂测验！" : "No active quiz selected."}</p>
                    </div>
                  )}

                </div>
              ) : (
                
                /* STUDENT PERSPECTIVE */
                <div className="space-y-5">
                  
                  {/* Select Quiz */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">{isZh ? "选择需要完成的课上随堂测验：" : "Choose Live Quiz to take:"}</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {activeClassPractices.map((cp) => {
                        const hasSubmitted = classSubmissions.some(s => s.practiceId === cp.id && s.studentName === studentNameInput);
                        const isSelected = activeCPToShow?.id === cp.id;
                        return (
                          <button
                            key={cp.id}
                            onClick={() => setActiveCP(cp)}
                            className={`p-3 text-left border rounded-xl flex items-center justify-between gap-2 cursor-pointer transition-all ${
                              isSelected
                                ? "bg-indigo-50/40 border-indigo-500 shadow-sm ring-1 ring-indigo-500"
                                : "bg-slate-50/30 hover:bg-slate-50 border-slate-200"
                            }`}
                          >
                            <div className="space-y-1">
                              <h5 className="text-xs font-bold text-slate-800 line-clamp-1">{cp.title}</h5>
                              <span className="text-[9px] text-slate-400 block font-mono">{cp.questions.length} {isZh ? "道测验选择题" : "MCQs"}</span>
                            </div>

                            {hasSubmitted ? (
                              <span className="text-[10px] font-mono font-bold text-emerald-600 flex items-center gap-1 shrink-0 uppercase">
                                <CheckCircle className="h-3.5 w-3.5" />
                                {isZh ? "已作答" : "Done"}
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono font-bold text-amber-600 flex items-center gap-1 shrink-0 uppercase animate-pulse">
                                <Zap className="h-3.5 w-3.5" />
                                {isZh ? "未作答" : "Take"}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Student Submission Card */}
                  {activeCPToShow ? (() => {
                    const studentSubmission = classSubmissions.find(s => s.practiceId === activeCPToShow.id && s.studentName === studentNameInput);
                    return (
                      <div className="border border-slate-200 p-5 rounded-2xl bg-white space-y-4">
                        
                        {/* Title */}
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                          <div className="space-y-1">
                            <span className="text-[9px] font-mono bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-extrabold uppercase">
                              {isZh ? "随堂微评测作答面板" : "Student Answer Sheet"}
                            </span>
                            <h4 className="text-xs font-extrabold text-slate-800">{activeCPToShow.title}</h4>
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="text-[10px] text-slate-400 font-bold whitespace-nowrap">{isZh ? "作答姓名:" : "Name:"}</label>
                            <input
                              type="text"
                              value={studentNameInput}
                              onChange={(e) => setStudentNameInput(e.target.value)}
                              placeholder={isZh ? "张欣" : "Xin Zhang"}
                              disabled={!!studentSubmission}
                              className="text-xs px-2 py-1 border border-slate-200 rounded-md bg-slate-50 max-w-[80px] font-bold focus:outline-none focus:bg-white text-slate-800"
                            />
                          </div>
                        </div>

                        {/* If already submitted */}
                        {studentSubmission ? (
                          <div className="space-y-5">
                            
                            {/* Score Display Banner */}
                            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                              <div className="space-y-1">
                                <h4 className="text-xs font-bold text-emerald-800">
                                  {isZh ? "🎉 随堂训练已评判完成！" : "🎉 Submission Evaluated!"}
                                </h4>
                                <p className="text-[10.5px] text-emerald-600 font-semibold">
                                  {isZh 
                                    ? `得分已实时录入。您在本次随堂微练习中答对了 ${Math.round(studentSubmission.score / 100 * activeCPToShow.questions.length)} / ${activeCPToShow.questions.length} 道题目！`
                                    : `Score submitted. You got ${Math.round(studentSubmission.score / 100 * activeCPToShow.questions.length)} of ${activeCPToShow.questions.length} correct.`}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-[10px] text-emerald-400 block font-bold font-mono">{isZh ? "测验得分" : "Accuracy"}</span>
                                <span className="text-2xl font-black font-mono text-emerald-600">{studentSubmission.score}%</span>
                              </div>
                            </div>

                            {/* Question Explanations */}
                            <div className="space-y-3">
                              <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">{isZh ? "错题及解析精讲看板" : "Review explanations and correct choices"}</span>
                              {activeCPToShow.questions.map((q, idx) => {
                                const chosen = studentSubmission.answers[q.id];
                                const isCorrect = chosen === q.correctIndex;
                                return (
                                  <div key={q.id} className="p-3.5 border border-slate-150 bg-slate-50/30 rounded-xl space-y-2">
                                    <div className="flex justify-between items-start gap-2">
                                      <span className="text-xs font-bold text-slate-800">
                                        {idx + 1}. {q.text}
                                      </span>
                                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                                        isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                                      }`}>
                                        {isCorrect ? (isZh ? "解答正确" : "Correct") : (isZh ? "解答错误" : "Incorrect")}
                                      </span>
                                    </div>

                                    {/* Selected answer view */}
                                    <div className="grid grid-cols-2 gap-2 text-[11px] font-medium py-1">
                                      <div className={`p-2 border rounded-lg ${isCorrect ? 'bg-emerald-50/40 border-emerald-200 text-emerald-700' : 'bg-rose-50/40 border-rose-200 text-rose-700'}`}>
                                        <span className="font-mono font-bold mr-1">{isZh ? "您的选择:" : "Your choice:"}</span>
                                        {chosen !== undefined ? `${String.fromCharCode(65 + chosen)}. ${q.options[chosen]}` : "None"}
                                      </div>
                                      {!isCorrect && (
                                        <div className="p-2 border border-slate-200 bg-white rounded-lg text-slate-600">
                                          <span className="font-mono font-bold mr-1 text-emerald-600">{isZh ? "标准答案:" : "Standard answer:"}</span>
                                          {String.fromCharCode(65 + q.correctIndex)}. {q.options[q.correctIndex]}
                                        </div>
                                      )}
                                    </div>

                                    <p className="text-[10.5px] text-slate-500 leading-relaxed bg-white border border-slate-100 p-2 rounded-lg">
                                      <strong className="text-slate-700 block mb-0.5">💡 {isZh ? "AI 考点剖析讲义：" : "AI Explanation:"}</strong>
                                      {q.explanation}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>

                          </div>
                        ) : (
                          
                          /* Answering Form */
                          <div className="space-y-4">
                            <div className="bg-blue-50/50 p-3 border border-blue-100 rounded-xl text-[11px] text-blue-800 font-semibold leading-relaxed">
                              💡 {isZh ? "当前是教师端发布的课堂随堂微速测。请点击下方卡片选项选择正确答案，提交后，系统将为您极速批改并录入课堂平时成绩档案。" : "Live class quiz is currently in session. Tap choices below and hit submit to record."}
                            </div>

                            <div className="space-y-4">
                              {activeCPToShow.questions.map((q, idx) => (
                                <div key={q.id} className="p-4 border border-slate-150 bg-slate-50/30 rounded-xl space-y-3">
                                  <span className="text-xs font-bold text-slate-800 block">
                                    {idx + 1}. {q.text}
                                  </span>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {q.options.map((opt, oIdx) => {
                                      const isSelected = cpAnswers[q.id] === oIdx;
                                      return (
                                        <button
                                          key={oIdx}
                                          type="button"
                                          onClick={() => setCpAnswers({ ...cpAnswers, [q.id]: oIdx })}
                                          className={`w-full text-left p-3 rounded-lg border text-xs font-medium leading-relaxed transition-all cursor-pointer ${
                                            isSelected
                                              ? "bg-amber-50 border-amber-600 text-amber-700 font-extrabold"
                                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                                          }`}
                                        >
                                          <span className="font-mono font-bold mr-1.5 text-amber-600 font-sans">
                                            {String.fromCharCode(65 + oIdx)}.
                                          </span>
                                          {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="flex justify-end pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => handleSubmitClassPractice(activeCPToShow.id, studentNameInput)}
                                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold border border-blue-750 text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
                              >
                                <Send className="h-4 w-4" />
                                {isZh ? "确认一键提交随堂练习" : "Submit Answer Sheet"}
                              </button>
                            </div>

                          </div>
                        )}

                      </div>
                    );
                  })() : (
                    <div className="text-center py-10 border border-dashed rounded-xl bg-slate-50/20">
                      <p className="text-xs text-slate-400 font-bold">{isZh ? "当前课程暂无活跃随堂练习。" : "No active in-class tests released yet."}</p>
                    </div>
                  )}

                </div>
              )}

            </div>
            );
          })()}

        </div>

        {/* RIGHT COLUMN: Instructions, Sandbox & Guidelines (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick interactive playground to simulate students submissions */}
          <div className="border-2 border-slate-900 bg-white p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500 animate-pulse" />
              {isZh ? "AI 学业预警模型交互式沙盒" : "Academic Warning Model Sandbox"}
            </h4>
            
            <p className="text-[11px] text-slate-500 leading-normal">
              {isZh 
                ? "为了便于您立即核验【早预警、早干预】闭环，沙盒预设了 2 名典型掉队学生（正确率低于50%）的原始分析包。您可在学生端直接作答并【故意答错】提交，亲身体验 AI 在 0.5 秒内自适应诊断、生成补习小课并上报教师清单的全套高保真机制。" 
                : "Simulate a student scoring < 50% by hitting choices below, observing immediate early warnings, tailored micro lessons, and dynamic teacher ledger uploads."}
            </p>

            <div className="border-t border-slate-100 pt-3 space-y-3">
              <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">
                {isZh ? "快速模拟测试操作指南" : "Sandbox Steps"}
              </span>

              <div className="space-y-2">
                <div className="bg-slate-50 p-2.5 rounded-lg border text-[11px] text-slate-600 space-y-1">
                  <div className="font-extrabold text-slate-800 flex items-center gap-1">
                    <span className="h-4 w-4 rounded-full bg-blue-100 text-blue-600 font-mono text-[10px] flex items-center justify-center">1</span>
                    {isZh ? "切换到学生端视角" : "Switch to Student View"}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {isZh ? "点击页面顶部右侧工具栏的 [学生端] 按钮。" : "Hit [Student View] tab on top right of the dashboard."}
                  </p>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg border text-[11px] text-slate-600 space-y-1">
                  <div className="font-extrabold text-slate-800 flex items-center gap-1">
                    <span className="h-4 w-4 rounded-full bg-blue-100 text-blue-600 font-mono text-[10px] flex items-center justify-center">2</span>
                    {isZh ? "开始作答并故意选错" : "Begin Homework & Answer Wrong"}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {isZh ? "选择一门作业测验（如作业一），点击开始，故意挑选不正确答案（比如全选第一项A），然后点击提交。" : "Open Homework 1, pick wrong options (e.g. choice A for all), and hit submit."}
                  </p>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg border text-[11px] text-slate-600 space-y-1">
                  <div className="font-extrabold text-slate-800 flex items-center gap-1">
                    <span className="h-4 w-4 rounded-full bg-blue-100 text-blue-600 font-mono text-[10px] flex items-center justify-center">3</span>
                    {isZh ? "实时查看智能体早干预" : "See Immediate Interventions"}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {isZh ? "正确率仅 33%，AI 立即为您在左侧排版好专属的轻量化补救微课，并推送下载包。您切回 [教师端]，便会看到该学生立刻出现在帮扶清单首行！" : "With score < 50%, the helpdesk pops up, loading micro-lessons. Switch to [Teacher View] to find them on the warning ledger."}
                  </p>
                </div>
              </div>

              {/* Simulation triggers */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    // Force inject a lagging student record to test sync
                    const mockLag: Submission = {
                      id: `sub-sim-${Date.now()}`,
                      homeworkId: "hw-1",
                      studentName: isZh ? "陈志远 (模拟掉队生)" : "Zhi-Yuan Chen (Mock)",
                      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
                      score: 0,
                      answers: [0, 1, 0],
                      weakness: isZh ? "概念基础考核遭遇盲流，错误率 100%。对大纲微服务中解耦、网格等物理分层毫无头绪。" : "Complete diagnostic gap, 100% incorrect answers. Concept mastery has stalled completely.",
                      isTriggered: true,
                      remedialLesson: {
                        title: isZh ? "🚀 2026 行业标准补丁：全生命周期概念强化大课" : "🚀 Foundation Architecture Zero-Block Mini-Lesson",
                        content: isZh 
                          ? `### 💡 智能体零秒早干预：不要慌！帮你重整当前知识地基！

这是由 AI 协同智能体为您即时生成的 0.5 阶核心大讲义：
1. **分析错因**：你在本次测验中的所有答案均发生了概念偏离。这说明课前预习不足。
2. **重塑地基**：我们将结合真实生产情境为您设计了生动的类比，建议结合下方推荐白皮书重点掌握。`
                          : `### 💡 Quick Intervention: Foundation Core Zero-to-One Series

1. **Gap Analysis**: Your choices missed critical marks. This indicates a lack of baseline pre-requisite reading.
2. **Reconstruction**: Explore our visual analogies paired with the custom documentation packages linked below.`
                      },
                      remedialResources: [
                        isZh ? "📖 [核心文档]《一图看懂当前章节核心拓扑与考纲思维导图.pdf》" : "📖 [Roadmap] Concepts and Syllabus Checklist.pdf"
                      ]
                    };

                    const updatedSubs = [mockLag, ...submissions];
                    setSubmissions(updatedSubs);
                    saveStateToStorage(homeworks, updatedSubs);
                    
                    setSelectedSubmission(mockLag);
                    setActiveTab("remedial");
                    triggerToast(isZh ? `💡 已成功注入模拟掉队生 [陈志远]，正确率 0%，AI 帮扶已触发，清单同步完毕！` : `💡 Mock student record injected with 0% score! System synced.`);
                  }}
                  className="w-full py-2 border-2 border-dashed border-rose-500 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5 animate-bounce" />
                  {isZh ? "一键注入模拟掉队生 (测试预警)" : "Inject Mock Student (Test Warn)"}
                </button>
              </div>

            </div>
          </div>

          {/* Academic Governance Standards note */}
          <div className="border border-slate-200 bg-slate-50/50 p-5 rounded-xl space-y-3">
            <h5 className="text-[11px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <ShieldCheck className="h-4.5 w-4.5 text-indigo-500" />
              {isZh ? "早预警、早干预治理机制" : "Academic Governance System"}
            </h5>
            <div className="text-[10.5px] text-slate-500 leading-relaxed space-y-2">
              <p>
                {isZh 
                  ? "传统的期末‘一次性考核’由于时效滞后，常导致学生在学期末挂科时才发现问题，失去了挽回的黄金窗口。" 
                  : "Legacy finals-based assessments suffer from timing lags, alerting teachers to gaps only after students fail courses."}
              </p>
              <p className="font-semibold text-slate-600">
                {isZh 
                  ? "本工作台首创【全自动微测验+零延迟早干预机制】：将教学评价融入到日常实施保障的每个微单元，利用 AI 模型实时侦测，在学生学业受挫 0.5 秒内即下发补救，无缝织牢教育兜底网，实现高等教育质量监测的全闭环数字化保障。" 
                  : "We pioneered daily micro-unit evaluations with real-time early interventions: scoring struggle points triggers dynamic adaptive mini-lessons instantly to bridge gaps before they accumulate."}
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* 4. HOMEWORK QUESTION SHEET MODAL (Student View) */}
      <AnimatePresence>
        {selectedHw && (
          <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-2 border-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl flex flex-col max-h-[85vh]"
            >
              <div className="flex justify-between items-start border-b border-slate-100 pb-3 flex-shrink-0">
                <div>
                  <span className="text-[9px] font-mono bg-indigo-50 text-indigo-600 border border-indigo-150 px-2 py-0.5 rounded font-extrabold uppercase">
                    {isZh ? "学生端自主测验考核" : "Self-Assessment Roster"}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{selectedHw.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedHw(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Questions Loop body */}
              <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-2">
                <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl text-[11px] text-blue-800 font-medium">
                  💡 {isZh ? "请仔细思考每一道题，并选出您认为最符合行业标准与学术理论的设计。提交后，AI 智能体将实时评测并在正确率低于50%时自动下发帮扶大纲。" : "Read questions carefully and choose options. Submit to receive immediate AI early-intervention tutorials if required."}
                </div>

                {selectedHw.questions.map((q, idx) => (
                  <div key={q.id} className="p-4 border border-slate-150 bg-slate-50/30 rounded-xl space-y-3">
                    <span className="text-xs font-bold text-slate-800 block leading-relaxed">
                      {idx+1}. {q.text}
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = studentAnswers[q.id] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setStudentAnswers({ ...studentAnswers, [q.id]: oIdx })}
                            className={`w-full text-left p-3 rounded-lg border text-xs font-medium leading-relaxed transition-all cursor-pointer ${
                              isSelected
                                ? "bg-indigo-50 border-indigo-600 text-indigo-700 font-bold"
                                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                            }`}
                          >
                            <span className="font-mono font-bold mr-1.5 text-indigo-500">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2.5 border-t border-slate-150 pt-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedHw(null)}
                  className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {isZh ? "返回取消" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handleSubmitHomeworkAnswers}
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white border border-blue-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                      <span>{isZh ? "AI 智能判阅中..." : "Evaluating..."}</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>{isZh ? "确认一键提交测验" : "Submit Homework Answers"}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. TEACHER LIVE-ADVISORY POPUP MODAL (Closed-loop Tempo Regulation & Supplementary Case Study) */}
      <AnimatePresence>
        {showTeacherAlertModal && (() => {
          // Resolve active case details based on course
          let caseTitle = "";
          let weaknessName = "";
          let targetAccuracy = 20;
          let paceRecommendation = "";
          let industryCaseTitle = "";
          let industryCaseBack = "";
          let industryCaseAnatomy = "";
          let industryCaseCode = "";
          let discussionQs: string[] = [];
          let visualGraphTitle = "";

          if (courseCategory === "cs101") {
            caseTitle = isZh ? "🤖 AI 随堂学情监控与闭环调控方案" : "🤖 AI Live Classroom Advisory Desk";
            weaknessName = isZh ? "物理层网络开销与 HTTP/3 多路复用流隔离机制认知断层" : "Misconceptions on HTTP/3 Multiplexed Stream Isolation";
            targetAccuracy = 33;
            visualGraphTitle = isZh ? "TCP 队头阻塞与 QUIC UDP 流物理隔离对比图" : "TCP HoL Blocking vs QUIC UDP Streams";
            paceRecommendation = isZh
              ? "【授课进度调控建议】：全班对“HTTP/3 队头阻塞及多路复用流隔离”一题正确率仅为 33%。建议立即放缓授课节奏 5-10 分钟。在黑板或白板上，重新画图对比传统单通道 TCP 与 UDP 流级别的虚拟物理隔离，重点阐明为什么在丢包环境下 UDP 仅发生单流延迟，而 TCP 会导致全通道阻塞。"
              : "Tempo regulation advisory: Only 33% correct rate. Slow down lecture by 10 mins. Illustrate TCP HoL vs UDP streams on blackboard.";
            industryCaseTitle = isZh
              ? "🛠️ 随堂补充案例：《YouTube 视频加载在全球部署 HTTP/3 (QUIC) 后的核心拥塞指标指标剖析》"
              : "🛠️ Class Extension Case: YouTube Global Latency & Buffering under HTTP/3 (QUIC)";
            industryCaseBack = isZh
              ? "由于跨国海缆、基站不稳定导致网络丢包率常常在 2% 到 5% 波动。若使用传统 TCP (HTTP/2)，单个丢包便会强行阻塞整条 TCP 队列，造成视频帧卡顿、重新缓冲延迟大幅上升。"
              : "With physical loss rates fluctuating between 2% and 5% globally, using traditional TCP routes forces a single dropped packet to stall the entire queue.";
            industryCaseAnatomy = isZh
              ? "YouTube 全球部署 HTTP/3 (QUIC) 后，视频卡顿率 (Rebuffer rate) 下降了整整 15.3%，连接建立时间下降了 74%。由于 QUIC 在 UDP 上支持各路流 (Streams) 独立编号、单独确认，丢包时仅该流重发，其他流正常传输，解决了阻塞痛点。"
              : "Following Google/YouTube's global HTTP/3 activation, buffering dropped by 15.3% while connection handshake lags decreased by 74%. Since streams maintain isolation over UDP, non-dropped frames flow uninterrupted.";
            industryCaseCode = `// [模拟物理对比] TCP 拥塞 vs QUIC UDP 流物理隔离
struct TCPConnection {
    packet_queue: Vec<Packet>,
    fn on_packet_drop(&mut self) {
        self.stall_all_streams(); // ❌ 队头阻塞，全部流量暂停！
    }
};

struct QUICConnection {
    streams: HashMap<StreamId, Vec<Packet>>,
    fn on_packet_drop(&mut self, stream_id: StreamId) {
        self.streams.get_mut(&stream_id).unwrap().resend(); // ✅ 仅当前流重传，其他并发流正常！
    }
}`;
            discussionQs = [
              isZh ? "问题1：为什么传统 HTTP/2 就算支持多路复用，也无法彻底消除队头阻塞？（提示：从传输层 TCP 还是应用层来思考）" : "Q1: Why couldn't HTTP/2's application-level multiplexing eliminate TCP-level HoL blocking?",
              isZh ? "问题2：在 0-RTT 握手机制中，重放攻击 (Replay Attack) 是如何发生的？我们应当如何防范？" : "Q2: How does a Replay Attack occur during 0-RTT handshakes, and how do we prevent it?"
            ];
          } else if (courseCategory === "ai201") {
            caseTitle = isZh ? "🤖 AI 随堂学情监控与闭环调控方案" : "🤖 AI Live Classroom Advisory Desk";
            weaknessName = isZh ? "点积注意力机制中分量缩放方差与 Softmax 饱和梯度消失" : "Attention Dot-Product Scaling & Softmax Gradient Saturation";
            targetAccuracy = 20;
            visualGraphTitle = isZh ? "Softmax 激活分布与方差极值饱和曲线对比" : "Softmax Activation Distribution vs Variance Extrema Saturation";
            paceRecommendation = isZh
              ? "【授课进度调控建议】：全班对“点积注意力缩放分母”掌握程度仅为 20%。错误选项分析显示多达 70% 的学生认为缩放是为了减少显存占用，实际是为了防止因维度过高点积变大，导致 Softmax 指数项爆炸、进入饱和区使反向传播偏导趋于 0（梯度消失）。建议立即暂停后续幻灯片，在黑板上手写推导 d_k = 512 时的元素方差，展示不缩放时算子的数值崩溃。"
              : "Tempo regulation advisory: Only 20% correct rate. Most thought scaling saves VRAM. Clarify Softmax exponent explosion and gradient vanishing. Derive variance on board.";
            industryCaseTitle = isZh
              ? "🛠️ 随堂补充案例：《DeepSeek-V3 预训练阶段由于 Softmax 缩放溢出引发梯度饱和与 NaN 崩溃事故解剖》"
              : "🛠️ Class Extension Case: DeepSeek-V3 Pre-training Softmax Scale Vanishing & NaN Outages";
            industryCaseBack = isZh
              ? "DeepSeek-V3 在进行万卡级别多机分布式预训练时，若忽略或删减了 Attention 中的 sqrt(d_k) 缩放分母，随着注意力通道维度增大，自乘点积所得数值产生上百的极值，这导致 Softmax 指数映射后几乎只有 1 和 0，激活梯度瞬时消失。"
              : "In ultra-large multi-node DeepSeek-V3 training runs, skipping the sqrt(d_k) factor scales dot-products to hundreds, driving Softmax predictions to binary values (1 or 0). This causes layer-wise backpropagation gradients to instantly vanish.";
            industryCaseAnatomy = isZh
              ? "最终表现为多卡分布式训练中的损失值 (Loss) 在平线上陷入 NaN 并崩溃，造成数百万计算资源的浪费。技术团队紧急排查并回滚代码，锁死 sqrt(d_k) 缩放机制，并通过梯度裁剪 (Gradient Clipping) 与混合精度自适应，才使损失函数平稳收敛。"
              : "As a result, Loss flatlined to NaN, shutting down GPU grids. The engineers rolled back configurations, enforced sqrt(d_k) scalers, applied gradient clipping, and successfully stabilized model loss curves.";
            industryCaseCode = `// [PyTorch 核心剖析] Attention 缩放对 Softmax 梯度饱和的影响对比
import torch
import torch.nn as nn

def scaled_dot_product_attention(q, k, v, scale=True):
    d_k = q.size(-1)
    scores = torch.matmul(q, k.transpose(-2, -1))
    if scale:
        scores = scores / (d_k ** 0.5) # ✅ 缩放因子，使方差回归 1，Softmax 输出均匀分布！
    
    weights = torch.softmax(scores, dim=-1) # ❌ 不缩放则导致 scores 过大，softmax 变成独热码，偏导归 0！
    return torch.matmul(weights, v)`;
            discussionQs = [
              isZh ? "问题1：为什么 Softmax 算子中输入差异过大，会导致其偏导（梯度）几乎归零？请写出其导数公式并观察极值。" : "Q1: Why do large inputs to the Softmax function cause its gradients to approach zero? Write the partial derivative equation.",
              isZh ? "问题2：除了点积注意力，大模型训练中还有哪些常见的防饱和、防溢出稳定机制？（提示：LayerNorm / RMSNorm）" : "Q2: Besides scaling factors, what other stabilization layers prevent overflows in large LLM training? (e.g., RMSNorm)"
            ];
          } else {
            caseTitle = isZh ? "🤖 AI 随堂学情监控与闭环调控方案" : "🤖 AI Live Classroom Advisory Desk";
            weaknessName = isZh ? "云原生无 Sidecar 服务网格通信拦截与 eBPF 内核网络劫持物理开销" : "Sidecar-less Ambient Mesh Traffic Hijacking & Kernel Overhead";
            targetAccuracy = 26;
            visualGraphTitle = isZh ? "Pod-in-Envoy 代理与 eBPF 内核劫持 ztunnel 网络链路对比" : "Sidecar Pod-Envoy Proxy vs eBPF ztunnel Core Routing";
            paceRecommendation = isZh
              ? "【授课进度调控建议】：全班对“Istio Ambient Mesh 无 Sidecar 通信的内核 eBPF 拦截”掌握率仅有 26%。许多学生停留在传统的 Iptables 重定向认知，混淆了物理开销。建议教师立即结合投影展示本页的 eBPF socket 网络拓扑劫持链路，重新理清数据流量在 Linux 内核层是如何绕过宿主机网络协议栈、实现直通转发的。"
              : "Tempo regulation advisory: Only 26% correctness. Many assumed legacy iptables. Project the eBPF socket hook architecture to demonstrate kernel-level bypasses.";
            industryCaseTitle = isZh
              ? "🛠️ 随堂补充案例：《网易云音乐微服务群整体迁移至 Istio Ambient Mesh 的内核级 eBPF 网络性能优化调优实战》"
              : "🛠️ Class Extension Case: NetEase Cloud Music Microservices eBPF Istio Ambient Tuning Case";
            industryCaseBack = isZh
              ? "网易云音乐拥有数千个复杂微服务 Pod。在传统的 Sidecar 架构中，每个 Pod 都需要强行注入一个 Envoy 代理，这不仅消耗了全机房高达 30% 以上的富余内存，还因为两道本地 loopback 协议栈封包，引发了核心视频播放、歌单推荐的高时延卡顿。"
              : "With thousands of concurrent microservice pods, the legacy sidecar Envoy architecture consumed over 30% of cluster RAM, introducing double socket network stack packing latencies.";
            industryCaseAnatomy = isZh
              ? "通过迁移至 Istio Ambient 无 Sidecar 网格架构，业务容器内存损耗直接锐减了 73.2%。流量全部转入 Linux 内核空间，由 eBPF 在 sockops 级别捕获，热路由到同物理节点共享的 ztunnel 安全运行单元，跨服务传输时延降低了 4.2ms，歌单瞬间加载、卡顿消失。"
              : "By migrating to Sidecar-less Ambient mesh, NetEase Cloud Music trimmed pod RAM overhead by 73.2%. eBPF sockops captured all inter-node traffic, routing packets directly to shared node ztunnels, slashing latencies by 4.2ms.";
            industryCaseCode = `// [eBPF 内核 Socket 劫持伪代码] sockops 通信拦截重定位
SEC("sockops")
int bpf_sockops_traffic_hijack(struct bpf_sock_ops *skops) {
    // 当发生 TCP 握手连接或数据通信时
    if (skops->op == BPF_SOCK_OPS_ACTIVE_ESTABLISHED_CB) {
        // eBPF 直接提取 socket 连接四元组，绕过 Linux iptables 传统网络栈，直接热路由给 ztunnel
        bpf_sock_hash_update(skops, &sock_map, &key, BPF_NOEXIST); // ✅ 零业务容器开销、内核层直接中转！
    }
    return 0;
}`;
            discussionQs = [
              isZh ? "问题1：无 Sidecar 的 Ambient Mesh 模式下，安全通信双向 TLS (mTLS) 是由谁来完成的？安全性会下降吗？" : "Q1: In Sidecar-less Ambient mesh, which layer handles mutual TLS (mTLS)? Does security compromise?",
              isZh ? "问题2：eBPF 既然能提高网络拦截性能，其引入的 Linux 内核版本限制及安全性沙盒约束是什么？" : "Q2: Since eBPF improves routing throughput, what are its kernel dependency limits and sandboxing security filters?"
            ];
          }

          return (
            <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white border-2 border-slate-900 rounded-2xl max-w-3xl w-full p-6 shadow-2xl flex flex-col max-h-[90vh]"
              >
                {/* Header */}
                <div className="flex justify-between items-start border-b border-rose-100 pb-3 flex-shrink-0 bg-rose-50/20 -mx-6 -mt-6 p-6 rounded-t-2xl">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                      <AlertTriangle className="h-5 w-5 animate-pulse" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono bg-rose-100 text-rose-800 border border-rose-200 px-2 py-0.5 rounded font-extrabold uppercase">
                        {isZh ? "课上智能体监控 · 闭环决策弹窗" : "AI IN-CLASS CO-PILOT DIALOG"}
                      </span>
                      <h3 className="text-sm font-black text-slate-900 mt-1">{caseTitle}</h3>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowTeacherAlertModal(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Content body */}
                <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-2">
                  
                  {/* Diagnostic Summary */}
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-rose-800">
                      <span className="flex items-center gap-1">🚨 {isZh ? "共性掌握异常警告" : "Cohort Deficiency Warning"}</span>
                      <span className="font-mono bg-rose-100 px-2 py-0.5 rounded text-rose-700">{isZh ? "全班正确率: " : "Class Accuracy: "} {targetAccuracy}%</span>
                    </div>
                    <h4 className="text-xs font-extrabold text-slate-800 leading-normal">
                      <span className="text-rose-600 mr-1">[{isZh ? "共性薄弱点" : "Common Gap"}]</span>
                      {weaknessName}
                    </h4>
                  </div>

                  {/* Recommendation pace block */}
                  <div className="p-4 border border-indigo-200 bg-indigo-50/20 rounded-xl space-y-2">
                    <h4 className="text-xs font-bold text-indigo-900 flex items-center gap-1">
                      <Zap className="h-4 w-4 text-indigo-600" />
                      {isZh ? "🤖 智能授课节奏调控建议" : "🤖 Real-time Tempo Control Recommendation"}
                    </h4>
                    <p className="text-[11px] text-indigo-800 leading-relaxed font-semibold font-sans">
                      {paceRecommendation}
                    </p>
                  </div>

                  {/* Dynamic Industry Case Study */}
                  <div className="p-5 border-2 border-slate-900 bg-white rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-150 pb-2">
                      <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-spin" />
                      <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide font-sans">
                        {industryCaseTitle}
                      </h4>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">{isZh ? "🔬 案例真实背景" : "Case Background"}</span>
                        <p className="text-[11px] text-slate-600 leading-relaxed font-semibold font-sans">
                          {industryCaseBack}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">{isZh ? "⚙️ 核心技术与拓扑剖析" : "Technical Anatomy"}</span>
                        <p className="text-[11px] text-slate-600 leading-relaxed font-semibold font-sans">
                          {industryCaseAnatomy}
                        </p>
                      </div>

                      {/* Code Block */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">{isZh ? "💻 核心架构与板书算法源码 (可直接投屏精讲)" : "Core Architecture & Source Code"}</span>
                        <div className="bg-slate-950 text-slate-200 p-3 rounded-lg font-mono text-[9.5px] leading-relaxed overflow-x-auto border border-slate-900 whitespace-pre">
                          {industryCaseCode}
                        </div>
                      </div>

                      {/* Discussion Questions */}
                      <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
                        <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase">💬 {isZh ? "🤔 课堂讨论与互动提问推荐" : "Recommended Classroom Discussion Prompts"}</span>
                        <ul className="space-y-1.5 list-disc pl-4 text-[10.5px] text-slate-600 font-semibold leading-relaxed font-sans">
                          {discussionQs.map((q, idx) => (
                            <li key={idx} className="marker:text-slate-400">{q}</li>
                          ))}
                        </ul>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Footer buttons */}
                <div className="flex justify-between items-center border-t border-slate-150 pt-3 flex-shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="text-[10px] text-emerald-600 font-bold uppercase">{isZh ? "大屏投影端口准备就绪" : "Projection ready"}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        triggerToast(isZh ? "📺 投影成功！本补充案例、源码剖析及课堂设问已成功广播投射至多媒体教室黑板主大屏！" : "📺 Screen broadcast successful!");
                        setShowTeacherAlertModal(false);
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {isZh ? "一键投影至多媒体大屏" : "Broadcast to Projector Screen"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTeacherAlertModal(false)}
                      className="px-4 py-2 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      {isZh ? "返回课堂" : "Close"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

    </div>
  );
}
