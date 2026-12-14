import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countryTheme } from "../theme";
import { cleanMunicipalityName } from "../services/apiUtils";

// Le risposte usano **grassetto** in stile Markdown e indirizzi web: li rendiamo senza interpretare altro HTML.
const formatted = (text) =>
    String(text).split(/(\*\*.+?\*\*|https?:\/\/\S+)/g).map((part, i) => {
        if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (/^https?:/.test(part)) return <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-words underline underline-offset-2">{part.replace(/^https?:\/\/(www\.)?/, "")}</a>;
        return part;
    });

// Pannello dell'assistente: a tutto schermo sul telefono, finestra in basso a destra su desktop.
export function Chatbot({ user, name, city, activeCountry, open, onClose }) {
    const { t, i18n } = useTranslation();
    const theme = countryTheme(activeCountry);
    const cityName = cleanMunicipalityName(city);

    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const endRef = useRef(null);
    const lastRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        // Una risposta lunga si legge dall'inizio, non dalla fine
        if (isTyping || messages.at(-1)?.sender !== "bot") endRef.current?.scrollIntoView({ behavior: "smooth" });
        else lastRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [messages, isTyping, open]);

    useEffect(() => {
        if (!open) return undefined;
        inputRef.current?.focus();
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    const send = async (text) => {
        const message = text.trim();
        if (!message || isTyping) return;
        setMessages((prev) => [...prev, { id: Date.now(), sender: "user", text: message }]);
        setInputText("");
        setIsTyping(true);
        try {
            const response = await fetch("/api/chatbot/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: String(user?.id || user?.email || "visitor"),
                    municipality: cityName,
                    language: i18n.language || "it",
                    message,
                }),
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            setMessages((prev) => [...prev, { id: Date.now() + 1, sender: "bot", text: data.response || t("assistant_error") }]);
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages((prev) => [...prev, { id: Date.now() + 1, sender: "bot", text: t("assistant_error"), error: true }]);
        } finally {
            setIsTyping(false);
        }
    };

    const suggestions = [t("assistant_suggest_1"), t("assistant_suggest_2"), t("assistant_suggest_3")];
    const bubble = "max-w-[85%] rounded-xl px-4 py-3 text-base leading-relaxed whitespace-pre-wrap";
    const botBubble = `${bubble} bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700`;

    return (
        <section
            hidden={!open}
            role="dialog"
            aria-modal="false"
            aria-labelledby="assistant-title"
            className={`${open ? "flex" : "hidden"} fixed inset-0 z-50 flex-col bg-slate-50 dark:bg-gray-950 sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[min(640px,calc(100vh-6rem))] sm:w-[400px] sm:overflow-hidden sm:rounded-xl sm:border sm:border-gray-200 sm:dark:border-gray-800 sm:shadow-lg`}
            style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
        >
            <header className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3">
                <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${theme.soft}`}>
                    <Bot className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <h2 id="assistant-title" className="font-semibold text-gray-900 dark:text-white">{t("assistant_title")}</h2>
                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">{cityName} · {t("assistant_subtitle")}</p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t("carousel_close")}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <X className="h-5 w-5" />
                </button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
                <div className="flex justify-start">
                    <p className={botBubble}>{t("assistant_greeting", { name: name || "", city: cityName })}</p>
                </div>

                {messages.length === 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                        {suggestions.map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => send(s)}
                                className={`rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-left text-base text-gray-700 dark:text-gray-200 transition-colors ${theme.hoverBorder}`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                )}

                {messages.map((m, i) => (
                    <div key={m.id} ref={i === messages.length - 1 ? lastRef : null} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                        <p className={m.sender === "user" ? `${bubble} ${theme.solid}` : botBubble}>{formatted(m.text)}</p>
                    </div>
                ))}

                {isTyping && (
                    <div className="flex justify-start">
                        <p className={`${botBubble} text-gray-500`}>{t("assistant_typing")}</p>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    send(inputText);
                }}
                className="flex items-end gap-2 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3"
            >
                <label htmlFor="assistant-input" className="sr-only">{t("assistant_placeholder")}</label>
                <input
                    id="assistant-input"
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={t("assistant_placeholder")}
                    disabled={isTyping}
                    className="min-w-0 flex-1 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy dark:focus:ring-accent disabled:opacity-60"
                />
                <button
                    type="submit"
                    disabled={isTyping || !inputText.trim()}
                    aria-label={t("assistant_send")}
                    className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-50 ${theme.solid}`}
                >
                    <Send className="h-5 w-5" />
                </button>
            </form>
        </section>
    );
}

export default Chatbot;
