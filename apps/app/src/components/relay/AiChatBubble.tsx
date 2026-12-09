import { useEffect, useState } from "react";
import { MoreHorizontal, PanelLeft, SquarePen } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { AiAutomationView } from "@/views/AiAutomationView";
import {
  createAiConversation,
  deleteAiConversation,
  listAiConversations,
  renameAiConversation,
  type AiChatConversation,
} from "@/lib/aiChatConversations";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {AssistantLauncher} from "./AssistantLauncher";
import { cn } from "@/lib/utils";

export function AiChatBubble({
  open,
  onOpenChange,
  clinicId,
  onNavigate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clinicId?: string | null;
  onNavigate?: (view: string) => void;
}) {
  const [conversationId, setConversationId] = useState(() => {
    const existing = listAiConversations(clinicId)[0];
    return existing?.id ?? createAiConversation(clinicId).id;
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [conversations, setConversations] = useState<AiChatConversation[]>([]);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const refreshConversations = () => {
    setConversations(listAiConversations(clinicId));
  };

  useEffect(() => {
    if (!open) {
      setHistoryOpen(false);
      setRenamingId(null);
      return;
    }
    refreshConversations();
  }, [open, clinicId]);

  const startNewConversation = () => {
    const created = createAiConversation(clinicId);
    setConversationId(created.id);
    setHistoryOpen(false);
    setRenamingId(null);
    refreshConversations();
  };

  const removeConversation = (id: string) => {
    deleteAiConversation(clinicId, id);
    const remaining = listAiConversations(clinicId);
    setConversations(remaining);
    if (renamingId === id) setRenamingId(null);
    if (conversationId === id) {
      const next = remaining[0] ?? createAiConversation(clinicId);
      setConversationId(next.id);
      if (!remaining[0]) refreshConversations();
    }
  };

  const beginRename = (conversation: AiChatConversation) => {
    setRenamingId(conversation.id);
    setRenameValue(conversation.title);
  };

  const commitRename = () => {
    if (!renamingId) return;
    renameAiConversation(clinicId, renamingId, renameValue);
    setRenamingId(null);
    setRenameValue("");
    refreshConversations();
  };

  const headerBtnClass =
    "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-secondary/80";

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.button
            type="button"
            key="ai-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[55] bg-black/20 lg:bg-transparent"
            aria-label="Fermer l’assistant"
            onClick={() => onOpenChange(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.aside
            key="ai-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "fixed inset-y-0 right-0 z-[60] flex w-[min(100vw,360px)] flex-col border-l border-border bg-background shadow-2xl",
            )}
            role="dialog"
            aria-label="Assistant Relay"
          >
            <div className="relative flex shrink-0 items-center justify-end px-3 pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startNewConversation}
                  className={headerBtnClass}
                  aria-label="Nouvelle conversation"
                >
                  <SquarePen className="size-3.5" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    refreshConversations();
                    setHistoryOpen((value) => !value);
                  }}
                  className={headerBtnClass}
                  aria-label="Conversations précédentes"
                  aria-pressed={historyOpen}
                >
                  <PanelLeft className="size-3.5" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="relative flex min-h-0 flex-1 flex-col">
              <AnimatePresence>
                {historyOpen && (
                  <>
                    <motion.button
                      key="ai-history-backdrop"
                      type="button"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="absolute inset-0 z-10 bg-black/15"
                      aria-label="Fermer l’historique"
                      onClick={() => setHistoryOpen(false)}
                    />
                    <motion.div
                      key="ai-history"
                      initial={{ x: "100%" }}
                      animate={{ x: 0 }}
                      exit={{ x: "100%" }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-y-0 right-0 z-20 flex w-[78%] max-w-[280px] flex-col border-l border-border bg-background shadow-xl"
                    >
                      <div className="flex items-center border-b px-4 py-3">
                        <p className="text-sm font-semibold">Conversations</p>
                      </div>
                      <div className="min-h-0 flex-1 overflow-y-auto p-3">
                        <button
                          type="button"
                          onClick={startNewConversation}
                          className="mb-3 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-muted"
                        >
                          <SquarePen size={16} className="text-muted-foreground" />
                          Nouveau chat
                        </button>
                        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Récents
                        </p>
                        {conversations.length === 0 ? (
                          <p className="px-3 py-6 text-sm text-muted-foreground">
                            Aucune conversation pour le moment.
                          </p>
                        ) : (
                          <ul className="space-y-1">
                            {conversations.map((conversation) => {
                              const active = conversation.id === conversationId;
                              const renaming = renamingId === conversation.id;
                              return (
                                <li key={conversation.id}>
                                  <div
                                    className={cn(
                                      "group flex items-center gap-1 rounded-xl transition-colors",
                                      active ? "bg-muted" : "hover:bg-muted/70",
                                    )}
                                  >
                                    {renaming ? (
                                      <input
                                        autoFocus
                                        value={renameValue}
                                        onChange={(event) => setRenameValue(event.target.value)}
                                        onBlur={commitRename}
                                        onKeyDown={(event) => {
                                          if (event.key === "Enter") {
                                            event.preventDefault();
                                            commitRename();
                                          }
                                          if (event.key === "Escape") {
                                            setRenamingId(null);
                                            setRenameValue("");
                                          }
                                        }}
                                        className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring"
                                        aria-label="Nouveau nom de la conversation"
                                      />
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConversationId(conversation.id);
                                          setHistoryOpen(false);
                                        }}
                                        className={cn(
                                          "min-w-0 flex-1 px-3 py-2.5 text-left text-sm",
                                          active && "font-medium",
                                        )}
                                      >
                                        <span className="line-clamp-2">{conversation.title}</span>
                                      </button>
                                    )}
                                    {!renaming && (
                                      <DropdownMenu modal={false}>
                                        <DropdownMenuTrigger asChild>
                                          <button
                                            type="button"
                                            className="mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground opacity-70 hover:bg-background hover:text-foreground group-hover:opacity-100"
                                            aria-label={`Options pour ${conversation.title}`}
                                            onClick={(event) => event.stopPropagation()}
                                          >
                                            <MoreHorizontal size={16} />
                                          </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" sideOffset={4} className="z-[70] min-w-[10rem]">
                                          <DropdownMenuItem onSelect={() => beginRename(conversation)}>
                                            Renommer
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            className="text-destructive focus:text-destructive"
                                            onSelect={() => removeConversation(conversation.id)}
                                          >
                                            Supprimer la conversation
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    )}
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>

              <AiAutomationView
                key={conversationId}
                clinicId={clinicId}
                conversationId={conversationId}
                onConversationSaved={refreshConversations}
                onNavigate={(view) => {
                  onOpenChange(false);
                  onNavigate?.(view);
                }}
                compact
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {!open && (
        <AssistantLauncher onClick={() => onOpenChange(true)}/>
      )}
    </>
  );
}
