import React from 'react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { FONT_OPTIONS } from '../data/fonts'
import type { CanvasBgMode, LayerItem, SelectedProps } from '../types/editor'
import { LayerPanel } from './LayerPanel'

interface RightInspectorProps {
  selected: SelectedProps | null
  layers: LayerItem[]
  canvasBgMode: CanvasBgMode
  canvasBgColor: string
  onCanvasBgModeChange: (mode: CanvasBgMode) => void
  onCanvasBgColorChange: (color: string) => void
  onUpdateProp: (patch: Partial<SelectedProps>) => void
  onDuplicateSelected: () => void
  onDeleteSelected: () => void
  onCenterSelected: () => void
  onResetCanvas: () => void
  onSelectLayer: (id: string) => void
  onToggleVisible: (id: string) => void
  onToggleLock: (id: string) => void
  onMoveUp: (id: string) => void
  onMoveDown: (id: string) => void
  onDuplicateLayer: (id: string) => void
  onDeleteLayer: (id: string) => void
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  selected,
  layers,
  canvasBgMode,
  canvasBgColor,
  onCanvasBgModeChange,
  onCanvasBgColorChange,
  onUpdateProp,
  onDuplicateSelected,
  onDeleteSelected,
  onCenterSelected,
  onResetCanvas,
  onSelectLayer,
  onToggleVisible,
  onToggleLock,
  onMoveUp,
  onMoveDown,
  onDuplicateLayer,
  onDeleteLayer,
}) => {
  return (
    <aside className="flex h-full w-full shrink-0 flex-col gap-4 overflow-y-auto border-l border-border-subtle bg-bg-sidebar p-3.5 lg:w-[280px]">
      {/* Canvas Background Section */}
      <div className="flex flex-col gap-2 border-b border-border-subtle pb-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Canvas Background
          </span>
          <button
            type="button"
            onClick={onResetCanvas}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-text-muted hover:bg-danger/15 hover:text-danger"
            title="Clear all layers and reset canvas"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-lg bg-bg-base p-1">
          <button
            type="button"
            onClick={() => onCanvasBgModeChange('transparent')}
            className={`rounded-md py-1 text-[11px] font-medium transition ${
              canvasBgMode === 'transparent'
                ? 'bg-bg-elevated text-text-primary'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Transparent
          </button>
          <button
            type="button"
            onClick={() => onCanvasBgModeChange('solid')}
            className={`rounded-md py-1 text-[11px] font-medium transition ${
              canvasBgMode === 'solid'
                ? 'bg-bg-elevated text-text-primary'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Solid Color
          </button>
        </div>

        {canvasBgMode === 'solid' && (
          <div className="flex items-center gap-2 rounded-md bg-bg-elevated px-2.5 py-1.5">
            <input
              type="color"
              value={canvasBgColor}
              onChange={(e) => onCanvasBgColorChange(e.target.value)}
              className="h-6 w-8 cursor-pointer rounded border border-border-strong bg-transparent p-0"
            />
            <span className="flex-1 font-mono text-xs text-text-secondary">{canvasBgColor}</span>
            {['#313338', '#ffffff', '#5865f2', '#111214'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onCanvasBgColorChange(c)}
                style={{ backgroundColor: c }}
                className="h-4 w-4 rounded border border-border-strong"
                title={c}
              />
            ))}
          </div>
        )}
      </div>

      {/* Selected Element Properties */}
      {selected ? (
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-text-primary">
              {selected.name}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onDuplicateSelected}
                className="rounded p-1 text-text-secondary hover:bg-bg-hover hover:text-text-primary"
                title="Duplicate (Ctrl+D)"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onDeleteSelected}
                className="rounded p-1 text-text-secondary hover:bg-danger/20 hover:text-danger"
                title="Delete (Del)"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Transform controls */}
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => onUpdateProp({ flipX: !selected.flipX })}
              className={`flex items-center justify-center gap-1 rounded-md border py-1.5 text-[10px] font-medium transition ${
                selected.flipX
                  ? 'border-accent bg-accent-muted text-text-primary'
                  : 'border-border-subtle bg-bg-elevated text-text-secondary hover:text-text-primary'
              }`}
              title="Flip horizontally"
            >
              <FlipHorizontal2 className="h-3 w-3" /> Flip H
            </button>
            <button
              type="button"
              onClick={() => onUpdateProp({ flipY: !selected.flipY })}
              className={`flex items-center justify-center gap-1 rounded-md border py-1.5 text-[10px] font-medium transition ${
                selected.flipY
                  ? 'border-accent bg-accent-muted text-text-primary'
                  : 'border-border-subtle bg-bg-elevated text-text-secondary hover:text-text-primary'
              }`}
              title="Flip vertically"
            >
              <FlipVertical2 className="h-3 w-3" /> Flip V
            </button>
            <button
              type="button"
              onClick={onCenterSelected}
              className="rounded-md border border-border-subtle bg-bg-elevated py-1.5 text-[10px] font-medium text-text-secondary hover:text-text-primary"
              title="Center on canvas"
            >
              Center
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div>
              <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                <span>Scale</span>
                <span className="font-mono text-[10px] text-text-muted">
                  {Math.round(selected.scaleX * 100)}%
                </span>
              </label>
              <input
                type="range"
                min={0.1}
                max={3.5}
                step={0.05}
                value={selected.scaleX}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  onUpdateProp({ scaleX: v, scaleY: v })
                }}
                className="w-full"
              />
            </div>

            <div>
              <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                <span>Rotation</span>
                <span className="font-mono text-[10px] text-text-muted">
                  {Math.round(selected.angle)}°
                </span>
              </label>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={selected.angle}
                onChange={(e) => onUpdateProp({ angle: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            <div>
              <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                <span>Opacity</span>
                <span className="font-mono text-[10px] text-text-muted">
                  {Math.round(selected.opacity * 100)}%
                </span>
              </label>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={selected.opacity}
                onChange={(e) => onUpdateProp({ opacity: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          {/* Text Properties */}
          {selected.type === 'text' && (
            <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Typography
              </span>

              <textarea
                rows={2}
                value={selected.text ?? ''}
                onChange={(e) => onUpdateProp({ text: e.target.value })}
                className="w-full resize-none rounded-md border border-border-strong bg-bg-base px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
              />

              <select
                value={selected.fontFamily ?? FONT_OPTIONS[0].family}
                onChange={(e) => onUpdateProp({ fontFamily: e.target.value })}
                className="w-full rounded-md border border-border-strong bg-bg-base px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.label} value={f.family}>
                    {f.label} {f.note ? `(${f.note})` : ''}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProp({
                      fontWeight: selected.fontWeight === '700' || selected.fontWeight === '900' ? '400' : '700',
                    })
                  }
                  className={`flex h-7 w-7 items-center justify-center rounded border text-xs ${
                    selected.fontWeight === '700' || selected.fontWeight === '900'
                      ? 'border-accent bg-accent-muted text-text-primary'
                      : 'border-border-subtle bg-bg-elevated text-text-secondary'
                  }`}
                  title="Toggle Bold"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <div className="flex flex-1 rounded border border-border-subtle bg-bg-base p-0.5">
                  {(['left', 'center', 'right'] as const).map((align) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => onUpdateProp({ textAlign: align })}
                      className={`flex flex-1 items-center justify-center rounded py-1 ${
                        selected.textAlign === align
                          ? 'bg-bg-elevated text-text-primary'
                          : 'text-text-muted hover:text-text-primary'
                      }`}
                      title={`Align ${align}`}
                    >
                      {align === 'left' && <AlignLeft className="h-3 w-3" />}
                      {align === 'center' && <AlignCenter className="h-3 w-3" />}
                      {align === 'right' && <AlignRight className="h-3 w-3" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-1.5 rounded-md bg-bg-elevated px-2 py-1 text-[10px] text-text-secondary">
                  <input
                    type="color"
                    value={selected.fill || '#ffffff'}
                    onChange={(e) => onUpdateProp({ fill: e.target.value })}
                    className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  Fill
                </label>
                <label className="flex items-center gap-1.5 rounded-md bg-bg-elevated px-2 py-1 text-[10px] text-text-secondary">
                  <input
                    type="color"
                    value={selected.stroke || '#000000'}
                    onChange={(e) => onUpdateProp({ stroke: e.target.value })}
                    className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  Outline
                </label>
              </div>

              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Font Size</span>
                  <span className="font-mono text-[10px] text-text-muted">{selected.fontSize}px</span>
                </label>
                <input
                  type="range"
                  min={16}
                  max={180}
                  value={selected.fontSize ?? 72}
                  onChange={(e) => onUpdateProp({ fontSize: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Outline Thickness</span>
                  <span className="font-mono text-[10px] text-text-muted">{selected.strokeWidth ?? 0}px</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={selected.strokeWidth ?? 0}
                  onChange={(e) => onUpdateProp({ strokeWidth: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Letter Spacing</span>
                  <span className="font-mono text-[10px] text-text-muted">{selected.charSpacing ?? 0}</span>
                </label>
                <input
                  type="range"
                  min={-40}
                  max={240}
                  step={5}
                  value={selected.charSpacing ?? 0}
                  onChange={(e) => onUpdateProp({ charSpacing: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Drop Shadow Blur</span>
                  <span className="font-mono text-[10px] text-text-muted">{selected.shadowBlur ?? 0}</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={selected.shadowBlur ?? 0}
                  onChange={(e) =>
                    onUpdateProp({
                      shadowBlur: Number(e.target.value),
                      shadowColor: selected.shadowColor || '#000000',
                      shadowOffsetY: 3,
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}

          {/* Shape Color Properties */}
          {selected.type === 'shape' && (
            <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Shape Colors
              </span>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-1.5 rounded-md bg-bg-elevated px-2 py-1 text-[10px] text-text-secondary">
                  <input
                    type="color"
                    value={selected.fill || '#5865f2'}
                    onChange={(e) => onUpdateProp({ fill: e.target.value })}
                    className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  Fill
                </label>
                <label className="flex items-center gap-1.5 rounded-md bg-bg-elevated px-2 py-1 text-[10px] text-text-secondary">
                  <input
                    type="color"
                    value={selected.stroke || '#ffffff'}
                    onChange={(e) => onUpdateProp({ stroke: e.target.value })}
                    className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  Outline
                </label>
              </div>
              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Outline Width</span>
                  <span className="font-mono text-[10px] text-text-muted">{selected.strokeWidth ?? 0}px</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={selected.strokeWidth ?? 0}
                  onChange={(e) => onUpdateProp({ strokeWidth: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          )}

          {/* Image Filter Adjustments */}
          {selected.type === 'image' && (
            <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                  Image Adjustments
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProp({ brightness: 0, contrast: 0, saturation: 0, pixelate: 1 })
                  }
                  className="text-[10px] text-accent hover:underline"
                >
                  Reset
                </button>
              </div>
              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Brightness</span>
                  <span className="font-mono text-[10px] text-text-muted">
                    {Math.round((selected.brightness ?? 0) * 100)}
                  </span>
                </label>
                <input
                  type="range"
                  min={-0.6}
                  max={0.6}
                  step={0.05}
                  value={selected.brightness ?? 0}
                  onChange={(e) => onUpdateProp({ brightness: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Contrast</span>
                  <span className="font-mono text-[10px] text-text-muted">
                    {Math.round((selected.contrast ?? 0) * 100)}
                  </span>
                </label>
                <input
                  type="range"
                  min={-0.6}
                  max={0.8}
                  step={0.05}
                  value={selected.contrast ?? 0}
                  onChange={(e) => onUpdateProp({ contrast: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Saturation</span>
                  <span className="font-mono text-[10px] text-text-muted">
                    {Math.round((selected.saturation ?? 0) * 100)}
                  </span>
                </label>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={selected.saturation ?? 0}
                  onChange={(e) => onUpdateProp({ saturation: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="mb-0.5 flex justify-between text-[11px] text-text-secondary">
                  <span>Pixelate</span>
                  <span className="font-mono text-[10px] text-text-muted">
                    {selected.pixelate ?? 1}px
                  </span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={16}
                  step={1}
                  value={selected.pixelate ?? 1}
                  onChange={(e) => onUpdateProp({ pixelate: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border-subtle px-3 py-4 text-center text-[11px] text-text-muted">
          Click any layer on the canvas to edit its size, rotation, color, outline, or filters.
        </div>
      )}

      {/* Layer Stack */}
      <LayerPanel
        layers={layers}
        selectedId={selected?.id ?? null}
        onSelect={onSelectLayer}
        onToggleVisible={onToggleVisible}
        onToggleLock={onToggleLock}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onDuplicate={onDuplicateLayer}
        onDelete={onDeleteLayer}
      />
    </aside>
  )
}
