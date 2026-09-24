'use client';

import React, { useState } from 'react';
import { Screen, Category, DisplayMode } from '@/lib/types';
import {
  Tv,
  CheckCircle2,
  LayoutGrid,
  ImageIcon,
  Film,
  Play,
  QrCode,
  Type,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  X,
  Smartphone,
  Copy,
  Check,
} from 'lucide-react';

interface TvSetupWizardProps {
  open: boolean;
  onClose: () => void;
  screen: Screen | null;
  tenantSlug: string;
  categories: Category[];
  onUpdateScreen: (fields: Partial<Screen>) => Promise<void>;
}

export function TvSetupWizard({
  open,
  onClose,
  screen,
  tenantSlug,
  categories,
  onUpdateScreen,
}: TvSetupWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Estados locales del paso 2 y 3 para guardar al finalizar
  const [selectedMode, setSelectedMode] = useState<DisplayMode>(screen?.displayMode || 'super');
  const [selectedCategory, setSelectedCategory] = useState<string>(screen?.assignedCategoryId || '__all__');
  const [qrEnabled, setQrEnabled] = useState<boolean>(screen?.qrEnabled ?? true);
  const [tickerEnabled, setTickerEnabled] = useState<boolean>(screen?.tickerEnabled ?? false);
  const [tickerText, setTickerText] = useState<string>(screen?.tickerText || '');

  if (!open || !screen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(screen.pairingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveAndFinish = async () => {
    setSaving(true);
    try {
      await onUpdateScreen({
        displayMode: selectedMode,
        assignedCategoryId: selectedCategory,
        qrEnabled,
        tickerEnabled,
        tickerText: tickerEnabled ? tickerText : screen.tickerText,
      });
      onClose();
    } catch (err) {
      console.error('Error al guardar configuración:', err);
    } finally {
      setSaving(false);
    }
  };

  const stepsList = [
    { num: 1, title: 'Conexión' },
    { num: 2, title: 'Plantilla Visual' },
    { num: 3, title: 'Detalles Finales' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 overflow-hidden flex flex-col max-h-[92vh]">
        {/* ENCABEZADO DEL WIZARD */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                Asistente de Configuración TV
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400">
                  {screen.screenName}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Configura tu pantalla en 3 pasos sencillos
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-400 dark:hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEPPER VISUAL */}
        <div className="flex items-center justify-between px-2">
          {stepsList.map((s, idx) => (
            <React.Fragment key={s.num}>
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-colors ${
                    step === s.num
                      ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/30'
                      : step > s.num
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500'
                  }`}
                >
                  {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
                </div>
                <span
                  className={`text-xs font-bold ${
                    step === s.num
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-400 dark:text-zinc-500'
                  }`}
                >
                  {s.title}
                </span>
              </div>
              {idx < stepsList.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-3 transition-colors ${
                    step > idx + 1 ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-zinc-800'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* CONTENIDO DE CADA PASO */}
        <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-4">
          {/* ── PASO 1: CONEXIÓN DE LA TV ── */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800/80 text-center space-y-3">
                <span className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider block">
                  Código de Vinculación de esta TV
                </span>
                <div className="inline-flex items-center gap-3 bg-white dark:bg-zinc-900 px-5 py-2.5 rounded-2xl border-2 border-amber-500/40 shadow-inner">
                  <span className="text-2xl font-mono font-black tracking-widest text-amber-500">
                    {screen.pairingCode}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition"
                    title="Copiar código"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center justify-center gap-2 pt-1">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      screen.isPaired
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        screen.isPaired ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                      }`}
                    />
                    {screen.isPaired ? 'Smart TV Conectada y Transmitiendo' : 'Esperando Conexión de la TV'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 space-y-2">
                <h4 className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> ¿Cómo conectar tu Smart TV en el local?
                </h4>
                <ol className="text-xs text-slate-600 dark:text-zinc-400 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>Abre el navegador web en tu Smart TV o TV Box.</li>
                  <li>Entra a la dirección: <strong className="text-slate-900 dark:text-white font-mono">{typeof window !== 'undefined' ? window.location.origin : ''}/tv/{tenantSlug}</strong></li>
                  <li>Ingresa el código <strong className="text-amber-600 dark:text-amber-400 font-mono">{screen.pairingCode}</strong> cuando la pantalla te lo solicite.</li>
                </ol>
              </div>

              <div className="text-center pt-1">
                <a
                  href={`/tv/${tenantSlug}?preview=${screen.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Probar vista en vivo de esta TV en otra pestaña
                </a>
              </div>
            </div>
          )}

          {/* ── PASO 2: SELECCIÓN DE PLANTILLA VISUAL ── */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                Selecciona cómo quieres que tus clientes vean el contenido en esta pantalla:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Opción 1: Menú Digital Super */}
                <button
                  type="button"
                  onClick={() => setSelectedMode('super')}
                  className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                    selectedMode === 'super'
                      ? 'bg-amber-500/15 border-amber-500 text-slate-900 dark:text-white shadow-sm ring-1 ring-amber-500/30'
                      : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
                        <LayoutGrid className="w-4 h-4" />
                      </div>
                      {selectedMode === 'super' && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                    </div>
                    <p className="text-xs font-black">1. Catálogo Dinámico (Super)</p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      Muestra tus platillos y productos en cuadrícula con fotos, precios y etiquetas destacadas.
                    </p>
                  </div>
                </button>

                {/* Opción 2: Banners Publicitarios */}
                <button
                  type="button"
                  onClick={() => setSelectedMode('banners')}
                  className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                    selectedMode === 'banners'
                      ? 'bg-amber-500/15 border-amber-500 text-slate-900 dark:text-white shadow-sm ring-1 ring-amber-500/30'
                      : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-500 flex items-center justify-center">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      {selectedMode === 'banners' && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                    </div>
                    <p className="text-xs font-black">2. Cartelera de Banners</p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      Rotación continua de imágenes y promociones a pantalla completa en alta definición.
                    </p>
                  </div>
                </button>

                {/* Opción 3: Cadena (Video + Menú) */}
                <button
                  type="button"
                  onClick={() => setSelectedMode('cadena')}
                  className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                    selectedMode === 'cadena'
                      ? 'bg-amber-500/15 border-amber-500 text-slate-900 dark:text-white shadow-sm ring-1 ring-amber-500/30'
                      : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-500 flex items-center justify-center">
                        <Film className="w-4 h-4" />
                      </div>
                      {selectedMode === 'cadena' && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                    </div>
                    <p className="text-xs font-black">3. Cadena (Video + Menú)</p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      Pantalla dividida: 50% Video en bucle (máx 1 min) + 50% Menú en vivo.
                    </p>
                  </div>
                </button>

                {/* Opción 4: Reproductor Streaming */}
                <button
                  type="button"
                  onClick={() => setSelectedMode('reproductor')}
                  className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                    selectedMode === 'reproductor'
                      ? 'bg-amber-500/15 border-amber-500 text-slate-900 dark:text-white shadow-sm ring-1 ring-amber-500/30'
                      : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center">
                        <Play className="w-4 h-4" />
                      </div>
                      {selectedMode === 'reproductor' && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                    </div>
                    <p className="text-xs font-black">4. Reproductor en Vivo (PIP)</p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      Transmisión continua de YouTube o video con ventana flotante Picture-in-Picture.
                    </p>
                  </div>
                </button>
              </div>

              {/* Categoría a mostrar si eligió menú */}
              {selectedMode !== 'banners' && (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800/80 space-y-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-zinc-200 block">
                    ¿Qué productos debe mostrar esta TV?
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="__all__">Todo el Catálogo Completo</option>
                    <option value="__featured__">Solo Platillos Destacados</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        Solo categoría: {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* ── PASO 3: DETALLES FINALES ── */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                Personaliza los elementos interactivos que acompañan tu contenido:
              </p>

              {/* Opción QR */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white">
                      Código QR Flotante para Celulares
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Tus clientes escanean con la cámara y abren el menú interactivo en su mesa
                    </p>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={qrEnabled}
                  onChange={(e) => setQrEnabled(e.target.checked)}
                  className="w-5 h-5 accent-amber-500 rounded-lg cursor-pointer shrink-0"
                />
              </div>

              {/* Opción Ticker */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800/80 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Type className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-900 dark:text-white">
                        Cintillo de Noticias / Avisos (Ticker Inferior)
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                        Texto con marquesina en movimiento al pie de la pantalla
                      </p>
                    </div>
                  </div>

                  <input
                    type="checkbox"
                    checked={tickerEnabled}
                    onChange={(e) => setTickerEnabled(e.target.checked)}
                    className="w-5 h-5 accent-amber-500 rounded-lg cursor-pointer shrink-0"
                  />
                </div>

                {tickerEnabled && (
                  <div className="pt-2">
                    <input
                      type="text"
                      value={tickerText}
                      onChange={(e) => setTickerText(e.target.value)}
                      placeholder="Ej. ¡Hoy 2x1 en postres! • WiFi: MiLocal / Clave: 1234 • Pide tu cuenta al mesero"
                      className="w-full bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              {/* Resumen final */}
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs space-y-1">
                <p className="font-black flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Todo listo para transmitir
                </p>
                <p className="text-[11px] opacity-90 leading-relaxed">
                  Al hacer clic en &quot;Guardar y Transmitir&quot;, los cambios se sincronizarán en tiempo real en tu Smart TV en menos de 5 segundos.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* PIE CON BOTONES DE NAVEGACIÓN */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-zinc-800/80">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 font-bold text-xs transition flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 2 | 3)}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-md shadow-amber-500/20 transition flex items-center gap-1.5 active:scale-95"
            >
              Siguiente <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveAndFinish}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-lg shadow-emerald-600/25 transition flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
            >
              {saving ? 'Guardando cambios...' : 'Guardar y Transmitir ✓'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
