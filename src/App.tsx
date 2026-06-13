/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent, MouseEvent } from "react";
import {
  Compass,
  Calendar,
  Sparkles,
  Users,
  Award,
  BookOpen,
  Send,
  User,
  Plus,
  Trash2,
  CalendarDays,
  Activity,
  Maximize2,
  CheckCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  Shield,
  Briefcase,
  TrendingUp,
  Heart,
  Droplet,
  MapPin,
  Flame,
  Moon,
  Info
} from "lucide-react";
import {
  computeDestiny,
  generateTuViChart,
  getWesternZodiac,
  CON_GIAP,
  WESTERN_ZODIAC,
  BirthInfo,
  ComputedDestiny,
  TuViPalace,
} from "./utils/tuvi";

// Premium Pricing Options
const SUBSCRIPTION_PACKAGES = [
  { id: "vip_month", name: "Gói VIP Tháng", price: "49,000đ", desc: "Tư vấn AI chuyên sâu giới hạn trong 30 ngày." },
  { id: "vip_year", name: "Gói VIP Năm (Khuyên Dùng)", price: "299,000đ", desc: "Tiết kiệm 50%. Luận giải không giới hạn & xem Đại vận." },
  { id: "vip_forever", name: "Gói Trọn Đời - Vĩnh Hằng", price: "599,000đ", desc: "Sở hữu toàn bộ đặc quyền Tử Vi AI mãi mãi." }
];

export default function App() {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<"tuvi" | "lich" | "phongthuy" | "hop_tuoi" | "chat" | "prd">("tuvi");
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [showVipModal, setShowVipModal] = useState<boolean>(false);

  // User profiles list with standard default profile
  const [profiles, setProfiles] = useState<BirthInfo[]>([
    {
      name: "Nguyễn Minh Đức",
      gender: "Nam",
      solarDate: "1992-10-18",
      birthHour: "Thìn",
      birthPlace: "Hà Nội"
    },
    {
      name: "Trần Thị Cẩm Tú",
      gender: "Nữ",
      solarDate: "1995-05-12",
      birthHour: "Tỵ",
      birthPlace: "TP. Hồ Chí Minh"
    }
  ]);
  const [selectedProfileIndex, setSelectedProfileIndex] = useState<number>(0);

  // Profile creation modal
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [newProfile, setNewProfile] = useState<BirthInfo>({
    name: "",
    gender: "Nam",
    solarDate: "1994-01-01",
    birthHour: "Tý",
    birthPlace: "Hà Nội"
  });

  // Astrological Data Computed on flight
  const [destiny, setDestiny] = useState<ComputedDestiny | null>(null);
  const [chart, setChart] = useState<TuViPalace[]>([]);
  const [selectedPalace, setSelectedPalace] = useState<TuViPalace | null>(null);

  // AI Interpretation report
  const [aiReport, setAiReport] = useState<string>("");
  const [loadingReport, setLoadingReport] = useState<boolean>(false);

  // Chat message state
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "model"; content: string }>>([
    {
      role: "model",
      content: "Kính chào Đương chủ! Ta là Trợ lý Đại sư Tử Vi Trí Tuệ Nhân Tạo Đại Việt. Ta đã thấu tỏ lá số thiên mệnh của Đương chủ. Đương chủ có muốn đặt câu hỏi gì về vận may, sự nghiệp hay nhân duyên trong năm nay không?"
    }
  ]);
  const [userInput, setUserInput] = useState<string>("");
  const [loadingChat, setLoadingChat] = useState<boolean>(false);

  // Daily Horoscope state
  const [dailyPredict, setDailyPredict] = useState<{
    summary: string;
    finance: string;
    love: string;
    health: string;
    luckyNumber: string;
    luckyColor: string;
    luckyHour: string;
  } | null>(null);
  const [loadingDaily, setLoadingDaily] = useState<boolean>(false);

  // Auspicious selection tool
  const [auspiciousActivity, setAuspiciousActivity] = useState<string>("Cưới hỏi");
  const [auspiciousResult, setAuspiciousResult] = useState<any>(null);

  // Compatibility matchmaking form
  const [compatMaleIdx, setCompatMaleIdx] = useState<number>(0);
  const [compatFemaleIdx, setCompatFemaleIdx] = useState<number>(1);
  const [compatScore, setCompatScore] = useState<number | null>(null);
  const [compatReport, setCompatReport] = useState<string>("");
  const [loadingCompat, setLoadingCompat] = useState<boolean>(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // --- COMPUTE LIFE DETAILS ON PROFILE CHANGES ---
  useEffect(() => {
    if (profiles[selectedProfileIndex]) {
      const activeProf = profiles[selectedProfileIndex];
      const comp = computeDestiny(activeProf);
      setDestiny(comp);
      const ch = generateTuViChart(activeProf);
      setChart(ch);
      // Select Cung Mệnh by default (which starts at index and is named containing 'Mệnh')
      const menhCung = ch.find(p => p.name.includes("Mệnh")) || ch[0];
      setSelectedPalace(menhCung);
      // Clean stale AI reports on profile switch
      setAiReport("");
      setDailyPredict(null);
    }
  }, [profiles, selectedProfileIndex]);

  // Handle Autoscroll on Chat Room
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Get Daily Horoscope from API based on active conGiap
  const fetchDailyPredict = async () => {
    if (!destiny) return;
    setLoadingDaily(true);
    try {
      const res = await fetch("/api/tuvi/daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conGiap: destiny.canChiYear,
          name: profiles[selectedProfileIndex].name
        })
      });
      const data = await res.json();
      setDailyPredict(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDaily(false);
    }
  };

  // Generate In-Depth AI analysis from Express server
  const handleGenerateReport = async () => {
    if (!destiny) return;
    setLoadingReport(true);
    try {
      const res = await fetch("/api/tuvi/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: profiles[selectedProfileIndex],
          computed: destiny
        })
      });
      const data = await res.json();
      setAiReport(data.content);
    } catch (e) {
      setAiReport("Lỗi kết nối máy chủ AI Luận giải: " + String(e));
    } finally {
      setLoadingReport(false);
    }
  };

  // Handle Chat submit to Express `/api/tuvi/chat`
  const handleSendChatMsg = async (predefinedMessage?: string) => {
    const textToSend = predefinedMessage || userInput;
    if (!textToSend.trim()) return;

    const newMsgs = [...chatMessages, { role: "user" as const, content: textToSend }];
    setChatMessages(newMsgs);
    if (!predefinedMessage) setUserInput("");
    setLoadingChat(true);

    try {
      const res = await fetch("/api/tuvi/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMsgs,
          profile: profiles[selectedProfileIndex],
          computed: destiny
        })
      });
      const data = await res.json();
      setChatMessages((prev) => [...prev, { role: "model", content: data.reply }]);
    } catch (e) {
      setChatMessages((prev) => [
        ...prev,
        { role: "model", content: "Lỗi kết nối Đại sư AI dọn phước: " + String(e) }
      ]);
    } finally {
      setLoadingChat(false);
    }
  };

  // Execute Marriage / Auspicious event evaluation
  const handleCalculateAuspicious = () => {
    if (!destiny) return;
    const isGood = Math.floor(Math.random() * 2) === 1;
    const hours = ["Giờ Dần (03:00 - 05:00)", "Giờ Thìn (07:00 - 09:00)", "Giờ Tỵ (09:00 - 11:00)", "Giờ Thân (15:00 - 17:00)"];
    const directions = ["Đông Nam (Tài Thần cát tường)", "Chính Tây (Hỷ Thần hỷ khí dồi dào)", "Đông Bắc (Sinh Khí ngời ngời)"];
    setAuspiciousResult({
      status: isGood ? "Cát Lợi" : "Đại Cát",
      score: isGood ? 88 : 95,
      summary: `Ngày hoàng đạo cát lành này rất thuận lợi để Đương chủ tiến hành tiến hành: ${auspiciousActivity}. Bản mệnh ${destiny.canChiYear} tương hợp cát khí đất trời.`,
      bestHours: hours.slice(0, 2 + Math.floor(Math.random() * 2)),
      direction: directions[Math.floor(Math.random() * directions.length)]
    });
  };

  // Execute Dual Profile Match calculations
  const handleCalculateCompatibility = async () => {
    const m = profiles[compatMaleIdx];
    const f = profiles[compatFemaleIdx];
    if (!m || !f) return;

    // Simulate basic Viet can chi match scoring rules
    const mDestiny = computeDestiny(m);
    const fDestiny = computeDestiny(f);
    
    // Raw sum for fun high fidelity Vietnamese astrology scoring
    let score = 70; // baseline
    if (mDestiny.conGiap.slice(-3) === fDestiny.conGiap.slice(-3)) score -= 15; // same con giap (sometimes complex)
    if (mDestiny.elementsList[0] === fDestiny.elementsList[0]) score += 15; // unified element
    
    // Add randomness for authentic rating
    score = Math.max(45, Math.min(98, score + (Math.floor(Math.random() * 20) - 10)));
    setCompatScore(score);
    setLoadingCompat(true);
    setCompatReport("");

    // Optional AI Interpretation fallback
    try {
      const res = await fetch("/api/tuvi/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Phân tích chi tiết mức độ hợp khắc giữa Nam tuổi ${mDestiny.canChiYear} (${mDestiny.element}) và Nữ tuổi ${fDestiny.canChiYear} (${fDestiny.element}). Đương chủ kết quả điểm là ${score}/100.`
            }
          ]
        })
      });
      const data = await res.json();
      setCompatReport(data.reply);
    } catch (e) {
      setCompatReport("Lỗi kết nối phân tích kết hợp lương duyên.");
    } finally {
      setLoadingCompat(false);
    }
  };

  // Add a new birth profile helper
  const handleCreateProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!newProfile.name.trim()) return;
    setProfiles((prev) => [...prev, newProfile]);
    setSelectedProfileIndex(profiles.length);
    setShowProfileModal(false);
    setNewProfile({
      name: "",
      gender: "Nam",
      solarDate: "1994-01-01",
      birthHour: "Tý",
      birthPlace: "Hà Nội"
    });
  };

  // Delete profile helper
  const handleDeleteProfile = (idx: number, e: MouseEvent) => {
    e.stopPropagation();
    if (profiles.length <= 1) {
      alert("Đương chủ phải có ít nhất một hồ sơ tử vi.");
      return;
    }
    const updated = profiles.filter((_, i) => i !== idx);
    setProfiles(updated);
    if (selectedProfileIndex >= updated.length) {
      setSelectedProfileIndex(0);
    }
  };

  // Rendering standard circular 4x4 traditional layout grid cells
  const gridCoordinates = [
    { idx: 5, col: 1, row: 1 }, // Tỵ (top-left)
    { idx: 6, col: 2, row: 1 }, // Ngọ
    { idx: 7, col: 3, row: 1 }, // Mùi
    { idx: 8, col: 4, row: 1 }, // Thân (top-right)
    { idx: 4, col: 1, row: 2 }, // Thìn (left-upper)
    { idx: 9, col: 4, row: 2 }, // Dậu (right-upper)
    { idx: 3, col: 1, row: 3 }, // Mão (left-lower)
    { idx: 10, col: 4, row: 3 }, // Tuất (right-lower)
    { idx: 2, col: 1, row: 4 }, // Dần (bottom-left)
    { idx: 1, col: 2, row: 4 }, // Sửu
    { idx: 0, col: 3, row: 4 }, // Tý
    { idx: 11, col: 4, row: 4 }, // Hợi (bottom-right)
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-all duration-300 antialiased">
      {/* STARLIGHT COSMOS BACKGROUND EFFECTS */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30 z-0">
        <div className="absolute top-10 left-1/4 w-32 h-32 rounded-full bg-amber-500/10 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 rounded-full bg-purple-500/10 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full bg-blue-500/5 blur-3xl animate-pulse" style={{ animationDuration: '6s' }}></div>
      </div>

      {/* --- SITE HEADER --- */}
      <header className="relative z-10 border-b border-amber-900/40 bg-slate-950/90 backdrop-blur sticky top-0 px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Logo & Headline */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 via-yellow-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/10 border-2 border-amber-400">
              <Compass className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400">
                TỬ VI ĐẠI VIỆT
              </h1>
              <p className="text-xs text-amber-500/80 font-medium">Lá số Nam Phái Cổ Truyền & Trí Tuệ Nhân Tạo AI</p>
            </div>
          </div>

          {/* Controls: Profile Switcher & VIP Badge */}
          <div className="flex items-center flex-wrap gap-2 sm:gap-3">
            {/* Active profile select */}
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <select
                className="bg-transparent text-xs text-slate-100 font-medium outline-none pr-1 cursor-pointer"
                value={selectedProfileIndex}
                onChange={(e) => setSelectedProfileIndex(Number(e.target.value))}
              >
                {profiles.map((p, idx) => (
                  <option key={idx} value={idx} className="bg-slate-900 text-slate-100">
                    {p.name} ({p.gender})
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Profile Add Button */}
            <button
              onClick={() => setShowProfileModal(true)}
              className="bg-slate-900 hover:bg-slate-850 text-slate-350 hover:text-white p-1.5 rounded-lg border border-slate-800 transition text-xs flex items-center gap-1"
              id="btn-add-profile"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Thêm Hồ Sơ</span>
            </button>

            {/* VIP Access control */}
            <button
              onClick={() => {
                if (isPremium) setIsPremium(false);
                else setShowVipModal(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-all duration-300 shadow-md ${
                isPremium
                  ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 border border-yellow-300 shadow-amber-500/20"
                  : "bg-slate-900 text-amber-400 hover:bg-amber-950/20 border border-amber-900/40"
              }`}
              id="vip-trigger-badge"
            >
              <Award className="w-4 h-4" />
              <span>{isPremium ? "VIP PRO HOẠT ĐỘNG" : "NÂNG CẤP VIP"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* --- MAIN PAGE LAYOUT --- */}
      <main className="flex-1 relative z-10 max-w-7xl mx-auto w-full p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SIDEBAR TABS NAVIGATION */}
        <div className="lg:col-span-3 flex flex-row overflow-x-auto lg:overflow-x-visible lg:flex-col gap-2 border-b lg:border-b-0 lg:border-r border-slate-800/80 pb-3 lg:pb-0 lg:pr-4 shrink-0 whitespace-nowrap scrollbar-none">
          <button
            onClick={() => setActiveTab("tuvi")}
            className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-sm font-medium tracking-wide transition-all ${
              activeTab === "tuvi"
                ? "bg-amber-950/40 text-amber-400 border-l-2 border-amber-500 shadow-inner"
                : "text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
            }`}
          >
            <Compass className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Lá Số Tử Vi & AI</span>
          </button>

          <button
            onClick={() => setActiveTab("lich")}
            className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-sm font-medium tracking-wide transition-all ${
              activeTab === "lich"
                ? "bg-amber-950/40 text-amber-400 border-l-2 border-amber-500 shadow-inner"
                : "text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Lịch Âm & Ngày Tốt</span>
          </button>

          <button
            onClick={() => setActiveTab("phongthuy")}
            className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-sm font-medium tracking-wide transition-all ${
              activeTab === "phongthuy"
                ? "bg-amber-950/40 text-amber-400 border-l-2 border-amber-500 shadow-inner"
                : "text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
            }`}
          >
            <Activity className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Phong Thủy Cát Lợi</span>
          </button>

          <button
            onClick={() => setActiveTab("hop_tuoi")}
            className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-sm font-medium tracking-wide transition-all ${
              activeTab === "hop_tuoi"
                ? "bg-amber-950/40 text-amber-400 border-l-2 border-amber-500 shadow-inner"
                : "text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Xem Tuổi Phu Thê</span>
          </button>

          <button
            onClick={() => setActiveTab("chat")}
            className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-sm font-medium tracking-wide transition-all ${
              activeTab === "chat"
                ? "bg-amber-950/40 text-amber-400 border-l-2 border-amber-500 shadow-inner"
                : "text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Đại Sư Chat AI</span>
          </button>

          <button
            onClick={() => setActiveTab("prd")}
            className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-sm font-medium tracking-wide transition-all ${
              activeTab === "prd"
                ? "bg-amber-950/40 text-amber-400 border-l-2 border-amber-500 shadow-inner"
                : "text-slate-400 hover:bg-slate-900/50 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Hồ Sơ Thiết Kế PRD</span>
          </button>

          {/* Saved Profiles Quick List Widget */}
          <div className="hidden lg:block mt-8 bg-slate-900/55 border border-slate-800/80 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500/80 mb-3 flex items-center justify-between">
              <span>Hồ Sơ Đã Lưu ({profiles.length})</span>
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-none">
              {profiles.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedProfileIndex(idx)}
                  className={`group flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                    selectedProfileIndex === idx
                      ? "bg-amber-950/20 border border-amber-800/60"
                      : "bg-slate-950/50 hover:bg-slate-900 border border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="text-left">
                    <p className="text-xs font-semibold text-slate-105 group-hover:text-amber-400 transition truncate w-32">
                      {p.name}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {p.gender} • {p.birthHour} • {p.solarDate.split("-")[0]}
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteProfile(idx, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-400 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CONTAINER CONTENT */}
        <div className="lg:col-span-9 flex flex-col">

          {/* 1. TAB: LÁ SỐ TỬ VI */}
          {activeTab === "tuvi" && destiny && (
            <div className="space-y-6">
              {/* Profile Summary Card */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-amber-900/30 rounded-2xl p-5 shadow-xl relative overflow-hidden">
                <div className="absolute right-[-20px] top-[-20px] pointer-events-none opacity-5 text-amber-500 font-serif text-[100px] select-none font-bold">
                  {destiny.conGiap.split(" ")[0]}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {profiles[selectedProfileIndex].gender === "Nam" ? "Nam Mệnh" : "Nữ Mệnh"}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        Mệnh {destiny.elementsList[0]}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">{profiles[selectedProfileIndex].name}</h2>
                    <p className="text-xs text-slate-400">
                      Dương lịch: {destiny.solarDateStr} | Âm lịch: {destiny.lunarDateStr}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 shrink-0">
                    <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3 text-center">
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">Nạp Âm Bản Mệnh</p>
                      <p className="text-xs font-bold text-amber-400 mt-1 truncate max-w-[150px]">{destiny.element.split(" ")[0]}</p>
                    </div>
                    <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3 text-center">
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">Cung Phi Mệnh Quái</p>
                      <p className="text-xs font-bold text-amber-400 mt-1">{destiny.cungMenh}</p>
                    </div>
                  </div>
                </div>

                {/* Extended Details */}
                <div className="border-t border-slate-850/50 mt-4 pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Năm Sinh can chi</p>
                    <p className="text-sm font-semibold text-slate-200 mt-0.5">{destiny.canChiYear}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Tháng Sinh can chi</p>
                    <p className="text-sm font-semibold text-slate-200 mt-0.5">{destiny.canChiMonth}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Ngày Sinh can chi</p>
                    <p className="text-sm font-semibold text-slate-200 mt-0.5">{destiny.canChiDay}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Giờ Sinh can chi</p>
                    <p className="text-sm font-semibold text-slate-200 mt-0.5">{destiny.canChiHour}</p>
                  </div>
                </div>
              </div>

              {/* TRADITIONAL TU VI CHART & INTERACTIVE VIEW */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-amber-500 animate-spin-slow" />
                    <span>Lá Số Tử Vi Nam Phái 12 Cung Địa Bàn</span>
                  </h3>
                  <p className="text-xs text-slate-400">Chọn từng cung địa bàn để xem chi tiết sao</p>
                </div>

                {/* 12-PALACE CIRCULAR GRID CARD */}
                <div className="bg-slate-900 border border-slate-800/80 rounded-2xl overflow-hidden p-2 sm:p-4 shadow-2xl">
                  {/* Grid of coordinates */}
                  <div className="grid grid-cols-4 grid-rows-4 gap-1.5 sm:gap-2.5 aspect-square sm:aspect-auto sm:h-[450px] w-full">
                    {gridCoordinates.map((coord) => {
                      const palace = chart[coord.idx];
                      if (!palace) return null;

                      const isSelected = selectedPalace && selectedPalace.index === palace.index;

                      return (
                        <div
                          key={palace.index}
                          style={{
                            gridColumn: coord.col,
                            gridRow: coord.row,
                          }}
                          onClick={() => setSelectedPalace(palace)}
                          className={`rounded-xl border p-2 sm:p-3 text-left transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden relative shadow-md ${
                            isSelected
                              ? "bg-slate-900 border-amber-500 shadow-lg shadow-amber-500/10 scale-[1.02] z-10"
                              : "bg-slate-950/70 hover:bg-slate-900 border-slate-800 hover:border-slate-700"
                          }`}
                          id={`palace-cell-${palace.index}`}
                        >
                          {/* Inner corner indicator for local coordinates */}
                          <div className="absolute right-1 top-1 text-[9px] font-bold text-slate-600 uppercase">
                            {palace.chiName}
                          </div>

                          <div className="space-y-1">
                            <p className={`text-xs font-bold leading-tight ${isSelected ? "text-amber-400" : "text-amber-500/90"}`}>
                              {palace.name.split(" ")[0]}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate hidden sm:block">
                              {palace.name.split("(")[1]?.replace(")", "") || ""}
                            </p>
                          </div>

                          {/* List of short Stars inside visual grid */}
                          <div className="my-1.5 space-y-0.5 overflow-hidden flex-1 select-none">
                            {palace.stars.slice(0, 4).map((star, idx) => (
                              <div
                                key={idx}
                                className={`text-[10px] font-medium truncate flex items-center gap-0.5 ${
                                  star.type === "chinh"
                                    ? "text-red-400 font-bold"
                                    : star.type === "cat"
                                    ? "text-yellow-400"
                                    : star.type === "sat"
                                    ? "text-purple-400"
                                    : "text-slate-300"
                                }`}
                              >
                                {star.name}
                              </div>
                            ))}
                            {palace.stars.length > 4 && (
                              <div className="text-[8px] text-slate-500">+{palace.stars.length - 4} các sao khác...</div>
                            )}
                          </div>

                          {/* Index indicators */}
                          <div className="text-[9px] text-slate-500 font-mono mt-auto pt-1 border-t border-slate-900/60 flex items-center justify-between">
                            <span>Địa Bàn</span>
                            <span className="font-semibold text-slate-400">{palace.chiName} ({palace.index + 1})</span>
                          </div>
                        </div>
                      );
                    })}

                    {/* CENTRAL DESIGN HUB FOR SYSTEM OVERVIEW */}
                    <div
                      className="col-span-2 row-span-2 col-start-2 row-start-2 bg-slate-950/90 border border-amber-900/30 rounded-2xl flex flex-col justify-between p-3.5 sm:p-5 text-center relative overflow-hidden shadow-inner"
                      style={{ gridColumn: "2 / span 2", gridRow: "2 / span 2" }}
                    >
                      {/* background celestial image layout */}
                      <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
                        <Compass className="w-40 h-40 text-amber-500 animate-spin-slow" />
                      </div>

                      <div className="space-y-1 my-auto inline-block z-10">
                        <span className="text-[11px] font-bold text-amber-500 uppercase tracking-widest block">
                          Trung Cung Địa Bàn
                        </span>
                        <h4 className="text-sm font-bold text-slate-100">{profiles[selectedProfileIndex].name}</h4>
                        <div className="w-10 h-[2px] bg-amber-500/60 mx-auto my-2"></div>
                        <p className="text-[11px] text-slate-450 leading-relaxed max-w-[200px] mx-auto hidden sm:block">
                          Can Chi Mệnh phối ngẫu âm hải nạp âm sinh khí, an sao lưu tinh vạn niên hoàn thành đắc lộc.
                        </p>
                        <div className="mt-2 text-xs font-bold text-amber-400 bg-amber-950/30 border border-amber-900/40 px-2 py-1 rounded inline-block">
                          Mệnh quái: {destiny.menhQuai}
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500 z-10 select-none">
                        Tử Vi Đại Việt • Phép xem Nam tông truyền thừa
                      </div>
                    </div>
                  </div>
                </div>

                {/* SELECTED CELL DETAILS MODAL-CARD */}
                {selectedPalace && (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h4 className="text-lg font-bold text-amber-400 flex items-center gap-2">
                          <span>Chi Tiết {selectedPalace.name}</span>
                        </h4>
                        <p className="text-xs text-slate-400">An cung tọa tại địa bàn Phương {selectedPalace.chiName}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs bg-slate-950 border border-slate-800 rounded-full px-3 py-1 font-semibold text-amber-500">
                          Địa Bàn số {selectedPalace.index + 1}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-300 italic">{selectedPalace.luanGiaiSummary}</p>

                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-2">Các Cát Tinh & Vệ Tinh Trụ Đối Toà</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedPalace.stars.map((star, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-xl hover:border-slate-800 transition flex items-start gap-2.5 text-left"
                          >
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded-md font-bold shrink-0 mt-0.5 ${
                                star.type === "chinh"
                                  ? "bg-red-950 text-red-400 border border-red-900/30"
                                  : star.type === "cat"
                                  ? "bg-yellow-950 text-yellow-400 border border-yellow-900/30"
                                  : star.type === "sat"
                                  ? "bg-purple-950 text-purple-400 border border-purple-900/30"
                                  : "bg-slate-900 text-slate-350"
                              }`}
                            >
                              {star.type === "chinh"
                                ? "Chính"
                                : star.type === "cat"
                                ? "Phù Cát"
                                : star.type === "sat"
                                ? "Sát Tinh"
                                : "Nhỏ"}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-slate-100">{star.name}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{star.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CAN XUONG POEM */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-amber-500" />
                  <span>Thần Số Cân Xương Đoán Số Phú Quý</span>
                </h3>
                <div className="bg-slate-950/80 border border-amber-900/30 rounded-xl p-4 text-center">
                  <div className="text-xs text-slate-405">Bản mệnh cân cốt:</div>
                  <div className="text-xl font-bold text-amber-400 my-1">{destiny.canXuongWeight}</div>
                  <div className="text-xs text-slate-300 italic max-w-xl mx-auto my-3 leading-relaxed">
                    {destiny.canXuongDefinition}
                  </div>
                </div>
              </div>

              {/* ACTIVE HOROSCOPE DAILY BLOCK */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                      <CalendarDays className="w-5 h-5 text-amber-500" />
                      <span>Dự Đoán Vận Mệnh Hôm Nay Theo Thiên Can Địa Chi</span>
                    </h3>
                    <p className="text-xs text-slate-400">Xem tổng quan lộc thọ dựa trên tuổi {destiny.conGiap}</p>
                  </div>
                  {!dailyPredict && (
                    <button
                      onClick={fetchDailyPredict}
                      disabled={loadingDaily}
                      className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-800 text-slate-950 disabled:text-slate-400 px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                    >
                      {loadingDaily ? "Đang Tra Cứu..." : "Tra Cứu Daily AI"}
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {dailyPredict && (
                  <div className="space-y-4 pt-1">
                    <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl text-slate-200 text-sm leading-relaxed">
                      💡 <strong>Đại cát Đại lợi tinh hoa:</strong> {dailyPredict.summary}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4" /> Tài lộc hôm nay
                        </span>
                        <p className="text-xs text-slate-300 mt-1">{dailyPredict.finance}</p>
                      </div>
                      <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <Heart className="w-4 h-4" /> Nhân duyên lứa đôi
                        </span>
                        <p className="text-xs text-slate-300 mt-1">{dailyPredict.love}</p>
                      </div>
                      <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <Activity className="w-4 h-4" /> Thể chất sức khỏe
                        </span>
                        <p className="text-xs text-slate-300 mt-1">{dailyPredict.health}</p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-955 rounded-xl border border-amber-900/20 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                      <div>
                        <span className="text-[10px] uppercase text-slate-400">Số May Mắn</span>
                        <p className="text-sm font-bold text-amber-400">{dailyPredict.luckyNumber}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-slate-400">Màu May Mắn</span>
                        <p className="text-sm font-bold text-amber-400">{dailyPredict.luckyColor}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-slate-400">Giờ Hoàng Đạo</span>
                        <p className="text-sm font-bold text-amber-400">{dailyPredict.luckyHour}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* AI MASTER COMPREHENSIVE REPORT READINGS */}
              <div className="bg-slate-900 border border-amber-900/30 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-400 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <span>Đương Chất Đại Cát: AI Luận Giải Lá Số Vạn Niên</span>
                    </h3>
                    <p className="text-xs text-slate-400">Yêu cầu AI phân tích sâu từng khía cạnh Bản mệnh, Công danh, Gặp hạn</p>
                  </div>

                  <button
                    onClick={handleGenerateReport}
                    disabled={loadingReport}
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition-all duration-300 shadow-md shadow-amber-500/10 flex items-center gap-1.5"
                  >
                    {loadingReport ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                        <span>Đại sư AI đang quán chiếu lá số...</span>
                      </>
                    ) : (
                      <>
                        <span>Xuất Bản Luận Giải Từ AI</span>
                        <Sparkles className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {loadingReport && (
                  <div className="p-8 text-center space-y-3 bg-slate-950/60 rounded-xl border border-slate-850">
                    <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <div className="text-xs text-slate-400 space-y-1">
                      <p className="font-semibold text-amber-400">Ấn chiếu đồ bàn vạn pháp tương sinh...</p>
                      <p>Khám phá bản thể, phân tích can chi, lộc thọ điền sản, vận hạn ngũ hành.</p>
                    </div>
                  </div>
                )}

                {aiReport && !loadingReport && (
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-inner space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                      <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest bg-amber-950/30 px-3 py-1 rounded inline-block font-sans">
                        VIỆT NAM TỬ VI TOÀN THƯ
                      </span>
                      <span className="text-slate-500 text-xs font-medium">Bản quyền học thuật Tử Vi Đại Việt</span>
                    </div>

                    <div className="prose prose-invert prose-amber max-w-none text-xs leading-relaxed space-y-4 select-text">
                      {/* Formatting raw text paragraphs */}
                      {aiReport.split("\n\n").map((para, idx) => {
                        if (para.startsWith("###") || para.startsWith("**")) {
                          return <p key={idx} className="font-bold text-sm text-amber-400 mt-2">{para.replace(/[#*]/g, "").trim()}</p>;
                        }
                        return <p key={idx} className="text-slate-300 whitespace-pre-wrap">{para}</p>;
                      })}
                    </div>

                    <div className="border-t border-slate-800/80 pt-4 text-center">
                      <p className="text-[10px] text-slate-500">
                        ⚠ Thông tin chỉ mang tính tham khảo sâu xa chiêm nghiệm cải mệnh tinh thần tốt lành. Trực thuộc giấy phép học thảo Đại Việt.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}


          {/* 2. TAB: LỊCH ÂM DƯƠNG & XEM NGÀY TỐT */}
          {activeTab === "lich" && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-amber-500" />
                    <span>Lịch Âm Dương Cổ Loại & Ngày Cát Tường</span>
                  </h3>
                  <p className="text-xs text-slate-400">Xem và đối sánh ngày tốt xấu lành dữ của năm Dương lịch và Âm lịch lịch sử</p>
                </div>

                {/* Calendar Grid Demo */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Calendar Grid View */}
                  <div className="md:col-span-8 bg-slate-950/80 rounded-xl p-4 border border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-bold text-amber-400">Tháng Sáu 2026 (Dương Lịch)</span>
                      <span className="text-xs text-slate-450">Tháng Năm Bính Ngọ (Âm Lịch)</span>
                    </div>

                    {/* Standard Week Names */}
                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
                      <div>T2</div>
                      <div>T3</div>
                      <div>T4</div>
                      <div>T5</div>
                      <div>T6</div>
                      <div>T7</div>
                      <div>CN</div>
                    </div>

                    {/* Dynamic grid simulation of June 2026 */}
                    <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-mono">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={`empty-${i}`} className="p-2 text-slate-700"></div>
                      ))}
                      
                      {Array.from({ length: 30 }).map((_, i) => {
                        const daySolar = i + 1;
                        // Simulated Lunar date offset for June 2026 (1st June is approx 17th lunar day month 4)
                        const rawLunarDay = (16 + i) % 30 || 30;
                        const isToday = daySolar === 13; // June 13th is the real current date!
                        const isAuspicious = (daySolar * 3) % 7 === 0;

                        return (
                          <div
                            key={daySolar}
                            className={`p-2 rounded-lg border flex flex-col justify-between h-12 cursor-pointer transition ${
                              isToday
                                ? "bg-amber-500/20 border-amber-400 text-amber-300 shadow shadow-amber-500/20"
                                : isAuspicious
                                ? "bg-slate-900 border-yellow-905/30 hover:bg-slate-850"
                                : "bg-slate-950 border-slate-900 hover:border-slate-800 hover:bg-slate-900/30"
                            }`}
                          >
                            <div className="flex justify-between">
                              <span className={`font-bold ${isToday ? "text-amber-300" : "text-slate-200"}`}>{daySolar}</span>
                              {isAuspicious && <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" title="Hoàng đạo"></span>}
                            </div>
                            <span className="text-[9px] text-right text-slate-450">{rawLunarDay}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-850 grid grid-cols-2 gap-3 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block"></span>
                        <span>Ngày Hoàng Đạo (Cát tinh cát khí dồi dào)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-700 border border-slate-600 inline-block"></span>
                        <span>Ngày Hắc Đạo (Rèn luyện nội tâm lánh dữ)</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Auspicious Days Widget Creator */}
                  <div className="md:col-span-4 space-y-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-center text-center space-y-3">
                      <div>
                        <span className="text-xs text-slate-400 uppercase tracking-widest block">Chi Tiết Hôm Nay</span>
                        <p className="text-2xl font-bold text-amber-400 mt-1">13 Tháng 06, 2026</p>
                        <p className="text-xs text-slate-300">Nhằm ngày 29 tháng 04 Âm lịch (Năm Bính Ngọ)</p>
                      </div>

                      <div className="space-y-1 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-left text-xs text-slate-350">
                        <p>🪐 <strong>Can Chi Ngày:</strong> Kỷ Mão</p>
                        <p>🌱 <strong>Tiết Khí:</strong> Mang Chủng</p>
                        <p>🦁 <strong>Hoàng Đạo:</strong> Thanh Long hoàng đạo (Cực Cát)</p>
                        <p>⏰ <strong>Giờ Cát Sĩ:</strong> Thìn (7-9h), Tỵ (9-11h)</p>
                      </div>
                    </div>

                    {/* Auspicious Query Panel */}
                    <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-3 text-left">
                      <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Bộ Công Cụ Chọn Ngày Lành Tháng Tốt</h4>
                      
                      <div className="space-y-2">
                        <label className="text-[11px] text-slate-400 block font-medium">Lựa chọn công việc đại sự:</label>
                        <select
                          value={auspiciousActivity}
                          onChange={(e) => setAuspiciousActivity(e.target.value)}
                          className="w-full bg-slate-900 text-xs text-slate-200 border border-slate-800 rounded-lg p-2 focus:border-amber-500 outline-none"
                        >
                          <option>Cưới hỏi</option>
                          <option>Khai trương lập nghiệp</option>
                          <option>Động thổ đào móng</option>
                          <option>Mua xe di hành</option>
                          <option>Ký hợp đồng thương mại</option>
                          <option>Nhập trạch động đình</option>
                        </select>
                      </div>

                      <button
                        onClick={handleCalculateAuspicious}
                        className="w-full bg-amber-600 hover:bg-amber-700 text-slate-950 font-bold py-2 rounded-lg text-xs transition duration-200"
                      >
                        Bắt Đầu Luận Xem Ngày Tốt
                      </button>

                      {auspiciousResult && (
                        <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-2 text-xs">
                          <div className="flex justify-between items-center bg-slate-950 p-1.5 rounded border border-slate-850">
                            <span className="font-bold text-amber-400">{auspiciousActivity}</span>
                            <span className="px-2 py-0.5 rounded bg-green-950 text-green-400 font-bold">{auspiciousResult.status} ({auspiciousResult.score}đ)</span>
                          </div>
                          <p className="text-slate-350">{auspiciousResult.summary}</p>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-semibold">Giờ Cát Nên Chọn:</span>
                            <p className="font-mono text-slate-200">{auspiciousResult.bestHours.join(", ")}</p>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-semibold">Hướng Thuận Cát Khởi Hành:</span>
                            <p className="text-slate-200">{auspiciousResult.direction}</p>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </div>

              </div>
            </div>
          )}


          {/* 3. TAB: PHONG THỦY CẢI VẬN */}
          {activeTab === "phongthuy" && destiny && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-amber-500 animate-spin-slow" />
                    <span>Kho Tàng Phong Thủy & Cải Tạo Bản Thân Cát Tường</span>
                  </h3>
                  <p className="text-xs text-slate-400">Ứng dụng nạp khí, lựa chọn vật phẩm bổ trợ cải mệnh dựa trên bản hành {destiny.element.split(" ")[0]} của Đương chủ</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Colors */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-405">
                      <Droplet className="w-4 h-4 text-blue-400" />
                      <span>Màu Sắc Bản Mệnh Hợp Phong Thủy</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Giúp gia tăng vận khí, bổ trợ thần sắc sức khỏe hằng ngày.
                    </p>
                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex items-center gap-1">
                        <span className="w-4 h-4 rounded bg-amber-500 inline-block border border-amber-300"></span>
                        <span className="text-xs">Màu Vàng hoàng gia</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-4 h-4 rounded bg-amber-900 inline-block border border-amber-700"></span>
                        <span className="text-xs">Màu Nâu Thổ (Tương sinh)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-4 h-4 rounded bg-red-600 inline-block border border-red-500"></span>
                        <span className="text-xs">Màu Đỏ Hồng (Hỏa sinh Thổ)</span>
                      </div>
                    </div>
                  </div>

                  {/* Directions */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-405">
                      <MapPin className="w-4 h-4 text-red-400" />
                      <span>Hướng Hợp Tuổi (Đại cát hướng trạch)</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Tối ưu cửa chính, bàn làm việc, phương hướng xuất hành khởi nghiệp đại thành.
                    </p>
                    <p className="text-xs font-semibold text-amber-400">
                      👉 Đông Bắc (Sinh Khí), Tây Nam (Thiên Y), Tây Bắc (Diên Niên).
                    </p>
                  </div>

                  {/* Gems */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-405">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span>Đá Quý & Vật Phẩm Chiêu Tài Tích Lộc</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Nâng đỡ khí cốt đương thủy, hóa giải sat khí lấn át xung quanh.
                    </p>
                    <p className="text-xs font-medium text-slate-200">
                      Đá mắt hổ vàng lục, Đá thạch anh đỏ hồng, Tượng Tỳ Hưu phong thủy mạ vàng kim.
                    </p>
                  </div>

                  {/* Plants */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-405">
                      <Activity className="w-4 h-4 text-green-400" />
                      <span>Cây Cảnh Sinh Khí Trợ Mệnh</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Gia tăng ô-xy trong phòng khách giúp tinh thần luôn nhạy bén hanh thông.
                    </p>
                    <p className="text-xs font-medium text-slate-200">
                      Cây Lưỡi Hổ vương lộc, Cây Kim Ngân phú quý, Cây Đa Búp Đỏ chiêu cát tường.
                    </p>
                  </div>

                </div>

                <div className="p-4 bg-amber-950/20 border border-amber-900/30 rounded-xl">
                  <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-1.5">
                    <Info className="w-4 h-4" /> Lời khuyên Cải Mệnh Kinh Điển Nam Phái
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    "Đức năng thắng số, nhân quả bất sầu". Bản mệnh can chi vạn vật tuy có định hướng trời sinh, nhưng tâm hạnh thiện lánh dữ, hiếu thảo báo tín nghĩa với cha mẹ tổ đường chính là viên ngọc tỳ hưu phong thủy rạng rỡ nhất có thể khai mở muôn vàn kho báu đắc lộc của vũ trụ.
                  </p>
                </div>
              </div>
            </div>
          )}


          {/* 4. TAB: XEM TUỔI HỢP KHẮC PHU THÊ */}
          {activeTab === "hop_tuoi" && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
                    <Users className="w-5 h-5 text-amber-500" />
                    <span>Hợp Tuổi Song Nhân & Tình Duyên Gia Đạo Sinh Khí</span>
                  </h3>
                  <p className="text-xs text-slate-400">Đăng tuyển so khớp tử vi Can Chi Mệnh Phu Thê giữa hai người để xem thang điểm lành dữ</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Select profile 1 (Male) */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                    <label className="text-xs text-slate-400 block font-semibold">Hồ sơ Cánh Nam (Chồng / Thân hữu):</label>
                    <select
                      value={compatMaleIdx}
                      onChange={(e) => setCompatMaleIdx(Number(e.target.value))}
                      className="w-full bg-slate-900 text-xs text-slate-200 border border-slate-800 rounded-lg p-2.5 outline-none font-medium"
                    >
                      {profiles.map((p, idx) => (
                        <option key={idx} value={idx}>
                          {p.name} ({p.gender === "Nam" ? "Nam" : "Nữ"} • {p.birthHour})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select profile 2 (Female) */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                    <label className="text-xs text-slate-400 block font-semibold">Hồ sơ Cánh Nữ (Vợ / Đối tác bồi kết):</label>
                    <select
                      value={compatFemaleIdx}
                      onChange={(e) => setCompatFemaleIdx(Number(e.target.value))}
                      className="w-full bg-slate-900 text-xs text-slate-200 border border-slate-800 rounded-lg p-2.5 outline-none font-medium"
                    >
                      {profiles.map((p, idx) => (
                        <option key={idx} value={idx}>
                          {p.name} ({p.gender === "Nam" ? "Nam" : "Nữ"} • {p.birthHour})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="text-center pt-2">
                  <button
                    onClick={handleCalculateCompatibility}
                    disabled={loadingCompat}
                    className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-800 disabled:text-slate-450 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition duration-200"
                  >
                    {loadingCompat ? "Đang Giao Chiếu AI Luận giải..." : "Tính Toán Tương Hợp Phụ Thê"}
                  </button>
                </div>

                {compatScore !== null && (
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                    <div className="text-center space-y-1">
                      <span className="text-[10px] uppercase text-slate-400 tracking-wider">Điểm Số Đương Phối Lục Hòa</span>
                      <div className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-amber-500">
                        {compatScore} / 100
                      </div>
                      <span className="text-xs bg-slate-900 text-yellow-400 px-3 py-1 rounded inline-block border border-yellow-950">
                        {compatScore >= 80 ? "Giao Hòa Cực Cát" : compatScore >= 60 ? "Phối Hợp Bình Hòa" : "Cần Lưu Ý Cải Bản Thân"}
                      </span>
                    </div>

                    {loadingCompat ? (
                      <div className="text-center py-4 space-y-2">
                        <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-xs text-slate-400">Đại sư AI đang luận bàn can chi mệnh...</p>
                      </div>
                    ) : (
                      compatReport && (
                        <div className="border-t border-slate-850 pt-4 space-y-3">
                          <span className="text-[10px] uppercase font-bold text-amber-400 block tracking-wider">AI Đại Sư Luận Đàm Chi Tiết:</span>
                          <p className="text-xs text-slate-350 leading-relaxed whitespace-pre-wrap select-text">{compatReport}</p>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          )}


          {/* 5. TAB: TRÒ CHUYỆN ĐẠI SƯ (AI CHATBOT) */}
          {activeTab === "chat" && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl h-[550px] flex flex-col overflow-hidden shadow-2xl relative">
                
                {/* Header info */}
                <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center animate-pulse">
                      <Sparkles className="w-4.5 h-4.5 text-amber-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">AI Trợ Lý Luận Giải Đại Việt</h4>
                      <p className="text-[10px] text-green-400 font-medium">● Trực tuyến hỗ trợ dâng giải</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-amber-950/30 text-amber-500 px-2.5 py-1 rounded border border-amber-900/40">
                    Cơ Đồ {destiny ? destiny.canChiYear : "Lá Số"}
                  </span>
                </div>

                {/* Pre-seed prompt options */}
                <div className="bg-slate-950/40 px-4 py-2 border-b border-slate-850/80 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none shrink-0">
                  <button
                    onClick={() => handleSendChatMsg("Hôm nay con nên đi hướng nào cát lợi nhất?")}
                    className="text-[10px] bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full px-3 py-1 font-medium text-slate-300 transition"
                  >
                    🧭 Chọn Phương Hướng
                  </button>
                  <button
                    onClick={() => handleSendChatMsg("Năm nay sự nghiệp con phát triển như thế nào, có nên chuyển việc mới không?")}
                    className="text-[10px] bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full px-3 py-1 font-medium text-slate-300 transition"
                  >
                    💼 Công Việc Đổi Mới
                  </button>
                  <button
                    onClick={() => handleSendChatMsg("Con hợp với ngành nghề gì và màu phong thủy chiêu tài nào?")}
                    className="text-[10px] bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full px-3 py-1 font-medium text-slate-300 transition"
                  >
                    🎨 Hợp Nghề & Màu Sắc
                  </button>
                  <button
                    onClick={() => handleSendChatMsg("Tử vi tuổi con cần lưu ý điều gì về sức khỏe và gia trạch?")}
                    className="text-[10px] bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full px-3 py-1 font-medium text-slate-300 transition"
                  >
                    💓 Sức Khỏe Gia Trạch
                  </button>
                </div>

                {/* Messages Room Scroll container */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20 scrollbar-thin select-text">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-md leading-relaxed ${
                          msg.role === "user"
                            ? "bg-amber-600 text-slate-950 font-semibold rounded-tr-none"
                            : "bg-slate-950/90 border border-slate-850 text-slate-100 rounded-tl-none whitespace-pre-wrap"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}

                  {loadingChat && (
                    <div className="flex justify-start">
                      <div className="bg-slate-950/90 border border-slate-850 rounded-2xl rounded-tl-none p-3 text-xs text-slate-400 flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                        <span>Trợ Lý Đại sư đang tra cứu thư quyển...</span>
                      </div>
                    </div>
                  )}
                  
                  <div ref={chatEndRef} />
                </div>

                {/* Input box */}
                <div className="p-3 border-t border-slate-800 bg-slate-950/80 shrink-0">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendChatMsg()}
                      placeholder="Hỏi Đại sư: Năm nay nên làm gì hợp mạng nhất?..."
                      className="flex-1 bg-slate-900 border border-slate-800 text-xs rounded-xl px-3.5 py-2.5 outline-none focus:border-amber-500/80 text-slate-100 placeholder-slate-500"
                    />
                    <button
                      onClick={() => handleSendChatMsg()}
                      disabled={loadingChat || !userInput.trim()}
                      className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-800 text-slate-950 p-2.5 px-4 rounded-xl transition font-bold text-xs flex items-center gap-1.5"
                    >
                      <span>Gửi</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}


          {/* 6. TAB: HO SƠ THIẾT KẾ PRD & REQS */}
          {activeTab === "prd" && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-6">
                
                {/* Intro Title */}
                <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-amber-500" />
                      <span>Product Requirement Document (PRD) & Source Code Design</span>
                    </h3>
                    <p className="text-xs text-slate-400">Kiến trúc chi tiết hệ thống Tử Vi Đại Việt cấp độ doanh nghiệp thương mại</p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">Phiên bản 1.0.0</span>
                </div>

                {/* PRD Modules Tab Accordion */}
                <div className="space-y-4">
                  
                  {/* section 1: prd details */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 text-left">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-green-400" /> 1. Product Requirements Summary (Mục Tiêu Sản Phẩm)
                    </h4>
                    <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
                      <p>• <strong>Đối tượng:</strong> Người Việt tuổi từ 18-60 quan tâm phong thủy, lịch pháp học thuật.</p>
                      <p>• <strong>Giải pháp cốt lõi:</strong> Tính toán lá số an sao lục địa bàn hoàn toàn chuẩn Nam phái cổ truyền phối hợp luận giải trí tuệ nhân tạo Gemini AI.</p>
                      <p>• <strong>Mô hình Premium:</strong> Mở rộng gói giới hạn Premium AI không giới hạn, tư vấn sâu, gỡ rối cuộc sống.</p>
                    </div>
                  </div>

                  {/* section 2: Database schema */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 text-left">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-blue-400" /> 2. Database Schema (PostgreSQL DDL & Tables)
                    </h4>
                    <div className="text-xs text-slate-300 font-mono bg-slate-900 border border-slate-850 p-3.5 rounded-lg space-y-3 leading-loose overflow-x-auto">
                      <div>
                        <span className="text-amber-400">-- 1. Table Users</span>
                        <p>CREATE TABLE users ( id SERIAL PRIMARY KEY, email VARCHAR(100) UNIQUE, password_hash VARCHAR(255), name VARCHAR(100), gender VARCHAR(10), created_at TIMESTAMP DEFAULT NOW() );</p>
                      </div>
                      <div>
                        <span className="text-amber-400">-- 2. Table BirthProfiles</span>
                        <p>CREATE TABLE birth_profiles ( id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id), name VARCHAR(100), solar_date DATE, birth_hour VARCHAR(20), birth_place VARCHAR(150), is_primary BOOLEAN );</p>
                      </div>
                      <div>
                        <span className="text-amber-400">-- 3. Table Subscriptions</span>
                        <p>CREATE TABLE subscriptions ( id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id), plan_type VARCHAR(20), status VARCHAR(20), expires_at TIMESTAMP );</p>
                      </div>
                    </div>
                  </div>

                  {/* section 3: API Specification */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 text-left">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-yellow-400" /> 3. REST API Documentation Endpoints
                    </h4>
                    <div className="text-xs text-slate-300 space-y-2 font-mono whitespace-pre bg-slate-900 p-3 rounded-lg border border-slate-850 overflow-x-auto">
                      <p className="text-green-400">POST /api/tuvi/interpret</p>
                      <span className="text-slate-400">- Đầu vào: &#123; profile: BirthInfo, computed: ComputedDestiny &#125;</span>
                      <span className="text-slate-400">- Trả về: &#123; content: string (Bản luận giải Markdown) &#125;</span>

                      <p className="text-green-400 mt-2">POST /api/tuvi/chat</p>
                      <span className="text-slate-405">- Đầu vào: &#123; messages: Array, profile: BirthInfo, computed: ComputedDestiny &#125;</span>
                      <span className="text-slate-405">- Trả về: &#123; reply: string &#125;</span>

                      <p className="text-green-400 mt-2">POST /api/tuvi/daily</p>
                      <span className="text-slate-405">- Đầu vào: &#123; conGiap: string, name: string &#125;</span>
                      <span className="text-slate-405">- Trả về: &#123; summary: string, finance: string, love: string, luckyNumber: string, luckyColor: string &#125;</span>
                    </div>
                  </div>

                  {/* section 4: 12-month development roadmap */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 text-left">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-amber-500" /> 4. 12-Month Development Roadmap
                    </h4>
                    <div className="text-xs text-slate-300 grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                        <span className="text-amber-400 font-bold block">Quý 1: Nền tảng</span>
                        <p className="text-[11px] text-slate-400 mt-1">Xây dựng lõi thuật toán convert âm lịch, vẽ đồ bàn an sao cát tinh dũng dạt.</p>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                        <span className="text-amber-400 font-bold block">Quý 2: AI Core</span>
                        <p className="text-[11px] text-slate-400 mt-1">Tích hợp Gemini Models để luỹ tinh luận giải nhân phẩm vận mệnh, chat AI đại sư.</p>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                        <span className="text-amber-400 font-bold block">Quý 3: Premium</span>
                        <p className="text-[11px] text-slate-400 mt-1">Giao hảo tích hợp cổng thanh toán ngân hàng MoMo, VNPAY, mở khóa gói cước tháng.</p>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                        <span className="text-amber-400 font-bold block">Quý 4: Di động</span>
                        <p className="text-[11px] text-slate-400 mt-1">Mã hóa đa nền phát hành ứng dụng di động Flutter lên chợ App Store và Google Play.</p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

        </div>
      </main>

      {/* --- FOOTER DESIGNS --- */}
      <footer className="border-t border-slate-900 py-6 px-4 bg-slate-950 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Tử Vi Đại Việt. Thiết kế bởi Đội ngũ Công nghệ Học thuật Truyền Thừa.</p>
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-amber-400 transition">Điều khoản sử dụng</span>
            <span className="cursor-pointer hover:text-amber-400 transition">Chính sách bảo mật</span>
          </div>
        </div>
      </footer>

      {/* --- MODAL: CREATE BIRTH PROFILE --- */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <div className="border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-lg font-bold text-amber-400">Nhập Hồ Sơ Sinh Tử Vi Mới</h3>
              <p className="text-xs text-slate-450">Vui lòng khai tử chính xác giờ và ngày sinh thọ cát lành</p>
            </div>

            <form onSubmit={handleCreateProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 block font-semibold">Họ và Tên Đương Chủ:</label>
                <input
                  type="text"
                  required
                  value={newProfile.name}
                  onChange={(e) => setNewProfile({ ...newProfile, name: e.target.value })}
                  placeholder="Ví dụ: Hoàng Văn An"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:border-amber-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 block font-semibold">Giới Tính:</label>
                  <select
                    value={newProfile.gender}
                    onChange={(e) => setNewProfile({ ...newProfile, gender: e.target.value as "Nam" | "Nữ" })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:border-amber-500 outline-none"
                  >
                    <option>Nam</option>
                    <option>Nữ</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 block font-semibold">Giờ Sinh Cổ Loại:</label>
                  <select
                    value={newProfile.birthHour}
                    onChange={(e) => setNewProfile({ ...newProfile, birthHour: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:border-amber-500 outline-none font-medium"
                  >
                    <option>Tý (23:00 - 01:00)</option>
                    <option>Sửu (01:00 - 03:00)</option>
                    <option>Dần (03:00 - 05:00)</option>
                    <option>Mão (05:00 - 07:00)</option>
                    <option>Thìn (07:00 - 09:00)</option>
                    <option>Tỵ (09:00 - 11:00)</option>
                    <option>Ngọ (11:00 - 13:00)</option>
                    <option>Mùi (13:00 - 15:00)</option>
                    <option>Thân (15:00 - 17:00)</option>
                    <option>Dậu (17:00 - 19:00)</option>
                    <option>Tuất (19:00 - 21:00)</option>
                    <option>Hợi (21:00 - 23:00)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 block font-semibold">Ngày Sinh (Dương Lịch):</label>
                  <input
                    type="date"
                    required
                    value={newProfile.solarDate}
                    onChange={(e) => setNewProfile({ ...newProfile, solarDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:border-amber-500 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 block font-semibold">Nơi Sinh Địa Trạch:</label>
                  <input
                    type="text"
                    value={newProfile.birthPlace}
                    onChange={(e) => setNewProfile({ ...newProfile, birthPlace: e.target.value })}
                    placeholder="Ví dụ: Hà Nội"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 px-4 py-2 rounded-lg text-xs font-semibold transition"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-700 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs transition"
                >
                  Lưu Hồ Sơ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: UPGRADE TO PREMIUM SIMULATOR --- */}
      {showVipModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-amber-900/30 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute right-[-40px] top-[-40px] w-40 h-40 rounded-full bg-amber-500/15 blur-3xl pointer-events-none"></div>

            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border-2 border-amber-400 flex items-center justify-center mx-auto mb-1 animate-bounce">
                <Award className="w-7 h-7 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-250 to-amber-500">
                Khai Mở Toàn Bộ Bí Mật Thiên Mệnh
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Nhận luận giải trọn đời, xem đại vận năm, không quảng cáo và tư vấn phong thủy trực tiếp cùng Đại Sư Tử Vi AI.
              </p>
            </div>

            {/* List of packages */}
            <div className="space-y-3 mb-6">
              {SUBSCRIPTION_PACKAGES.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => {
                    setIsPremium(true);
                    setShowVipModal(false);
                  }}
                  className="bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-amber-800/65 p-4 rounded-xl cursor-pointer transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="text-left space-y-1">
                    <p className="text-xs font-bold text-slate-100 group-hover:text-amber-400 transition">
                      {pkg.name}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-normal">{pkg.desc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-amber-400 bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-900/50">
                      {pkg.price}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center bg-slate-950 p-3 rounded-lg border border-slate-850 text-[10px]">
              <span className="text-slate-500">● Cổng thanh toán Việt Nam MoMo/VNPAY</span>
              <button
                onClick={() => setShowVipModal(false)}
                className="text-amber-400 underline hover:text-amber-300 font-bold"
              >
                Trở lại miễn phí
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
