import React, { useEffect, useRef, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";
import {
  Send,
  Sparkles,
  Bot,
  User,
  Stethoscope,
  FileText,
  Pill,
  Apple,
  HeartPulse,
  ShieldCheck,
  Trash2,
  MessageCircle,
  Loader2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from "lucide-react";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

/* ============================================================
   AI RESPONSE FORMATTER
   ============================================================ */

const cleanAIResponse = (text: string): string => {
  if (!text) return "";

  let result = text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")

    // Markdown headings
    .replace(/^#{1,6}\s*/gm, "")

    // Bold
    .replace(/\*\*(.*?)\*\*/gs, "$1")

    // Italic
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2")

    // Inline code
    .replace(/`([^`]+)`/g, "$1")

    // Blockquotes
    .replace(/^\s*>\s?/gm, "")

    // Markdown horizontal lines
    .replace(/^\s*([-*_]){3,}\s*$/gm, "")

    // Markdown bullets
    .replace(/^\s*[-+]\s+/gm, "• ")

    // Star bullets
    .replace(/^\s*\*\s+/gm, "• ");

  /*
   * If AI sends:
   *
   * "1. Iron Rich Foods Since..."
   * "2. Vitamin C..."
   *
   * on one line, separate them.
   */
  result = result.replace(/([.!?])\s+(?=\d+\.\s+)/g, "$1\n");

  /*
   * Separate inline bullet points.
   *
   * Example:
   * "Animal based: * Lean meat * Fish"
   *
   * becomes readable lines.
   */
  result = result.replace(/\s+(?=•\s+)/g, "\n");

  /*
   * Separate common section labels.
   */
  result = result.replace(
    /\s+(?=(?:Important|Safety Tips|Safety|Health Tip|Simple Tip|What to do|When to seek help|Warning|Precautions):)/gi,
    "\n",
  );

  // Clean excessive spaces
  result = result
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return result;
};

/* ============================================================
   QUICK PROMPTS
   ============================================================ */

const QUICK_PROMPTS = [
  {
    title: "Understand my symptoms",
    description: "Get AI-guided information about symptoms",
    icon: Stethoscope,
    prompt: "Can you help me understand my symptoms?",
  },
  {
    title: "Explain my report",
    description: "Understand medical report information",
    icon: FileText,
    prompt: "Can you explain my medical report in simple language?",
  },
  {
    title: "Medicine information",
    description: "Learn about medicines and precautions",
    icon: Pill,
    prompt: "Can you explain important information about my medicine?",
  },
  {
    title: "Healthy diet",
    description: "Get general healthy eating guidance",
    icon: Apple,
    prompt: "What are some healthy diet recommendations for me?",
  },
];

const INITIAL_MESSAGE =
  "Hi! I'm your NexaCare AI assistant. I can help you understand symptoms, medicines, diets, and medical reports. How can I help you today?";

/* ============================================================
   AI MESSAGE RENDERER
   ============================================================ */

const renderAIMessage = (text: string) => {
  const cleanText = cleanAIResponse(text);

  if (!cleanText) {
    return null;
  }

  const lines = cleanText.split("\n");

  return (
    <div className="space-y-3">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();

        if (!line) {
          return <div key={index} className="h-1" />;
        }

        /* --------------------------------------------
           BULLET
           -------------------------------------------- */

        if (line.startsWith("• ")) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />

              <span className="flex-1">{line.substring(2)}</span>
            </div>
          );
        }

        /* --------------------------------------------
           NUMBERED SECTION
           Example:
           1. Iron Rich Foods
           -------------------------------------------- */

        const numberedMatch = line.match(/^(\d+)\.\s+(.*)$/);

        if (numberedMatch) {
          return (
            <div
              key={index}
              className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-3 dark:border-blue-900/50 dark:bg-blue-950/20"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                {numberedMatch[1]}
              </div>

              <p className="pt-1 font-semibold text-slate-800 dark:text-slate-100">
                {numberedMatch[2]}
              </p>
            </div>
          );
        }

        /* --------------------------------------------
           WARNING
           -------------------------------------------- */

        if (
          line.startsWith("⚠️") ||
          /^important\b/i.test(line) ||
          /^warning\b/i.test(line) ||
          /^safety\b/i.test(line)
        ) {
          return (
            <div
              key={index}
              className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200"
            >
              <div className="flex items-start gap-2">
                <span className="text-base">⚠️</span>

                <p className="flex-1 leading-6">{line.replace(/^⚠️\s*/, "")}</p>
              </div>
            </div>
          );
        }

        /* --------------------------------------------
           HEALTH TIP
           -------------------------------------------- */

        if (
          line.startsWith("💡") ||
          /^health tip\b/i.test(line) ||
          /^simple tip\b/i.test(line) ||
          /^tip\b/i.test(line)
        ) {
          return (
            <div
              key={index}
              className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200"
            >
              <div className="flex items-start gap-2">
                <span className="text-base">💡</span>

                <p className="flex-1 leading-6">{line.replace(/^💡\s*/, "")}</p>
              </div>
            </div>
          );
        }

        /* --------------------------------------------
           EMOJI HEADING
           Example:
           🩸 Iron-Rich Foods
           -------------------------------------------- */

        const emojiHeading =
          /^(🥗|🩸|🍊|💊|❤️|🩺|📋|🏥|🧠|💧|🥦|🍎|😴|⚕️)\s+(.+)$/;

        if (emojiHeading.test(line)) {
          return (
            <div
              key={index}
              className="mt-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
            >
              <span className="text-xl">{line.match(emojiHeading)?.[1]}</span>

              <span>
                {line.replace(
                  /^(🥗|🩸|🍊|💊|❤️|🩺|📋|🏥|🧠|💧|🥦|🍎|😴|⚕️)\s+/,
                  "",
                )}
              </span>
            </div>
          );
        }

        /* --------------------------------------------
           LABEL / SUBHEADING
           Example:
           Animal-based sources:
           Plant-based sources:
           -------------------------------------------- */

        if (line.endsWith(":") && line.length < 90) {
          return (
            <p
              key={index}
              className="mt-3 font-semibold text-slate-800 dark:text-slate-100"
            >
              {line}
            </p>
          );
        }

        /* --------------------------------------------
           NORMAL PARAGRAPH
           -------------------------------------------- */

        return (
          <p
            key={index}
            className="leading-7 text-slate-700 dark:text-slate-200"
          >
            {line}
          </p>
        );
      })}
    </div>
  );
};

/* ============================================================
   CHAT COMPONENT
   ============================================================ */

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: INITIAL_MESSAGE,
    },
  ]);

  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [sending, setSending] = useState(false);

  // Voice
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  /* ============================================================
     AUTO SCROLL
     ============================================================ */

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, sending]);

  /* ============================================================
     SPEECH RECOGNITION SETUP
     ============================================================ */

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < Object.keys(event.results).length; i++) {
        const result = event.results[i]?.[0];

        if (result?.transcript) {
          transcript += result.transcript;
        }
      }

      if (transcript) {
        setInput(transcript);
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);

      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  /* ============================================================
     VOICE INPUT
     ============================================================ */

  const toggleVoiceInput = () => {
    if (!voiceSupported || !recognitionRef.current) {
      alert(
        "Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge.",
      );

      return;
    }

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      setInput("");
      setListening(true);

      recognitionRef.current.start();
    } catch (error) {
      console.error("Microphone error:", error);

      setListening(false);
    }
  };

  /* ============================================================
     AI VOICE OUTPUT
     ============================================================ */

  const speakText = (text: string) => {
    if (!("speechSynthesis" in window)) {
      return;
    }

    const cleanText = cleanAIResponse(text);

    if (!cleanText) {
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = "en-IN";
    utterance.rate = 0.95;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setSpeaking(true);
    };

    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onerror = () => {
      setSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  /* ============================================================
     SEND MESSAGE
     ============================================================ */

  const sendMessage = async (message?: string) => {
    const text = (message ?? input).trim();

    if (!text || sending) {
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }

    const userMsg: Msg = {
      role: "user",
      content: text,
    };

    setMessages((m) => [...m, userMsg]);

    setInput("");
    setSending(true);

    try {
      const { data } = await api.post("/chat", {
        message: userMsg.content,
        sessionId,
      });

      setSessionId(data.sessionId);

      const assistantReply = cleanAIResponse(
        data.reply || "Sorry, I could not generate a response.",
      );

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: assistantReply,
        },
      ]);

      // Speak clean response
      speakText(assistantReply);
    } catch (error) {
      console.error("Chat error:", error);

      const errorMessage =
        "Sorry, I couldn't process that request right now. Please try again.";

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: errorMessage,
        },
      ]);
    } finally {
      setSending(false);

      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  /* ============================================================
     CLEAR CHAT
     ============================================================ */

  const clearChat = () => {
    stopSpeaking();

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }

    setMessages([
      {
        role: "assistant",
        content: INITIAL_MESSAGE,
      },
    ]);

    setSessionId(undefined);
    setInput("");
  };

  /* ============================================================
     UI
     ============================================================ */

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-5 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          {/* ====================================================
              PREMIUM HEADER
              ==================================================== */}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-6 text-white shadow-xl md:p-8">
            <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                <div className="hidden rounded-2xl border border-white/20 bg-white/15 p-3 backdrop-blur sm:flex">
                  <Sparkles size={32} />
                </div>

                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                    AI Assistant Online
                  </div>

                  <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                    AI Health Assistant
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80 md:text-base">
                    Your intelligent health companion for understanding
                    symptoms, medicines, diets, and medical reports.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <p className="text-xs font-bold">Privacy First</p>

                  <p className="mt-0.5 text-[11px] text-white/70">
                    Secure AI conversation
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ====================================================
              MAIN AREA
              ==================================================== */}

          <section className="grid gap-5 lg:grid-cols-4">
            {/* ==================================================
                QUICK ACTIONS
                ================================================== */}

            <aside className="hidden lg:block lg:col-span-1">
              <div className="sticky top-5 space-y-4">
                <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2">
                    <MessageCircle size={18} className="text-blue-600" />

                    <h2 className="font-bold text-slate-900 dark:text-white">
                      Quick Actions
                    </h2>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    Start with a common health question.
                  </p>

                  <div className="mt-4 space-y-2">
                    {QUICK_PROMPTS.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.title}
                          onClick={() => sendMessage(item.prompt)}
                          disabled={sending}
                          className="group w-full rounded-xl border border-blue-100 bg-blue-50/40 p-3 text-left transition hover:border-blue-200 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-blue-950/30"
                        >
                          <div className="flex gap-3">
                            <div className="rounded-lg bg-white p-2 text-blue-600 shadow-sm transition group-hover:bg-blue-100 dark:bg-slate-900">
                              <Icon size={16} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                {item.title}
                              </p>

                              <p className="mt-1 text-[10px] leading-4 text-slate-400">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* HEALTH COPILOT */}

                <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 p-5 dark:from-blue-950/30 dark:to-cyan-950/20">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm dark:bg-slate-900">
                    <HeartPulse size={22} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-white">
                    Your Health Copilot
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Get simple explanations and helpful next steps while keeping
                    your healthcare professional in the loop.
                  </p>
                </div>
              </div>
            </aside>

            {/* ==================================================
                CHAT
                ================================================== */}

            <div className="min-w-0 lg:col-span-3">
              <div className="flex h-[calc(100vh-250px)] min-h-[620px] flex-col overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-xl shadow-blue-100/40 dark:border-slate-800 dark:bg-slate-900">
                {/* CHAT HEADER */}

                <div className="flex items-center justify-between border-b border-blue-100 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
                        <Bot size={22} />
                      </div>

                      <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                        NexaCare AI
                      </h2>

                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                        <span className="text-[11px] text-slate-400">
                          AI Health Assistant • Online
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {speaking && (
                      <button
                        onClick={stopSpeaking}
                        className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                      >
                        <VolumeX size={14} />

                        <span className="hidden sm:inline">Stop Voice</span>
                      </button>
                    )}

                    <button
                      onClick={clearChat}
                      disabled={messages.length <= 1 && !sessionId}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
                    >
                      <Trash2 size={14} />

                      <span className="hidden sm:inline">Clear</span>
                    </button>
                  </div>
                </div>

                {/* =================================================
                    MESSAGE AREA
                    ================================================= */}

                <div className="flex-1 overflow-y-auto bg-gradient-to-b from-blue-50/40 to-white px-4 py-6 md:px-7 dark:from-blue-950/10 dark:to-slate-900">
                  {/* WELCOME */}

                  {messages.length === 1 && !sending && (
                    <div className="mb-8 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-xl shadow-blue-500/20">
                        <Sparkles size={28} />
                      </div>

                      <h2 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
                        How can I help you today?
                      </h2>

                      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-400">
                        Ask a question below or choose one of the suggested
                        topics to get started.
                      </p>

                      {/* MOBILE QUICK ACTIONS */}

                      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:hidden">
                        {QUICK_PROMPTS.map((item) => {
                          const Icon = item.icon;

                          return (
                            <button
                              key={item.title}
                              onClick={() => sendMessage(item.prompt)}
                              disabled={sending}
                              className="flex items-center gap-3 rounded-xl border border-blue-100 bg-white p-3 text-left shadow-sm transition hover:border-blue-200 hover:bg-blue-50 dark:border-slate-800 dark:bg-slate-800"
                            >
                              <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950/40">
                                <Icon size={16} />
                              </div>

                              <div>
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                  {item.title}
                                </p>

                                <p className="mt-0.5 text-[10px] text-slate-400">
                                  {item.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* MESSAGES */}

                  <div className="space-y-5">
                    {messages.map((m, i) => (
                      <div
                        key={i}
                        className={`flex items-end gap-3 ${
                          m.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        {/* AI ICON */}

                        {m.role === "assistant" && (
                          <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md sm:flex">
                            <Bot size={17} />
                          </div>
                        )}

                        <div className={`group max-w-[92%] md:max-w-[78%]`}>
                          {/* MESSAGE */}

                          <div
                            className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${
                              m.role === "user"
                                ? "rounded-br-md bg-gradient-to-br from-blue-600 to-blue-700 leading-6 text-white shadow-blue-500/10"
                                : "rounded-bl-md border border-blue-100 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            }`}
                          >
                            {m.role === "assistant" ? (
                              renderAIMessage(m.content)
                            ) : (
                              <p className="leading-6">{m.content}</p>
                            )}
                          </div>

                          <p
                            className={`mt-1.5 px-1 text-[9px] font-medium text-slate-300 ${
                              m.role === "user" ? "text-right" : "text-left"
                            }`}
                          >
                            {m.role === "user" ? "You" : "NexaCare AI"}
                          </p>
                        </div>

                        {/* USER ICON */}

                        {m.role === "user" && (
                          <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 shadow-md sm:flex dark:bg-blue-950/50 dark:text-blue-300">
                            <User size={16} />
                          </div>
                        )}
                      </div>
                    ))}

                    {/* =================================================
                        THINKING
                        ================================================= */}

                    {sending && (
                      <div className="flex items-end gap-3">
                        <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md sm:flex">
                          <Bot size={17} />
                        </div>

                        <div className="rounded-2xl rounded-bl-md border border-blue-100 bg-white px-5 py-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400">
                              NexaCare AI is thinking
                            </span>

                            <span className="flex gap-1">
                              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" />

                              <span
                                className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500"
                                style={{
                                  animationDelay: "120ms",
                                }}
                              />

                              <span
                                className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-500"
                                style={{
                                  animationDelay: "240ms",
                                }}
                              />
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div ref={bottomRef} />
                  </div>
                </div>

                {/* =================================================
                    INPUT AREA
                    ================================================= */}

                <div className="border-t border-blue-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div
                    className={`rounded-2xl border bg-blue-50/40 p-2 shadow-inner transition ${
                      listening
                        ? "border-red-400 bg-red-50/50 ring-4 ring-red-50"
                        : "border-blue-200 focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-50"
                    } dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-900`}
                  >
                    <div className="flex items-center gap-2">
                      {/* INPUT */}

                      <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                        placeholder={
                          listening
                            ? "Listening... speak now"
                            : "Ask about symptoms, medicines, diets, reports..."
                        }
                        disabled={sending}
                        className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed dark:text-white"
                      />

                      {/* MICROPHONE */}

                      <button
                        type="button"
                        onClick={toggleVoiceInput}
                        disabled={sending || !voiceSupported}
                        title={
                          !voiceSupported
                            ? "Voice input is not supported"
                            : listening
                              ? "Stop listening"
                              : "Speak to NexaCare AI"
                        }
                        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 ${
                          listening
                            ? "bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/25"
                            : "bg-gradient-to-br from-cyan-500 to-blue-600 shadow-blue-500/20"
                        }`}
                      >
                        {listening ? (
                          <>
                            <span className="absolute inset-0 animate-ping rounded-xl bg-red-400/30" />

                            <MicOff size={18} className="relative z-10" />
                          </>
                        ) : (
                          <Mic size={18} />
                        )}
                      </button>

                      {/* SEND */}

                      <button
                        onClick={() => sendMessage()}
                        disabled={sending || !input.trim()}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/20 transition hover:scale-[1.02] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                        title="Send message"
                      >
                        {sending ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Send size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* STATUS */}

                  <div className="mt-3 flex items-center justify-between px-1">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <ShieldCheck size={12} className="text-blue-500" />

                      <span>
                        {listening
                          ? "Microphone active • Speak clearly"
                          : speaking
                            ? "NexaCare AI is speaking"
                            : "Your conversation is protected."}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {speaking && (
                        <button
                          onClick={stopSpeaking}
                          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-blue-600 hover:bg-blue-50"
                        >
                          <Volume2 size={12} />
                          Stop
                        </button>
                      )}

                      <p className="hidden text-[10px] text-slate-400 sm:block">
                        Press Enter to send
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* =================================================
                  DISCLAIMER
                  ================================================= */}

              <div className="mt-3 flex items-center justify-center gap-2 text-center text-[10px] text-slate-400">
                <ShieldCheck size={12} className="text-blue-500" />

                <span>
                  NexaCare AI provides general health information and is not a
                  substitute for professional medical advice.
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default Chat;
