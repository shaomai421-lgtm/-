import React, { useState, useEffect } from "react";
import { TRANSLATIONS, Language, GraphNode, GraphLink, KnowledgeGraph, TeachingMaterial, QuizData } from "../types";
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
  XCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface KnowledgeGraphSectionProps {
  language: Language;
  courseTitle: string;
}

export default function KnowledgeGraphSection({ language, courseTitle }: KnowledgeGraphSectionProps) {
  const t = TRANSLATIONS[language];
  const [loading, setLoading] = useState<boolean>(false);
  const [graphData, setGraphData] = useState<KnowledgeGraph | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // New interactive topology parameters (Hovering, Panning, Zoom)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [levelFilter, setLevelFilter] = useState<number | "all">("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  // Detail Panel States
  const [activeTab, setActiveTab] = useState<"slides" | "quiz">("slides");
  const [material, setMaterial] = useState<TeachingMaterial | null>(null);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [materialLoading, setMaterialLoading] = useState<boolean>(false);
  
  // Quiz evaluation state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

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
          // Clean Left-to-Right layout logic to keep nodes highly visible, ordered and free of overlaps
          const nodesWithLayout = data.nodes.map((node: GraphNode, index: number, arr: GraphNode[]) => {
            const level1Nodes = arr.filter(n => n.level === 1);
            const level2Nodes = arr.filter(n => n.level === 2);
            const level3Nodes = arr.filter(n => n.level === 3);

            let x = 350;
            let y = 240;

            if (node.level === 1) {
              const idx = level1Nodes.findIndex(n => n.id === node.id);
              x = 100;
              const count = level1Nodes.length;
              y = count <= 1 ? 240 : 120 + (idx / (count - 1)) * 240;
            } else if (node.level === 2) {
              const idx = level2Nodes.findIndex(n => n.id === node.id);
              x = 345;
              const count = level2Nodes.length;
              y = count <= 1 ? 240 : 60 + (idx / (count - 1)) * 360;
            } else if (node.level === 3) {
              const idx = level3Nodes.findIndex(n => n.id === node.id);
              x = 585;
              const count = level3Nodes.length;
              y = count <= 1 ? 240 : 40 + (idx / (count - 1)) * 400;
            }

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

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case "easy": return "bg-emerald-100 text-emerald-900 border-emerald-300";
      case "medium": return "bg-amber-100 text-amber-900 border-amber-300";
      case "hard": return "bg-rose-100 text-rose-900 border-rose-300";
      default: return "bg-indigo-100 text-indigo-900 border-indigo-300";
    }
  };

  const currentLevelLabel = (lvl: number) => {
    if (lvl === 1) return t.nodeLevel1;
    if (lvl === 2) return t.nodeLevel2;
    return t.nodeLevel3;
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
            <Network className="h-5 w-5 text-blue-600" />
            {t.graphTitle}
          </h3>
          <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
            {t.graphDesc}
          </p>
        </div>
        <div className="text-xs bg-blue-50 text-blue-750 border border-blue-150 px-3 py-1.5 rounded-xl flex items-center gap-1 font-mono font-bold">
          <Flame className="h-4 w-4 text-amber-500 animate-pulse" />
          {language === "zh" ? "全息拓扑连接已锁定" : "Holographic Topologies Ready"}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* SVG Canvas Map Box */}
        <div className="xl:col-span-7 border border-slate-200 bg-slate-50 rounded-2xl shadow-sm overflow-hidden relative min-h-[500px]">
          <div className="absolute top-4 left-4 z-10 space-y-1 select-none pointer-events-none">
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 bg-slate-800 text-white rounded-md tracking-wider">
              {language === "zh" ? "全息互动拓扑画布" : "Interactive Topology Canvas"}
            </span>
          </div>

          {/* Dynamic Category Filtering dashboard */}
          <div className="absolute top-12 left-4 z-10 flex flex-wrap gap-2 pointer-events-auto bg-white/95 backdrop-blur-xs p-2 rounded-xl border border-slate-200/80 shadow-md">
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase mr-1">{language === "zh" ? "层级" : "Lvl"}:</span>
              {["all", 1, 2, 3].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevelFilter(lvl as any)}
                  className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer ${
                    levelFilter === lvl
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {lvl === "all" ? (language === "zh" ? "全部" : "All") : `L${lvl}`}
                </button>
              ))}
            </div>
            <div className="w-px h-3.5 bg-slate-200 self-center" />
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase mr-1">{language === "zh" ? "难度" : "Diff"}:</span>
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
              <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
              <span>{language === "zh" ? "核心模块 (Lvl 1)" : "Core (Lvl 1)"}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-650">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8b5cf6]" />
              <span>{language === "zh" ? "核心概念 (Lvl 2)" : "Concept (Lvl 2)"}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-650">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" />
              <span>{language === "zh" ? "实操技能 (Lvl 3)" : "Skill (Lvl 3)"}</span>
            </div>
            <div className="w-px h-3.5 bg-slate-200 hidden sm:inline" />
            <div className="flex items-center gap-1 text-[9.5px] text-slate-400 font-medium font-sans">
              <span>{language === "zh" ? "💡 拖动背景平移，悬浮高亮连接" : "💡 Drag backend to pan"}</span>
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
                    {/* Visual architectural blueprint grid backdrop */}
                    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#f1f5f9" strokeWidth="1" />
                      <circle cx="0" cy="0" r="1.2" fill="#e2e8f0" />
                    </pattern>
                  </defs>

                  {/* Blueprint Grid Fill */}
                  <rect width="100%" height="100%" fill="url(#grid)" id="canvas-grid" />

                  {/* Transformed Group supporting Drag/Pan & Scale */}
                  <g transform={`translate(${panOffset.x}, ${panOffset.y}) scale(${zoomScale})`}>
                    
                    {/* SVG Links Line Paths (Bezier Curves with flow particles) */}
                    {graphData.links.map((link, idx) => {
                      const start = getNodeCoordinates(link.source);
                      const end = getNodeCoordinates(link.target);
                      const midX = (start.x + end.x) / 2;
                      const midY = (start.y + end.y) / 2;

                      // Highlight condition when hovering or selecting
                      const isLinkHighlighted = 
                        hoveredNodeId === link.source || 
                        hoveredNodeId === link.target ||
                        selectedNode?.id === link.source ||
                        selectedNode?.id === link.target;

                      const isAnyHovered = hoveredNodeId !== null || selectedNode !== null;

                      // Cubic Bezier path definition for smooth horizontal flow
                      const pathD = `M ${start.x} ${start.y} C ${(start.x + end.x) / 2} ${start.y}, ${(start.x + end.x) / 2} ${end.y}, ${end.x} ${end.y}`;

                      return (
                        <g key={idx} className="transition-all duration-300">
                          {/* Underglow for active links */}
                          {isLinkHighlighted && (
                            <path
                              d={pathD}
                              fill="none"
                              stroke="#60a5fa"
                              strokeWidth="4"
                              className="opacity-25 blur-[2px]"
                            />
                          )}

                          <path
                            d={pathD}
                            fill="none"
                            stroke={isLinkHighlighted ? "#3b82f6" : "#cbd5e1"}
                            strokeWidth={isLinkHighlighted ? "2" : "1.25"}
                            strokeDasharray={idx % 4 === 0 && !isLinkHighlighted ? "4 4" : "none"}
                            className="transition-all duration-200"
                            style={{
                              opacity: (() => {
                                const sourceNode = graphData.nodes.find(n => n.id === link.source);
                                const targetNode = graphData.nodes.find(n => n.id === link.target);
                                if (sourceNode && targetNode) {
                                  const sMatches = (levelFilter === "all" || sourceNode.level === levelFilter) && (difficultyFilter === "all" || sourceNode.difficulty === difficultyFilter);
                                  const tMatches = (levelFilter === "all" || targetNode.level === levelFilter) && (difficultyFilter === "all" || targetNode.difficulty === difficultyFilter);
                                  if (!sMatches || !tMatches) return 0.05;
                                }
                                return isAnyHovered ? (isLinkHighlighted ? 1 : 0.15) : 0.75;
                              })()
                            }}
                          />
                          
                          {/* Animated flowing knowledge particle particle along the bezier path */}
                          <circle r="3.2" fill={isLinkHighlighted ? "#3b82f4" : "#94a3b8"} className="shadow-xs"
                            style={{
                              opacity: (() => {
                                const sourceNode = graphData.nodes.find(n => n.id === link.source);
                                const targetNode = graphData.nodes.find(n => n.id === link.target);
                                if (sourceNode && targetNode) {
                                  const sMatches = (levelFilter === "all" || sourceNode.level === levelFilter) && (difficultyFilter === "all" || sourceNode.difficulty === difficultyFilter);
                                  const tMatches = (levelFilter === "all" || targetNode.level === levelFilter) && (difficultyFilter === "all" || targetNode.difficulty === difficultyFilter);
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

                          {/* Curved Link tag label on midpoint */}
                          <g transform={`translate(${midX}, ${midY})`} style={{
                            opacity: (() => {
                              const sourceNode = graphData.nodes.find(n => n.id === link.source);
                              const targetNode = graphData.nodes.find(n => n.id === link.target);
                              if (sourceNode && targetNode) {
                                const sMatches = (levelFilter === "all" || sourceNode.level === levelFilter) && (difficultyFilter === "all" || sourceNode.difficulty === difficultyFilter);
                                const tMatches = (levelFilter === "all" || targetNode.level === levelFilter) && (difficultyFilter === "all" || targetNode.difficulty === difficultyFilter);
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
                              stroke={isLinkHighlighted ? "#3b82f6" : "#e2e8f0"}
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
                      
                      // Highlight condition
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

                      const matchesLevel = levelFilter === "all" || node.level === levelFilter;
                      const matchesDifficulty = difficultyFilter === "all" || node.difficulty === difficultyFilter;
                      const matchesFilter = matchesLevel && matchesDifficulty;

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
                          {/* Inner double border aura for selected node */}
                          {isSelected && (
                            <rect
                              x={-halfW - 3}
                              y={-halfH - 3}
                              width={nodeWidth + 6}
                              height={nodeHeight + 6}
                              rx="12"
                              fill="none"
                              stroke="#3b82f6"
                              strokeWidth="2.5"
                              className="animate-pulse"
                              style={{ opacity: 0.6 }}
                            />
                          )}

                          {/* Main node card container */}
                          <rect
                            x={-halfW}
                            y={-halfH}
                            width={nodeWidth}
                            height={nodeHeight}
                            rx="9"
                            fill={
                              isSelected 
                                ? "#f0f6ff" 
                                : node.level === 1 
                                  ? "#fffdf5" 
                                  : node.level === 2 
                                    ? "#faf8ff" 
                                    : "#ffffff"
                            }
                            stroke={
                              isSelected 
                                ? "#3b82f6" 
                                : node.level === 1 
                                  ? "#f59e0b" 
                                  : node.level === 2 
                                    ? "#8b5cf6" 
                                    : "#cbd5e1"
                            }
                            strokeWidth={isSelected ? "2" : "1"}
                            className="transition-all duration-200 group-hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] shadow-xs"
                          />

                          {/* Dynamic Side color ribbon */}
                          <path
                            d={`M ${-halfW} ${-halfH + 4} A 4 4 0 0 1 ${-halfW + 4} ${-halfH} L ${-halfW + 4} ${halfH} A 4 4 0 0 1 ${-halfW} ${halfH - 4} Z`}
                            fill={
                              node.level === 1 
                                ? "#f59e0b" 
                                : node.level === 2 
                                  ? "#a855f7" 
                                  : "#10b981"
                            }
                          />

                          {/* Left node accent pulsing indicator */}
                          <circle
                            cx={-halfW + 15}
                            cy="0"
                            r="4"
                            fill={
                              node.level === 1 
                                ? "#f59e0b" 
                                : node.level === 2 
                                  ? "#a855f7" 
                                  : "#10b981"
                            }
                            className={node.level === 1 ? "animate-pulse" : ""}
                          />

                          {/* Display Label text */}
                          <text
                            x={-halfW + 27}
                            y="4"
                            fontSize="9.5"
                            fontWeight="bold"
                            fontFamily="sans-serif"
                            className="font-sans pointer-events-none tracking-tight"
                            fill={
                              isSelected 
                                ? "#1d4ed8" 
                                : node.level === 1 
                                  ? "#78350f" 
                                  : node.level === 2 
                                    ? "#581c87" 
                                    : "#334155"
                            }
                          >
                            {node.label.length > 12 ? `${node.label.slice(0, 11)}..` : node.label}
                          </text>

                          {/* Right side difficulty marker dot */}
                          <circle
                            cx={halfW - 12}
                            cy="0"
                            r="3"
                            fill={
                              node.difficulty === "easy" ? "#10b981" :
                              node.difficulty === "medium" ? "#f59e0b" : "#ef4444"
                            }
                            title={`Difficulty: ${node.difficulty}`}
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

        {/* Right Active Workshop Board */}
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
                  <Compass className="h-6 w-6 text-blue-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800">{t.conceptDetails}</p>
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                    {t.conceptSelectCard}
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
                {/* Panel Node Header */}
                <div className="border-b border-slate-100 p-5 bg-slate-50/50 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 bg-blue-900 text-white border border-blue-950 rounded-full uppercase tracking-wider">
                      {currentLevelLabel(selectedNode.level)}
                    </span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 border rounded-full uppercase ${getDifficultyColor(selectedNode.difficulty)}`}>
                      {t.conceptDifficulty}: {selectedNode.difficulty}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900">{selectedNode.label}</h4>
                  <p className="text-slate-400 text-xs leading-normal">{selectedNode.description}</p>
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
                    {t.slidesTab}
                  </button>
                  <button
                    onClick={() => setActiveTab("quiz")}
                    className={`flex-1 text-xs font-semibold py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "quiz" ? "bg-white text-blue-700 shadow-sm border border-slate-100" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    {t.quizGeneratorTitle}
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
                        <p className="text-xs text-slate-700 leading-relaxed italic">
                          "{material.intro}"
                        </p>
                      </div>

                      {/* Render Slides List */}
                      <div className="space-y-4">
                        <h5 className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                          {language === "zh" ? "微课幻灯片大纲" : "Syllabus Slides Chapters"}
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
                              <p className="text-xs font-bold text-slate-800 leading-relaxed">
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
                                      {t.questionCorrect}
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
                                          {language === "zh" ? "解析导读" : "Pedagogical review"}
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
