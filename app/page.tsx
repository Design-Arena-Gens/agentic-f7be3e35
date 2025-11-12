"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import MessageBubble from "@/components/MessageBubble";
import {
  ConversationMessage,
  ensureModelReady,
  generateReply
} from "@/lib/agent";
import { StatusPill } from "@/components/StatusPill";

const cannedPrompts = [
  "How do I auto-reply to incoming WhatsApp leads?",
  "Draft a friendly follow-up message for a late invoice.",
  "Explain how to capture WhatsApp chat context without an API key."
];

function createMessage(
  role: ConversationMessage["role"],
  content: string
): ConversationMessage {
  const factory =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? () => crypto.randomUUID()
      : () => Math.random().toString(36).slice(2);

  return {
    id: factory(),
    role,
    content,
    timestamp: Date.now()
  };
}

export default function HomePage() {
  const initialMessages = useMemo(
    () => [
      createMessage(
        "agent",
        "👋 Hey! I'm WAA, your WhatsApp automation co-pilot. Tell me what you'd like to send or automate and I'll craft the perfect response."
      )
    ],
    []
  );

  const [messages, setMessages] =
    useState<ConversationMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  type Status = "idle" | "loading" | "ready" | "error";
  const [modelStatus, setModelStatus] = useState<Status>("idle");
  const [modelError, setModelError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setModelStatus("loading");

    ensureModelReady().then((result) => {
      if (cancelled) return;
      if (result.status === "ready") {
        setModelStatus("ready");
        setModelError(null);
      } else {
        setModelStatus("error");
        setModelError(result.error ?? "Unknown model error");
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages]);

  async function handleSend(submitted?: string) {
    const payload = (submitted ?? input).trim();
    if (!payload || isGenerating) return;

    const userMessage = createMessage("user", payload);

    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    if (modelStatus === "error") {
      return;
    }

    setIsGenerating(true);

    try {
      let status: Status = modelStatus;
      if (status !== "ready") {
        setModelStatus("loading");
        const readiness = await ensureModelReady();
        if (readiness.status === "ready") {
          status = "ready";
          setModelStatus("ready");
          setModelError(null);
        } else {
          status = "error";
          setModelStatus("error");
          setModelError(readiness.error ?? "Unknown model error");
        }
      }

      if (status === "error") {
        return;
      }

      const history = [...messages, userMessage];
      const reply = await generateReply(history);
      const agentMessage = createMessage("agent", reply);

      setMessages((prev) => [...prev, agentMessage]);
    } catch (error) {
      console.error("Failed to generate reply", error);
      setModelStatus("error");
      setModelError((error as Error).message);
      setMessages((prev) => [
        ...prev,
        createMessage(
          "agent",
          "I'm having trouble generating a reply right now. Give me a moment and try again!"
        )
      ]);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-wa-dark text-[#e9edef]">
      <header className="flex items-center justify-between border-b border-white/10 bg-[#1f2c34] px-6 py-4 shadow">
        <div>
          <h1 className="text-xl font-semibold">WhatsApp Reply AI Agent</h1>
          <p className="text-sm text-white/70">
            Build smart auto-responses for your WhatsApp chats — no API keys
            required.
          </p>
        </div>
        <StatusPill status={modelStatus} />
      </header>

      <div className="grid flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-[2fr,1fr]">
        <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#121b22] shadow-xl">
          <div className="flex items-center justify-between border-b border-white/5 bg-[#1f2c34] px-5 py-3">
            <div>
              <h2 className="text-lg font-semibold">Inbox · Demo</h2>
              <p className="text-xs text-white/60">
                Incoming chats mirrored securely via WhatsApp Web session.
              </p>
            </div>
            {isGenerating && <StatusPill status="loading" label="Drafting…" />}
          </div>

          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-[#0b141a] via-[#121b22] to-[#0b141a] px-5 py-6"
          >
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isGenerating && (
              <div className="self-start rounded-lg bg-[#1f2c34]/80 px-3 py-2 text-sm text-white/70">
                WAA is typing…
              </div>
            )}
          </div>

          <div className="border-t border-white/10 bg-[#202c33] px-4 py-4">
            <div className="flex flex-wrap gap-2 pb-3">
              {cannedPrompts.map((hint) => (
                <button
                  key={hint}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80 transition hover:border-wa-light/40 hover:bg-wa-light/10"
                  onClick={() => handleSend(hint)}
                  disabled={isGenerating}
                >
                  {hint}
                </button>
              ))}
            </div>
            <form
              className="flex items-end gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                handleSend();
              }}
            >
              <textarea
                className="min-h-[52px] flex-1 resize-none rounded-xl border border-white/10 bg-[#0b141a] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-wa-light/60 focus:outline-none focus:ring-1 focus:ring-wa-light/40"
                placeholder="Type or paste the incoming WhatsApp message…"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-wa-light px-4 py-3 text-sm font-semibold text-wa-dark transition hover:bg-[#1ebe5d] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isGenerating || !input.trim()}
              >
                Send
              </button>
            </form>
          </div>
        </section>

        <aside className="flex flex-col gap-5 rounded-2xl border border-white/5 bg-[#121b22] p-5 shadow-xl">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Automation Playbook
            </h3>
            <ol className="mt-3 space-y-3 text-sm text-white/70">
              <li>
                1. Open WhatsApp Web on a spare device and mirror this agent
                using a persistent session (no API key needed).
              </li>
              <li>
                2. Forward inbound messages into this console. WAA will craft
                contextual replies instantly.
              </li>
              <li>
                3. Approve or tweak the draft, then paste it back into WhatsApp.
                Optional: hook into a headless browser for full automation.
              </li>
            </ol>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#1f2c34] p-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-white/70">
              Session tips
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              <li>
                · Keep a dedicated WhatsApp number open in a chromium instance
                so WAA can mirror it with `whatsapp-web.js`.
              </li>
              <li>
                · Store conversations locally; nothing leaves your browser unless
                you integrate a backend.
              </li>
              <li>
                · Define rules (tone, languages, escalation triggers) directly in
                your messages and WAA will follow them.
              </li>
            </ul>
          </div>

          {modelError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              Model error: {modelError}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
