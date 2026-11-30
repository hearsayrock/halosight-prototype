"use client";

/**
 * FLUTTER HANDOFF: AccountDetailScreen
 * Route: /relationships/[id]
 * Widget: StatefulWidget
 * State: activeTab ("overview" | "activity"), pageState (loading|error|loaded)
 * Tokens: --md-sys-color-background, --md-sys-color-dark-primary, --md-sys-color-dark-secondary,
 *         --md-sys-color-dark-tertiary, --md-sys-color-text-primary, --md-sys-color-text-muted,
 *         --md-sys-color-text-disabled, --md-sys-color-brand-coral, --radius-full, --radius-md
 * Flutter equivalent: account_detail_page.dart
 *
 * STATES (preview via ?preview=loading or ?preview=error):
 *   loading — skeleton shimmer for header + overview content
 *   error   — error card + retry CTA when the fetch fails
 *   loaded  — normal content (default)
 *
 * PULL-TO-REFRESH (Flutter only):
 *   Wrap the tab body in a RefreshIndicator. Re-call ViewModel.loadAccount(id).
 *   Not implemented in web prototype.
 */

import TextField from "@/components/ui/TextField";
import Banner from "@/components/ui/Banner";
import { use, useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import KebabMenu from "@/components/ui/KebabMenu";
import IconButton from "@/components/ui/IconButton";
import { AiChatIcon } from "@/components/ui/CustomIcons";
import InsightCard from "@/components/accounts/InsightCard";
import CoachingDrawer from "@/components/accounts/CoachingDrawer";
import GrowProtectCards from "@/components/accounts/GrowProtectCards";
import { useActionItemDrawer } from "@/lib/context/ActionItemDrawerContext";
import { useAccountChat } from "@/lib/context/ChatContext";
import ConvertToAccountSheet from "@/components/accounts/ConvertToAccountSheet";
import Tabs from "@/components/ui/Tabs";
import ActivityCard from "@/components/accounts/ActivityCard";
import ActionItemList, { ActionItemsHeader } from "@/components/accounts/ActionItemList";
import AddActionItemSheet from "@/components/accounts/AddActionItemSheet";
import CompletionToast from "@/components/ui/CompletionToast";
import AlertDialog from "@/components/ui/AlertDialog";
import { ToastSpinner } from "@/components/ui/Toast";
import { useToast } from "@/lib/context/ToastContext";
import Toast from "@/components/ui/Toast";
import NoteSheet from "@/components/ui/NoteSheet";
import { AccountDetailSkeleton } from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";
import { mockAccounts, mockAccountDetails } from "@/lib/mock-data/accounts";
import { systemAccountReps } from "@/lib/mock-data/system-accounts";
import { useActionItems } from "@/lib/context/ActionItemsContext";
import { useCapture } from "@/lib/context/CaptureContext";
import { useAccountState } from "@/lib/context/AccountStateContext";
import type { ActivityItem, CoachingPoint } from "@/lib/types";

// ── Activity card ─────────────────────────────────────────────────────────────

// ── Page ──────────────────────────────────────────────────────────────────────

function AccountDetailPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const preview = searchParams.get("preview"); // "loading" | "error" | null
  const noteState = searchParams.get("note");  // "processing" | null
  const { show: showToast, dismiss: dismissToast } = useToast();

  // ?note=processing shows the "Preparing note" top pill until you leave the screen.
  useEffect(() => {
    if (noteState !== "processing") return;
    showToast({ shape: "pill", title: "Preparing note", leading: <ToastSpinner />, duration: null });
    return () => dismissToast();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [activeTab, setActiveTab] = useState<"overview" | "activity">(
    searchParams.get("tab") === "activity" || searchParams.get("note") === "processing" ? "activity" : "overview"
  );
  const [showAddSheet, setShowAddSheet] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowBRef = useRef<HTMLDivElement>(null);
  const lastScrollTopRef = useRef(0);
  const [scrolledPast, setScrolledPast] = useState(false);
  const [scrollingUp, setScrollingUp] = useState(false);
  const [showInfoSheet, setShowInfoSheet] = useState(false);
  const [coachingOpen, setCoachingOpen] = useState(false);
  const [coachingFocus, setCoachingFocus] = useState(0);
  const actionItemDrawer = useActionItemDrawer();

  const { getItems, updateItem } = useActionItems();
  const [completedItemIds, setCompletedItemIds] = useState<string[]>([]);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);
  const [noteSheetOpen, setNoteSheetOpen] = useState(false);
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const allActionItems = getItems(id);
  const actionItems = allActionItems.filter((i) => !completedItemIds.includes(i.id));

  function handleComplete(itemId: string) {
    if (pendingItemId) return;
    setPendingItemId(itemId);
    completionTimerRef.current = setTimeout(() => {
      const item = allActionItems.find((i) => i.id === itemId);
      if (item) updateItem(id, { ...item, status: "done" });
      setCompletedItemIds((prev) => [...prev, itemId]);
      setPendingItemId(null);
    }, 8000);
  }

  function handleUndoComplete() {
    if (completionTimerRef.current) clearTimeout(completionTimerRef.current);
    setPendingItemId(null);
  }

  // Trigger completion when returning from action item detail page
  const justCompletedHandled = useRef(false);
  useEffect(() => {
    const justCompleted = searchParams.get("just_completed");
    if (justCompleted && !justCompletedHandled.current) {
      justCompletedHandled.current = true;
      handleComplete(justCompleted);
      router.replace(`/relationships/${id}`);
    }
  }, []); // eslint-disable-line

  function handleAddNote() {
    if (completionTimerRef.current) clearTimeout(completionTimerRef.current);
    completionTimerRef.current = null;
    setNoteSheetOpen(true);
  }

  function handleNoteDone(note: string) {
    const item = allActionItems.find((i) => i.id === pendingItemId);
    if (item) updateItem(id, { ...item, status: "done", ...(note.trim() ? { note } : {}) });
    if (pendingItemId) setCompletedItemIds((prev) => [...prev, pendingItemId]);
    setNoteSheetOpen(false);
    setPendingItemId(null);
  }

  const { status: captureStatus, accountId: capturingId, startCapture } = useCapture();
  const { disqualify, restore, needsAttention, clearNeedsAttention, updateContact, getContactOverride, isActivityDeleted } = useAccountState();
  const { open: openChat } = useAccountChat();

  // Contact info for leads — form state for the Needs Attention banner
  const [contactForm, setContactForm] = useState({ name: "", title: "", phone: "" });
  const [contactSaved, setContactSaved] = useState(false);

  function handleSaveContact() {
    if (!contactForm.name.trim()) return;
    updateContact(id, {
      contactName: contactForm.name.trim(),
      contactTitle: contactForm.title.trim() || undefined,
      phone: contactForm.phone.trim() || undefined,
    });
    setContactSaved(true);
  }

  const [showConvertSheet, setShowConvertSheet] = useState(false);

  // Disqualify flow — confirmation dialog, then pending toast, then commit + navigate back
  const [showDisqualifyConfirm, setShowDisqualifyConfirm] = useState(false);
  const [disqualifyPending, setDisqualifyPending] = useState(false);
  const disqualifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleDisqualify() {
    setDisqualifyPending(true);
    disqualifyTimerRef.current = setTimeout(() => {
      disqualify(id);
      router.push("/relationships");
    }, 5000);
  }

  function handleUndoDisqualify() {
    if (disqualifyTimerRef.current) clearTimeout(disqualifyTimerRef.current);
    disqualifyTimerRef.current = null;
    restore(id);
    setDisqualifyPending(false);
  }

  function handleConfirmDisqualify() {
    if (disqualifyTimerRef.current) clearTimeout(disqualifyTimerRef.current);
    disqualifyTimerRef.current = null;
    disqualify(id);
    router.push("/relationships");
  }
  function handleContentScroll() {
    const el = scrollRef.current;
    const rowB = rowBRef.current;
    if (!el || !rowB) return;
    const current = el.scrollTop;
    setScrolledPast(current > rowB.offsetHeight + 4);
    setScrollingUp(current < lastScrollTopRef.current);
    lastScrollTopRef.current = current;
  }

  const isCapturing = captureStatus !== "idle" && capturingId === id;

  const justCreated = searchParams.get("just_created") === "true";
  const justCreatedName = searchParams.get("name") ?? "";
  const capturedParam = searchParams.get("captured") === "true";

  const DEMO_CAPTURE_OVERVIEW = {
    lastVisitSummary: "Sandra confirmed they're moving forward with the partnership and asked for a formal proposal by end of next week. A competitor came in 15% lower, but our support model stood out as the differentiator.",
    coachingPoints: [
      {
        kind: "promise", title: "Get Sandra the proposal by Friday", detail: "Price, timeline and onboarding plan",
        body: "Sandra confirmed they're moving forward and asked for a formal proposal by end of next week. Price, timeline and onboarding plan all need to be in it.",
      },
      {
        kind: "concern", title: "Have the support tiers side by side", detail: "A competitor came in 15% lower",
        body: "A competitor came in 15% lower. Our support model is what stood out, so show exactly what each tier includes next to their quote.",
      },
      {
        kind: "people", title: "Loop in Marcus from IT", detail: "Send him an intro before the proposal lands",
        body: "Marcus leads IT and will review onboarding. An intro before the proposal arrives means he's an ally, not a surprise reviewer.",
      },
    ] satisfies CoachingPoint[],
  };

  const detail = mockAccountDetails[id];
  const coachingPoints = detail?.coachingPoints ?? DEMO_CAPTURE_OVERVIEW.coachingPoints;
  const mockAccount = mockAccounts.find((a) => a.id === id);
  // True for system/CRM accounts not in the rep's Halosight portfolio
  const isExternalAccount = !mockAccount;

  // For just-created companies that aren't in mock data yet, build a shell account from URL params
  const account = detail ?? mockAccount ?? (justCreated && justCreatedName
    ? { id, name: justCreatedName, type: "standalone" as const, halosightType: "prospect" as const, distanceMiles: 0, lastVisited: new Date(), taskCount: 0 }
    : undefined);

  const typeLabel = (() => {
    if (!account) return "";
    if (account.halosightType === "prospect") return "Lead";
    const crmMap: Record<string, string> = { distributor: "Distributor", "sold-to": "Sold-To", "shipped-to": "Shipped-To" };
    if (account.crmAccountType && crmMap[account.crmAccountType]) return crmMap[account.crmAccountType];
    return account.type === "corporate" ? "Corporate" : account.type === "branch" ? "Branch" : "Company";
  })();
  const locationMeta = account ? [account.city, account.state].filter(Boolean).join(", ") : "";
  const visitedDaysAgo = account ? Math.round((Date.now() - account.lastVisited.getTime()) / 86_400_000) : 0;

  // When capture is ready (or was just completed) for a new lead, transition out of "just created" empty state
  const captureJustCompleted =
    (captureStatus === "ready" && capturingId === id && !detail) ||
    (capturedParam && !detail);
  const effectiveJustCreated = justCreated && !captureJustCompleted;

  // ── Preview states ────────────────────────────────────────────────────────
  if (preview === "loading") return <AccountDetailSkeleton />;

  if (preview === "error") {
    return (
      <div className="flex flex-col h-full" style={{ background: "var(--md-sys-color-background)" }}>
        <div className="pt-10 px-4 pb-2">
          <button onClick={() => router.push("/relationships")} className="p-1 active:opacity-60 transition-opacity">
            <Icon name="arrow_back" size={22} style={{ color: "var(--md-sys-color-text-muted)" }} />
          </button>
        </div>
        <ErrorState
          title="Couldn't load account"
          message="We had trouble fetching this account's details. Check your connection and try again."
          onRetry={() => {}}
        />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex flex-col h-full" style={{ background: "var(--md-sys-color-background)" }}>
        <div className="pt-10 px-4 pb-2">
          <button onClick={() => router.push("/relationships")} className="p-1 active:opacity-60 transition-opacity">
            <Icon name="arrow_back" size={22} style={{ color: "var(--md-sys-color-text-muted)" }} />
          </button>
        </div>
        <ErrorState
          title="Company not found"
          message="This account doesn't exist or may have been removed."
        />
      </div>
    );
  }

  return (
    <div className="h-full" style={{ background: "var(--md-sys-color-background)", position: "relative" }}>

      {/* ── Row A — top bar (always visible) ─────────────────────────────────── */}
      {(() => {
        const showGlass = scrolledPast && scrollingUp;
        const showControls = !scrolledPast || scrollingUp;
        return (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              zIndex: 10,
              paddingTop: 40,
              paddingBottom: 10,
              paddingLeft: 16,
              paddingRight: 16,
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: showGlass ? "var(--md-sys-color-alpha-bg-glass)" : "transparent",
              backdropFilter: showGlass ? "blur(20px) saturate(180%)" : undefined,
              transition: "background 180ms ease",
            }}
          >
            {/* Back — gains glassy circle once content scrolls past Row B */}
            <button
              onClick={() => router.push("/relationships")}
              aria-label="Go back"
              className="active:opacity-60 transition-opacity flex-shrink-0"
              style={{
                width: 36, height: 36,
                display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: "50%",
                border: "none",
                background: scrolledPast ? "var(--md-sys-color-alpha-bg-glass)" : "transparent",
                backdropFilter: scrolledPast ? "blur(16px) saturate(180%)" : undefined,
                boxShadow: scrolledPast ? "inset 0 0 0 1px var(--md-sys-color-alpha-white-10)" : "none",
                transition: "background 180ms ease",
              }}
            >
              <Icon name="arrow_back" size={22} style={{ color: "var(--md-sys-color-text-primary)" }} />
            </button>

            {/* Compact name — fades in when scrolling back up past Row B */}
            <span
              style={{
                flex: 1,
                fontSize: 17,
                fontWeight: 700,
                fontFamily: "Roboto Slab, Georgia, serif",
                color: "var(--md-sys-color-text-primary)",
                opacity: showGlass ? 1 : 0,
                transition: "opacity 160ms ease",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                pointerEvents: showGlass ? "auto" : "none",
              }}
            >
              {account.name}
            </span>

            {/* Info / Kebab — visible at top and when scrolling up; hidden when scrolling down */}
            <div
              style={{
                marginLeft: "auto",
                flexShrink: 0,
                opacity: showControls ? 1 : 0,
                pointerEvents: showControls ? "auto" : "none",
                transition: "opacity 160ms ease",
              }}
            >
              <div className="flex items-center" style={{ gap: "var(--spacing-2)" }}>
              <IconButton glyph={<AiChatIcon size={22} />} label="Ask about this account" onClick={() => openChat(account.name)} />
              <KebabMenu
                items={[
                  { label: "Edit", icon: "edit", onClick: () => setShowInfoSheet(true) },
                  { label: "Share", icon: "ios_share", onClick: () => {} },
                  {
                    label: "Delete", icon: "delete", destructive: true,
                    // Prototype: deleting a Salesforce account isn't modelled. Prospects keep the existing disqualify flow.
                    onClick: () => { if (account.halosightType === "prospect" && !effectiveJustCreated) setShowDisqualifyConfirm(true); },
                  },
                ]}
              />
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Scroll container — fills full height, content scrolls behind Row A ── */}
      <div
        ref={scrollRef}
        className="pb-24"
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflowY: "auto" }}
        onScroll={handleContentScroll}
      >

        {/* Row B — large name + type/location meta (paddingTop clears Row A height) */}
        <div ref={rowBRef} style={{ padding: "86px 20px 12px" }}>
          <h1
            style={{
              fontFamily: "Roboto Slab, Georgia, serif",
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: -0.4,
              lineHeight: 1.15,
              color: "var(--md-sys-color-text-primary)",
              margin: 0,
            }}
          >
            {account.name}
          </h1>
          <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center" }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--md-sys-color-brand-teal)",
              }}
            >
              {typeLabel}
            </span>
            {locationMeta && (
              <>
                <span style={{ color: "var(--md-sys-color-text-muted)" }}>·</span>
                <span style={{ fontSize: 15, color: "var(--md-sys-color-text-muted)" }}>{locationMeta}</span>
              </>
            )}
          </div>
        </div>

        {/* Banners (px-4) */}
        <div className="px-4">
          {/* Unowned account banner */}
          {isExternalAccount && !justCreated && (() => {
            const repName = systemAccountReps[account.id];
            const message = repName
              ? `You're viewing ${repName}'s account — notes you capture here will be visible to them.`
              : "This account isn't assigned to a rep — notes you capture here will be visible to your team.";
            return <Banner className="mb-3">{message}</Banner>;
          })()}

          {/* Needs Attention banner */}
          {account.halosightType === "prospect" && needsAttention(id) && !contactSaved && !effectiveJustCreated && !captureJustCompleted && (
            <div
              className="mb-3 px-3.5 py-3"
              style={{
                background: "color-mix(in srgb, var(--md-sys-color-warning) 6%, transparent)",
                border: "1px solid color-mix(in srgb, var(--md-sys-color-warning) 25%, transparent)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <div className="flex items-center gap-2 mb-2.5">
                <Icon name="error" fill size={14} style={{ color: "var(--md-sys-color-warning)", flexShrink: 0 }} />
                <span className="text-[11px] font-semibold" style={{ color: "var(--md-sys-color-warning)", letterSpacing: "0.05em", textTransform: "uppercase" }}>
                  {justCreated ? "Who are you meeting with?" : "Missing contact info"}
                </span>
              </div>
              <p className="text-[11px] mb-3" style={{ color: "var(--md-sys-color-text-muted)" }}>
                {justCreated
                  ? "This lead is synced to CRM. Add contact details when you know them — none of this is required right now."
                  : "Fill in contact details whenever you have them. This lead will sync without them."}
              </p>
              <div className="flex flex-col gap-2">
                {[
                  { key: "name", placeholder: "Full name", label: "Name *" },
                  { key: "title", placeholder: "Job title", label: "Title" },
                  { key: "phone", placeholder: "Phone number", label: "Phone" },
                ].map(({ key, placeholder, label }) => (
                  <TextField
                    key={key}
                    size="md"
                    label={label}
                    type={key === "phone" ? "tel" : "text"}
                    placeholder={placeholder}
                    value={contactForm[key as keyof typeof contactForm]}
                    onChange={(v) => setContactForm((f) => ({ ...f, [key]: v }))}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between mt-3">
                <button
                  onClick={() => { clearNeedsAttention(id); setContactSaved(true); }}
                  className="text-[12px] active:opacity-60 transition-opacity"
                  style={{ color: "var(--md-sys-color-text-muted)" }}
                >
                  Skip for now
                </button>
                <button
                  onClick={handleSaveContact}
                  disabled={!contactForm.name.trim()}
                  className="h-8 px-4 text-[12px] font-semibold rounded-full transition-opacity active:opacity-70"
                  style={{
                    background: contactForm.name.trim() ? "var(--md-sys-color-brand-teal)" : "var(--md-sys-color-dark-tertiary)",
                    color: contactForm.name.trim() ? "var(--md-sys-color-text-primary)" : "var(--md-sys-color-text-disabled)",
                  }}
                >
                  Save contact
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tab row — sticky only when scrolling up past Row B, otherwise travels with content */}
        {!effectiveJustCreated && (
          <Tabs
            tabs={[{ id: "overview", label: "Overview" }, { id: "activity", label: "Activity" }]}
            value={activeTab}
            onChange={(id) => setActiveTab(id as "overview" | "activity")}
            style={{
              position: scrolledPast && scrollingUp ? "sticky" : "relative",
              top: scrolledPast && scrollingUp ? 86 : 0,
              zIndex: 5,
              background: "var(--md-sys-color-background)",
            }}
          />
        )}

        {/* Just-created empty state */}
        {effectiveJustCreated && (
          <div className="flex flex-col items-center justify-center px-8 pb-24 text-center" style={{ paddingTop: 48 }}>
            <Icon name="auto_awesome" size={32} style={{ color: "var(--md-sys-color-neonindigo)", marginBottom: 20 }} />
            <h2
              style={{
                fontFamily: "Roboto Slab, Georgia, serif",
                fontSize: 22, fontWeight: 700,
                color: "var(--md-sys-color-text-primary)",
                lineHeight: 1.25, marginBottom: 12,
              }}
            >
              And just like that,<br />{account.name} exists.
            </h2>
            <p className="text-15" style={{ lineHeight: 1.6, color: "var(--md-sys-color-text-muted)", maxWidth: 280, marginBottom: 32 }}>
              No visits yet. No notes. Nothing to sync to the CRM. Just potential, a blank slate, and nowhere to go but up.
            </p>
            <button
              onClick={() => startCapture(id, account.name, false, account.halosightType === "prospect")}
              className="w-full flex items-center gap-3 px-4 py-4 text-left active:opacity-70 transition-opacity"
              style={{
                border: "1.5px dashed color-mix(in srgb, var(--md-sys-color-neonindigo) 45%, transparent)",
                borderRadius: "var(--radius-xl)",
                background: "color-mix(in srgb, var(--md-sys-color-neonindigo) 4%, transparent)",
              }}
            >
              <Icon name="auto_awesome" size={20} style={{ color: "var(--md-sys-color-neonindigo)", flexShrink: 0 }} />
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[15px] font-bold leading-snug mb-1" style={{ color: "var(--md-sys-color-neonindigo)" }}>
                  Log your first visit
                </p>
                <p className="text-[13px]" style={{ color: "var(--md-sys-color-text-muted)" }}>
                  We&apos;ll fill Salesforce automatically.
                </p>
              </div>
              <Icon name="chevron_right" size={18} style={{ color: "var(--md-sys-color-neonindigo)", flexShrink: 0 }} />
            </button>
          </div>
        )}

        {/* Overview */}
        {!effectiveJustCreated && activeTab === "overview" && (
          <div className="px-4 pb-4">
            {(detail || captureJustCompleted) ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20, marginTop: 16 }}>
                <InsightCard
                  eyebrow="Last Time"
                  visitedDaysAgo={visitedDaysAgo}
                  body={detail?.lastVisitSummary ?? DEMO_CAPTURE_OVERVIEW.lastVisitSummary}
                />
                <InsightCard
                  eyebrow="Coaching Points"
                  body={coachingPoints}
                  onOpenPoint={(index) => { setCoachingFocus(index); setCoachingOpen(true); }}
                />
                <GrowProtectCards
                  accountId={id}
                  activities={detail?.recentActivity ?? []}
                  actionItems={actionItems}
                  pendingActionItemId={pendingItemId}
                  onCompleteActionItem={handleComplete}
                  onOpenActivity={(activityId) => router.push(`/relationships/${id}/activity/${activityId}`)}
                />
              </div>
            ) : (
              <div className="py-8 text-center mb-2">
                <p className="text-sm" style={{ color: "var(--md-sys-color-text-disabled)" }}>
                  No overview available yet.
                  <br />
                  Capture your first meeting to generate insights.
                </p>
              </div>
            )}

            {/* Action Items — always visible regardless of detail */}
            <section>
              {actionItems.length > 0 && (
                <div className="-mx-4">
                  <ActionItemsHeader action={{ kind: "add", onClick: () => setShowAddSheet(true) }} />
                </div>
              )}

              {actionItems.length > 0 ? (
                <ActionItemList
                  className=""
                  entries={actionItems.map((item) => ({ item, accountId: id }))}
                  pendingId={pendingItemId}
                  onComplete={handleComplete}
                  collapsedCount={3}
                />
              ) : (
                <button
                  onClick={() => setShowAddSheet(true)}
                  className="w-full flex items-center gap-3 px-4 py-4 active:opacity-70 transition-opacity"
                  style={{
                    background: "var(--md-sys-color-dark-secondary)",
                    borderRadius: "var(--radius-xl)",
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "color-mix(in srgb, var(--md-sys-color-neonindigo) 15%, transparent)",
                    }}
                  >
                    <Icon name="add" size={18} style={{ color: "var(--md-sys-color-neonindigo)" }} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm-bold" style={{ color: "var(--md-sys-color-text-primary)" }}>
                      Add your first action item
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--md-sys-color-text-secondary)" }}>
                      Track follow-ups from this visit
                    </p>
                  </div>
                </button>
              )}
            </section>
          </div>
        )}

        {/* Activity */}
        {!effectiveJustCreated && activeTab === "activity" && (
          <div className="flex flex-col pb-24">
                        {(detail?.recentActivity?.length || captureJustCompleted) ? (
              ((detail?.recentActivity ?? [{ id: "new-capture", accountId: "new-capture", title: "Sandra confirmed we're the frontrunner for the contract", summary: "Strong meeting — Sandra is ready to move forward and asked for a formal proposal by end of next week.", date: new Date(), durationMinutes: 28, hasTranscript: true, repName: "Jordan Mills", type: "visit" as const }]).filter((a) => !isActivityDeleted(a.id))).map((item, i, all) => (
                <ActivityCard
                  key={item.id}
                  item={item}
                  accountId={id}
                  isLast={i === all.length - 1}
                  href={item.id === "new-capture"
                    ? `/relationships/${id}/activity/new-capture?name=${encodeURIComponent(account.name)}`
                    : undefined}
                />
              ))
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm" style={{ color: "var(--md-sys-color-text-disabled)" }}>
                  No activity recorded yet.
                </p>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Log a Visit CTA — hidden while a capture is active for this account */}
      {!isCapturing && (
        <div
          className="absolute left-0 right-0 flex justify-center px-4"
          style={{ bottom: 32 }}
        >
          <button
            onClick={() => startCapture(id, account.name, false, account.halosightType === "prospect")}
            className="h-11 px-6 text-sm-bold flex items-center gap-2 transition-opacity active:opacity-80"
            style={{
              background: "var(--md-sys-color-brand-coral)",
              color: "var(--md-sys-color-text-on-coral)",
              borderRadius: "var(--radius-full)",
            }}
          >
            <Icon name="border_color" size={16} style={{ color: "var(--md-sys-color-text-on-coral)" }} />
            Log a Visit
          </button>
        </div>
      )}

      {/* Add Action Item Sheet */}
      {showAddSheet && (
        <AddActionItemSheet accountId={id} onClose={() => setShowAddSheet(false)} />
      )}

      {/* Convert to Account Sheet */}
      {showConvertSheet && (
        <ConvertToAccountSheet
          accountName={account.name}
          initialContact={{
            name:  getContactOverride(id)?.contactName  ?? mockAccount?.contactName  ?? "",
            title: getContactOverride(id)?.contactTitle ?? mockAccount?.contactTitle ?? "",
            phone: getContactOverride(id)?.phone        ?? "",
          }}
          onClose={() => setShowConvertSheet(false)}
          onConverted={() => router.push("/relationships")}
        />
      )}

      {/* Coaching drawer: opens from the Coaching Points card, at the row that was tapped */}
      <CoachingDrawer
        open={coachingOpen}
        onClose={() => setCoachingOpen(false)}
        points={coachingPoints}
        focusIndex={coachingFocus}
        actionItems={allActionItems}
        activities={detail?.recentActivity ?? []}
        onOpenActionItem={(itemId) => { setCoachingOpen(false); actionItemDrawer.open(id, itemId, () => handleComplete(itemId)); }}
        onOpenActivity={(activityId) => { setCoachingOpen(false); router.push(`/relationships/${id}/activity/${activityId}`); }}
        onAskAi={() => { setCoachingOpen(false); openChat(account.name); }}
      />

      {/* Completion toast */}
      <CompletionToast
        visible={pendingItemId !== null && !noteSheetOpen}
        bottom={106}
        onUndo={handleUndoComplete}
        onAddNote={handleAddNote}
        onDismiss={() => {
          if (completionTimerRef.current) clearTimeout(completionTimerRef.current);
          const item = allActionItems.find((i) => i.id === pendingItemId);
          if (item) updateItem(id, { ...item, status: "done" });
          if (pendingItemId) setCompletedItemIds((prev) => [...prev, pendingItemId]);
          setPendingItemId(null);
        }}
      />
      <NoteSheet visible={noteSheetOpen} onDone={handleNoteDone} />

      {/* Disqualify: confirm, then a toast with Undo while the 5s commit timer runs */}
      <AlertDialog
        open={showDisqualifyConfirm}
        title="Disqualify this lead?"
        body="This lead will disappear from your list. You'll need to go into your CRM to undo this."
        confirmLabel="Yes, disqualify"
        onCancel={() => setShowDisqualifyConfirm(false)}
        onConfirm={() => { setShowDisqualifyConfirm(false); handleDisqualify(); }}
      />
      <Toast
        visible={disqualifyPending}
        title="Lead disqualified"
        action={{ label: "Undo", onPress: handleUndoDisqualify }}
        // The 5s commit timer above is the real clock; closing the toast commits right away.
        duration={null}
        dismissOnAction={false}
        bottom={106}
        onDismiss={handleConfirmDisqualify}
      />

    </div>
  );
}

export default function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense>
      <AccountDetailPageContent params={params} />
    </Suspense>
  );
}
