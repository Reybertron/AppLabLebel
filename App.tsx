
import React, { useState, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Upload, FileText, Plus, Printer, Trash2, AlertCircle, Microscope, RotateCw, Settings, Sliders, Check, Layout, Loader2 } from 'lucide-react';
import { Patient, LabelSettings } from './types';
import { extractPatientData } from './services/geminiService';
import ManualEntryModal from './components/ManualEntryModal';
import Label from './components/Label';

const App: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFileData, setLastFileData] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'preview'>('cards');
  const [printingPatient, setPrintingPatient] = useState<Patient | null>(null);

  // Configurações das Etiquetas
  const [settings, setSettings] = useState<LabelSettings>({
    width: 50,
    height: 30,
    numLabels: 4,
    fontSizeScale: 1.0,
    showLetter: true
  });

  const pairs = [
    ["A", "B"],
    ["A", "B"],
    ["D", "CT"],
    ["D", "__"]
  ];

  const processFile = useCallback(async (dataUrl: string) => {
    setIsLoading(true);
    setError(null);
    setLastFileData(dataUrl);

    try {
      const result = await extractPatientData(dataUrl);
      if (result.patients && result.patients.length > 0) {
        setPatients(prev => [...prev, ...result.patients.map(p => ({ ...p, source: 'pdf' as const }))]);
        setViewMode('preview');
      }
    } catch (apiErr: any) {
      setError(apiErr.message || "Erro ao ler o documento.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => processFile(e.target?.result as string);
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handlePrint = (patientToPrint?: Patient) => {
    if (patients.length === 0) return;

    setPrintingPatient(patientToPrint || null);
    setIsPrinting(true);

    // Pequeno delay para garantir que o DOM atualizou com o filtro
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
      setPrintingPatient(null);
    }, 500);
  };


  const removePatient = (index: number) => {
    setPatients(prev => prev.filter((_, i) => i !== index));
  };

  // Gerador dinâmico de estilo para impressão baseado nas configurações do usuário
  const dynamicPrintStyle = useMemo(() => (
    <style>
      {`
        @media print {
          @page {
            size: ${settings.width}mm ${settings.height}mm !important;
            margin: 0 !important;
          }
          html, body {
            width: ${settings.width}mm !important;
            height: ${settings.height}mm !important;
          }
          #print-area {
            width: ${settings.width}mm !important;
          }
          .label-container {
            width: ${settings.width}mm !important;
            height: ${settings.height}mm !important;
            page-break-after: always !important;
            break-after: page !important;
          }
        }
      `}
    </style>
  ), [settings]);

  const printAreaContent = (
    <div className="bg-white">
      {dynamicPrintStyle}
      {patients
        .filter(p => !printingPatient || p.id === printingPatient.id)
        .map((patient, pIdx) => (
          <React.Fragment key={`p-${pIdx}`}>
            {pairs.map((pair, pairIdx) => (
              <div key={`pair-${pairIdx}`} className="label-wrapper">
                <Label patient={patient} labelName={pair[0]} settings={settings} />
                <Label patient={patient} labelName={pair[1]} settings={settings} />
              </div>
            ))}
          </React.Fragment>
        ))}
    </div>
  );

  const printPortal = document.getElementById('print-area');

  return (
    <div className="min-h-screen flex flex-col font-sans bg-emerald-50/20 text-slate-900">
      <header className="bg-emerald-700 text-white py-4 px-4 shadow-xl sticky top-0 z-40 no-print">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-xl text-emerald-700 shadow-md">
              <Microscope className="w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-black tracking-tighter uppercase leading-none">LAB LABELS</h1>
              <p className="text-emerald-100 text-[9px] font-bold uppercase tracking-[0.2em] mt-1">SISTEMA MODULAR DE ETIQUETAS</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-3 rounded-xl transition-all ${showSettings ? 'bg-white text-emerald-700 shadow-inner' : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-md'}`}
              title="Configurações de Layout"
            >
              <Settings className="w-5 h-5" />
            </button>
            <label className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 px-4 py-3 rounded-xl cursor-pointer transition-all shadow-md font-bold text-xs border border-emerald-500/50">
              <Upload className="w-4 h-4" />
              <span className="hidden md:inline">CARREGAR MAPA</span>
              <input type="file" accept="image/*,application/pdf" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-white text-emerald-700 hover:bg-emerald-50 px-4 py-3 rounded-xl transition-all shadow-md font-bold text-xs"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden md:inline">MANUAL</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-6xl mx-auto w-full p-4 md:p-8 no-print">
        {showSettings && (
          <div className="bg-white p-6 rounded-3xl shadow-xl border-2 border-emerald-100 mb-8 animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
              <Sliders className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Personalizar Formato</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <label className="block">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Largura (mm): {settings.width}</span>
                  <input
                    type="range" min="30" max="100" step="1"
                    value={settings.width}
                    onChange={(e) => setSettings({ ...settings, width: parseInt(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Altura (mm): {settings.height}</span>
                  <input
                    type="range" min="20" max="80" step="1"
                    value={settings.height}
                    onChange={(e) => setSettings({ ...settings, height: parseInt(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </label>
              </div>
              <div className="space-y-4">
                <label className="block">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Etiquetas por Paciente: {settings.numLabels}</span>
                  <input
                    type="number" min="1" max="12"
                    value={settings.numLabels}
                    onChange={(e) => setSettings({ ...settings, numLabels: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Tamanho do Texto: {(settings.fontSizeScale * 100).toFixed(0)}%</span>
                  <input
                    type="range" min="0.5" max="2.0" step="0.1"
                    value={settings.fontSizeScale}
                    onChange={(e) => setSettings({ ...settings, fontSizeScale: parseFloat(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </label>
              </div>
              <div className="flex flex-col justify-center gap-4">
                <button
                  onClick={() => setSettings({ ...settings, showLetter: !settings.showLetter })}
                  className={`flex items-center justify-between px-6 py-4 rounded-2xl border-2 transition-all font-bold uppercase text-xs ${settings.showLetter ? 'bg-emerald-50 border-emerald-600 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                >
                  <span>Identificador (A, B, C...)</span>
                  {settings.showLetter ? <Check className="w-5 h-5" /> : <Layout className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs hover:bg-slate-800 transition-all"
                >
                  Salvar e Fechar
                </button>
              </div>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 text-emerald-700">
            <Loader2 className="w-16 h-16 animate-spin mb-4 opacity-40" />
            <h2 className="text-2xl font-black uppercase tracking-tighter animate-pulse">Processando...</h2>
          </div>
        )}

        {error && !isLoading && (
          <div className="bg-white border-l-8 border-red-500 p-6 mb-8 rounded-2xl shadow-lg">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-red-700 font-black text-lg mb-2 uppercase">Erro</h3>
                <div className="text-red-600 font-medium whitespace-pre-line leading-relaxed">
                  {error.split('\n').map((line, idx) => {
                    // Detectar e tornar links clicáveis
                    const urlMatch = line.match(/(https?:\/\/[^\s]+)/);
                    if (urlMatch) {
                      const parts = line.split(urlMatch[0]);
                      return (
                        <div key={idx} className="mb-1">
                          {parts[0]}
                          <a
                            href={urlMatch[0]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-600 hover:text-emerald-700 underline font-bold"
                          >
                            {urlMatch[0]}
                          </a>
                          {parts[1]}
                        </div>
                      );
                    }
                    return <div key={idx} className={line.trim() === '' ? 'h-2' : 'mb-1'}>{line}</div>;
                  })}
                </div>
                <button
                  onClick={() => setError(null)}
                  className="mt-4 text-slate-400 font-bold text-xs uppercase hover:text-slate-600 transition-colors px-4 py-2 bg-slate-50 rounded-lg"
                >
                  ✕ Dispensar
                </button>
              </div>
            </div>
          </div>
        )}

        {!isLoading && patients.length === 0 && !error && (
          <div className="text-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-emerald-100 shadow-inner">
            <div className="bg-emerald-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="w-10 h-10 text-emerald-200" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Pronto para começar?</h2>
            <p className="text-slate-400 mt-2 max-w-xs mx-auto font-medium">Carregue um PDF ou adicione manualmente seus pacientes.</p>
          </div>
        )}

        {patients.length > 0 && !isLoading && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col lg:flex-row items-center justify-between bg-white p-5 rounded-2xl shadow-sm border border-emerald-50 gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-emerald-600 text-white w-12 h-12 flex items-center justify-center rounded-xl font-black text-xl shadow-lg shadow-emerald-100">
                  {patients.length}
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-800 uppercase leading-none">Pacientes na Fila</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <button onClick={() => setViewMode('cards')} className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${viewMode === 'cards' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>Lista</button>
                    <button onClick={() => setViewMode('preview')} className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${viewMode === 'preview' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>Prévia</button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full lg:w-auto">
                <button onClick={() => { if (confirm("Limpar?")) setPatients([]) }} className="p-3 text-slate-300 hover:text-red-500 transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handlePrint()}
                  disabled={isPrinting}
                  className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-4 rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-100 font-black transition-all active:scale-95 text-sm uppercase disabled:opacity-50"
                >
                  <Printer className="w-5 h-5" />
                  {isPrinting ? 'IMPRIMINDO...' : 'IMPRIMIR TUDO'}
                </button>
              </div>
            </div>

            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {patients.map((p, idx) => (
                  <div key={`${p.id}-${idx}`} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative group hover:border-emerald-200 transition-all flex flex-col justify-between overflow-hidden">
                    <div className="absolute top-4 right-4 flex gap-2">
                      <button
                        onClick={() => handlePrint(p)}
                        className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                        title="Imprimir Etiquetas do Paciente"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removePatient(idx)}
                        className="p-2 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Remover"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pr-12">
                      <h3 className="font-black text-slate-800 uppercase text-lg leading-tight mb-2 truncate">{p.name}</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">CÓD:</span>
                        <span className="text-emerald-600 font-black text-xl">{p.id}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-slate-200/40 p-10 rounded-[2.5rem] border border-slate-200 flex flex-wrap gap-8 justify-center overflow-auto max-h-[700px] shadow-inner scrollbar-hide">
                {patients.map((patient, pIdx) => (
                  <div key={`preview-${pIdx}`} className="bg-white p-6 rounded-3xl border border-white flex flex-col gap-4 shadow-xl">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2 mb-2">
                      <span className="text-[11px] font-black text-emerald-600 uppercase">{settings.numLabels} Etiquetas</span>
                      <span className="text-[11px] font-bold text-slate-300">#{pIdx + 1}</span>
                    </div>
                    <div className="flex flex-col gap-0 border border-slate-100 rounded-lg overflow-hidden shadow-sm">
                      {pairs.map((pair, pairIdx) => (
                        <div key={pairIdx} className="flex flex-col border-b last:border-b-0 border-slate-200">
                          <Label patient={patient} labelName={pair[0]} settings={settings} />
                          <Label patient={patient} labelName={pair[1]} settings={settings} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <ManualEntryModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={(p) => { setPatients([...patients, p]); setViewMode('preview'); }} />

      {printPortal && createPortal(printAreaContent, printPortal)}

      <footer className="py-8 text-center text-slate-300 no-print mt-auto">
        <p className="font-black uppercase tracking-[0.3em] text-[9px] opacity-40">LabLabels Pro • v5.0 Modulável</p>
      </footer>
    </div>
  );
};

export default App;
