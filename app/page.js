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

const RESOURCES = [
  { label: "MyVote Wisconsin", href: "https://myvote.wi.gov" },
  { label: "WI Elections Commission", href: "https://elections.wi.gov" },
  { label: "Register to Vote", href: "https://myvote.wi.gov/en-us/RegisterToVote" },
  { label: "Absentee Ballot", href: "https://myvote.wi.gov/en-us/AbsenteeVoting" },
];

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6" />
      <path d="M10 14L21 3" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="13" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12.5l2.5 2.5L16 9" />
    </svg>
  );
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const resultsRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (resultsRef.current) {
      resultsRef.current.scrollTop = resultsRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");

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
      const reply =
        data.reply ||
        (res.status === 429 ? data.error : null) ||
        "Sorry, something went wrong. Please try again or visit myvote.wi.gov directly.";

      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Connection error. Please try again or visit myvote.wi.gov directly.",
        },
      ]);
    }

    setLoading(false);
    inputRef.current?.focus();
  }

  const exchanges = [];
  for (let i = 0; i < messages.length; i += 2) {
    exchanges.push({ question: messages[i], answer: messages[i + 1] });
  }

  return (
    <div className={styles.page}>
      <div className={styles.flagBar}>
        <span />
        <span />
        <span />
      </div>

      <aside className={styles.sidebar}>
        <div className={styles.badge}>
          <PinIcon />
        </div>
        <h1 className={styles.sidebarTitle}>Wisconsin Voting Assistant</h1>
        <p className={styles.sidebarSubtitle}>
          Your nonpartisan guide to voting in the Badger State.
        </p>

        <div className={styles.resources}>
          <span className={styles.resourcesLabel}>Official Resources</span>
          {RESOURCES.map((r) => (
            <a
              key={r.label}
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.resourceLink}
            >
              <ExternalIcon />
              {r.label}
            </a>
          ))}
        </div>

        <p className={styles.sidebarFooter}>
          Built to increase civic engagement in Wisconsin. Nonpartisan and free.
        </p>
      </aside>

      <main className={styles.content}>
        <h1 className={styles.contentTitle}>Voter Information Center</h1>
        <p className={styles.contentSubtitle}>
          Ask any question about voting, registration, or elections in Wisconsin.
        </p>

        <div className={styles.warning}>
          <WarningIcon />
          <span>
            This assistant is powered by AI and may make mistakes. Always verify important
            information at{" "}
            <a href="https://myvote.wi.gov" target="_blank" rel="noopener noreferrer">
              myvote.wi.gov
            </a>{" "}
            or{" "}
            <a href="https://elections.wi.gov" target="_blank" rel="noopener noreferrer">
              elections.wi.gov
            </a>
            .
          </span>
        </div>

        <div className={styles.results} ref={resultsRef}>
          {exchanges.map((ex, i) => (
            <div key={i} className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.checkIcon}>
                  <CheckIcon />
                </span>
                <span className={styles.cardQuestion}>{ex.question.content}</span>
              </div>
              {ex.answer ? (
                <p className={styles.cardAnswer}>{ex.answer.content}</p>
              ) : loading && i === exchanges.length - 1 ? (
                <div className={styles.typing}>
                  <span className={styles.typingDot} />
                  <span className={styles.typingDot} />
                  <span className={styles.typingDot} />
                </div>
              ) : null}
            </div>
          ))}

          {messages.length === 0 && (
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
        </div>

        <div className={styles.inputRow}>
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            placeholder="Ask about voting in Wisconsin..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading}
          />
          <button
            className={styles.submitBtn}
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
          >
            Submit
          </button>
        </div>
      </main>
    </div>
  );
}
