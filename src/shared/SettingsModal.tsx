import { FONTS, FRAMES, PARCHMENTS, type FontName } from "../config/appearance";
import { sampleLog } from "../features/log/sampleData";
import { useLogStore } from "../features/log/store";
import { useAppearance } from "./appearance";
import { DiscordEmojiSettings } from "./DiscordEmojiSettings";
import { Button, Field, Modal, Section, Select } from "./ui";

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const a = useAppearance();
  return (
    <Modal title="Settings" open={open} onClose={onClose}>
      <div className="space-y-6">
        <Section title="Document style">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Title font">
              <Select value={a.titleFont} onChange={(e) => a.update({ titleFont: e.target.value as FontName })}>
                {FONTS.map((f) => <option key={f.name} value={f.name}>{f.label}</option>)}
              </Select>
            </Field>
            <Field label="Entry font">
              <Select value={a.bodyFont} onChange={(e) => a.update({ bodyFont: e.target.value as FontName })}>
                {FONTS.map((f) => <option key={f.name} value={f.name}>{f.label}</option>)}
              </Select>
            </Field>
            <Field label="Paper">
              <Select value={a.parchment} onChange={(e) => a.update({ parchment: Number(e.target.value) })}>
                {PARCHMENTS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </Select>
            </Field>
            <Field label="Border">
              <Select value={a.frame} onChange={(e) => a.update({ frame: Number(e.target.value) })}>
                {FRAMES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
              </Select>
            </Field>
          </div>
          <Button variant="ghost" className="!h-8 !px-2 text-xs" onClick={a.restoreDefaults}>Restore Genesis defaults</Button>
        </Section>
        <DiscordEmojiSettings />
        <Section title="Sample data">
          <p className="text-sm text-mist">Replaces the current log so you can try things out.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => { useLogStore.getState().load(sampleLog("patrol")); onClose(); }}>Sample patrol</Button>
            <Button variant="secondary" onClick={() => { useLogStore.getState().load(sampleLog("skirmish")); onClose(); }}>Sample skirmish</Button>
          </div>
        </Section>
      </div>
    </Modal>
  );
}
