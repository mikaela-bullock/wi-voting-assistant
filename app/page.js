"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./page.module.css";

const SUGGESTIONS = [
  { label: "Same-day registration?", q: "Can I register to vote on Election Day in Wisconsin?" },
  { label: "Student ID rules", q: "What ID do I need to vote as a UW-Madison student?" },
  { label: "Absentee voting", q: "How do I request an absentee ballot in Wisconsin?" },
  { label: "Registration deadline", q: "When is the voter registration deadline in Wisconsin?" },
  { label: "Find my polling place", q: "How do I find my polling place in Wisconsin?" },
  { label: "Free voter ID", q: "How do I get a free voter ID in Wisconsin?" },
];

function detectSource(text) {
  if (text.toLowerCase().includes("myvote")) return "myvote.wi.gov";
  if (text.toLowerCase().includes("elections.wi")) return "elections.wi.gov";
  if (text.toLowerCase().includes("dmv")) return "Wisconsin DMV";
  if (text.toLowerCase().includes("clerk")) return "Municipal Clerk";
  return "Wisconsin Elections Commission";
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const chatRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");
    setShowSuggestions(false);

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      const reply = data.reply || "Sorry, something went wrong. Please try again.";

      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Connection error. Please try again." },
      ]);
    }

    setLoading(false);
    inputRef.current?.focus();
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.badge}>
            <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
          <div>
            <h1 className={styles.title}>Wisconsin Voting Assistant</h1>
            <p className={styles.subtitle}>
              <span className={styles.dot} />
              Powered by AI · Wisconsin Elections Commission data
            </p>
          </div>
        </header>

        <div className={styles.chatWindow} ref={chatRef}>
          <div className={styles.botMsg}>
            <span className={styles.msgLabel}>Assistant</span>
            <div className={styles.botBubble}>
              Hi! I can answer your questions about voting in Wisconsin — registration, ID
              requirements, absentee ballots, polling locations, and more. What would you like
              to know?
            </div>
          </div>

          {messages.map((msg, i) => (
            <div key={i} className={msg.role === "user" ? styles.userMsg : styles.botMsg}>
              <span className={styles.msgLabel}>
                {msg.role === "user" ? "You" : "Assistant"}
              </span>
              <div className={msg.role === "user" ? styles.userBubble : styles.botBubble}>
                {msg.content}
              </div>
              {msg.role === "assistant" && (
                <span className={styles.sourceTag}>{detectSource(msg.content)}</span>
              )}
            </div>
          ))}

          {loading && (
            <div className={styles.botMsg}>
              <span className={styles.msgLabel}>Assistant</span>
              <div className={styles.typing}>
                <span className={styles.typingDot} />
                <span className={styles.typingDot} />
                <span className={styles.typingDot} />
              </div>
            </div>
          )}
        </div>

        {showSuggestions && (
          <div className={styles.suggestions}>
            {SUGGESTIONS.map((s) => (
              <button
                key={s.label}
                className={styles.suggestionBtn}
                onClick={() => sendMessage(s.q)}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        <div className={styles.inputRow}>
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            placeholder="Ask anything about voting in Wisconsin..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading}
          />
          <button
            className={styles.sendBtn}
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
          >
            <svg viewBox="0 0 24 24" fill="white" width="16" height="16">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>

        <p className={styles.footerNote}>
          Information sourced from Wisconsin Elections Commission · Always verify at{" "}
          <a href="https://myvote.wi.gov" target="_blank" rel="noopener noreferrer">
            myvote.wi.gov
          </a>
        </p>
      </div>
    </main>
  );
}
