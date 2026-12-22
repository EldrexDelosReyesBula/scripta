"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { diffLines } from "diff";
import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowsLeftRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CaretDown as ChevronDown,
  Clock as Clock3,
  ClockCounterClockwise as History,
  Columns,
  DownloadSimple as Download,
  FilePlus as FilePlus2,
  FileText,
  Flask,
  List as Menu,
  MagnifyingGlass as Search,
  PencilLine,
  GearSix as Settings,
  IconContext,
  ShieldCheck,
  Trash,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createDocument,
  exportLocalData,
  getDocument,
  getRevisions,
  importLocalData,
  listDocuments,
  listTrashedDocuments,
  moveDocumentToTrash,
  permanentlyDeleteDocument,
  restoreDocument,
  saveDocument,
} from "../../lib/local-store.js";
import {
  backupFilename,
  describeBackup,
  parseBackupFile,
  serializeBackup,
  serializeScBackup,
} from "../../lib/backup.js";
import { detectMarkdownUsage } from "../../lib/markdown-detect.js";
import {
  analyzeMarkdown,
  applyDiagnosticFix,
} from "../../lib/markdown-diagnostics.js";
import { groupRevisionsByDay } from "../../lib/history.js";
import {
  createHtmlExport,
  createMarkdownExport,
  createWordExport,
  markdownBodyWithoutDuplicateTitle,
  safeFilename,
} from "../../lib/exports.js";
import ModalFrame from "./components/ModalFrame.jsx";
import PreferencesDialog from "./components/PreferencesDialog.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import MarkdownPreview from "../editor/MarkdownPreview.jsx";
import MarkdownBody from "../editor/MarkdownBody.jsx";
import FormattingToolbar from "../editor/FormattingToolbar.jsx";
import ImageDialog from "../editor/ImageDialog.jsx";
import EditorChangeSurface from "../editor/EditorChangeSurface.jsx";
import RevisionCompare from "../editor/RevisionCompare.jsx";
import WhatIfCompare from "../editor/WhatIfCompare.jsx";
import { isImageFile, normalizePastedImageSource, readImageFile } from "../editor/imageInput.js";
import { computeInlineChanges } from "../../lib/inline-changes.js";
import {
  createWhatIfSession,
  hasWhatIfChanges,
  summarizeWhatIf,
} from "../../lib/what-if.js";
import {
  canRedoEditorHistory,
  canUndoEditorHistory,
  createEditorHistory,
  pushEditorHistory,
  redoEditorHistory,
  undoEditorHistory,
} from "../../lib/editor-history.js";
import {
  DEFAULT_PREFERENCES,
  normalizePreferences,
} from "../../lib/preferences.js";
import { fullDateLabel } from "../../lib/revision-compare.js";
import {
  applyLinePrefix,
  applyLink,
  applyWrap,
  extractFirstImageSourceFromHtml,
  insertAtSelection,
  insertBlock,
  isAllowedImageSource,
  looksLikeImageUrl,
  makeImageMarkdown,
  updateImageInMarkdown,
} from "../../lib/markdown-editing.js";

const HISTORY_WINDOWS = ["Today", "7 days", "30 days", "All"];
const EDITOR_MODES = ["write", "split", "preview"];
const EDITOR_MODE_KEY = "scripta_editor_mode";
const SPLIT_RATIO_KEY = "scripta_split_ratio";
const INLINE_CHANGES_KEY = "scripta_inline_changes";
const MERMAID_SNIPPET = `\`\`\`mermaid
graph TD
  Idea[Idea] --> Draft[Draft]
  Draft --> Refine[Refine]
\`\`\``;
const PREFERENCES_KEY = "scripta_preferences";
let initializationPromise;

async function initializeLocalDocuments() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      let items = await listDocuments();
      let hasExistingWork = items.length > 0;
      let activeId = items[0]?.id;
      if (!items.length) {
        const serialized = window.localStorage.getItem("scripta_auto_recovery");
        const legacyDraft = serialized ? JSON.parse(serialized) : null;
        const content =
          legacyDraft?.sculptor?.finalText ||
          legacyDraft?.cuttingRoom?.cards?.map((card) => card.text).join("\n\n") ||
          legacyDraft?.sandbox?.rawText ||
          "";
        const title =
          legacyDraft?.workingQuestion ||
          legacyDraft?.metadata?.workingQuestion ||
          "A place to begin";
        const oldCuts = legacyDraft?.graveyard?.filter((item) => item?.text);
        hasExistingWork = Boolean(content.trim() || oldCuts?.length);
        const primaryDocument = await createDocument(
          title,
          content,
        );
        activeId = primaryDocument.id;
        if (oldCuts?.length) {
          const recovered = oldCuts
            .map((item, index) => {
              const label = item.blockLabel ? ` — ${item.blockLabel}` : "";
              const timestamp = item.timestamp ? ` (${item.timestamp})` : "";
              return `## Recovered passage ${index + 1}${label}${timestamp}\n\n${item.text}`;
            })
            .join("\n\n---\n\n");
          await createDocument("Recovered deleted writing", recovered);
        }
        items = await listDocuments();
      }
      return { items, activeId, hasExistingWork };
    })().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }
  return initializationPromise;
}

function relativeTime(date) {
  const ms = Date.now() - new Date(date).getTime();
  if (ms < 60_000) return "just now";
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m ago`;
  if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)}h ago`;
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function inHistoryWindow(date, windowName) {
  if (windowName === "All") return true;
  const current = new Date();
  const target = new Date(date);
  if (windowName === "Today") {
    return target.toDateString() === current.toDateString();
  }
  const days = windowName === "7 days" ? 7 : 30;
  return current.getTime() - target.getTime() <= days * 86_400_000;
}

function getTitle(content, fallback = "Untitled") {
  const heading = content.match(/^\s*#\s+(.+)$/m);
  return heading?.[1]?.trim() || fallback;
}

function historyKeyForInput(inputType) {
  const type = String(inputType || "");
  if (
    type === "insertText" ||
    type === "insertCompositionText" ||
    type === "insertLineBreak" ||
    type === "insertParagraph"
  ) {
    return "typing";
  }
  if (type.startsWith("delete")) return "delete";
  return "";
}

function downloadFile(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getExportMarkup(element) {
  if (!element) return "";
  const clone = element.cloneNode(true);
  const replaceFormulaWithMathMl = (formula) => {
    const math = formula.querySelector("math");
    if (math) formula.replaceWith(math.cloneNode(true));
  };
  clone.querySelectorAll(".katex-display").forEach(replaceFormulaWithMathMl);
  clone.querySelectorAll(".katex").forEach(replaceFormulaWithMathMl);
  // Exported pages include the diagram itself, without interactive pan/zoom controls.
  clone.querySelectorAll(".mermaid-toolbar").forEach((toolbar) => toolbar.remove());
  clone.querySelectorAll(".mermaid-canvas").forEach((canvas) => {
    canvas.removeAttribute("tabindex");
    canvas.removeAttribute("role");
    canvas.removeAttribute("aria-label");
  });
  clone.querySelectorAll(".mermaid-svg").forEach((diagram) => {
    diagram.removeAttribute("style");
  });
  return clone.innerHTML;
}

function WelcomePage({ ready, hasDraft, onStart, onSettings, onInstall, canInstall }) {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <Link className="brand" href="/?view=landing" aria-label="Scripta home">
          <span className="brand-icon"><img src="/icons/scripta-192.png" alt="" /></span>
          <span>Scripta</span>
        </Link>
        <div className="landing-actions">
          <button className="icon-button" aria-label="Preferences" onClick={onSettings}>
            <Settings size={17} />
          </button>
        </div>
      </header>

      <section className="landing-hero">
        <div className="hero-copy">
          <h1>Write first.<br /><em>Look back</em> when you need to.</h1>
          <p className="hero-description">
            A local-first Markdown desk with side-by-side preview, inline change
            notes, diagrams, and images. Drafts stay in this browser, and you
            can export them at any time.
          </p>
          <div className="hero-actions">
            <button className="button button-primary hero-start" onClick={onStart} disabled={!ready}>
              {hasDraft ? "Continue writing" : "Start writing"}
              <span aria-hidden="true"><ArrowRight size={15} /></span>
            </button>
            <Link className="button button-quiet" href="/docs">Documentation</Link>
          </div>
          {canInstall && (
            <button className="install-link" onClick={onInstall}><Download size={15} /> Install Scripta</button>
          )}
          {!ready && <p className="ready-note">Opening your local writing store…</p>}
        </div>

        <div className="hero-art" aria-label="Writing preview illustration">
          <div className="glass-orbit orbit-one" />
          <div className="glass-orbit orbit-two" />
          <div className="hero-paper">
            <div className="paper-top"><span>UNTITLED.md</span><span className="paper-save"><i /> SAVED LOCALLY</span></div>
            <div className="paper-lines">
              <span className="paper-heading">Your next thought</span>
              <span className="paper-line line-long" />
              <span className="paper-line line-medium" />
              <span className="paper-line line-short" />
              <span className="paper-gap" />
              <span className="paper-line line-medium" />
              <span className="paper-line line-long" />
              <span className="paper-line line-short" />
            </div>
            <div className="paper-history"><History size={14} /><span>Earlier versions are kept</span><span className="history-spark"><ArrowUpRight size={12} /></span></div>
          </div>
        </div>
      </section>

      <section className="landing-features" aria-label="How Scripta works">
        <article className="landing-feature">
          <span className="feature-icon"><Columns size={17} /></span>
          <h2>Markdown, side by side</h2>
          <p>Edit and preview together. Drop or paste images, add diagrams with Mermaid, and use tables, HTML layouts, and math.</p>
        </article>
        <article className="landing-feature">
          <span className="feature-icon"><ArrowsLeftRight size={17} /></span>
          <h2>Changes you can see</h2>
          <p>Hover changed text in the editor to see when it changed and which words were added or removed. The preview stays a clean reading view, and earlier drafts are easy to restore.</p>
        </article>
        <article className="landing-feature">
          <span className="feature-icon"><ShieldCheck size={17} /></span>
          <h2>Stored on your device</h2>
          <p>Autosave and revision history use this browser’s IndexedDB. Export a copy whenever you like.</p>
        </article>
      </section>

      <SiteFooter />
    </main>
  );
}

export default function HomeClient({ initialView = "auto" }) {
  const router = useRouter();
  const [documents, setDocuments] = useState([]);
  const [trashedDocuments, setTrashedDocuments] = useState([]);
  const [documentId, setDocumentId] = useState(null);
  const [content, setContent] = useState("");
  const [revisions, setRevisions] = useState([]);
  const [selectedRevisionId, setSelectedRevisionId] = useState(null);
  const [historyWindow, setHistoryWindow] = useState("7 days");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("split");
  const [splitRatio, setSplitRatio] = useState(50);
  const [historyVersion, setHistoryVersion] = useState(0);
  const [editorUiLoaded, setEditorUiLoaded] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [markdownToolsForced, setMarkdownToolsForced] = useState(false);
  const [formattingOverride, setFormattingOverride] = useState(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLandingOpen, setIsLandingOpen] = useState(initialView !== "editor");
  const [hasExistingWork, setHasExistingWork] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [whatIf, setWhatIf] = useState(null);
  const [isWhatIfCompareOpen, setIsWhatIfCompareOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteProcessing, setIsDeleteProcessing] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [systemTheme, setSystemTheme] = useState("light");
  const [installPrompt, setInstallPrompt] = useState(null);
  const editorRef = useRef(null);
  const splitRef = useRef(null);
  const historyPanelRef = useRef(null);
  const historyGestureStartY = useRef(null);
  const renderedMarkupRef = useRef(null);
  const lastSavedContent = useRef(null);
  const editorHistoryRef = useRef(null);
  const whatIfHistoryRef = useRef(null);
  const whatIfRef = useRef(null);
  const imageInsertSelectionRef = useRef(null);
  if (!editorHistoryRef.current) {
    editorHistoryRef.current = createEditorHistory("");
  }
  const activeContentRef = useRef(content);
  const activeDocumentIdRef = useRef(documentId);
  activeContentRef.current = content;
  activeDocumentIdRef.current = documentId;
  whatIfRef.current = whatIf;
  const activeDocument = documents.find((doc) => doc.id === documentId);
  const documentTitle = activeDocument?.title || getTitle(content);
  const hasDraft = Boolean(activeDocument?.content?.trim());
  const currentTheme = preferences.theme === "system" ? systemTheme : preferences.theme;
  const showInlineChanges = preferencesLoaded && preferences.inlineChanges !== false;
  const displayedContent = whatIf ? whatIf.draft : content;
  const deferredContent = useDeferredValue(displayedContent);
  const changeRevisions = useMemo(
    () =>
      whatIf
        ? [{
            id: "what-if-base",
            content: whatIf.base,
            createdAt: new Date(whatIf.startedAt).toISOString(),
          }]
        : revisions,
    [revisions, whatIf?.base, whatIf?.startedAt],
  );
  const annotations = useMemo(
    () =>
      showInlineChanges
        ? computeInlineChanges(deferredContent, changeRevisions)
        : [],
    [showInlineChanges, deferredContent, changeRevisions],
  );
  const whatIfSummary = useMemo(
    () =>
      whatIf
        ? summarizeWhatIf({ base: whatIf.base, draft: deferredContent })
        : null,
    [whatIf?.base, deferredContent],
  );
  const activeHistory = whatIf ? whatIfHistoryRef.current : editorHistoryRef.current;
  const canUndo = useMemo(
    () => canUndoEditorHistory(activeHistory),
    [activeHistory, historyVersion],
  );
  const canRedo = useMemo(
    () => canRedoEditorHistory(activeHistory),
    [activeHistory, historyVersion],
  );

  useEffect(() => {
    if (initialView === "editor") setIsLandingOpen(false);
    if (initialView === "landing") setIsLandingOpen(true);
    if (initialView === "auto" && hasExistingWork !== null) {
      setIsLandingOpen(!hasExistingWork);
      router.replace(`/?view=${hasExistingWork ? "editor" : "landing"}`);
    }
  }, [hasExistingWork, initialView, router]);

  const wordCount = useMemo(
    () => displayedContent.trim().split(/\s+/).filter(Boolean).length,
    [displayedContent],
  );
  const markdownUsage = useMemo(() => detectMarkdownUsage(displayedContent), [displayedContent]);
  const markdownToolsVisible = markdownUsage.isMarkdown || markdownToolsForced;
  const diagnostics = useMemo(
    () =>
      markdownToolsVisible
        ? analyzeMarkdown(deferredContent)
        : [],
    [markdownToolsVisible, deferredContent],
  );
  const activeMode = markdownToolsVisible ? mode : "write";
  const formattingToolbarVisible =
    formattingOverride === null
      ? markdownUsage.isMarkdown || markdownToolsForced
      : formattingOverride;
  const filteredDocuments = useMemo(
    () =>
      documents.filter((doc) =>
        doc.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
      ),
    [documents, query],
  );
  const filteredTrashedDocuments = useMemo(
    () =>
      trashedDocuments.filter((doc) =>
        doc.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
      ),
    [trashedDocuments, query],
  );
  const pendingDeleteDocument = deleteTarget
    ? (deleteTarget.mode === "permanent" ? trashedDocuments : documents).find(
      (doc) => doc.id === deleteTarget.id,
    )
    : null;
  const visibleRevisions = useMemo(
    () => revisions.filter((item) => inHistoryWindow(item.createdAt, historyWindow)),
    [revisions, historyWindow],
  );
  const revisionDays = useMemo(
    () => groupRevisionsByDay(visibleRevisions),
    [visibleRevisions],
  );
  const selectedRevisionIndex = revisions.findIndex(
    (item) => item.id === selectedRevisionId,
  );
  const selectedRevision = revisions[selectedRevisionIndex];
  const previousRevision = revisions[selectedRevisionIndex + 1];
  const changes = selectedRevision
    ? diffLines(previousRevision?.content || "", selectedRevision.content)
    : [];

  useEffect(() => {
    if (!visibleRevisions.some((item) => item.id === selectedRevisionId)) {
      setSelectedRevisionId(visibleRevisions[0]?.id || null);
    }
  }, [visibleRevisions, selectedRevisionId]);

  useEffect(() => {
    if (isCompareOpen && !selectedRevision) setIsCompareOpen(false);
  }, [isCompareOpen, selectedRevision]);

  useEffect(() => {
    setMarkdownToolsForced(false);
    setFormattingOverride(null);
  }, [documentId]);

  const refreshRevisions = useCallback(async (id) => {
    const items = await getRevisions(id);
    setRevisions(items);
    setSelectedRevisionId((current) =>
      items.some((item) => item.id === current) ? current : items[0]?.id || null,
    );
  }, []);

  const openDocument = useCallback(
    async (id) => {
      try {
        setError("");
        const previousId = activeDocumentIdRef.current;
        const previousContent = activeContentRef.current;
        if (previousId && previousContent !== lastSavedContent.current) {
          await saveDocument(previousId, previousContent);
          lastSavedContent.current = previousContent;
        }
        const doc = await getDocument(id);
        if (!doc) {
          setError("This draft no longer exists.");
          return;
        }
        if (doc.deletedAt) {
          setError("Restore this draft from Trash before opening it.");
          return;
        }
        resetWhatIf();
        setDocumentId(doc.id);
        setContent(doc.content);
        resetEditorHistory(doc.content);
        lastSavedContent.current = doc.content;
        setIsCompareOpen(false);
        await refreshRevisions(doc.id);
      } catch {
        setError("Could not open this document from local storage.");
      }
    },
    [refreshRevisions],
  );

  useEffect(() => {
    let cancelled = false;
    async function initialize() {
      try {
        const { items, activeId, hasExistingWork: existingWork } = await initializeLocalDocuments();
        const trashedItems = await listTrashedDocuments();
        if (cancelled) return;
        setDocuments(items);
        setTrashedDocuments(trashedItems);
        setHasExistingWork(existingWork);
        await openDocument(activeId || items[0].id);
        if (!cancelled) setIsReady(true);
      } catch {
        if (!cancelled) {
          setError("Your local writing store could not be opened.");
          setIsReady(true);
        }
      }
    }
    initialize();
    return () => {
      cancelled = true;
    };
  }, [openDocument, refreshRevisions]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PREFERENCES_KEY);
      const legacyInlineChanges = window.localStorage.getItem(INLINE_CHANGES_KEY);
      if (saved) {
        try {
          setPreferences(normalizePreferences(JSON.parse(saved), legacyInlineChanges));
        } catch {
          setError("Reading preferences could not be loaded. Defaults are in use.");
        }
      } else if (legacyInlineChanges !== null) {
        setPreferences(normalizePreferences({}, legacyInlineChanges));
      }
    } catch {
      setError("Reading preferences could not be loaded. Defaults are in use.");
    } finally {
      setPreferencesLoaded(true);
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = () => setSystemTheme(media.matches ? "dark" : "light");
    updateSystemTheme();
    media.addEventListener?.("change", updateSystemTheme);
    return () => media.removeEventListener?.("change", updateSystemTheme);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    try {
      window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    } catch {
      setError("Reading preferences could not be saved in this browser.");
    }
  }, [preferences, preferencesLoaded]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = currentTheme;
    root.dataset.highContrast = String(preferences.highContrast);
    root.dataset.readingSpacing = String(preferences.readingSpacing);
    root.dataset.reduceMotion = String(preferences.reduceMotion);
    root.style.setProperty("--editor-font-size", `${preferences.fontSize}px`);
  }, [currentTheme, preferences]);

  useEffect(() => {
    try {
      const savedMode = window.localStorage.getItem(EDITOR_MODE_KEY);
      if (EDITOR_MODES.includes(savedMode)) setMode(savedMode);
      const savedRatioRaw = window.localStorage.getItem(SPLIT_RATIO_KEY);
      const savedRatio = Number(savedRatioRaw);
      if (savedRatioRaw !== null && Number.isFinite(savedRatio) && savedRatio > 0) {
        setSplitRatio(Math.min(72, Math.max(28, savedRatio)));
      }
    } catch {
      // Ignore storage errors in private mode.
    } finally {
      setEditorUiLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!editorUiLoaded) return;
    try {
      window.localStorage.setItem(EDITOR_MODE_KEY, mode);
      window.localStorage.setItem(SPLIT_RATIO_KEY, String(splitRatio));
    } catch {
      // Ignore preference save errors.
    }
  }, [mode, splitRatio, editorUiLoaded]);

  useEffect(() => {
    const updateOnline = () => setIsOnline(window.navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return undefined;
    if (!("serviceWorker" in navigator)) return undefined;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      setError("Offline support could not be enabled in this browser.");
    });

    const onInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!documentId || content === lastSavedContent.current) return undefined;
    setStatus("Saving…");
    const timer = window.setTimeout(async () => {
      try {
        const updated = await saveDocument(documentId, content);
        lastSavedContent.current = content;
        setDocuments((items) =>
          items
            .map((item) => (item.id === updated.id ? updated : item))
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
        );
        if (activeDocumentIdRef.current === documentId) {
          setStatus("Saved");
          await refreshRevisions(documentId);
        }
      } catch {
        if (activeDocumentIdRef.current === documentId) {
          setStatus("Save failed");
          setError("Scripta could not save this change. Check available device storage.");
        }
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [content, documentId, refreshRevisions]);

  useEffect(() => {
    if (!isHistoryOpen && !isSidebarOpen) return undefined;
    const previousFocus = document.activeElement;
    if (isHistoryOpen) {
      historyPanelRef.current?.querySelector("button")?.focus();
    }
    const closeOnEscape = (event) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") {
        // Let comparison and confirmation dialogs handle their own Escape.
        if (document.querySelector(".compare-dialog, .modal-backdrop")) return;
        setIsHistoryOpen(false);
        setIsSidebarOpen(false);
        return;
      }
      if (event.key !== "Tab" || !isHistoryOpen) return;
      const focusable = historyPanelRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      if (isHistoryOpen) previousFocus?.focus?.();
    };
  }, [isHistoryOpen, isSidebarOpen]);

  function updatePreferences(changes) {
    setPreferences((current) => ({ ...current, ...changes }));
  }

  function navigateToView(view) {
    const isEditor = view === "editor";
    setIsLandingOpen(!isEditor);
    router.push(isEditor ? "/?view=editor" : "/?view=landing");
  }

  async function handleInstall() {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      setInstallPrompt(null);
    } catch {
      setError("Scripta could not open the browser’s install prompt.");
    }
  }

  async function handleNewDocument() {
    try {
      if (activeDocumentIdRef.current && activeContentRef.current !== lastSavedContent.current) {
        await saveDocument(activeDocumentIdRef.current, activeContentRef.current);
      }
      const doc = await createDocument("Untitled", "");
      resetWhatIf();
      setDocuments((items) => [doc, ...items]);
      setDocumentId(doc.id);
      setContent("");
      resetEditorHistory("");
      lastSavedContent.current = "";
      setRevisions([]);
      setSelectedRevisionId(null);
      setIsCompareOpen(false);
      setIsSidebarOpen(false);
      setIsTrashOpen(false);
      window.setTimeout(() => editorRef.current?.focus(), 0);
    } catch {
      setError("A new document could not be created in local storage.");
    }
  }

  async function handleRestoreDocument(id) {
    try {
      const restored = await restoreDocument(id);
      setTrashedDocuments((items) => items.filter((item) => item.id !== id));
      setDocuments((items) =>
        [restored, ...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      );
      setIsTrashOpen(false);
      await openDocument(restored.id);
    } catch {
      setError("This draft could not be restored from Trash.");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || !pendingDeleteDocument || isDeleteProcessing) return;
    const { id, mode: deleteMode } = deleteTarget;
    setIsDeleteProcessing(true);
    try {
      if (deleteMode === "permanent") {
        await permanentlyDeleteDocument(id);
        setTrashedDocuments((items) => items.filter((item) => item.id !== id));
        setDeleteTarget(null);
        return;
      }

      if (id === documentId) {
        const current = documents.find((item) => item.id === id);
        await saveDocument(id, content, current?.title);
        lastSavedContent.current = content;
      }

      const trashed = await moveDocumentToTrash(id);
      const remaining = documents.filter((item) => item.id !== id);
      setDocuments(remaining);
      setTrashedDocuments((items) =>
        [trashed, ...items].sort((a, b) => b.deletedAt.localeCompare(a.deletedAt)),
      );
      setDeleteTarget(null);
      setStatus("Draft moved to Trash");

      if (id === documentId) {
        resetWhatIf();
        activeDocumentIdRef.current = null;
        activeContentRef.current = "";
        lastSavedContent.current = null;
        setDocumentId(null);
        setContent("");
        resetEditorHistory("");
        setRevisions([]);
        setSelectedRevisionId(null);
        const nextDocument = remaining[0];
        if (nextDocument) {
          await openDocument(nextDocument.id);
        } else {
          try {
            const replacement = await createDocument("Untitled", "");
            setDocuments([replacement]);
            await openDocument(replacement.id);
          } catch {
            setError("The draft is safe in Trash, but a new blank draft could not be created.");
          }
        }
      }
    } catch {
      setError(
        deleteMode === "permanent"
          ? "This draft could not be permanently deleted."
          : "This draft could not be moved to Trash.",
      );
    } finally {
      setIsDeleteProcessing(false);
    }
  }

  async function handleRestore() {
    if (!selectedRevision || !documentId) return;
    setIsRestoreConfirmOpen(true);
  }

  function confirmRestore() {
    if (!selectedRevision || !documentId) return;
    const restored = selectedRevision.content;
    resetWhatIf();
    activeContentRef.current = restored;
    setContent(restored);
    recordEditorHistory(
      { content: restored, selectionStart: 0, selectionEnd: 0 },
      { coalesce: false },
    );
    lastSavedContent.current = null;
    setIsHistoryOpen(false);
    setIsRestoreConfirmOpen(false);
    setIsCompareOpen(false);
    setStatus("Restoring version…");
  }

  function handleExport(format) {
    const title = activeDocument?.title || getTitle(content, "Scripta document");
    const filename = safeFilename(title);
    const renderedBody = getExportMarkup(renderedMarkupRef.current);
    try {
      if (format === "md") {
        downloadFile(
          `${filename}.md`,
          createMarkdownExport(title, content),
          "text/markdown;charset=utf-8",
        );
      } else if (format === "html") {
        downloadFile(
          `${filename}.html`,
          createHtmlExport(title, renderedBody),
          "text/html;charset=utf-8",
        );
      } else if (format === "doc") {
        downloadFile(
          `${filename}.doc`,
          createWordExport(title, renderedBody),
          "application/msword;charset=utf-8",
        );
      } else if (format === "pdf") {
        setMenuOpen(false);
        if (typeof window.print !== "function") {
          setError("PDF export is not supported by this browser. Try exporting HTML instead.");
          return;
        }
        window.print();
        return;
      } else {
        setError("That export format is not supported.");
        return;
      }
      setMenuOpen(false);
    } catch {
      setMenuOpen(false);
      setError(`Scripta could not create the ${format.toUpperCase()} export. Please try again.`);
    }
  }

  async function handleDownloadBackup(format = "sc") {
    const activeId = activeDocumentIdRef.current;
    if (activeId && activeContentRef.current !== lastSavedContent.current) {
      await saveDocument(activeId, activeContentRef.current);
      lastSavedContent.current = activeContentRef.current;
    }
    const localData = await exportLocalData();
    const snapshotInput = {
      documents: localData.documents,
      revisions: localData.revisions,
      preferences,
    };
    if (format === "json") {
      downloadFile(
        backupFilename(new Date(), "json"),
        serializeBackup(snapshotInput),
        "application/json;charset=utf-8",
      );
      return `.json backup downloaded with ${describeBackup(localData)}.`;
    }
    const serialized = await serializeScBackup(snapshotInput);
    downloadFile(
      backupFilename(new Date(), "sc"),
      serialized,
      "application/octet-stream",
    );
    return `.sc backup downloaded with ${describeBackup(localData)}.`;
  }

  async function handleImportBackup(file) {
    const text = await file.text();
    const { format, snapshot } = await parseBackupFile(text);
    const activeId = activeDocumentIdRef.current;
    if (activeId && activeContentRef.current !== lastSavedContent.current) {
      await saveDocument(activeId, activeContentRef.current);
      lastSavedContent.current = activeContentRef.current;
    }
    await importLocalData({
      documents: snapshot.documents,
      revisions: snapshot.revisions,
    });
    setPreferences(snapshot.preferences);
    const items = await listDocuments();
    const trashed = await listTrashedDocuments();
    setDocuments(items);
    setTrashedDocuments(trashed);
    setHasExistingWork(items.length > 0);
    const nextDocument =
      items.find((item) => item.id === activeId) || items[0] || null;
    if (nextDocument) {
      await openDocument(nextDocument.id);
    } else {
      const replacement = await createDocument("Untitled", "");
      setDocuments([replacement]);
      await openDocument(replacement.id);
    }
    return `${format === "sc" ? ".sc" : ".json"} backup imported: ${describeBackup(snapshot)}.`;
  }

  function focusEditorAt(result) {
    window.requestAnimationFrame(() => {
      const editor = editorRef.current;
      if (!editor) return;
      editor.focus();
      editor.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  }

  function resetWhatIf() {
    whatIfRef.current = null;
    whatIfHistoryRef.current = null;
    setWhatIf(null);
    setIsWhatIfCompareOpen(false);
  }

  function startWhatIf() {
    if (whatIfRef.current) {
      setIsWhatIfCompareOpen(true);
      return;
    }
    const session = createWhatIfSession(activeContentRef.current);
    whatIfRef.current = session;
    whatIfHistoryRef.current = createEditorHistory(session.draft);
    setHistoryVersion((version) => version + 1);
    setWhatIf(session);
    setIsWhatIfCompareOpen(false);
    setStatus("What-if draft started. Your current draft stays untouched until you apply.");
    window.requestAnimationFrame(() => editorRef.current?.focus());
  }

  function applyWhatIfDraft() {
    const session = whatIfRef.current;
    if (!session) return;
    const draft = String(session.draft ?? "");
    const changed = draft !== session.base;
    const selection = getEditorSelection();
    const selectionStart = Math.min(selection.start, draft.length);
    const selectionEnd = Math.min(selection.end, draft.length);
    whatIfRef.current = null;
    whatIfHistoryRef.current = null;
    setWhatIf(null);
    setIsWhatIfCompareOpen(false);
    if (!changed) {
      setStatus("What-if draft discarded. Your writing is unchanged.");
      return;
    }
    activeContentRef.current = draft;
    setContent(draft);
    editorHistoryRef.current = pushEditorHistory(
      editorHistoryRef.current,
      { content: draft, selectionStart, selectionEnd },
      { coalesce: false },
    );
    setHistoryVersion((version) => version + 1);
    setStatus("What-if applied. Undo restores your previous draft.");
    focusEditorAt({ content: draft, selectionStart, selectionEnd });
  }

  function discardWhatIf() {
    if (!whatIfRef.current) return;
    resetWhatIf();
    setStatus("What-if draft discarded. Your writing is unchanged.");
  }

  function getEditingContent() {
    return whatIfRef.current ? whatIfRef.current.draft : activeContentRef.current;
  }

  function updateWhatIfDraft(nextDraft) {
    const current = whatIfRef.current;
    if (!current) return false;
    const nextSession = { ...current, draft: nextDraft };
    whatIfRef.current = nextSession;
    setWhatIf(nextSession);
    return true;
  }

  function resetEditorHistory(nextContent) {
    editorHistoryRef.current = createEditorHistory(nextContent);
    setHistoryVersion((version) => version + 1);
  }

  function recordEditorHistory(snapshot, options = {}) {
    if (whatIfRef.current) {
      whatIfHistoryRef.current = pushEditorHistory(
        whatIfHistoryRef.current || createEditorHistory(snapshot.content),
        snapshot,
        options,
      );
    } else {
      editorHistoryRef.current = pushEditorHistory(
        editorHistoryRef.current,
        snapshot,
        options,
      );
    }
    setHistoryVersion((version) => version + 1);
  }

  function applyEditorSnapshot(snapshot) {
    if (whatIfRef.current) {
      updateWhatIfDraft(snapshot.content);
    } else {
      activeContentRef.current = snapshot.content;
      setContent(snapshot.content);
    }
    focusEditorAt(snapshot);
  }

  function performUndo() {
    const historyRef = whatIfRef.current ? whatIfHistoryRef : editorHistoryRef;
    const moved = undoEditorHistory(historyRef.current);
    if (!moved) return;
    historyRef.current = moved.history;
    setHistoryVersion((version) => version + 1);
    applyEditorSnapshot(moved.snapshot);
  }

  function performRedo() {
    const historyRef = whatIfRef.current ? whatIfHistoryRef : editorHistoryRef;
    const moved = redoEditorHistory(historyRef.current);
    if (!moved) return;
    historyRef.current = moved.history;
    setHistoryVersion((version) => version + 1);
    applyEditorSnapshot(moved.snapshot);
  }

  function applyEditorResult(result) {
    recordEditorHistory(
      {
        content: result.content,
        selectionStart: result.selectionStart,
        selectionEnd: result.selectionEnd,
      },
      { coalesce: false },
    );
    if (whatIfRef.current) {
      updateWhatIfDraft(result.content);
    } else {
      activeContentRef.current = result.content;
      setContent(result.content);
    }
    focusEditorAt(result);
  }

  function getEditorSelection() {
    const editor = editorRef.current;
    const current = getEditingContent();
    return {
      start: editor?.selectionStart ?? current.length,
      end: editor?.selectionEnd ?? current.length,
    };
  }

  function runEditorCommand(command) {
    const value = getEditingContent();
    const { start, end } = getEditorSelection();
    let result;

    switch (command) {
      case "bold":
        result = applyWrap(value, start, end, "**", "**", "bold text");
        break;
      case "italic":
        result = applyWrap(value, start, end, "*", "*", "italic text");
        break;
      case "heading":
        result = applyLinePrefix(value, start, end, "## ");
        break;
      case "link":
        result = applyLink(value, start, end, "https://");
        break;
      case "table":
        result = insertBlock(
          value,
          start,
          end,
          "| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n|  |  |  |\n|  |  |  |",
        );
        break;
      case "code":
        result = insertBlock(value, start, end, "```\ncode\n```");
        break;
      case "quote":
        result = applyLinePrefix(value, start, end, "> ");
        break;
      case "bullets":
        result = applyLinePrefix(value, start, end, "- ");
        break;
      case "numbers":
        result = applyLinePrefix(value, start, end, "1. ");
        break;
      case "math":
        result = insertBlock(value, start, end, "$$\nE = mc^2\n$$");
        break;
      case "mermaid":
        result = insertBlock(value, start, end, MERMAID_SNIPPET);
        break;
      case "center": {
        const selected = value.slice(start, end).trim() || "Centered text";
        result = insertBlock(
          value,
          start,
          end,
          `<div align="center">\n  ${selected}\n</div>`,
        );
        break;
      }
      case "hr":
        result = insertBlock(value, start, end, "---");
        break;
      default:
        return;
    }

    applyEditorResult(result);
  }

  function insertImageAtSelection(image, forcedSelection = null) {
    const current = getEditingContent();
    const { start, end } = forcedSelection || getEditorSelection();
    const markdown = makeImageMarkdown({
      alt: image.alt || "image",
      src: image.src,
      width: image.width,
      height: image.height,
      align: image.align,
    });
    const result = insertAtSelection(current, start, end, markdown);
    applyEditorResult(result);
  }

  function openImageDialog() {
    imageInsertSelectionRef.current = getEditorSelection();
    setIsImageDialogOpen(true);
  }

  function closeImageDialog() {
    imageInsertSelectionRef.current = null;
    setIsImageDialogOpen(false);
  }

  function handleInsertImageFromDialog(image) {
    const targetSelection = imageInsertSelectionRef.current;
    imageInsertSelectionRef.current = null;
    setIsImageDialogOpen(false);
    insertImageAtSelection(image, targetSelection);
  }

  function handleApplyDiagnosticFix(diagnostic) {
    const current = getEditingContent();
    const result = applyDiagnosticFix(current, diagnostic);
    if (!result || result.content === current) return;
    applyEditorResult(result);
  }

  function handleUpdateImageFromPreview(src, changes) {
    const current = getEditingContent();
    const updated = updateImageInMarkdown(current, src, changes);
    if (updated === current) {
      setError("That image could not be found in the Markdown source. Try resizing it again.");
      return;
    }
    const selection = getEditorSelection();
    recordEditorHistory(
      {
        content: updated,
        selectionStart: Math.min(selection.start, updated.length),
        selectionEnd: Math.min(selection.end, updated.length),
      },
      { coalesce: false },
    );
    if (whatIfRef.current) {
      updateWhatIfDraft(updated);
    } else {
      activeContentRef.current = updated;
      setContent(updated);
    }
  }

  function schedulePaste(action) {
    window.setTimeout(() => {
      Promise.resolve()
        .then(action)
        .catch((pasteError) => {
          setError(pasteError?.message || "The pasted image could not be inserted.");
        });
    }, 0);
  }

  function handleEditorChange(event) {
    const next = event.target.value;
    const inputType = event.nativeEvent?.inputType || "";
    const coalesceKey = historyKeyForInput(inputType);
    recordEditorHistory(
      {
        content: next,
        selectionStart: event.target.selectionStart,
        selectionEnd: event.target.selectionEnd,
      },
      {
        coalesce: Boolean(coalesceKey),
        coalesceKey: coalesceKey || undefined,
      },
    );
    if (whatIfRef.current) {
      updateWhatIfDraft(next);
    } else {
      activeContentRef.current = next;
      setContent(next);
    }
  }

  function handleEditorPaste(event) {
    const clipboard = event.clipboardData;
    if (!clipboard) return;
    const files = Array.from(clipboard.files || []);
    const imageFile = files.find(isImageFile);
    if (imageFile) {
      event.preventDefault();
      schedulePaste(async () => {
        const image = await readImageFile(imageFile);
        insertImageAtSelection({
          src: image.src,
          alt: image.alt || "pasted image",
        });
      });
      return;
    }

    const plain = (clipboard.getData("text/plain") || "").trim();
    // Ordinary copied text takes the browser's fast native paste path.
    if (plain && !looksLikeImageUrl(plain)) return;

    const html = clipboard.getData("text/html") || "";
    if (!html) return;
    const imageSrc = extractFirstImageSourceFromHtml(html);
    if (!imageSrc || !isAllowedImageSource(imageSrc)) return;
    event.preventDefault();

    if (/^data:image\//i.test(imageSrc)) {
      schedulePaste(async () => {
        const image = await normalizePastedImageSource(imageSrc, "pasted image");
        insertImageAtSelection({
          src: image.src,
          alt: image.alt || "pasted image",
        });
      });
    } else {
      schedulePaste(() => {
        insertImageAtSelection({ src: imageSrc, alt: "pasted image" });
      });
    }
  }

  function isImageDrag(event) {
    const types = Array.from(event.dataTransfer?.types || []);
    return (
      types.includes("Files") ||
      types.includes("text/html") ||
      types.includes("text/uri-list")
    );
  }

  function handleEditorDragOver(event) {
    if (!isImageDrag(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    if (!isDraggingImage) setIsDraggingImage(true);
  }

  function handleEditorDragLeave(event) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsDraggingImage(false);
  }

  async function handleEditorDrop(event) {
    if (!isImageDrag(event)) return;
    event.preventDefault();
    setIsDraggingImage(false);
    const transfer = event.dataTransfer;
    if (!transfer) return;

    // Read all files before awaiting I/O.
    const files = Array.from(transfer.files || []);
    const html = transfer.getData("text/html") || "";
    const uriList = transfer.getData("text/uri-list") || "";
    const plainText = transfer.getData("text/plain") || "";

    try {
      const imageFile = files.find((file) => file.type?.startsWith("image/"));
      if (imageFile) {
        const image = await readImageFile(imageFile);
        insertImageAtSelection({ src: image.src, alt: image.alt || "dropped image" });
        return;
      }

      let imageSrc = extractFirstImageSourceFromHtml(html);
      if (!imageSrc) {
        const candidate = (
          uriList
            .split(/\r?\n/)
            .find((line) => line && !line.startsWith("#")) || plainText
        ).trim();
        if (looksLikeImageUrl(candidate)) imageSrc = candidate;
      }
      if (imageSrc && isAllowedImageSource(imageSrc)) {
        if (/^data:image\//i.test(imageSrc) && imageSrc.length > 320_000) {
          const image = await normalizePastedImageSource(imageSrc, "dropped image");
          insertImageAtSelection({ src: image.src, alt: image.alt || "dropped image" });
        } else {
          insertImageAtSelection({ src: imageSrc, alt: "dropped image" });
        }
        return;
      }
      setError("That drop did not include an image. Drop an image file or image URL.");
    } catch (dropError) {
      setError(dropError.message || "The dropped image could not be inserted.");
    }
  }

  function handleSplitPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const container = splitRef.current;
    if (!container) return;
    event.preventDefault();
    const rect = container.getBoundingClientRect();
    if (!rect.width) return;
    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = "col-resize";
    document.body.classList.add("resizing-split");

    const onMove = (moveEvent) => {
      const percent = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.min(72, Math.max(28, Math.round(percent))));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.body.style.cursor = previousCursor;
      document.body.classList.remove("resizing-split");
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function handleSplitKeyDown(event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setSplitRatio((value) => Math.max(28, value - 4));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setSplitRatio((value) => Math.min(72, value + 4));
    } else if (event.key === "Home") {
      event.preventDefault();
      setSplitRatio(28);
    } else if (event.key === "End") {
      event.preventDefault();
      setSplitRatio(72);
    }
  }

  function handleEditorKeyDown(event) {
    if (event.isComposing) return;
    const modifier = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();

    if (modifier && key === "s") {
      event.preventDefault();
      if (whatIfRef.current) {
        setStatus("What-if drafts stay separate until you apply them.");
        return;
      }
      if (content !== lastSavedContent.current) {
        setStatus("Saving…");
        saveDocument(documentId, content)
          .then((updated) => {
            lastSavedContent.current = content;
            setStatus("Saved");
            setDocuments((items) =>
              items.map((item) => (item.id === updated.id ? updated : item)),
            );
            refreshRevisions(documentId);
          })
          .catch(() => setError("Could not save your document."));
      }
      return;
    }

    if (modifier && event.altKey && key === "w") {
      event.preventDefault();
      if (whatIfRef.current) setIsWhatIfCompareOpen(true);
      else startWhatIf();
      return;
    }

    if (modifier && key === "z") {
      event.preventDefault();
      if (event.shiftKey) performRedo();
      else performUndo();
      return;
    }

    if (modifier && !event.shiftKey && key === "y") {
      event.preventDefault();
      performRedo();
      return;
    }

    if (modifier && event.shiftKey && !event.altKey) {
      if (event.code === "Digit7") {
        event.preventDefault();
        runEditorCommand("numbers");
      } else if (event.code === "Digit8") {
        event.preventDefault();
        runEditorCommand("bullets");
      } else if (event.code === "Digit9") {
        event.preventDefault();
        runEditorCommand("quote");
      }
      return;
    }

    if (modifier && !event.altKey && !event.shiftKey) {
      if (key === "b") {
        event.preventDefault();
        runEditorCommand("bold");
      } else if (key === "i") {
        event.preventDefault();
        runEditorCommand("italic");
      } else if (key === "k") {
        event.preventDefault();
        runEditorCommand("link");
      }
    }
  }

  function renderWritingPage(compact = false) {
    return (
      <div className={`writing-page ${compact ? "writing-page-split" : ""}`.trim()}>
        <input
          className="title-input"
          aria-label="Document title"
          value={activeDocument?.title || ""}
          placeholder="Untitled"
          onChange={(event) => {
            const title = event.target.value;
            setDocuments((items) =>
              items.map((item) => (item.id === documentId ? { ...item, title } : item)),
            );
          }}
          onBlur={async (event) => {
            if (!documentId) return;
            try {
              const revised = await saveDocument(documentId, content, event.target.value);
              setDocuments((items) =>
                items.map((item) => (item.id === revised.id ? revised : item)),
              );
            } catch {
              setError("Could not save the document title.");
            }
          }}
        />
        <div className="writing-hint-row">
          <button
            type="button"
            className={`writing-tools-toggle ${formattingToolbarVisible ? "active" : ""}`.trim()}
            aria-expanded={formattingToolbarVisible}
            onClick={() => setFormattingOverride(!formattingToolbarVisible)}
            title={formattingToolbarVisible ? "Hide formatting toolbar" : "Show formatting toolbar"}
          >
            <PencilLine size={13} aria-hidden="true" />
            {formattingToolbarVisible ? "Hide formatting" : "Formatting"}
          </button>
        </div>
        {formattingToolbarVisible && (
          <FormattingToolbar
            onCommand={runEditorCommand}
            onOpenImage={openImageDialog}
            onUndo={performUndo}
            onRedo={performRedo}
            canUndo={canUndo}
            canRedo={canRedo}
          />
        )}
        <EditorChangeSurface
          textareaRef={editorRef}
          value={displayedContent}
          annotations={annotations}
          diagnostics={diagnostics}
          showChanges={showInlineChanges}
          onApplyDiagnosticFix={handleApplyDiagnosticFix}
          ariaLabel={markdownToolsVisible ? "Write your document in Markdown" : "Write your document"}
          placeholder="Start writing…"
          onChange={handleEditorChange}
          onKeyDown={handleEditorKeyDown}
          onPaste={handleEditorPaste}
        />
      </div>
    );
  }

  if (isLandingOpen) {
    return (
      <IconContext.Provider value={{ weight: "duotone" }}>
        <>
          <WelcomePage
            ready={isReady}
            hasDraft={hasDraft}
            onStart={() => navigateToView("editor")}
            onSettings={() => setIsSettingsOpen(true)}
            canInstall={Boolean(installPrompt)}
            onInstall={handleInstall}
          />
          {isSettingsOpen && (
            <PreferencesDialog
              preferences={preferences}
              onChange={updatePreferences}
              onDownloadBackup={handleDownloadBackup}
              onImportBackup={handleImportBackup}
              onClose={() => setIsSettingsOpen(false)}
            />
          )}
          {error && (
            <div className="error-toast" role="alert">
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button>
            </div>
          )}
        </>
      </IconContext.Provider>
    );
  }

  return (
    <IconContext.Provider value={{ weight: "duotone" }}>
      <main className="desk">
      <header className="topbar">
        <button
          className="icon-button mobile-menu"
          aria-label="Open documents"
          onClick={() => setIsSidebarOpen(true)}
        >
          <Menu size={18} />
        </button>
        <a
          className="brand"
          href="/?view=landing"
          aria-label="Scripta welcome page"
          onClick={(event) => {
            event.preventDefault();
            navigateToView("landing");
          }}
        >
          <span className="brand-icon"><img src="/icons/scripta-192.png" alt="" /></span>
          <span>Scripta</span>
        </a>
        <div className="topbar-actions">
          <span className="word-count">{wordCount.toLocaleString()} words</span>
          <button
            className="icon-button preferences-action"
            aria-label="Preferences"
            title="Preferences"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings size={17} />
          </button>
          {installPrompt && (
            <button className="button button-outline install-action" onClick={handleInstall}>
              <Download size={14} /> Install
            </button>
          )}
          <div className="export-wrap">
            <button className="button button-outline" onClick={() => setMenuOpen((open) => !open)}>
              <Download size={15} /> Export <ChevronDown size={14} />
            </button>
            {menuOpen && (
              <div className="export-menu">
                <button onClick={() => handleExport("md")}>Markdown (.md)</button>
                <button onClick={() => handleExport("html")}>HTML (.html)</button>
                <button onClick={() => handleExport("doc")}>Word (.doc)</button>
                <button onClick={() => handleExport("pdf")}>Print / Save PDF</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="workspace">
        <aside className={`sidebar ${isSidebarOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-heading">
            <span>Your writing</span>
            <button className="icon-button small" aria-label="New document" onClick={handleNewDocument}>
              <FilePlus2 size={16} />
            </button>
            <button className="icon-button small mobile-close" aria-label="Close documents" onClick={() => setIsSidebarOpen(false)}>
              <X size={16} />
            </button>
          </div>
          <label className="search-field">
            <Search size={15} />
            <input
              aria-label="Find a document"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a document"
            />
          </label>
          <div className="document-location-switch" role="group" aria-label="Document location">
            <button
              className={!isTrashOpen ? "active" : ""}
              aria-pressed={!isTrashOpen}
              onClick={() => setIsTrashOpen(false)}
            >
              <FileText size={14} /> Documents <span>{documents.length}</span>
            </button>
            <button
              className={isTrashOpen ? "active" : ""}
              aria-pressed={isTrashOpen}
              onClick={() => setIsTrashOpen(true)}
            >
              <Trash size={14} /> Trash <span>{trashedDocuments.length}</span>
            </button>
          </div>
          <div className="document-list">
            <div className="list-label">
              {isTrashOpen ? "TRASH" : "DOCUMENTS"}
              <span>{isTrashOpen ? filteredTrashedDocuments.length : filteredDocuments.length}</span>
            </div>
            {!isTrashOpen && filteredDocuments.map((doc) => (
              <div
                className={`document-row ${doc.id === documentId ? "active-row" : ""}`}
                key={doc.id}
              >
                <button
                  className={`document-item ${doc.id === documentId ? "active" : ""}`}
                  onClick={() => {
                    openDocument(doc.id);
                    setIsSidebarOpen(false);
                  }}
                >
                  <FileText size={16} />
                  <span className="document-item-copy">
                    <span>{doc.title || "Untitled"}</span>
                    <small>{relativeTime(doc.updatedAt)}</small>
                  </span>
                </button>
                <div className="document-actions">
                  <button
                    className="icon-button small delete-document-action"
                    aria-label={`Move ${doc.title || "Untitled"} to Trash`}
                    title="Move to Trash"
                    onClick={() => setDeleteTarget({ id: doc.id, mode: "trash" })}
                  >
                    <Trash size={15} />
                  </button>
                </div>
              </div>
            ))}
            {isTrashOpen && filteredTrashedDocuments.map((doc) => (
              <div className="document-row trashed-row" key={doc.id}>
                <div className="document-item">
                  <Trash size={16} />
                  <span className="document-item-copy">
                    <span>{doc.title || "Untitled"}</span>
                    <small>Deleted {relativeTime(doc.deletedAt)}</small>
                  </span>
                </div>
                <div className="document-actions">
                  <button
                    className="icon-button small"
                    aria-label={`Restore ${doc.title || "Untitled"}`}
                    title="Restore draft"
                    onClick={() => handleRestoreDocument(doc.id)}
                  >
                    <ArrowCounterClockwise size={15} />
                  </button>
                  <button
                    className="icon-button small delete-document-action"
                    aria-label={`Permanently delete ${doc.title || "Untitled"}`}
                    title="Permanently delete"
                    onClick={() => setDeleteTarget({ id: doc.id, mode: "permanent" })}
                  >
                    <Trash size={15} />
                  </button>
                </div>
              </div>
            ))}
            {isTrashOpen && !filteredTrashedDocuments.length && (
              <p className="empty-search">
                {trashedDocuments.length ? "No matching drafts." : "Trash is empty. Drafts stay here until you permanently delete them."}
              </p>
            )}
            {!isTrashOpen && !filteredDocuments.length && (
              <p className="empty-search">
                {documents.length ? "No matching documents." : "No drafts yet. Create one to start writing."}
              </p>
            )}
          </div>
        </aside>
        {isSidebarOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setIsSidebarOpen(false)} />}

        <section className="main-panel">
          <div className="editor-toolbar">
            <div className="editor-toolbar-left">
              {markdownToolsVisible ? (
                <>
                  <div className="view-switch" role="group" aria-label="Editor view">
                    {[
                      { id: "write", label: "Write", icon: PencilLine },
                      { id: "split", label: "Split", icon: Columns },
                      { id: "preview", label: "Preview", icon: BookOpen },
                    ].map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        className={mode === id ? "active" : ""}
                        aria-pressed={mode === id}
                        onClick={() => setMode(id)}
                      >
                        <Icon size={14} /> {label}
                      </button>
                    ))}
                  </div>
                  {markdownToolsForced && !markdownUsage.isMarkdown && (
                    <button
                      type="button"
                      className="plain-mode-exit"
                      onClick={() => {
                        setMarkdownToolsForced(false);
                        setFormattingOverride(null);
                        setMode("write");
                      }}
                    >
                      Plain writing
                    </button>
                  )}
                </>
              ) : (
                <div className="plain-mode-controls">
                  <span className="plain-mode-chip">
                    <PencilLine size={13} aria-hidden="true" /> Plain writing
                  </span>
                  <button
                    type="button"
                    className="markdown-enable-button"
                    onClick={() => {
                      setMarkdownToolsForced(true);
                      setFormattingOverride(null);
                    }}
                  >
                    <BookOpen size={13} aria-hidden="true" /> Markdown tools
                  </button>
                </div>
              )}
            </div>
            <div className="editor-toolbar-right">
              <span className="edited-meta"><Clock3 size={13} /> {activeDocument ? `Edited ${relativeTime(activeDocument.updatedAt)}` : "New document"}</span>
              <button
                type="button"
                className={`what-if-start ${whatIf ? "active" : ""}`.trim()}
                aria-label={whatIf ? "What-if active. Compare or apply your what-if draft." : "Start a what-if draft"}
                aria-pressed={Boolean(whatIf)}
                title={whatIf ? "Compare what-if draft with your current draft" : "Start a what-if draft without changing your document"}
                onClick={startWhatIf}
              >
                <Flask size={14} />
                <span>{whatIf ? "What-if active" : "What if?"}</span>
              </button>
              <button
                className={`icon-button subheader-history ${isHistoryOpen ? "selected" : ""}`}
                aria-label={isHistoryOpen ? "Close writing history" : "Open writing history"}
                aria-expanded={isHistoryOpen}
                title="Writing history"
                onClick={() => setIsHistoryOpen((open) => !open)}
              >
                <History size={16} />
              </button>
            </div>
          </div>

          {whatIf && (
            <div className="what-if-bar" role="status" aria-live="polite">
              <div className="what-if-bar-copy">
                <span className="what-if-tag"><Flask size={13} /> What-if draft</span>
                <span className="what-if-summary">
                  {whatIfSummary?.changed
                    ? [
                        whatIfSummary.addedWords > 0 ? `+${whatIfSummary.addedWords} words` : null,
                        whatIfSummary.removedWords > 0 ? `−${whatIfSummary.removedWords} words` : null,
                      ].filter(Boolean).join(" · ") || "Formatting changed"
                    : "Your current draft stays untouched until you apply."}
                </span>
              </div>
              <div className="what-if-bar-actions">
                <button
                  type="button"
                  className="what-if-action"
                  onClick={() => setIsWhatIfCompareOpen(true)}
                >
                  <ArrowsLeftRight size={13} /> Compare
                </button>
                <button
                  type="button"
                  className="what-if-action"
                  onClick={discardWhatIf}
                >
                  <X size={13} /> Discard
                </button>
                <button
                  type="button"
                  className="what-if-action primary"
                  onClick={applyWhatIfDraft}
                  disabled={!hasWhatIfChanges(whatIf)}
                >
                  <Check size={13} /> Apply
                </button>
              </div>
            </div>
          )}

          <div
            className={`editor-scroller view-${activeMode} ${isDraggingImage ? "is-dragging-image" : ""}`.trim()}
            onDragOver={handleEditorDragOver}
            onDragLeave={handleEditorDragLeave}
            onDrop={handleEditorDrop}
          >
            {activeMode === "split" ? (
              <div
                className="split-workspace"
                ref={splitRef}
                style={{ "--editor-pane": `${splitRatio}%` }}
              >
                <section className="split-pane split-editor-pane" aria-label="Markdown editor">
                  <div className="split-pane-head">
                    <span>Markdown</span>
                    <span>{wordCount.toLocaleString()} words</span>
                  </div>
                  {renderWritingPage(true)}
                </section>
                <div
                  className="split-divider"
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Resize editor and preview panes"
                  aria-valuemin={28}
                  aria-valuemax={72}
                  aria-valuenow={splitRatio}
                  tabIndex={0}
                  title="Drag to resize panes"
                  onPointerDown={handleSplitPointerDown}
                  onKeyDown={handleSplitKeyDown}
                >
                  <span aria-hidden="true" />
                </div>
                <section className="split-pane split-preview-pane" aria-label="Rendered preview">
                  <div className="split-pane-head">
                    <span>Preview</span>
                    <span>Rendered view</span>
                  </div>
                  <MarkdownPreview
                    content={deferredContent}
                    title={documentTitle}
                    onUpdateImage={handleUpdateImageFromPreview}
                    className="preview-page-split"
                  />
                </section>
              </div>
            ) : activeMode === "preview" ? (
              <MarkdownPreview
                content={deferredContent}
                title={documentTitle}
                onUpdateImage={handleUpdateImageFromPreview}
              />
            ) : (
              renderWritingPage(false)
            )}

            {isDraggingImage && (
              <div className="drop-overlay" aria-hidden="true">
                <UploadSimple size={26} />
                <strong>Drop images to insert</strong>
                <span>Local files and image links both work</span>
              </div>
            )}
          </div>
          <footer className="statusbar">
            <span className="statusbar-status">
              {status && (
                <>
                  <i /> {status}
                </>
              )}
              {!isOnline && <span className="offline-pill">Offline — writing stays local</span>}
            </span>
          </footer>
        </section>

        {isHistoryOpen && (
          <button
            className="history-backdrop"
            aria-label="Close writing history"
            onClick={() => setIsHistoryOpen(false)}
          />
        )}
        {isHistoryOpen && (
          <aside
            ref={historyPanelRef}
            className="history-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Writing history"
            tabIndex={-1}
          >
            <div
              className="sheet-grab"
              aria-hidden="true"
              onTouchStart={(event) => {
                historyGestureStartY.current = event.touches[0]?.clientY ?? null;
              }}
              onTouchEnd={(event) => {
                const startY = historyGestureStartY.current;
                const endY = event.changedTouches[0]?.clientY;
                historyGestureStartY.current = null;
                if (startY !== null && endY !== undefined && endY - startY > 64) {
                  setIsHistoryOpen(false);
                }
              }}
              onTouchCancel={() => {
                historyGestureStartY.current = null;
              }}
            >
              <i />
            </div>
            <div className="history-heading">
              <div><History size={17} /><strong>Writing history</strong></div>
              <button className="icon-button small" aria-label="Close history" onClick={() => setIsHistoryOpen(false)}><X size={16} /></button>
            </div>
            <p className="history-intro">Every saved version is kept on this device. Choose one to see what changed.</p>
            <div className="history-filters" aria-label="Filter history">
              {HISTORY_WINDOWS.map((option) => (
                <button key={option} className={historyWindow === option ? "active" : ""} onClick={() => setHistoryWindow(option)}>{option}</button>
              ))}
            </div>
            <div className="revision-list">
              {revisionDays.length ? revisionDays.map((day, dayIndex) => (
                <details className="revision-day" key={day.key} open={dayIndex === 0}>
                  <summary className="revision-day-heading">
                    <strong>{new Date(day.createdAt).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</strong>
                    <span>{day.revisions.length} {day.revisions.length === 1 ? "version" : "versions"}</span>
                  </summary>
                  <div className="revision-day-items">
                    {day.revisions.map((revision) => {
                      const time = new Date(revision.createdAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
                      const words = revision.content.trim().split(/\s+/).filter(Boolean).length;
                      return (
                        <button
                          className={`revision-item ${revision.id === selectedRevisionId ? "active" : ""}`}
                          key={revision.id}
                          onClick={() => setSelectedRevisionId(revision.id)}
                          aria-label={`${fullDateLabel(revision.createdAt)}, ${words} ${words === 1 ? "word" : "words"}`}
                          title={fullDateLabel(revision.createdAt)}
                        >
                          <span className="revision-dot" />
                          <span><strong>{time}</strong></span>
                          <span className="revision-words">{words} {words === 1 ? "word" : "words"}</span>
                        </button>
                      );
                    })}
                  </div>
                </details>
              )) : <p className="history-empty">No saved versions in this period yet. Keep writing; versions are saved as you go.</p>}
            </div>
            {selectedRevision && (
              <div className="diff-section">
                <div className="diff-title">SELECTED VERSION</div>
                <p className="revision-saved-date">Saved {fullDateLabel(selectedRevision.createdAt)}</p>
                <div className="diff-title diff-title-secondary">CHANGES FROM PREVIOUS SAVED VERSION</div>
                <div className="diff-view">
                  {changes.length && !changes.some((part) => part.added || part.removed) ? (
                    <p className="no-changes">No text changes in this version.</p>
                  ) : changes.map((part, index) => (
                    <div className={`diff-line ${part.added ? "added" : part.removed ? "removed" : ""}`} key={`${index}-${part.value.slice(0, 10)}`}>
                      <span>{part.added ? "+" : part.removed ? "−" : " "}</span>
                      <pre>{part.value.replace(/\n$/, "") || " "}</pre>
                    </div>
                  ))}
                </div>
                <div className="revision-actions">
                  <button
                    className="button button-primary compare-button"
                    onClick={() => setIsCompareOpen(true)}
                  >
                    <ArrowsLeftRight size={15} /> Compare with current
                  </button>
                  <button className="button button-outline restore-button" onClick={handleRestore}>
                    <Check size={15} /> Restore this version
                  </button>
                </div>
                <p className="restore-note">Compare side by side first, or restore. Restoring creates a new version. This history stays intact.</p>
              </div>
            )}
            <div className="history-footer">History is stored locally, not uploaded.</div>
          </aside>
        )}
      </div>

      {error && (
        <div className="error-toast" role="alert">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button>
        </div>
      )}
      {isCompareOpen && selectedRevision && (
        <RevisionCompare
          revision={selectedRevision}
          currentContent={content}
          currentSavedAt={activeDocument?.updatedAt}
          currentUnsaved={content !== lastSavedContent.current}
          onClose={() => setIsCompareOpen(false)}
          onRestore={handleRestore}
        />
      )}
      {isWhatIfCompareOpen && whatIf && (
        <WhatIfCompare
          baseContent={whatIf.base}
          draftContent={whatIf.draft}
          onClose={() => setIsWhatIfCompareOpen(false)}
          onApply={applyWhatIfDraft}
          onDiscard={discardWhatIf}
        />
      )}
      <article className="print-document markdown-body" ref={renderedMarkupRef}>
        <h1>{documentTitle}</h1>
        <MarkdownBody
          content={markdownBodyWithoutDuplicateTitle(documentTitle, content)}
          collapsible={false}
        />
      </article>
      {isImageDialogOpen && (
        <ImageDialog
          onClose={closeImageDialog}
          onInsert={handleInsertImageFromDialog}
        />
      )}
      {isSettingsOpen && (
        <PreferencesDialog
          preferences={preferences}
          onChange={updatePreferences}
          onDownloadBackup={handleDownloadBackup}
          onImportBackup={handleImportBackup}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
      {deleteTarget && pendingDeleteDocument && (
        <ModalFrame
          title={deleteTarget.mode === "permanent" ? "Delete this draft forever?" : "Move this draft to Trash?"}
          description={
            deleteTarget.mode === "permanent"
              ? "This permanently removes the writing and every saved revision from this browser. It cannot be undone."
              : "The draft and its full history will stay in Trash until you permanently delete it."
          }
          onClose={() => {
            if (!isDeleteProcessing) setDeleteTarget(null);
          }}
          className="delete-confirm-dialog"
        >
          <p className="restore-version-date">{pendingDeleteDocument.title || "Untitled"}</p>
          <div className="dialog-actions">
            <button
              className="button button-quiet"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleteProcessing}
            >
              Keep draft
            </button>
            <button
              className="button button-danger"
              onClick={handleConfirmDelete}
              disabled={isDeleteProcessing}
            >
              {isDeleteProcessing
                ? "Working…"
                : deleteTarget.mode === "permanent"
                  ? "Delete forever"
                  : "Move to Trash"}
            </button>
          </div>
        </ModalFrame>
      )}
      {isRestoreConfirmOpen && selectedRevision && (
        <ModalFrame
          title="Restore this version?"
          description="Your current writing will remain in history. Scripta adds the restored text as a new version."
          onClose={() => setIsRestoreConfirmOpen(false)}
          className="restore-dialog"
        >
          <p className="restore-version-date">
            Version from {fullDateLabel(selectedRevision.createdAt) || new Date(selectedRevision.createdAt).toLocaleString()}
          </p>
          <div className="dialog-actions">
            <button className="button button-quiet" onClick={() => setIsRestoreConfirmOpen(false)}>
              Keep editing
            </button>
            <button className="button button-primary" onClick={confirmRestore}>
              Restore as a new version
            </button>
          </div>
        </ModalFrame>
      )}
      </main>
    </IconContext.Provider>
  );
}
