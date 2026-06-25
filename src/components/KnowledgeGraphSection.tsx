import React, { useState, useEffect } from "react";
import { TRANSLATIONS, Language, GraphNode, GraphLink, KnowledgeGraph, TeachingMaterial, QuizData, UserRole } from "../types";
import { 
  Network, 
  Sparkles, 
  BookOpen, 
  PlayCircle, 
  HelpCircle, 
  Flame, 
  TrendingUp, 
  Lightbulb, 
  Compass, 
  Clock, 
  ChevronRight,
  ArrowRight,
  CheckCircle,
  XCircle,
  Edit3,
  Check,
  Award,
  Users,
  CheckSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface KnowledgeGraphSectionProps {
  language: Language;
  courseTitle: string;
  role: UserRole;
}

export default function KnowledgeGraphSection({ language, courseTitle, role }: KnowledgeGraphSectionProps) {
  const t = TRANSLATIONS[language];
  
  const getHashValue = (str: string, max: number) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % max;
  };

  const [loading, setLoading] = useState<boolean>(false);
  const [graphData, setGraphData] = useState<KnowledgeGraph | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // New interactive topology parameters (Hovering, Panning, Zoom)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  // Detail Panel States
  const [activeTab, setActiveTab] = useState<"slides" | "quiz">("slides");
  const [material, setMaterial] = useState<TeachingMaterial | null>(null);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [materialLoading, setMaterialLoading] = useState<boolean>(false);
  
  // Quiz evaluation state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

  // Teacher Editor States
  const [isEditingNode, setIsEditingNode] = useState<boolean>(false);
  const [editLabel, setEditLabel] = useState<string>("");
  const [editDesc, setEditDesc] = useState<string>("");
  const [editDifficulty, setEditDifficulty] = useState<"easy" | "medium" | "hard">("medium");

  // Student Mastery tracking
  const [masteredNodes, setMasteredNodes] = useState<Record<string, boolean>>({});

  const isTeacher = role === "teacher";

  // Dynamic Graph Generation
  useEffect(() => {
    let active = true;
    const fetchGraph = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/course/generate-graph", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: courseTitle, language }),
        });
        const data = await response.json();
        if (active) {
          // Clean Left-to-Right layout logic
          const nodesWithLayout = data.nodes.map((node: GraphNode, index: number, arr: GraphNode[]) => {
            const count = arr.length;
            const x = count <= 1 ? 340 : 100 + (index / (count - 1)) * 480;
            const y = count <= 1 ? 240 : 130 + (index % 2 === 0 ? 40 : 220) + Math.sin(index) * 20;

            return {
              ...node,
              x,
              y
            };
          });
          setGraphData({ nodes: nodesWithLayout, links: data.links });
          setSelectedNode(null);
          setMaterial(null);
          setQuizData(null);
          setIsEditingNode(false);
        }
      } catch (error) {
        console.error("Error fetching map graph:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchGraph();
    return () => { active = false; };
  }, [courseTitle, language]);

  // Load active details when a concept node is selected
  const handleNodeClick = async (node: GraphNode) => {
    setSelectedNode(node);
    setEditLabel(node.label);
    setEditDesc(node.description);
    setEditDifficulty(node.difficulty);
    setIsEditingNode(false);

    setMaterialLoading(true);
    setMaterial(null);
    setQuizData(null);
    setSelectedAnswers({});
    setRevealedAnswers({});
    setActiveTab("slides");

    try {
      // Parallel API fetching
      const [matRes, qzRes] = await Promise.all([
        fetch("/api/course/generate-material", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conceptName: node.label, language }),
        }),
        fetch("/api/course/generate-quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conceptName: node.label, count: 3, language }),
        })
      ]);

      const matData = await matRes.json();
      const qzData = await qzRes.json();

      setMaterial(matData);
      setQuizData(qzData);
    } catch (error) {
      console.error("Error loading node assets:", error);
    } finally {
      setMaterialLoading(false);
    }
  };

  const saveNodeEdits = () => {
    if (!selectedNode || !graphData) return;
    
    // Update selectedNode state locally
    const updatedSelectedNode = {
      ...selectedNode,
      label: editLabel,
      description: editDesc,
      difficulty: editDifficulty
    };
    setSelectedNode(updatedSelectedNode);

    // Update in graphData nodes array locally
    const updatedNodes = graphData.nodes.map(n => 
      n.id === selectedNode.id ? updatedSelectedNode : n
    );
    setGraphData({
      ...graphData,
      nodes: updatedNodes
    });
    
    setIsEditingNode(false);
  };

  // Student toggles node mastery
  const toggleNodeMastery = (nodeId: string) => {
    setMasteredNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case "easy": return "bg-emerald-100 text-emerald-900 border-emerald-300";
      case "medium": return "bg-amber-100 text-amber-900 border-amber-300";
      case "hard": return "bg-rose-100 text-rose-900 border-rose-300";
      default: return "bg-indigo-100 text-indigo-900 border-indigo-300";
    }
  };

  // Find node by ID helper
  const getNodeCoordinates = (id: string) => {
    const node = graphData?.nodes.find(n => n.id === id);
    return { x: node?.x || 200, y: node?.y || 200 };
  };

  return (
    <div className="space-y-6">
      {/* Visual Header */}
      <div className="border border-slate-200 bg-white p-5 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold font-sans text-slate-900 flex items-center gap-2">
            <Network className={`h-5 w-5 ${isTeacher ? "text-blue-600" : "text-emerald-600"}`} />
            {isTeacher ? (language === "zh" ? "数字化核心教学图谱研发" : "Interactive Concept Map Authoring") : (language === "zh" ? "全息知识图谱与概念评测" : "My Concept Mastery Roadmap")}
          </h3>
          <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
            {isTeacher
              ? (language === "zh" ? "作为[教师/教研专家]，您可以点击任意节点。除了在线获得课件幻灯片和大纲设计外，还能即时编辑节点名称、层级、难度标签，或者进行出题预审。" : "Configure nodes, update taxonomies, and view instructional suggestions.")
              : (language === "zh" ? "点击任意节点，点亮并精讲核心概念。查阅右侧AI讲义后，完成配套的[自测答卷]，答对通关即获学力星章认证。" : "Explore outlines, take concept self-tests, and verify competencies.")}
          </p>
        </div>
        <div className="text-xs bg-slate-100 text-slate-800 border border-slate-350 px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-mono font-bold">
          <Flame className="h-4 w-4 text-amber-500 animate-pulse" />
          {isTeacher ? "Faculty Draft Locked" : "Self-track Stars Active"}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* SVG Canvas Map Box */}
        <div className="xl:col-span-7 border border-slate-200 bg-slate-50 rounded-2xl shadow-sm overflow-hidden relative min-h-[500px]">
          <div className="absolute top-4 left-4 z-10 space-y-1 select-none pointer-events-none">
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 bg-slate-800 text-white rounded-md tracking-wider">
              {isTeacher ? (language === "zh" ? "教研拓扑设计画布" : "Curricula Design Canvas") : (language === "zh" ? "我的自主学力拓扑图" : "My Concept Map Canvas")}
            </span>
          </div>

          {/* Dynamic Category Filtering dashboard */}
          <div className="absolute top-12 left-4 z-10 flex flex-wrap gap-2 pointer-events-auto bg-white/95 backdrop-blur-xs p-2 rounded-xl border border-slate-200/80 shadow-md">
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase mr-1">{language === "zh" ? "难度过滤" : "Difficulty"}:</span>
              {["all", "easy", "medium", "hard"].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer capitalize ${
                    difficultyFilter === diff
                      ? "bg-purple-650 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {diff === "all" ? (language === "zh" ? "全部" : "All") : (language === "zh" ? (diff === "easy" ? "简单" : diff === "medium" ? "中等" : "重难点") : diff)}
                </button>
              ))}
            </div>
          </div>

          {/* Canvas zoom and pan control utility */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-2.5 py-1.5 rounded-xl border border-slate-200/80 shadow-sm">
            <button
              onClick={() => setZoomScale(prev => Math.min(prev + 0.15, 2.0))}
              className="px-1 text-slate-600 hover:text-blue-600 font-bold transition-all hover:scale-110"
              title="Zoom In"
            >
              ＋
            </button>
            <span className="text-[10px] font-mono font-bold text-slate-400 select-none px-1">
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              onClick={() => setZoomScale(prev => Math.max(prev - 0.15, 0.5))}
              className="px-1 text-slate-600 hover:text-blue-600 font-bold transition-all hover:scale-110"
              title="Zoom Out"
            >
              －
            </button>
            <div className="w-px h-3 bg-slate-200" />
            <button
              onClick={() => {
                setZoomScale(1.0);
                setPanOffset({ x: 0, y: 0 });
              }}
              className="text-[10px] font-bold text-slate-500 hover:text-blue-600 px-1 hover:scale-105 transition-all"
              title="Reset View"
            >
              {language === "zh" ? "自适应" : "Reset"}
            </button>
          </div>

          {/* Interactive Legend Overlay */}
          <div className="absolute bottom-4 left-4 z-10 flex flex-wrap gap-x-4 gap-y-1.5 bg-white/95 backdrop-blur-xs px-3.5 py-2.5 rounded-xl border border-slate-200/80 shadow-sm max-w-sm md:max-w-md pointer-events-none select-none">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-650">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span>{language === "zh" ? "简单核心" : "Easy Node"}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-650">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              <span>{language === "zh" ? "中等熟练" : "Medium Node"}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-650">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
              <span>{language === "zh" ? "重难点攻关" : "Hard Node"}</span>
            </div>
            <div className="w-px h-3.5 bg-slate-200 hidden sm:inline" />
            <div className="flex items-center gap-1 text-[9.5px] text-slate-500 font-bold uppercase">
              <span>{language === "zh" ? "⭐表示我已点亮" : "⭐ = Mastered"}</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-white/70 animate-fade"
              >
                <div className="h-8 w-8 border-3 border-transparent border-t-blue-600 border-l-blue-600 rounded-full animate-spin"></div>
                <p className="text-xs font-bold text-slate-800">{t.generating}</p>
              </motion.div>
            ) : graphData ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full h-full bg-slate-50/50 overflow-hidden"
              >
                <svg
                  width="100%"
                  height="480"
                  viewBox="0 0 700 480"
                  onMouseDown={(e) => {
                    const target = e.target as SVGElement;
                    if (target.id === "canvas-grid" || target.tagName === "svg" || target.tagName === "line" || target.tagName === "path") {
                      setIsPanning(true);
                      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
                    }
                  }}
                  onMouseMove={(e) => {
                    if (isPanning) {
                      setPanOffset({
                        x: e.clientX - panStart.x,
                        y: e.clientY - panStart.y
                      });
                    }
                  }}
                  onMouseUp={() => setIsPanning(false)}
                  onMouseLeave={() => setIsPanning(false)}
                  className="w-full h-full block cursor-grab active:cursor-grabbing select-none"
                >
                  <defs>
                    <pattern id="grid-map" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#f1f5f9" strokeWidth="1" />
                      <circle cx="0" cy="0" r="1.2" fill="#e2e8f0" />
                    </pattern>
                  </defs>

                  <rect width="100%" height="100%" fill="url(#grid-map)" id="canvas-grid" />

                  <g transform={`translate(${panOffset.x}, ${panOffset.y}) scale(${zoomScale})`}>
                    
                    {/* SVG Links Bezier lines */}
                    {graphData.links.map((link, idx) => {
                      const start = getNodeCoordinates(link.source);
                      const end = getNodeCoordinates(link.target);
                      const midX = (start.x + end.x) / 2;
                      const midY = (start.y + end.y) / 2;

                      const isLinkHighlighted = 
                        hoveredNodeId === link.source || 
                        hoveredNodeId === link.target ||
                        selectedNode?.id === link.source ||
                        selectedNode?.id === link.target;

                      const isAnyHovered = hoveredNodeId !== null || selectedNode !== null;
                      const pathD = `M ${start.x} ${start.y} C ${(start.x + end.x) / 2} ${start.y}, ${(start.x + end.x) / 2} ${end.y}, ${end.x} ${end.y}`;

                      return (
                        <g key={idx} className="transition-all duration-350">
                          {isLinkHighlighted && (
                            <path
                              d={pathD}
                              fill="none"
                              stroke={isTeacher ? "#3b82f6" : "#10b981"}
                              strokeWidth="4"
                              className="opacity-25 blur-[2px]"
                            />
                          )}

                          <path
                            d={pathD}
                            fill="none"
                            stroke={isLinkHighlighted ? (isTeacher ? "#2563eb" : "#10b981") : "#cbd5e1"}
                            strokeWidth={isLinkHighlighted ? "2" : "1.25"}
                            className="transition-all duration-250"
                            style={{
                              opacity: (() => {
                                const sourceNode = graphData.nodes.find(n => n.id === link.source);
                                const targetNode = graphData.nodes.find(n => n.id === link.target);
                                if (sourceNode && targetNode) {
                                  const sMatches = difficultyFilter === "all" || sourceNode.difficulty === difficultyFilter;
                                  const tMatches = difficultyFilter === "all" || targetNode.difficulty === difficultyFilter;
                                  if (!sMatches || !tMatches) return 0.05;
                                }
                                return isAnyHovered ? (isLinkHighlighted ? 1 : 0.15) : 0.75;
                              })()
                            }}
                          />
                          
                          {/* flowing knowledge particles */}
                          <circle r="3.5" fill={isLinkHighlighted ? (isTeacher ? "#2563eb" : "#10b981") : "#94a3b8"}
                            style={{
                              opacity: (() => {
                                const sourceNode = graphData.nodes.find(n => n.id === link.source);
                                const targetNode = graphData.nodes.find(n => n.id === link.target);
                                if (sourceNode && targetNode) {
                                  const sMatches = difficultyFilter === "all" || sourceNode.difficulty === difficultyFilter;
                                  const tMatches = difficultyFilter === "all" || targetNode.difficulty === difficultyFilter;
                                  if (!sMatches || !tMatches) return 0.05;
                                }
                                return 1;
                              })()
                            }}
                          >
                            <animateMotion
                              path={pathD}
                              dur={`${3.0 + (idx % 3) * 1.5}s`}
                              repeatCount="indefinite"
                            />
                          </circle>

                          {/* mid tags */}
                          <g transform={`translate(${midX}, ${midY})`} style={{
                            opacity: (() => {
                              const sourceNode = graphData.nodes.find(n => n.id === link.source);
                              const targetNode = graphData.nodes.find(n => n.id === link.target);
                              if (sourceNode && targetNode) {
                                const sMatches = difficultyFilter === "all" || sourceNode.difficulty === difficultyFilter;
                                  const tMatches = difficultyFilter === "all" || targetNode.difficulty === difficultyFilter;
                                if (!sMatches || !tMatches) return 0.04;
                              }
                              return isAnyHovered ? (isLinkHighlighted ? 1 : 0.08) : 0.85;
                            })()
                          }}>
                            <rect
                              x="-38"
                              y="-7"
                              width="76"
                              height="14"
                              fill="#ffffff"
                              stroke={isLinkHighlighted ? "#2563eb" : "#e2e8f0"}
                              strokeWidth="0.75"
                              rx="3"
                              className="shadow-xs"
                            />
                            <text
                              textAnchor="middle"
                              y="3"
                              fontSize="7.5"
                              fontWeight="bold"
                              fontFamily="monospace"
                              fill={isLinkHighlighted ? "#2563eb" : "#64748b"}
                            >
                              {link.label}
                            </text>
                          </g>
                        </g>
                      );
                    })}

                    {/* SVG Nodes Cards Circle Bubble */}
                    {graphData.nodes.map((node, idx) => {
                      const isSelected = selectedNode?.id === node.id;
                      const isNodeMastered = !!masteredNodes[node.id];
                      
                      const isNodeConnected = isSelected || hoveredNodeId === node.id || (
                        hoveredNodeId !== null && graphData.links.some(l => 
                          (l.source === node.id && l.target === hoveredNodeId) ||
                          (l.target === node.id && l.source === hoveredNodeId)
                        )
                      ) || (
                        selectedNode !== null && graphData.links.some(l => 
                          (l.source === node.id && l.target === selectedNode.id) ||
                          (l.target === node.id && l.source === selectedNode.id)
                        )
                      );

                      const isAnyInteractive = hoveredNodeId !== null || selectedNode !== null;

                      // Standard Card node boundaries
                      const nodeWidth = 145;
                      const nodeHeight = 36;
                      const halfW = nodeWidth / 2;
                      const halfH = nodeHeight / 2;

                      const matchesFilter = difficultyFilter === "all" || node.difficulty === difficultyFilter;

                      return (
                        <g
                          key={node.id}
                          transform={`translate(${node.x}, ${node.y})`}
                          onClick={() => handleNodeClick(node)}
                          onMouseEnter={() => setHoveredNodeId(node.id)}
                          onMouseLeave={() => setHoveredNodeId(null)}
                          className="cursor-pointer group select-none transition-all duration-150"
                          style={{
                            opacity: (() => {
                              if (!matchesFilter) return 0.12;
                              return isAnyInteractive ? (isNodeConnected ? 1 : 0.3) : 1;
                            })()
                          }}
                        >
                          {isSelected && (
                            <rect
                              x={-halfW - 3}
                              y={-halfH - 3}
                              width={nodeWidth + 6}
                              height={nodeHeight + 6}
                              rx="12"
                              fill="none"
                              stroke={isTeacher ? "#2563eb" : "#10b981"}
                              strokeWidth="2.5"
                              className="animate-pulse"
                              style={{ opacity: 0.6 }}
                            />
                          )}

                          {/* Main container */}
                          <rect
                            x={-halfW}
                            y={-halfH}
                            width={nodeWidth}
                            height={nodeHeight}
                            rx="9"
                            fill={isSelected ? "#f0f6ff" : isNodeMastered ? "#f0fdf4" : "#ffffff"}
                            stroke={
                              isSelected 
                                ? isTeacher ? "#2563eb" : "#10b981"
                                : isNodeMastered 
                                  ? "#10b981"
                                  : node.difficulty === "easy" 
                                    ? "#34d399" 
                                    : node.difficulty === "medium" 
                                      ? "#fbbf24" 
                                      : "#c084fc"
                            }
                            strokeWidth={isSelected ? "2" : isNodeMastered ? "1.5" : "1"}
                            className="transition-all duration-250 group-hover:shadow-md shadow-sm"
                          />

                          {/* Side color ribbon */}
                          <path
                            d={`M ${-halfW} ${-halfH + 4} A 4 4 0 0 1 ${-halfW + 4} ${-halfH} L ${-halfW + 4} ${halfH} A 4 4 0 0 1 ${-halfW} ${halfH - 4} Z`}
                            fill={
                              node.difficulty === "easy" 
                                ? "#10b981" 
                                : node.difficulty === "medium" 
                                  ? "#f59e0b" 
                                  : "#a855f7"
                            }
                          />

                          {/* Left icon dot or star */}
                          <text
                            x={-halfW + 10}
                            y="3"
                            fontSize="9"
                            className="font-bold fill-amber-500"
                          >
                            {isNodeMastered ? "⭐" : "•"}
                          </text>

                          {/* Label text */}
                          <text
                            x={-halfW + 24}
                            y="4"
                            fontSize="9"
                            fontWeight="bold"
                            className="font-sans font-bold"
                            fill={isSelected ? "#1e40af" : isNodeMastered ? "#064e3b" : "#334155"}
                          >
                            {node.label.length > 12 ? `${node.label.slice(0, 11)}..` : node.label}
                          </text>

                          {/* Right difficulty marker */}
                          <circle
                            cx={halfW - 12}
                            cy="0"
                            r="3.2"
                            fill={
                              node.difficulty === "easy" ? "#10b981" :
                              node.difficulty === "medium" ? "#f59e0b" : "#ef4444"
                            }
                          />
                        </g>
                      );
                    })}

                  </g>
                </svg>
              </motion.div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-slate-400 text-xs font-mono">{t.noData}</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Active Workshop Board (HEAVILY CUSTOMIZED BY ROLE) */}
        <div className="xl:col-span-5 flex flex-col min-h-[500px]">
          <AnimatePresence mode="wait">
            {!selectedNode ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 p-8 flex flex-col justify-center items-center text-center space-y-4 shadow-inner"
              >
                <div className="border border-slate-100 rounded-full h-12 w-12 bg-white flex items-center justify-center shadow-sm animate-bounce">
                  <Compass className={`h-6 w-6 ${isTeacher ? "text-blue-500" : "text-emerald-500"}`} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800">
                    {isTeacher ? "教研节点微课工作台" : "核心概念自学卡片"}
                  </p>
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                    {isTeacher
                      ? (language === "zh" ? "← 请在左侧大纲拓扑画布中，点击任意一章节点，打开教案备课面板，可即时修改知识层级并重新设计题目。" : "← Click any concept node on left canvas to optimize lecture notes and edit configurations.")
                      : (language === "zh" ? "← 请在左侧全景知识图中，点击任意圆圈概念，阅读AI精讲幻灯大纲并参与[答卷测试]获得星章！" : "← Click any concept bubble on left, study slide outlines, and complete the instant test to master concepts.")}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex-1 border border-slate-250/70 bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden"
              >
                {/* Panel Node Header with Editor for Teachers */}
                <div className="border-b border-slate-100 p-5 bg-slate-50/50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 border rounded-full uppercase tracking-wider ${
                      isTeacher ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}>
                      {isTeacher ? (language === "zh" ? "教研研发节点" : "Faculty Node Core") : (language === "zh" ? "我正在攻坚的概念" : "Selected Concept Core")}
                    </span>
                    
                    {!isTeacher && (
                      <button
                        onClick={() => toggleNodeMastery(selectedNode.id)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all shadow-xs border ${
                          masteredNodes[selectedNode.id]
                            ? "bg-emerald-500 border-emerald-600 text-white"
                            : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        <span>{masteredNodes[selectedNode.id] ? "⭐ 已通关点亮" : "⚪ 标记我已学懂"}</span>
                      </button>
                    )}
                  </div>

                  {/* Editable Fields for Teachers vs Standard for Students */}
                  {isEditingNode && isTeacher ? (
                    <div className="space-y-3.5 bg-white p-3.5 border border-blue-100 rounded-xl">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 font-bold uppercase block">节点名称 (Label)</label>
                        <input
                          value={editLabel}
                          onChange={(e) => setEditLabel(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 font-bold uppercase block">知识内涵概述 (Description)</label>
                        <textarea
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none h-14"
                        />
                      </div>
                      <div className="flex justify-between items-center gap-3">
                        <div className="flex gap-1 items-center">
                          <span className="text-[10px] font-mono font-bold text-slate-400 mr-1">认知难度:</span>
                          {(["easy", "medium", "hard"] as const).map(d => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setEditDifficulty(d)}
                              className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded capitalize ${
                                editDifficulty === d
                                  ? "bg-slate-900 text-white"
                                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                              }`}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => setIsEditingNode(false)}
                            className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-semibold"
                          >
                            取消
                          </button>
                          <button
                            onClick={saveNodeEdits}
                            className="px-2.5 py-1 bg-blue-600 text-white rounded text-xs font-bold flex items-center gap-1 shadow-sm"
                          >
                            <Check className="h-3.5 w-3.5" /> 保存
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <h4 className="text-base font-bold text-slate-950 flex items-center gap-1.5">
                          {selectedNode.label}
                          {masteredNodes[selectedNode.id] && <span className="text-sm">⭐</span>}
                        </h4>
                        
                        {isTeacher && (
                          <button
                            onClick={() => {
                              setEditLabel(selectedNode.label);
                              setEditDesc(selectedNode.description);
                              setEditDifficulty(selectedNode.difficulty);
                              setIsEditingNode(true);
                            }}
                            className="px-2.5 py-1 border border-slate-200 rounded-lg text-[10px] font-bold text-blue-600 bg-white hover:bg-slate-50 flex items-center gap-1 transition-all"
                          >
                            <Edit3 className="h-3 w-3" />
                            编辑本章拓扑标签
                          </button>
                        )}
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed">{selectedNode.description}</p>
                    </div>
                  )}

                  {/* Additional Instructor-Only Mastery Diagnostics */}
                  {isTeacher && (
                    <div className="bg-blue-50/40 p-3 rounded-xl border border-blue-100/40 flex items-center justify-between gap-3 text-[11px]">
                      <div className="flex items-center gap-1.5 text-slate-650">
                        <Users className="h-4 w-4 text-blue-500 flex-shrink-0" />
                        <span>班级当前掌握度诊断:</span>
                      </div>
                      <div className="font-mono font-bold text-blue-800">
                        {72 + getHashValue(selectedNode.label, 18)}% (中位偏高)
                      </div>
                    </div>
                  )}
                </div>

                {/* Tab Switcher */}
                <div className="border-b border-slate-100 bg-slate-50/30 p-1 flex items-center gap-1.5 h-12 select-none">
                  <button
                    onClick={() => setActiveTab("slides")}
                    className={`flex-1 text-xs font-semibold py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "slides" ? "bg-white text-blue-700 shadow-sm border border-slate-100" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <BookOpen className="h-4 w-4" />
                    {isTeacher ? "教研精讲课件 (Notes)" : "自学讲义精讲 (Notes)"}
                  </button>
                  <button
                    onClick={() => setActiveTab("quiz")}
                    className={`flex-1 text-xs font-semibold py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "quiz" ? "bg-white text-blue-700 shadow-sm border border-slate-100" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    {isTeacher ? "智能出题库预审 (Test)" : "通关即时自测答卷 (Test)"}
                  </button>
                </div>

                {/* Content Panel Area */}
                <div className="flex-1 p-5 overflow-y-auto max-h-[380px] bg-slate-50/50">
                  {materialLoading ? (
                    <div className="h-full flex flex-col justify-center items-center space-y-2.5 py-16">
                      <div className="h-6 w-6 border-2 border-slate-350 border-t-indigo-500 rounded-full animate-spin"></div>
                      <p className="text-[11px] font-mono text-slate-400">{t.generating}</p>
                    </div>
                  ) : activeTab === "slides" && material ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-5"
                    >
                      {/* Dynamic Introduction */}
                      <div className="border border-blue-100 bg-blue-50/30 p-4 rounded-xl space-y-1">
                        <span className="text-[9px] font-mono font-bold text-blue-800 tracking-wider uppercase block">
                          AI INTRODUCTORY HOOK
                        </span>
                        <p className="text-xs text-slate-750 leading-relaxed italic">
                          "{material.intro}"
                        </p>
                      </div>

                      {/* Render Slides List */}
                      <div className="space-y-4">
                        <h5 className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                          {isTeacher ? "教研推荐幻灯片纲要" : "精选自习幻灯大纲"}
                        </h5>
                        
                        {material.slides.map((slide, sIdx) => (
                          <div key={sIdx} className="border border-slate-150 bg-white p-4 rounded-xl space-y-3 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-center bg-slate-50/50 -mx-4 -mt-4 mb-3 px-4 py-2.5 border-b border-slate-100 text-xs font-semibold font-sans text-slate-700">
                              <span className="text-blue-750">{t.step} 0{sIdx + 1}</span>
                              <span className="text-slate-600 font-bold">{slide.title}</span>
                            </div>

                            <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-650 leading-normal">
                              {slide.points.map((p, pIdx) => (
                                <li key={pIdx}>{p}</li>
                              ))}
                            </ul>

                            {slide.activity && (
                              <div className="pt-2.5 border-t border-slate-100 flex items-start gap-2 text-[11px] text-amber-900 font-medium">
                                <PlayCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                                <p className="bg-amber-50/40 rounded-xl p-3 border border-amber-100 w-full">{slide.activity}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Active Classroom Activities workshop */}
                      {material.classroomActivity && (
                        <div className="border border-emerald-100 bg-emerald-50/30 p-4 rounded-xl space-y-2">
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-bold text-slate-900 text-emerald-950 flex items-center gap-1">
                              <Flame className="h-4 w-4 text-amber-500" />
                              {material.classroomActivity.title}
                            </h5>
                            <span className="text-[10px] font-mono font-bold bg-white border border-emerald-250 px-2 py-0.5 rounded-full text-emerald-800">
                              {material.classroomActivity.duration}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {material.classroomActivity.description}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ) : activeTab === "quiz" && quizData ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-6"
                    >
                      {quizData.quizzes.map((quiz, qidx) => {
                        const answerSelected = selectedAnswers[quiz.id] !== undefined;
                        const isCorrect = selectedAnswers[quiz.id] === quiz.answer;
                        const isRevealed = revealedAnswers[quiz.id];

                        return (
                          <div key={quiz.id} className="border border-slate-150 bg-white p-4 rounded-xl space-y-4 shadow-sm">
                            <div className="flex justify-between items-start gap-3">
                              <span className="h-6 w-6 rounded-full bg-blue-50 text-blue-700 font-mono text-xs font-bold flex items-center justify-center flex-shrink-0">
                                {qidx + 1}
                              </span>
                              <p className="text-xs font-bold text-slate-850 leading-relaxed">
                                {quiz.question}
                              </p>
                            </div>

                            {/* Option selections */}
                            <div className="space-y-2 pl-9">
                              {quiz.options.map((opt, oidx) => {
                                const isOptionSelected = selectedAnswers[quiz.id] === oidx;
                                return (
                                  <button
                                    key={oidx}
                                    type="button"
                                    id={`quiz-${quiz.id}-opt-${oidx}`}
                                    onClick={() => {
                                      if (!answerSelected) {
                                        setSelectedAnswers({ ...selectedAnswers, [quiz.id]: oidx });
                                        
                                        // Auto-star mastery if they pass the first question correctly in student mode
                                        if (oidx === quiz.answer && !isTeacher) {
                                          setMasteredNodes(prev => ({
                                            ...prev,
                                            [selectedNode.id]: true
                                          }));
                                        }
                                      }
                                    }}
                                    className={`w-full text-left px-4 py-2.5 rounded-xl border transition-all text-xs font-medium ${
                                      isOptionSelected 
                                        ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100" 
                                        : answerSelected 
                                          ? "bg-slate-50 text-slate-400 border-slate-150 cursor-not-allowed" 
                                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-950"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Results & Reveal details */}
                            {answerSelected && (
                              <div className="pl-9 space-y-3.5">
                                {/* Result Notification */}
                                <div className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-semibold ${
                                  isCorrect ? "border-emerald-100 bg-emerald-50/50 text-emerald-950" : "border-rose-100 bg-rose-50/50 text-rose-950"
                                }`}>
                                  {isCorrect ? (
                                    <>
                                      <CheckCircle className="h-4 w-4 text-emerald-700" />
                                      {t.questionCorrect} {!isTeacher && "（该节点已自动解锁点亮 ⭐）"}
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="h-4 w-4 text-rose-700" />
                                      {t.questionIncorrect}
                                    </>
                                  )}
                                </div>

                                <button
                                  onClick={() => setRevealedAnswers({ ...revealedAnswers, [quiz.id]: !isRevealed })}
                                  className="text-[11px] font-mono font-bold text-blue-750 flex items-center gap-1 hover:text-blue-900 transition-colors"
                                >
                                  {isRevealed ? t.hiddenAnswer : t.revealAnswer}
                                  <ChevronRight className="h-3 w-3" />
                                </button>

                                <AnimatePresence>
                                  {isRevealed && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      className="overflow-hidden"
                                    >
                                      <div className="bg-amber-50/30 p-3.5 border border-amber-100 rounded-xl text-xs leading-relaxed text-slate-650">
                                        <p className="font-bold text-amber-950 flex items-center gap-1 mb-1">
                                          <Lightbulb className="h-4 w-4" />
                                          {isTeacher ? "出题大教授权威详解:" : "主讲助教考点大揭秘:"}
                                        </p>
                                        {quiz.explanation}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </motion.div>
                  ) : (
                    <div className="h-full flex items-center justify-center py-20">
                      <p className="text-slate-400 text-xs font-mono">{t.noData}</p>
                    </div>
                  )}
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
