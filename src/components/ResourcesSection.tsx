import React, { useState, useEffect, useRef } from "react";
import { 
  FileText, 
  Presentation, 
  FileCode, 
  Video, 
  File, 
  Upload, 
  Download, 
  Trash2, 
  Search, 
  Plus, 
  Eye, 
  CheckCircle, 
  X, 
  AlertCircle, 
  Calendar,
  BookOpen,
  FolderOpen,
  Filter
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ResourceItem {
  id: string;
  courseId: string;
  title: string;
  type: string; // "pdf" | "ppt" | "doc" | "code" | "video" | "other"
  size: string;
  uploadedBy: string;
  date: string;
  description: string;
  fileContent?: string; // Standard mocked content for premium preview
}

interface ResourcesSectionProps {
  language: "zh" | "en";
  courseTitle: string;
  role: "teacher" | "student";
}

// Initial mockup data categorized by course to give an immediate content rich feel
const SEED_RESOURCES: ResourceItem[] = [
  // Computer Networks and Distributed Systems Content
  {
    id: "res-1",
    courseId: "cs101",
    title: "第一章：分布式系统与高并发架构导论.pdf",
    type: "pdf",
    size: "4.5 MB",
    uploadedBy: "陈教授 (Faculty Expert)",
    date: "2026-06-01",
    description: "全面梳理单机架构向微服务及分布式高可用架构演进的过程，包含CAP理论与BASE理论的深度解析。",
    fileContent: "### 分布式系统导论讲义\n\n**主题**: 从单机架构到分布式演进\n**核心能级要求**:\n1. 区分可用性(Availability)与一致性(Consistency)在金融 vs 互联网社交场景下的割裂与妥协。\n2. 深度掌握CAP定理(Consistency, Availability, Partition tolerance)的经典证明以及FLO定理的工程边界。\n\n**建议阅读进度**: 配合第一周知识图谱中的‘拜占庭容错与共识机制’进行对照学习。课后翻转任务需要各小组利用Go或Java模拟实现一个简单的三节点Paxos状态机。"
  },
  {
    id: "res-2",
    courseId: "cs101",
    title: "Week2_MapReduce与大数据批量计算框架.pptx",
    type: "ppt",
    size: "12.8 MB",
    uploadedBy: "陈教授 (Faculty Expert)",
    date: "2026-06-03",
    description: "MapReduce核心原理、Shuffle阶段性能瓶颈以及Hadoop生态分布式存储HDFS核心协议的授课演示文稿。",
    fileContent: "### MapReduce & HDFS 翻转课堂演示提纲\n\n- **Slide 1**: 大规模计算的挑战：节点故障常态化、网络延迟抖动严重。\n- **Slide 2**: Split-Map-Shuffle-Reduce 流程算子拆解。为何Shuffle需要两次排序？\n- **Slide 3**: 倒排索引(Inverted Index)的MapReduce原生算法设计。如何通过Combiner减少网络开销？\n- **Slide 4**: 数据倾斜(Data Skew)与二次调优实战。通过哈希盐值对Key进行均匀散列。"
  },
  {
    id: "res-3",
    courseId: "cs101",
    title: "Raft分布式共识算法原生接口仿真示例.zip",
    type: "code",
    size: "2.1 MB",
    uploadedBy: "教学科研组 (Course Co-Op)",
    date: "2026-06-05",
    description: "包含可编译运行的Raft选举和日志复制状态机协议仿真，附带故障故障恢复自动化测试脚本（支持模拟网络延迟与网络分区）。",
    fileContent: "```go\n// Raft Consensus Engine Core Prototype\npackage raft\n\ntype NodeState int\nconst (\n    Follower NodeState = iota\n    Candidate\n    Leader\n)\n\ntype RaftNode struct {\n    id          int\n    peers       []int\n    currentTerm int\n    votedFor    int\n    state       NodeState\n    log         []LogEntry\n    commitIndex int\n}\n\n// StartElection initiates follower consensus voting\nfunc (rn *RaftNode) StartElection() {\n    rn.state = Candidate\n    rn.currentTerm++\n    rn.votedFor = rn.id\n    // Send RequestVote RPCs in parallel...\n}\n```"
  },

  // Machine Learning in Engineering Practice Content
  {
    id: "res-4",
    courseId: "ai201",
    title: "随机梯度下降(SGD)优化器收敛性质与调优讲义.pdf",
    type: "pdf",
    size: "3.2 MB",
    uploadedBy: "王教授 (A.I. Principle Author)",
    date: "2026-06-02",
    description: "数学层面解析Stochastic Gradient Descent、Adam、Adagrad等梯度下降算子的收敛速率及动态指数衰减学习率设置指南。",
    fileContent: "### 梯度下降算子收敛性数理分析\n\n**主题**: 突破非凸损失函数的局部极小值与鞍点\n\n**概念推导公式**:\n- 经典冲量法(Momentum)引入了一阶动量 $v_t = \\beta v_{t-1} + (1-\\beta)g_t$，为下降带来了物理惯性，有效越过伪收敛鞍点。\n- Adam将一阶动量与二阶动量 $s_t = \\gamma s_{t-1} + (1-\\gamma)g_t^2$ 结合，对方向和学习率做自适应缩放调节，在大规模异构特征数据集上收敛稳定性表现极佳。"
  },
  {
    id: "res-5",
    courseId: "ai201",
    title: "使用PyTorch构建多重卷积神经网络识别MNIST.ipynb",
    type: "code",
    size: "0.8 MB",
    uploadedBy: "王教授 (A.I. Principle Author)",
    date: "2026-06-04",
    description: "包含经典双层Conv2D + MaxPool2D + ReLU的训练演示脚本，展示了训练集损失的可视化及在混淆矩阵中的泛化评估结果。",
    fileContent: "```python\n# PyTorch Convolutional Neural Network Implementation\nimport torch\nimport torch.nn as nn\nimport torch.optim as optim\n\nclass CNNClassifier(nn.Module):\n    def __init__(self):\n        super(CNNClassifier, self).__init__()\n        self.conv = nn.Sequential(\n            nn.Conv2d(1, 16, kernel_size=5, stride=1, padding=2),\n            nn.BatchNorm2d(16),\n            nn.ReLU(),\n            nn.MaxPool2d(kernel_size=2, stride=2)\n        )\n        self.fc = nn.Linear(14 * 14 * 16, 10)\n        \n    def forward(self, x):\n        out = self.conv(x)\n        out = out.reshape(out.size(0), -1)\n        return self.fc(out)\n```"
  },

  // Advanced Software Engineering & Microservices Content
  {
    id: "res-6",
    courseId: "soft302",
    title: "云原生微服务架构设计：基础设施与容器编排.pdf",
    type: "pdf",
    size: "5.8 MB",
    uploadedBy: "李教授 (Architecture Lead)",
    date: "2026-05-28",
    description: "全面对比Spring Cloud与Service Mesh (Istio) 流量劫持方案的分异，解读Sidecar架构在大型应用网络隔离层中的实战表现。",
    fileContent: "### 微服务网格 Sidecar 架构深度剖析\n\n本讲义重点探讨如何将业务逻辑与网络通信逻辑（负载均衡、熔断、遥测监测）剥离。\n\n**关键对比点**:\n1. **SDK 侵入式设计** (Eureka/Nacos + Spring Cloud Ribbon/Feign): 开发运维强耦合，跨语言成本极高。\n2. **下沉基础设施式设计** (Service Mesh + Envoy Sidecar): 业务进程零代码改造。通过 iptables 规则自动接管外部与边缘出入流量。延迟开销在 ~1-2ms 左右，在多核容器云环境下，综合运维性价比奇高。"
  },
  {
    id: "res-7",
    courseId: "soft302",
    title: "Docker-Compose多容器复杂拓扑部署与编排模板.yaml",
    type: "code",
    size: "0.2 MB",
    uploadedBy: "教学科研组 (Course Co-Op)",
    date: "2026-06-02",
    description: "包含MySQL高可用、Redis集群及SpringBoot后台容器的完整健康检查依赖配置、日志分流及内网安全组绑定部署方案。",
    fileContent: "```yaml\nversion: '3.8'\nservices:\n  mysql-db:\n    image: mysql:8.0\n    ports:\n      - \"3306:3306\"\n    environment:\n      MYSQL_ROOT_PASSWORD: secret_password\n    healthcheck:\n      test: [\"CMD\", \"mysqladmin\", \"ping\", \"-h\", \"localhost\"]\n      timeout: 20s\n      retries: 10\n\n  spring-app:\n    image: backend-app:v1\n    depends_on:\n      mysql-db:\n        condition: service_healthy\n    environment:\n      DATABASE_URL: jdbc:mysql://mysql-db:3306/db_main\n```"
  }
];

export default function ResourcesSection({ language, courseTitle, role }: ResourcesSectionProps) {
  // Read unique dynamic list key based on course or generic keys
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  
  // File upload state controls
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState("pdf");
  const [formDesc, setFormDesc] = useState("");
  const [formSize, setFormSize] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [showToast, setShowToast] = useState<string | null>(null);
  
  // Preview Modal state
  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync / Load resources with simulation base
  useEffect(() => {
    const saved = localStorage.getItem("workspace_course_resources");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as ResourceItem[];
        setResources(parsed);
      } catch (e) {
        setResources(SEED_RESOURCES);
      }
    } else {
      setResources(SEED_RESOURCES);
      localStorage.setItem("workspace_course_resources", JSON.stringify(SEED_RESOURCES));
    }
  }, []);

  const saveUpdatedResources = (items: ResourceItem[]) => {
    setResources(items);
    localStorage.setItem("workspace_course_resources", JSON.stringify(items));
  };

  // Drag and Drop implementation
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFileSelected(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      handleFileSelected(file);
    }
  };

  // Feed selected file props dynamically to simplify user input
  const handleFileSelected = (file: File) => {
    setFormTitle(file.name);
    
    // Auto calculate formatted size
    const sizeInMb = file.size / (1024 * 1024);
    const sizeStr = sizeInMb < 0.1 
      ? `${(file.size / 1024).toFixed(1)} KB` 
      : `${sizeInMb.toFixed(1)} MB`;
    setFormSize(sizeStr);

    // Guess category from file extension
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === "pdf") {
      setFormType("pdf");
    } else if (ext === "ppt" || ext === "pptx") {
      setFormType("ppt");
    } else if (ext === "doc" || ext === "docx" || ext === "txt" || ext === "md") {
      setFormType("doc");
    } else if (ext === "zip" || ext === "tar" || ext === "gz" || ext === "go" || ext === "py" || ext === "java" || ext === "js" || ext === "ts" || ext === "cpp" || ext === "sh" || ext === "yaml" || ext === "json" || ext === "ipynb") {
      setFormType("code");
    } else if (ext === "mp4" || ext === "avi" || ext === "mkv" || ext === "mov") {
      setFormType("video");
    } else {
      setFormType("other");
    }
  };

  // Submit manual upload form
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      alert(language === "zh" ? "请先选择或拖入文件并填写资源标题。" : "Please select a file or fill in the resource title.");
      return;
    }

    // Capture course context based on active state in APP parent
    // Find active course id by fuzzy matching local variables
    const activeCourseId = courseTitle.includes("机器学习") || courseTitle.includes("Machine Learning") ? "ai201" 
      : courseTitle.includes("软件工程") || courseTitle.includes("Software Engineering") ? "soft302"
      : "cs101";

    const customContentPlaceholder = `### ${formTitle}\n\n**文献类型**：自主教案/教学案例\n**上传教研人**：数字工作台认证主讲教师\n\n**主讲专家寄语**：此教学资料属于 ${courseTitle} 特设拓展学习资料。各位同学需结合自身修读进度自主安排深度阅读。此文档包含针对该核心概念的工程复现说明。如有答疑和理论探讨需求，欢迎使用校级协同智能体(AI Copilot)模块深入提问辅导。`;

    const newResource: ResourceItem = {
      id: `custom-res-${Date.now()}`,
      courseId: activeCourseId,
      title: formTitle,
      type: formType,
      size: formSize || "1.2 MB",
      uploadedBy: language === "zh" ? "主讲教师 (Certified Faculty)" : "Assigned Faculty",
      date: new Date().toISOString().split('T')[0],
      description: formDesc || (language === "zh" ? "由授课老师专门上传的自适应配套课外拓展研读讲案。" : "Course companion resource uploaded by faculty staff for dynamic preview."),
      fileContent: customContentPlaceholder
    };

    // Simulate an animated upload process
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return 10;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const updated = [newResource, ...resources];
            saveUpdatedResources(updated);
            setUploadProgress(null);
            
            // Toggle Toast alert
            setShowToast(language === "zh" ? "资源上传成功并注入课程！" : "Resource successfully uploaded!");
            setTimeout(() => setShowToast(null), 3000);

            // Clean form inputs
            setFormTitle("");
            setFormDesc("");
            setFormSize("");
          }, 400);
          return 100;
        }
        return prev + 15;
      });
    }, 100);
  };

  // Delete Resource item
  const handleDeleteResource = (id: string) => {
    const isConfirmed = window.confirm(
      language === "zh" 
        ? "确定要下架删除此教学资源文件吗？这会影响该班级学生的自主拉取研读。" 
        : "Are you sure you want to remove this teaching resource? Selected students will no longer be able to download it."
    );
    if (isConfirmed) {
      const filtered = resources.filter(r => r.id !== id);
      saveUpdatedResources(filtered);
      
      setShowToast(language === "zh" ? "教学资源删除下线成功！" : "Resource un-published successfully.");
      setTimeout(() => setShowToast(null), 3000);
    }
  };

  // Real client-side File Downloader using Blob Object URL
  const triggerRealDownload = (item: ResourceItem) => {
    const rawText = item.fileContent || `${item.title}\n\nSize: ${item.size}\nDate: ${item.date}\nDescription: ${item.description}\n\n[This is a dynamically downloaded copy of the teaching resource]`;
    const blob = new Blob([rawText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    // Create a shadow dynamic downloading anchor element
    const dlAnchor = document.createElement("a");
    dlAnchor.href = url;
    dlAnchor.download = item.title.endsWith(".pdf") || item.title.endsWith(".ppt") || item.title.endsWith(".pptx") || item.title.endsWith(".zip") || item.title.endsWith(".ipynb") || item.title.endsWith(".yaml")
      ? item.title 
      : `${item.title}.txt`;
    
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    
    // Cleanup reference
    document.body.removeChild(dlAnchor);
    URL.revokeObjectURL(url);

    // Show temporary download started toast
    setShowToast(language === "zh" ? `正在拉取并下载：${item.title}` : `Initiating download: ${item.title}`);
    setTimeout(() => setShowToast(null), 3500);
  };

  // Identify fuzzy active course context
  const currentCourseId = courseTitle.includes("机器学习") || courseTitle.includes("Machine Learning") ? "ai201" 
    : courseTitle.includes("软件工程") || courseTitle.includes("Software Engineering") ? "soft302"
    : "cs101";

  // Filter resources depending on current selected class course & search params
  const courseFilteredList = resources.filter(res => res.courseId === currentCourseId);

  const matchedResources = courseFilteredList.filter(item => {
    const matchSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        item.uploadedBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = selectedType === "all" || item.type === selectedType;
    return matchSearch && matchType;
  });

  // Icon type mapper helper
  const getResourceIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return <FileText className="h-5.5 w-5.5 text-rose-500" />;
      case "ppt":
        return <Presentation className="h-5.5 w-5.5 text-orange-500" />;
      case "code":
        return <FileCode className="h-5.5 w-5.5 text-emerald-500" />;
      case "video":
        return <Video className="h-5.5 w-5.5 text-indigo-500" />;
      default:
        return <File className="h-5.5 w-5.5 text-slate-500" />;
    }
  };

  const getResourceTypeBadge = (type: string) => {
    switch (type) {
      case "pdf":
        return <span className="text-[10px] bg-rose-50 border border-rose-200 text-rose-700 px-2 py-0.5 rounded-full font-bold uppercase font-mono">PDF</span>;
      case "ppt":
        return <span className="text-[10px] bg-orange-50 border border-orange-200 text-orange-700 px-2 py-0.5 rounded-full font-bold uppercase font-mono">Slides</span>;
      case "code":
        return <span className="text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded-full font-bold uppercase font-mono">Code</span>;
      case "video":
        return <span className="text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase font-mono">Video</span>;
      default:
        return <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-650 px-2 py-0.5 rounded-full font-bold uppercase font-mono">Doc</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. TOP DUAL HEADER BANNERS */}
      <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <FolderOpen className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-base font-bold font-sans text-slate-900">
              {language === "zh" ? "备课与教学资源管理系统" : "Faculty Material Repository Solutions"}
            </h3>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
            {language === "zh" 
              ? "数字教学资源云盘仓，支持教师实时下发配套精讲材料、参考资料、课外拓展代码及多媒体视频等。学生端可实时在线阅读并无感获取。" 
              : "Course level curriculum cloud backup drive supporting faculty resource deployment. Fully mapped to dynamic syllabus requirements."}
          </p>
        </div>
        
        <div className="text-xs bg-blue-50 text-blue-800 border border-blue-150 px-3.5 py-1.5 rounded-xl flex items-center gap-2 font-mono font-bold">
          <BookOpen className="h-4 w-4 text-blue-600" />
          <span>{courseTitle}</span>
        </div>
      </div>

      {/* 2. MAIN GRID LAYOUT CONTROLLERS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Upload Card Form Box - VISIBLE ONLY TO TEACHERS */}
        {role === "teacher" && (
          <div className="lg:col-span-4 border border-slate-220/80 bg-white p-5 rounded-2xl shadow-sm space-y-5 h-fit shrink-0 relative overflow-hidden">
            
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[9px] font-mono font-bold text-orange-600 uppercase tracking-wider block">
                {language === "zh" ? "教授与助教专区 • 教学资源上传" : "LECTURER PANEL • PUBLISH RESOURCE"}
              </span>
              <h4 className="text-sm font-bold text-slate-800 mt-1">
                {language === "zh" ? "上传并分发新文献教案" : "Deploy Teaching Materials"}
              </h4>
            </div>

            {/* Drag and Drop Visual Trigger area */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                isDragging 
                  ? "border-blue-500 bg-blue-50/40 text-blue-700 scale-[0.98] shadow-inner" 
                  : "border-slate-200 hover:border-blue-400 hover:bg-slate-50 text-slate-500"
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden" 
              />
              <Upload className="h-10 w-10 text-slate-400 mx-auto mb-2 animate-pulse" />
              <p className="text-xs font-bold text-slate-700">
                {language === "zh" ? "拖拽文件到这里，或点击选择文件" : "Drag & drop files here, or click to browse"}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                PDF, PPT, Word, Markdown, ZIP, Code (Max 50MB)
              </p>
            </div>

            {/* Manual Form Metadata specification */}
            <form onSubmit={handleUploadSubmit} className="space-y-3.5">
              
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 font-bold uppercase block">
                  {language === "zh" ? "资料标题 / 文件名 *" : "Resource Title *"}
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={language === "zh" ? "例如：第1章共识算法扩展阅读材料" : "e.g., Week1 Class Reading.pdf"}
                  className="w-full text-xs p-2.5 border border-slate-250 bg-slate-50/40 focus:bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 font-bold uppercase block">
                    {language === "zh" ? "资料类型" : "Resource Category"}
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-250 bg-slate-50/40 focus:bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-slate-650"
                  >
                    <option value="pdf">PDF</option>
                    <option value="ppt">PowerPoint (PPT)</option>
                    <option value="doc">Word / Document</option>
                    <option value="code">Code / ZIP</option>
                    <option value="video">MP4 Video</option>
                    <option value="other">Other file</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 font-bold uppercase block">
                    {language === "zh" ? "文件大小" : "File Size"}
                  </label>
                  <input
                    type="text"
                    value={formSize}
                    onChange={(e) => setFormSize(e.target.value)}
                    placeholder="e.g., 3.4 MB"
                    className="w-full text-xs p-2.5 border border-slate-250 bg-slate-50/40 focus:bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 font-bold uppercase block">
                  {language === "zh" ? "学习任务及阅读指引 (Description)" : "Pedagogical Description"}
                </label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder={language === "zh" ? "建议阅读时间、配套章节点以及重点自适应训练提示..." : "Include specific learning requirements or companion course milestones..."}
                  className="w-full text-xs p-2.5 border border-slate-255 bg-slate-50/40 focus:bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all leading-normal h-18 text-slate-700 font-medium"
                />
              </div>

              {/* Action buttons list */}
              <button
                type="submit"
                disabled={uploadProgress !== null}
                className={`w-full py-2.5 rounded-xl border border-blue-600 text-xs font-sans font-bold flex items-center justify-center gap-2 transition-all ${
                  uploadProgress !== null
                    ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-blue-600 border-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-100"
                }`}
              >
                {uploadProgress !== null ? (
                  <>
                    <div className="h-4.5 w-4.5 border-2 border-transparent border-t-slate-400 border-r-slate-400 rounded-full animate-spin"></div>
                    <span>{language === "zh" ? `同步发布中 ${uploadProgress}%` : `Publishing ${uploadProgress}%`}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4.5 w-4.5" />
                    <span>{language === "zh" ? "下发通知并同步发布" : "Publish to Curriculum"}</span>
                  </>
                )}
              </button>

            </form>
          </div>
        )}

        {/* RIGHT COLUMN: Search + Filter + Resources List map */}
        <div className={`col-span-1 ${role === "teacher" ? "lg:col-span-8" : "lg:col-span-12"} space-y-4 h-full flex flex-col`}>
          
          {/* Filter, search and tab query bars */}
          <div className="border border-slate-200 bg-white p-4.5 rounded-2xl shadow-sm space-y-3">
            
            <div className="flex flex-col md:flex-row gap-3">
              {/* Dynamic Fuzzy Search input */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === "zh" ? "搜索课本大纲、讲义标题、讲师、标签描述..." : "Search resources key title, instructors, tags..."}
                  className="w-full text-xs pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium text-slate-700"
                />
              </div>

              {/* Filters toggle header */}
              <div className="flex items-center gap-1 bg-slate-100/60 p-1 rounded-xl border border-slate-200/50 self-start md:self-auto">
                <span className="text-[10px] text-slate-400 px-2 font-mono font-bold flex items-center gap-1 uppercase">
                  <Filter className="h-3 w-3" />
                  Filter
                </span>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="text-xs bg-white text-slate-650 border border-slate-200/50 px-2 py-1.5 rounded-lg font-bold focus:outline-none"
                >
                  <option value="all">{language === "zh" ? "全部类型" : "All Documents"}</option>
                  <option value="pdf">PDF</option>
                  <option value="ppt">PPT</option>
                  <option value="doc">Word / Documents</option>
                  <option value="code">Code / ZIP</option>
                  <option value="video">Video</option>
                </select>
              </div>
            </div>

            {/* Quick action tags tracker info */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-slate-400">
              <span className="font-semibold">{language === "zh" ? "快速索引（文件大盘统计）:" : "Matched Index:"}</span>
              <span className="bg-slate-50 border border-slate-150 px-2 py-0.5 rounded-md font-mono font-bold text-slate-600">
                {matchedResources.length} {language === "zh" ? "个教学文件" : "files found"}
              </span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline bg-blue-50/45 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-md text-[10px] font-bold">
                {language === "zh" ? "云盘容量: 2.1 GB / 20 GB" : "Volume: 2.1 GB / 20 GB"}
              </span>
            </div>
          </div>

          {/* MAIN LIST RENDER CARDS */}
          <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[600px] pr-1">
            <AnimatePresence mode="popLayout">
              {matchedResources.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-16 text-center border border-dashed border-slate-200 rounded-2xl bg-white space-y-3 flex flex-col items-center justify-center p-8 shadow-sm"
                >
                  <FolderOpen className="h-10 w-10 text-slate-300 animate-pulse" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-700">
                      {language === "zh" ? "未找到此类型的教学资源" : "No Matching Program Materials"}
                    </p>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      {language === "zh" 
                        ? "没有匹配到当前搜索和筛选选项下的课本资源文件。请尝试更换搜索词或添加新拓展资源。" 
                        : "Try selecting a different material type filter or coordinate matching keywords."}
                    </p>
                  </div>
                </motion.div>
              ) : (
                matchedResources.map((item) => (
                  <motion.div
                    key={item.id}
                    layoutId={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="border border-slate-200/90 bg-white p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition-all space-y-3 flex flex-col md:flex-row md:items-start justify-between gap-4 relative group"
                  >
                    
                    {/* Left details pane mapping */}
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      
                      <div className="h-11 w-11 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                        {getResourceIcon(item.type)}
                      </div>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        
                        <div className="flex flex-wrap items-center gap-2">
                          <h5 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                            {item.title}
                          </h5>
                          {getResourceTypeBadge(item.type)}
                        </div>

                        <p className="text-[11px] text-slate-450 leading-relaxed font-sans text-slate-500 font-medium line-clamp-2">
                          {item.description}
                        </p>

                        {/* Metadata labels row */}
                        <div className="flex flex-wrap gap-y-1 gap-x-4 text-[10px] font-mono text-slate-400 font-bold">
                          <span className="flex items-center gap-1">
                            <Plus className="h-3.5 w-3.5 text-slate-350" />
                            {item.uploadedBy}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-350" />
                            {item.date}
                          </span>
                          <span className="bg-slate-50 text-slate-500 border border-slate-200/50 px-1.5 py-0.5 rounded">
                            {item.size}
                          </span>
                        </div>

                      </div>
                    </div>

                    {/* Right column interaction panel */}
                    <div className="flex md:flex-col items-center justify-end gap-2 text-right self-end md:self-center flex-shrink-0">
                      
                      <div className="flex items-center gap-1.5">
                        
                        {/* Quick preview icon */}
                        <button
                          onClick={() => setPreviewItem(item)}
                          className="px-3 py-1.5 border border-slate-220 text-slate-600 hover:text-blue-600 bg-white hover:bg-slate-50 rounded-xl text-[11px] font-sans font-bold flex items-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer"
                          title="Online Quick Document Preview"
                        >
                          <Eye className="h-4.5 w-4.5" />
                          <span>{language === "zh" ? "在线阅读" : "Read Preview"}</span>
                        </button>

                        {/* Premium client-side local downloader */}
                        <button
                          onClick={() => triggerRealDownload(item)}
                          className="px-3 py-1.5 border border-blue-600 text-white bg-blue-600 hover:bg-blue-700 rounded-xl text-[11px] font-sans font-bold flex items-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer"
                          title="Save Original PDF/PPT"
                        >
                          <Download className="h-4.5 w-4.5" />
                          <span>{language === "zh" ? "本地拉取" : "Download"}</span>
                        </button>
                      
                      </div>

                      {/* Delete resource access key reserved solely for faculty */}
                      {role === "teacher" && (
                        <button
                          onClick={() => handleDeleteResource(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all absolute md:relative top-4 right-4 md:top-auto md:right-auto md:opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Remove material from curriculum"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      )}

                    </div>

                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>

      {/* 3. FLOATING STATUS TOAST BAR NOTIFICATION */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-905 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-xl border border-slate-700/50 shadow-xl flex items-center gap-2"
          >
            <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0 animate-bounce" />
            <span className="font-sans leading-none">{showToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. HIGH-FIDELITY MODAL DOCUMENT PREVIEW DRAWER */}
      <AnimatePresence>
        {previewItem && (
          <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs z-55 flex items-center justify-center p-4">
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-2xl h-[580px] overflow-hidden flex flex-col"
            >
              
              {/* Modal header bar */}
              <div className="border-b border-slate-100 p-4 bg-slate-50 flex justify-between items-center bg-zinc-50 flex-shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="h-8.5 w-8.5 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    {getResourceIcon(previewItem.type)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 truncate max-w-sm md:max-w-md">{previewItem.title}</h4>
                    <p className="text-[10px] text-slate-400 font-mono font-bold uppercase mt-0.5">
                      {language === "zh" ? "讲案在线渲染层" : "Visual Document Render Plate"} • {previewItem.size}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setPreviewItem(null)}
                  className="p-1 px-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Document visual render mock page area */}
              <div className="flex-1 p-6 overflow-y-auto bg-slate-50/50 font-sans leading-relaxed selection:bg-amber-100 select-text">
                <div className="bg-white border border-slate-150 p-6 rounded-xl shadow-xs space-y-4 prose prose-slate">
                  
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-[9px] font-mono bg-blue-50/70 border border-blue-200 font-bold px-2 py-0.5 rounded text-blue-700 tracking-wider">
                      {previewItem.type === "code" ? "SOURCE CODE" : "LECTURE DOCUMENT PREVIEW"}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-2 font-sans tracking-tight">{previewItem.title}</h3>
                    <div className="flex items-center gap-2 text-[10px] text-slate-450 text-slate-400 font-medium font-mono mt-1">
                      <span>By {previewItem.uploadedBy}</span>
                      <span>•</span>
                      <span>Released on {previewItem.date}</span>
                    </div>
                  </div>

                  {/* Body text content */}
                  <div className="text-xs text-slate-750 font-sans leading-relaxed whitespace-pre-wrap">
                    {previewItem.fileContent || (
                      `### ${previewItem.title}\n\n` +
                      `**课程归属**: ${courseTitle}\n` +
                      `**资源说明**: ${previewItem.description}\n\n` +
                      `这是系统自动生成的智能微讲义预读方案。老师可以通过上传更精准的离线 PDF、PPT 讲案文件以覆盖本篇内容。\n\n` +
                      `#### 核心学习与实践建议:\n` +
                      `1. **前置通关知识点检测**: 请复习第一章大纲中提及的概念指标。\n` +
                      `2. **翻转活动配合**: 小组研讨该材料所含的仿真代码架构，做好下阶段课堂交互演示的开发部署准备。\n` +
                      `3. **智能助教互动**: 利用“1-on-1 课程智能体”对其中涉及的高效优化规则或工程瓶颈进行无限制深度追问，打破答疑信息差。`
                    )}
                  </div>

                </div>
              </div>

              {/* Modal footer bar */}
              <div className="border-t border-slate-100 p-3.5 bg-white flex justify-between items-center flex-shrink-0">
                <p className="text-[10px] text-slate-400 font-mono">
                  {language === "zh" ? "支持双向拖动或全终端本地拉取" : "Cross-platform cloud synchronization active."}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewItem(null)}
                    className="px-3.5 py-1.5 border border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    {language === "zh" ? "关闭窗口" : "Close"}
                  </button>
                  <button
                    onClick={() => {
                      triggerRealDownload(previewItem);
                      setPreviewItem(null);
                    }}
                    className="px-3.5 py-1.5 border border-blue-600 text-white bg-blue-600 hover:bg-blue-700 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>{language === "zh" ? "下载源文件" : "Download Source"}</span>
                  </button>
                </div>
              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
