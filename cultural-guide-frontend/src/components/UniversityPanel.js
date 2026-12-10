import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, ExternalLink, GraduationCap, Megaphone, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { getUniversity } from "../data/university";

const authHeaders = () => {
    const token = localStorage.getItem("jwt");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// Annunci del referente universitario + link ufficiali (corsi, International Office).
export function UniversityPanel({ city, theme }) {
    const { t, i18n } = useTranslation();
    const university = getUniversity(city);
    const [items, setItems] = useState([]);
    const [canPost, setCanPost] = useState(false);
    const [draft, setDraft] = useState({ title: "", body: "", link: "" });
    const [sending, setSending] = useState(false);

    const load = useCallback(() => {
        fetch(`/api/announcements?city=${encodeURIComponent(city)}`)
            .then((res) => (res.ok ? res.json() : []))
            .then(setItems)
            .catch(() => setItems([]));
    }, [city]);

    useEffect(() => {
        load();
        if (!localStorage.getItem("jwt")) return;
        fetch(`/api/announcements/can-post?city=${encodeURIComponent(city)}`, { headers: authHeaders() })
            .then((res) => (res.ok ? res.json() : { canPost: false }))
            .then((data) => setCanPost(Boolean(data.canPost)))
            .catch(() => setCanPost(false));
    }, [city, load]);

    const publish = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            const res = await fetch("/api/announcements", {
                method: "POST",
                headers: { "Content-Type": "application/json", ...authHeaders() },
                body: JSON.stringify({ city, title: draft.title, body: draft.body, link: draft.link || null }),
            });
            if (!res.ok) throw new Error(await res.text());
            setDraft({ title: "", body: "", link: "" });
            toast.success(t("ann_published"));
            load();
        } catch (err) {
            toast.error(t("ann_error"));
        } finally {
            setSending(false);
        }
    };

    const remove = async (id) => {
        const res = await fetch(`/api/announcements/${id}`, { method: "DELETE", headers: authHeaders() });
        if (res.ok) load();
        else toast.error(t("ann_error"));
    };

    if (!university && items.length === 0 && !canPost) return null;

    const date = (value) => new Date(value).toLocaleDateString(i18n.language, { day: "numeric", month: "short", year: "numeric" });
    const field = "w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-base text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-400";

    return (
        <section className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6" aria-labelledby="uni-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="uni-title" className="flex items-center gap-3 text-xl font-semibold text-gray-900 dark:text-white">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${theme.soft}`}>
                        <GraduationCap className="h-5 w-5" />
                    </span>
                    {university ? t("uni_title", { name: university.name }) : t("uni_title_generic")}
                </h2>
                {university && (
                    <div className="flex flex-wrap gap-2">
                        {university.links.map((link) => (
                            <a
                                key={link.key}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-2 rounded-full border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-800 dark:text-gray-200 transition-colors ${theme.hoverBorder}`}
                            >
                                {link.key === "courses" ? <BookOpen className="h-4 w-4" /> : null}
                                {t(`uni_link_${link.key}`)}
                                <ExternalLink className="h-4 w-4" />
                            </a>
                        ))}
                    </div>
                )}
            </div>

            <h3 className="mt-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                <Megaphone className="h-4 w-4" /> {t("ann_title")}
            </h3>
            {items.length === 0 ? (
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t("ann_empty")}</p>
            ) : (
                <ul className="mt-3 space-y-3">
                    {items.map((a) => (
                        <li key={a.id} className={`rounded-2xl p-4 ${theme.soft}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-semibold">{a.title}</p>
                                    <p className="mt-0.5 text-xs opacity-75">{date(a.createdAt)}</p>
                                </div>
                                {canPost && (
                                    <button type="button" onClick={() => remove(a.id)} aria-label={t("ann_delete")} title={t("ann_delete")} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full hover:bg-black/10">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                            <p className="mt-2 whitespace-pre-line text-[15px]">{a.body}</p>
                            {a.link && (
                                <a href={a.link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-2">
                                    {t("ann_more")} <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {canPost && (
                <form onSubmit={publish} className="mt-5 space-y-3 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-4">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{t("ann_new")}</p>
                    <label htmlFor="ann-title" className="sr-only">{t("ann_field_title")}</label>
                    <input id="ann-title" required minLength={3} maxLength={120} placeholder={t("ann_field_title")} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={field} />
                    <label htmlFor="ann-body" className="sr-only">{t("ann_field_body")}</label>
                    <textarea id="ann-body" required minLength={3} maxLength={1000} rows={3} placeholder={t("ann_field_body")} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} className={field} />
                    <label htmlFor="ann-link" className="sr-only">{t("ann_field_link")}</label>
                    <input id="ann-link" type="url" placeholder={t("ann_field_link")} value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} className={field} />
                    <button type="submit" disabled={sending} className={`w-full rounded-xl px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-60 sm:w-auto ${theme.solid}`}>
                        {sending ? t("ann_publishing") : t("ann_publish")}
                    </button>
                </form>
            )}
        </section>
    );
}
