import { useState } from "react";
import { Download, FileText, RotateCcw } from "lucide-react";
import { emojiSnapshot } from "../../../shared/emojiStore";
import { copyText, exportImages, exportPdf, findPages } from "../../../shared/export";
import { Button, Modal, TextArea } from "../../../shared/ui";
import { formatDiscordMessage } from "../discord";
import { exportBaseName } from "../logic";
import { useLogStore } from "../store";

const DiscordIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09c-.01-.02-.04-.03-.07-.03c-1.5.26-2.93.71-4.27 1.33c-.01 0-.02.01-.03.02c-2.72 4.07-3.47 8.03-3.1 11.95c0 .02.01.04.03.05c1.8 1.32 3.53 2.12 5.24 2.65c.03.01.06 0 .07-.02c.4-.55.76-1.13 1.07-1.74c.02-.04 0-.08-.04-.09c-.57-.22-1.11-.48-1.64-.78c-.04-.02-.04-.08-.01-.11c.11-.08.22-.17.33-.25c.02-.02.05-.02.07-.01c3.44 1.57 7.15 1.57 10.55 0c.02-.01.05-.01.07.01c.11.09.22.17.33.26c.04.03.04.09-.01.11c-.52.31-1.07.56-1.64.78c-.04.01-.05.06-.04.09c.32.61.68 1.19 1.07 1.74c.03.01.06.02.09.01c1.72-.53 3.45-1.33 5.25-2.65c.02-.01.03-.03.03-.05c.44-4.53-.73-8.46-3.1-11.95c-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12z" />
  </svg>
);

export function ExportBar() {
  const [busy, setBusy] = useState<string | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const message = copyOpen ? formatDiscordMessage(useLogStore.getState(), emojiSnapshot()) : "";

  const run = async (label: string, fn: typeof exportPdf) => {
    if (busy) return;
    setBusy(label);
    try {
      await fn(findPages("log"), exportBaseName(useLogStore.getState()), (d, t) => setBusy(`${label} ${d}/${t}`));
    } catch (err) {
      console.error(err);
      alert(`Export failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div className="sticky bottom-3 z-20 flex flex-wrap items-center gap-2 rounded-lg border border-rigging bg-hull/95 p-2.5 shadow-xl shadow-black/40 backdrop-blur">
        <Button variant="ghost" onClick={() => setConfirmReset(true)} title="Start a fresh log">
          <RotateCcw size={16} /><span className="hidden sm:inline">New log</span>
        </Button>
        <div className="ml-auto flex flex-1 justify-end gap-2 sm:flex-none">
          <Button variant="discord" className="flex-1 sm:flex-none" onClick={() => { setCopied(false); setCopyOpen(true); }} title="Discord message">
            <DiscordIcon /><span className="hidden sm:inline">Discord</span>
          </Button>
          <Button variant="export" className="flex-1 sm:flex-none" disabled={!!busy} onClick={() => run("Images", exportImages)} title="Export images">
            <Download size={16} /><span className="hidden sm:inline">{busy?.startsWith("Images") ? busy : "Images"}</span>
          </Button>
          <Button variant="export" className="flex-1 sm:flex-none" disabled={!!busy} onClick={() => run("PDF", exportPdf)} title="Export PDF">
            <FileText size={16} /><span className="hidden sm:inline">{busy?.startsWith("PDF") ? busy : "PDF"}</span>
          </Button>
        </div>
      </div>

      <Modal title="Discord Message" open={copyOpen} onClose={() => setCopyOpen(false)}>
        <TextArea readOnly rows={14} value={message} className="font-mono text-xs" />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="primary" onClick={async () => setCopied(await copyText(message))}>{copied ? "Copied ✓" : "Copy"}</Button>
          <Button variant="secondary" onClick={() => setCopyOpen(false)}>Close</Button>
        </div>
      </Modal>

      <Modal title="Start a new log?" open={confirmReset} onClose={() => setConfirmReset(false)}>
        <p className="text-mist">This clears the crew, entry, events, loot and dives. Your document style and roster are kept.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { useLogStore.getState().reset(); setConfirmReset(false); }}>Clear log</Button>
        </div>
      </Modal>
    </>
  );
}
