import { FONTS, FRAMES, PARCHMENTS, type FontName } from "../config/appearance";
import { sampleLog } from "../features/log/sampleData";
import { useLogStore } from "../features/log/store";
import { useAppearance } from "./appearance";
import { Button, Field, Modal, Select } from "./ui";

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const a = useAppearance();
  return (
    <Modal title="Settings" open={open} onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Title Font">
            <Select value={a.titleFont} onChange={(e) => a.update({ titleFont: e.target.value as FontName })}>
              {FONTS.map((f) => <option key={f} style={{ fontFamily: f }}>{f}</option>)}
            </Select>
          </Field>
          <Field label="Body Font">
            <Select value={a.bodyFont} onChange={(e) => a.update({ bodyFont: e.target.value as FontName })}>
              {FONTS.map((f) => <option key={f} style={{ fontFamily: f }}>{f}</option>)}
            </Select>
          </Field>
          <Field label="Parchment">
            <Select value={a.parchment} onChange={(e) => a.update({ parchment: Number(e.target.value) })}>
              {PARCHMENTS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </Select>
          </Field>
          <Field label="Frame">
            <Select value={a.frame} onChange={(e) => a.update({ frame: Number(e.target.value) })}>
              {FRAMES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </Select>
          </Field>
        </div>
        <div className="border-t border-gray-700 pt-4">
          <p className="mb-2 text-sm text-gray-400">Sample data (replaces the current log):</p>
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => { useLogStore.getState().load(sampleLog("patrol")); onClose(); }}>Sample patrol</Button>
            <Button variant="primary" onClick={() => { useLogStore.getState().load(sampleLog("skirmish")); onClose(); }}>Sample skirmish</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
