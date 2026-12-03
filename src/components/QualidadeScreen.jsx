import React, { useState, useEffect, useRef, useId } from 'react';
import {
  ShieldCheck,
  ClipboardCheck,
  AlertTriangle,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Filter,
  Eye,
  Pencil,
  Trash2,
  Printer,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  Award,
  Factory,
  Boxes,
  RefreshCw,
  BookOpen,
  ArrowRight,
  CheckSquare,
  AlertOctagon
} from 'lucide-react';
import logoGolfier from '../assets/logo_original_transparent.png';

const DOC_CATEGORIAS = [
  'Manual da Qualidade (MQ)',
  'Procedimento Operacional (POP)',
  'Instrução de Trabalho (IT)',
  'Certificação ANAC / RBAC',
  'Laudo / Certificado de Lote',
  'Registro / Formulário (FOR)'
];

const DOC_STATUS_LIST = [
  { id: 'Vigente', color: '#34d399', bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.45)' },
  { id: 'Em Revisão', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.45)' },
  { id: 'Aguardando Aprovação', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.14)', border: 'rgba(59, 130, 246, 0.45)' },
  { id: 'Obsoleto', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.14)', border: 'rgba(148, 163, 184, 0.35)' }
];

const RNC_STATUS_LIST = [
  { id: 'Aberta', color: '#f87171', bg: 'rgba(239, 68, 68, 0.14)', border: 'rgba(239, 68, 68, 0.45)' },
  { id: 'Em Análise', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.45)' },
  { id: 'Plano de Ação', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.14)', border: 'rgba(59, 130, 246, 0.45)' },
  { id: 'Verificação de Eficácia', color: '#c084fc', bg: 'rgba(168, 85, 247, 0.14)', border: 'rgba(168, 85, 247, 0.45)' },
  { id: 'Encerrada', color: '#34d399', bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.45)' }
];

const RNC_SEVERIDADES = [
  { id: 'Crítica', color: '#f87171', bg: 'rgba(239, 68, 68, 0.18)', border: 'rgba(239, 68, 68, 0.5)' },
  { id: 'Maior', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.18)', border: 'rgba(245, 158, 11, 0.5)' },
  { id: 'Menor', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.18)', border: 'rgba(59, 130, 246, 0.45)' }
];

const RNC_ORIGENS = [
  'Produção / Chão de Fábrica',
  'Recebimento de Lote / Fornecedor',
  'Inspeção Final ANAC',
  'Auditoria Interna SGQ',
  'Reclamação / Pós-Venda Cliente'
];

const INSPECAO_TIPOS = [
  'Inspeção de Recebimento de Matéria-Prima',
  'Inspeção de Processo (Corte & Costura)',
  'Teste de Queimador & Válvulas',
  'Teste de Inflação & Liberação Final ANAC'
];

const INSPECAO_RESULTADOS = [
  { id: 'Em Inspeção', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.15)', border: 'rgba(59, 130, 246, 0.45)' },
  { id: 'Aprovado', color: '#34d399', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.45)' },
  { id: 'Aprovado com Ressalva', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.45)' },
  { id: 'Reprovado', color: '#f87171', bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.45)' }
];

const CHECKLIST_TEMPLATES = {
  'Inspeção de Recebimento de Matéria-Prima': [
    { item: 'Certificado de qualidade do fornecedor anexado ao lote', status: 'Pendente' },
    { item: 'Teste de porosidade / permeabilidade do tecido dentro da tolerância', status: 'Pendente' },
    { item: 'Integridade visual, gramatura e cor conforme especificação BOM', status: 'Pendente' },
    { item: 'Identificação e rastreabilidade do número de lote validadas', status: 'Pendente' }
  ],
  'Inspeção de Processo (Corte & Costura)': [
    { item: 'Gabarito de corte dos gomos conferido (tolerância ±2mm)', status: 'Pendente' },
    { item: 'Costura dupla francesa com tensão de linha calibrada', status: 'Pendente' },
    { item: 'Costura da boca em Nomex anti-chama sem falhas ou desfiamentos', status: 'Pendente' },
    { item: 'Fixação das fitas verticais de carga e cabos Kevlar verificada', status: 'Pendente' }
  ],
  'Teste de Queimador & Válvulas': [
    { item: 'Teste hidrostático das mangueiras e conexões de GLP (sem vazamentos)', status: 'Pendente' },
    { item: 'Pressão e estabilidade de chama piloto e queimador principal duplo', status: 'Pendente' },
    { item: 'Acionamento suave da válvula de desinsuflação (parachute)', status: 'Pendente' },
    { item: 'Torque dos parafusos da estrutura inox e suporte do cesto conferidos', status: 'Pendente' }
  ],
  'Teste de Inflação & Liberação Final ANAC': [
    { item: 'Teste de inflação fria e quente concluído sem deformações no envelope', status: 'Pendente' },
    { item: 'Conferência da placa de identificação metálica e matrícula ANAC', status: 'Pendente' },
    { item: 'Manual de Voo (AFM) e Caderneta de Manutenção emitidos', status: 'Pendente' },
    { item: 'Rastreabilidade completa de lotes da OP registrada no dossiê', status: 'Pendente' }
  ]
};

const DEFAULT_INSPECAO_FORM = () => ({
  codigoInspecao: `INSP-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
  tipo: 'Inspeção de Processo (Corte & Costura)',
  codigoOP: '',
  cliente: '',
  modelo: '',
  loteReferencia: '',
  inspetor: 'Eng. Juliana Ferreira (CQ ANAC)',
  resultado: 'Em Inspeção',
  observacoes: '',
  checklist: CHECKLIST_TEMPLATES['Inspeção de Processo (Corte & Costura)'].map((c) => ({ ...c }))
});

const DEFAULT_RNC_FORM = () => ({
  codigoRNC: `RNC-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
  titulo: '',
  origem: 'Produção / Chão de Fábrica',
  severidade: 'Maior',
  codigoOP: '',
  loteAfetado: '',
  descricao: '',
  causaRaiz: '',
  acaoContencao: '',
  acaoCorretiva: '',
  responsavel: 'Eng. Juliana Ferreira',
  prazo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: 'Aberta'
});

const DEFAULT_DOC_FORM = () => ({
  codigo: `POP-SGQ-${String(Math.floor(Math.random() * 90) + 10)}`,
  titulo: '',
  categoria: 'Procedimento Operacional (POP)',
  revisao: 'Rev. 01',
  normaReferencia: 'ISO 9001:2015 • RBAC 31 (ANAC)',
  responsavel: 'Eng. Juliana Ferreira',
  aprovador: 'Angelo Dallagnol (Diretor Técnico)',
  dataEmissao: new Date().toLocaleDateString('pt-BR'),
  dataValidade: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: 'Vigente',
  opVinculada: '',
  loteVinculado: '',
  resumoEscopo: '',
  conteudoDocumento:
    '1. OBJETIVO\nEstabelecer os critérios técnicos de controle da qualidade aplicáveis ao processo produtivo de balões de ar quente Golfier Balloons.\n\n2. RESPONSABILIDADES\nEquipe de Engenharia, Produção e Controle da Qualidade (CQ).\n\n3. PROCEDIMENTO E CRITÉRIOS DE ACEITAÇÃO\n- Verificar rastreabilidade de todos os lotes antes do início da operação;\n- Registrar evidências de inspeção no ERP Golfier;\n- Em caso de desvio, segregar o material e abrir RNC imediatamente.'
});

function getMeta(list, id) {
  return list.find((item) => item.id === id) || list[0];
}

function getTodayPtBr() {
  return new Date().toLocaleDateString('pt-BR');
}

function bumpRevision(revText = 'Rev. 01') {
  const match = String(revText).match(/(\d+)/);
  if (!match) return 'Rev. 02';
  const next = String(Number(match[1]) + 1).padStart(2, '0');
  return revText.replace(match[1], next);
}

function NativeQualityDialog({ open, onClose, labelledBy, className = '', children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupFallback = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (cleanupFallback) cleanupFallback();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={labelledBy}
      className={`erp-dialog ${className}`}
    >
      {open ? children : null}
    </dialog>
  );
}

export default function QualidadeScreen({
  inspecoes = [],
  rncs = [],
  documentos = [],
  ordensProducao = [],
  itensEstoque = [],
  onSaveInspecao,
  onDeleteInspecao,
  onSaveRNC,
  onDeleteRNC,
  onSaveDocumento,
  onDeleteDocumento
}) {
  const baseId = useId();
  const [subTab, setSubTab] = useState('sgq'); // 'sgq' | 'inspecoes' | 'rnc' | 'documentos'
  const tabRefs = useRef({});

  // Filters
  const [buscaInspecao, setBuscaInspecao] = useState('');
  const [filtroResultadoInsp, setFiltroResultadoInsp] = useState('todos');

  const [buscaRnc, setBuscaRnc] = useState('');
  const [filtroStatusRnc, setFiltroStatusRnc] = useState('todos');
  const [filtroSevRnc, setFiltroSevRnc] = useState('todos');

  const [buscaDoc, setBuscaDoc] = useState('');
  const [filtroCatDoc, setFiltroCatDoc] = useState('todos');
  const [filtroStatusDoc, setFiltroStatusDoc] = useState('todos');

  // Modals
  const [modalInspAberto, setModalInspAberto] = useState(false);
  const [inspEditandoId, setInspEditandoId] = useState(null);
  const [inspForm, setInspForm] = useState(DEFAULT_INSPECAO_FORM);
  const [inspVisualizandoId, setInspVisualizandoId] = useState(null);
  const inspVisualizando = inspecoes.find((i) => i.id === inspVisualizandoId) || null;

  const [modalRncAberto, setModalRncAberto] = useState(false);
  const [rncEditandoId, setRncEditandoId] = useState(null);
  const [rncForm, setRncForm] = useState(DEFAULT_RNC_FORM);

  const [modalDocAberto, setModalDocAberto] = useState(false);
  const [docEditandoId, setDocEditandoId] = useState(null);
  const [docForm, setDocForm] = useState(DEFAULT_DOC_FORM);
  const [docVisualizandoId, setDocVisualizandoId] = useState(null);
  const docVisualizando = documentos.find((d) => d.id === docVisualizandoId) || null;

  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (type, text) => setFeedback({ type, text });

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 5500);
    return () => clearTimeout(t);
  }, [feedback]);

  // Derived SGQ metrics
  const inspecoesConcluidas = inspecoes.filter((i) => i.resultado !== 'Em Inspeção');
  const inspecoesAprovadas = inspecoes.filter(
    (i) => i.resultado === 'Aprovado' || i.resultado === 'Aprovado com Ressalva'
  );
  const taxaConformidade =
    inspecoesConcluidas.length > 0
      ? Math.round((inspecoesAprovadas.length / inspecoesConcluidas.length) * 100)
      : 100;

  const rncsAbertas = rncs.filter((r) => r.status !== 'Encerrada');
  const rncsCriticasAbertas = rncsAbertas.filter((r) => r.severidade === 'Crítica');
  const rncsEncerradas = rncs.filter((r) => r.status === 'Encerrada');

  const docsVigentes = documentos.filter((d) => d.status === 'Vigente');
  const docsEmRevisao = documentos.filter(
    (d) => d.status === 'Em Revisão' || d.status === 'Aguardando Aprovação'
  );

  const opsComInspecao = new Set(inspecoes.map((i) => i.codigoOP).filter(Boolean));
  const coberturaOPsPct =
    ordensProducao.length > 0
      ? Math.min(100, Math.round((opsComInspecao.size / ordensProducao.length) * 100))
      : 100;

  const totalLotesAtivos = itensEstoque.reduce((acc, item) => acc + (item.lotes?.length || 0), 0);

  const taxaFechamentoRnc =
    rncs.length > 0 ? Math.round((rncsEncerradas.length / rncs.length) * 100) : 100;

  const vigenciaDocPct =
    documentos.length > 0 ? Math.round((docsVigentes.length / documentos.length) * 100) : 100;

  // Filters
  const inspecoesFiltradas = inspecoes.filter((insp) => {
    const q = buscaInspecao.trim().toLowerCase();
    const matchQ =
      !q ||
      (insp.codigoInspecao || '').toLowerCase().includes(q) ||
      (insp.codigoOP || '').toLowerCase().includes(q) ||
      (insp.cliente || '').toLowerCase().includes(q) ||
      (insp.tipo || '').toLowerCase().includes(q) ||
      (insp.loteReferencia || '').toLowerCase().includes(q);
    const matchRes = filtroResultadoInsp === 'todos' || insp.resultado === filtroResultadoInsp;
    return matchQ && matchRes;
  });

  const rncsFiltradas = rncs.filter((rnc) => {
    const q = buscaRnc.trim().toLowerCase();
    const matchQ =
      !q ||
      (rnc.codigoRNC || '').toLowerCase().includes(q) ||
      (rnc.titulo || '').toLowerCase().includes(q) ||
      (rnc.codigoOP || '').toLowerCase().includes(q) ||
      (rnc.loteAfetado || '').toLowerCase().includes(q) ||
      (rnc.responsavel || '').toLowerCase().includes(q);
    const matchStatus = filtroStatusRnc === 'todos' || rnc.status === filtroStatusRnc;
    const matchSev = filtroSevRnc === 'todos' || rnc.severidade === filtroSevRnc;
    return matchQ && matchStatus && matchSev;
  });

  const docsFiltrados = documentos.filter((docItem) => {
    const q = buscaDoc.trim().toLowerCase();
    const matchQ =
      !q ||
      (docItem.codigo || '').toLowerCase().includes(q) ||
      (docItem.titulo || '').toLowerCase().includes(q) ||
      (docItem.normaReferencia || '').toLowerCase().includes(q) ||
      (docItem.resumoEscopo || '').toLowerCase().includes(q);
    const matchCat = filtroCatDoc === 'todos' || docItem.categoria === filtroCatDoc;
    const matchStatus = filtroStatusDoc === 'todos' || docItem.status === filtroStatusDoc;
    return matchQ && matchCat && matchStatus;
  });

  // Sub-tabs config
  const subTabs = [
    { id: 'sgq', label: 'Painel SGQ (ISO / ANAC)', icon: ShieldCheck, count: `${taxaConformidade}%` },
    { id: 'inspecoes', label: 'Inspeções & Laudos', icon: ClipboardCheck, count: inspecoes.length },
    { id: 'rnc', label: 'RNC & CAPA', icon: AlertTriangle, count: rncsAbertas.length },
    { id: 'documentos', label: 'Documentações Controladas', icon: FolderOpen, count: documentos.length }
  ];

  const handleTabKeyDown = (e, currentIdx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % subTabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + subTabs.length) % subTabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = subTabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextId = subTabs[nextIdx].id;
      setSubTab(nextId);
      tabRefs.current[nextId]?.focus();
    }
  };

  // --- INSPECAO HANDLERS ---
  const abrirNovaInspecao = (opPreSelecionada = null) => {
    setInspEditandoId(null);
    const base = DEFAULT_INSPECAO_FORM();
    if (opPreSelecionada) {
      base.codigoOP = opPreSelecionada.codigoOP || '';
      base.cliente = opPreSelecionada.cliente || '';
      base.modelo = opPreSelecionada.modelo || '';
    }
    setInspForm(base);
    setModalInspAberto(true);
  };

  const abrirEditarInspecao = (insp) => {
    setInspEditandoId(insp.id);
    setInspForm({
      codigoInspecao: insp.codigoInspecao || '',
      tipo: insp.tipo || INSPECAO_TIPOS[0],
      codigoOP: insp.codigoOP || '',
      cliente: insp.cliente || '',
      modelo: insp.modelo || '',
      loteReferencia: insp.loteReferencia || '',
      inspetor: insp.inspetor || '',
      resultado: insp.resultado || 'Em Inspeção',
      observacoes: insp.observacoes || '',
      checklist: (insp.checklist || []).map((c) => ({ ...c }))
    });
    setModalInspAberto(true);
  };

  const handleSelectOPInInspecao = (codigoOP) => {
    const op = ordensProducao.find((o) => o.codigoOP === codigoOP);
    setInspForm((prev) => ({
      ...prev,
      codigoOP,
      cliente: op ? op.cliente : prev.cliente,
      modelo: op ? op.modelo : prev.modelo
    }));
  };

  const handleChangeTipoInspecao = (novoTipo) => {
    setInspForm((prev) => ({
      ...prev,
      tipo: novoTipo,
      checklist: !inspEditandoId && CHECKLIST_TEMPLATES[novoTipo]
        ? CHECKLIST_TEMPLATES[novoTipo].map((c) => ({ ...c }))
        : prev.checklist
    }));
  };

  const handleSubmitInspecao = async (e) => {
    e.preventDefault();
    if (!inspForm.codigoInspecao.trim()) return;
    setSalvando(true);
    try {
      await onSaveInspecao(
        {
          codigoInspecao: inspForm.codigoInspecao.trim(),
          tipo: inspForm.tipo,
          codigoOP: inspForm.codigoOP.trim(),
          cliente: inspForm.cliente.trim(),
          modelo: inspForm.modelo.trim(),
          loteReferencia: inspForm.loteReferencia.trim(),
          inspetor: inspForm.inspetor.trim(),
          resultado: inspForm.resultado,
          observacoes: inspForm.observacoes.trim(),
          checklist: inspForm.checklist
        },
        inspEditandoId
      );
      setModalInspAberto(false);
      showFeedback(
        'success',
        inspEditandoId
          ? `Inspeção ${inspForm.codigoInspecao} atualizada.`
          : `Inspeção ${inspForm.codigoInspecao} registrada no SGQ.`
      );
    } catch (err) {
      console.error('Erro ao salvar inspeção:', err);
      showFeedback('error', 'Erro ao salvar inspeção no Firestore.');
    } finally {
      setSalvando(false);
    }
  };

  const handleToggleChecklistItemLive = async (insp, idx, nextStatus) => {
    const updatedChecklist = (insp.checklist || []).map((c, i) =>
      i === idx ? { ...c, status: nextStatus } : c
    );
    const hasReprovado = updatedChecklist.some((c) => c.status === 'Não Conforme');
    const allConforme = updatedChecklist.length > 0 && updatedChecklist.every((c) => c.status === 'Conforme');
    const nextResultado = hasReprovado ? 'Reprovado' : allConforme ? 'Aprovado' : 'Em Inspeção';

    try {
      await onSaveInspecao(
        {
          checklist: updatedChecklist,
          resultado: nextResultado
        },
        insp.id
      );
    } catch (err) {
      console.error('Erro ao atualizar checklist:', err);
      showFeedback('error', 'Erro ao atualizar item do checklist.');
    }
  };

  const handleExcluirInspecao = async (insp) => {
    if (!window.confirm(`Excluir a inspeção ${insp.codigoInspecao}?`)) return;
    try {
      await onDeleteInspecao(insp.id);
      showFeedback('info', `Inspeção ${insp.codigoInspecao} removida.`);
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Erro ao excluir inspeção.');
    }
  };

  // --- RNC / CAPA HANDLERS ---
  const abrirNovaRNC = (prefill = null) => {
    setRncEditandoId(null);
    const base = DEFAULT_RNC_FORM();
    if (prefill) {
      base.codigoOP = prefill.codigoOP || '';
      base.loteAfetado = prefill.loteReferencia || '';
      base.titulo = prefill.titulo || '';
      base.descricao = prefill.descricao || '';
    }
    setRncForm(base);
    setModalRncAberto(true);
  };

  const abrirEditarRNC = (rnc) => {
    setRncEditandoId(rnc.id);
    setRncForm({
      codigoRNC: rnc.codigoRNC || '',
      titulo: rnc.titulo || '',
      origem: rnc.origem || RNC_ORIGENS[0],
      severidade: rnc.severidade || 'Maior',
      codigoOP: rnc.codigoOP || '',
      loteAfetado: rnc.loteAfetado || '',
      descricao: rnc.descricao || '',
      causaRaiz: rnc.causaRaiz || '',
      acaoContencao: rnc.acaoContencao || '',
      acaoCorretiva: rnc.acaoCorretiva || '',
      responsavel: rnc.responsavel || '',
      prazo: rnc.prazo || '',
      status: rnc.status || 'Aberta'
    });
    setModalRncAberto(true);
  };

  const handleSubmitRNC = async (e) => {
    e.preventDefault();
    if (!rncForm.titulo.trim()) return;
    setSalvando(true);
    try {
      await onSaveRNC(
        {
          codigoRNC: rncForm.codigoRNC.trim(),
          titulo: rncForm.titulo.trim(),
          origem: rncForm.origem,
          severidade: rncForm.severidade,
          codigoOP: rncForm.codigoOP.trim(),
          loteAfetado: rncForm.loteAfetado.trim(),
          descricao: rncForm.descricao.trim(),
          causaRaiz: rncForm.causaRaiz.trim(),
          acaoContencao: rncForm.acaoContencao.trim(),
          acaoCorretiva: rncForm.acaoCorretiva.trim(),
          responsavel: rncForm.responsavel.trim(),
          prazo: rncForm.prazo,
          status: rncForm.status
        },
        rncEditandoId
      );
      setModalRncAberto(false);
      showFeedback(
        'success',
        rncEditandoId
          ? `Registro ${rncForm.codigoRNC} atualizado.`
          : `Não Conformidade ${rncForm.codigoRNC} aberta e salva no SGQ.`
      );
    } catch (err) {
      console.error('Erro ao salvar RNC:', err);
      showFeedback('error', 'Erro ao salvar RNC.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluirRNC = async (rnc) => {
    if (!window.confirm(`Deseja excluir o registro ${rnc.codigoRNC}?`)) return;
    try {
      await onDeleteRNC(rnc.id);
      showFeedback('info', `RNC ${rnc.codigoRNC} removida.`);
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Erro ao excluir RNC.');
    }
  };

  // --- DOCUMENTACOES CONTROLADAS HANDLERS ---
  const abrirNovoDocumento = () => {
    setDocEditandoId(null);
    setDocForm(DEFAULT_DOC_FORM());
    setModalDocAberto(true);
  };

  const abrirEditarDocumento = (docItem, bumpRev = false) => {
    setDocEditandoId(docItem.id);
    setDocForm({
      codigo: docItem.codigo || '',
      titulo: docItem.titulo || '',
      categoria: docItem.categoria || DOC_CATEGORIAS[0],
      revisao: bumpRev ? bumpRevision(docItem.revisao) : docItem.revisao || 'Rev. 01',
      normaReferencia: docItem.normaReferencia || '',
      responsavel: docItem.responsavel || '',
      aprovador: docItem.aprovador || '',
      dataEmissao: bumpRev ? getTodayPtBr() : docItem.dataEmissao || '',
      dataValidade: docItem.dataValidade || '',
      status: bumpRev ? 'Em Revisão' : docItem.status || 'Vigente',
      opVinculada: docItem.opVinculada || '',
      loteVinculado: docItem.loteVinculado || '',
      resumoEscopo: docItem.resumoEscopo || '',
      conteudoDocumento: docItem.conteudoDocumento || ''
    });
    setModalDocAberto(true);
  };

  const handleSubmitDocumento = async (e) => {
    e.preventDefault();
    if (!docForm.codigo.trim() || !docForm.titulo.trim()) return;
    setSalvando(true);
    try {
      await onSaveDocumento(
        {
          codigo: docForm.codigo.trim(),
          titulo: docForm.titulo.trim(),
          categoria: docForm.categoria,
          revisao: docForm.revisao.trim() || 'Rev. 01',
          normaReferencia: docForm.normaReferencia.trim(),
          responsavel: docForm.responsavel.trim(),
          aprovador: docForm.aprovador.trim(),
          dataEmissao: docForm.dataEmissao || new Date().toLocaleDateString('pt-BR'),
          dataValidade: docForm.dataValidade,
          status: docForm.status,
          opVinculada: docForm.opVinculada.trim(),
          loteVinculado: docForm.loteVinculado.trim(),
          resumoEscopo: docForm.resumoEscopo.trim(),
          conteudoDocumento: docForm.conteudoDocumento.trim()
        },
        docEditandoId
      );
      setModalDocAberto(false);
      showFeedback(
        'success',
        docEditandoId
          ? `Documento ${docForm.codigo} (${docForm.revisao}) atualizado.`
          : `Documento controlado ${docForm.codigo} publicado no GED.`
      );
    } catch (err) {
      console.error('Erro ao salvar documento:', err);
      showFeedback('error', 'Erro ao salvar documento no Firestore.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluirDocumento = async (docItem) => {
    if (!window.confirm(`Remover o documento controlado ${docItem.codigo} (${docItem.titulo})?`)) return;
    try {
      await onDeleteDocumento(docItem.id);
      showFeedback('info', `Documento ${docItem.codigo} removido.`);
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Erro ao excluir documento.');
    }
  };

  const opsSemInspecao = ordensProducao.filter((op) => !opsComInspecao.has(op.codigoOP));

  return (
    <div className="comercial-screen">
      {/* Live Feedback Region */}
      <div role="status" aria-live="polite" className="comercial-live-region">
        {feedback && (
          <div className={`comercial-toast comercial-toast--${feedback.type}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <CheckCircle2 size={18} />
              <span>{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Fechar aviso"
              className="comercial-icon-btn"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Hero Action Toolbar */}
      <div className="comercial-hero-bar qualidade-hero-bar">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#34d399', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            <ShieldCheck size={16} />
            <span>Sistema de Gestão da Qualidade (SGQ) • ISO 9001 & RBAC 31 ANAC</span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginTop: '0.25rem' }}>
            Inspeções técnicas de fabricação, tratamento de Não Conformidades (RNC/CAPA) e controle de revisões de documentos aeronáuticos.
          </p>
        </div>

        <div className="comercial-hero-actions">
          <button
            type="button"
            onClick={() => abrirNovaRNC()}
            className="comercial-btn comercial-btn--secondary"
            style={{ borderColor: 'rgba(245, 158, 11, 0.45)', color: '#fcd34d' }}
          >
            <AlertTriangle size={16} /> Abrir RNC
          </button>
          <button
            type="button"
            onClick={abrirNovoDocumento}
            className="comercial-btn comercial-btn--info"
          >
            <FileText size={16} /> Novo Documento
          </button>
          <button
            type="button"
            onClick={() => abrirNovaInspecao()}
            className="comercial-btn comercial-btn--primary"
          >
            <Plus size={18} /> Nova Inspeção CQ
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="stats-grid" aria-label="Indicadores do Sistema de Gestão da Qualidade">
        <div className="stat-card">
          <div>
            <div className="stat-label">Índice de Conformidade</div>
            <div className="stat-val" style={{ color: '#34d399', fontSize: '1.6rem' }}>
              {taxaConformidade}%
            </div>
            <div className="comercial-stat-sub">
              {inspecoesAprovadas.length} aprovadas de {inspecoes.length} inspeções
            </div>
          </div>
          <ClipboardCheck size={30} color="#34d399" opacity={0.65} />
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">RNCs Abertas (CAPA)</div>
            <div className="stat-val" style={{ color: rncsCriticasAbertas.length > 0 ? '#ef4444' : '#f59e0b', fontSize: '1.6rem' }}>
              {rncsAbertas.length} Abertas
            </div>
            <div className="comercial-stat-sub">
              {rncsCriticasAbertas.length} crítica(s) • {rncsEncerradas.length} encerrada(s)
            </div>
          </div>
          <AlertOctagon size={30} color={rncsCriticasAbertas.length > 0 ? '#ef4444' : '#f59e0b'} opacity={0.65} />
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Documentos Controlados</div>
            <div className="stat-val" style={{ color: '#38bdf8', fontSize: '1.6rem' }}>
              {docsVigentes.length} Vigentes
            </div>
            <div className="comercial-stat-sub">
              {docsEmRevisao.length} em revisão/aprovação • {documentos.length} total
            </div>
          </div>
          <BookOpen size={30} color="#38bdf8" opacity={0.65} />
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Cobertura de OPs & Lotes</div>
            <div className="stat-val" style={{ color: '#c084fc', fontSize: '1.6rem' }}>
              {coberturaOPsPct}% OPs
            </div>
            <div className="comercial-stat-sub">
              {totalLotesAtivos} lotes rastreáveis no estoque
            </div>
          </div>
          <Award size={30} color="#c084fc" opacity={0.65} />
        </div>
      </section>

      {/* Accessible Sub-Tabs */}
      <div className="comercial-tabs-container">
        <div role="tablist" aria-label="Áreas da Qualidade e SGQ" className="comercial-tablist">
          {subTabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isSelected = subTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => { tabRefs.current[tab.id] = el; }}
                type="button"
                role="tab"
                id={`${baseId}-qtab-${tab.id}`}
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSubTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="comercial-tab"
              >
                <Icon size={16} aria-hidden="true" />
                <span>{tab.label}</span>
                <span className="comercial-tab-badge">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* SUB-TAB 1: PAINEL SGQ */}
        <div role="tabpanel" aria-labelledby={`${baseId}-qtab-sgq`} hidden={subTab !== 'sgq'}>
          {subTab === 'sgq' && (
            <div className="qualidade-sgq-grid">
              {/* Pilares do SGQ */}
              <section className="card-panel" style={{ marginBottom: 0 }}>
                <div className="panel-header" style={{ borderBottom: '1px solid #334155', paddingBottom: '0.85rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Maturação dos Pilares do SGQ</h2>
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Conformidade em tempo real baseada nos registros do ERP Golfier Balloons
                    </p>
                  </div>
                  <Award size={22} color="#34d399" />
                </div>

                <div className="qualidade-pillars">
                  {[
                    {
                      label: 'Controle de Documentos & Revisões (ISO 9001 • 7.5)',
                      pct: vigenciaDocPct,
                      detail: `${docsVigentes.length} de ${documentos.length} documentos vigentes e aprovados`,
                      color: '#38bdf8'
                    },
                    {
                      label: 'Inspeção & Liberação de Produção (ISO 9001 • 8.6 / RBAC 31)',
                      pct: taxaConformidade,
                      detail: `${inspecoesAprovadas.length} laudos conformes nas etapas produtivas`,
                      color: '#34d399'
                    },
                    {
                      label: 'Tratamento de Não Conformidades & CAPA (ISO 9001 • 10.2)',
                      pct: taxaFechamentoRnc,
                      detail: `${rncsEncerradas.length} de ${rncs.length} RNCs com eficácia verificada`,
                      color: '#f59e0b'
                    },
                    {
                      label: 'Cobertura de Inspeção nas OPs Ativas (Rastreabilidade)',
                      pct: coberturaOPsPct,
                      detail: `${opsComInspecao.size} de ${ordensProducao.length} Ordens de Produção auditadas`,
                      color: '#c084fc'
                    }
                  ].map((pillar) => (
                    <div key={pillar.label} className="qualidade-pillar-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f8fafc' }}>{pillar.label}</span>
                        <strong style={{ color: pillar.color, fontSize: '0.92rem' }}>{pillar.pct}%</strong>
                      </div>
                      <div className="qualidade-progress-track">
                        <div
                          className="qualidade-progress-fill"
                          style={{ width: `${pillar.pct}%`, background: pillar.color }}
                        />
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{pillar.detail}</div>
                    </div>
                  ))}
                </div>

                <div className="qualidade-norm-box">
                  <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#38bdf8', marginBottom: '0.45rem' }}>
                    Escopo Normativo & Certificação Aeronáutica
                  </div>
                  <div className="qualidade-norm-chips">
                    <span>ISO 9001:2015</span>
                    <span>RBAC 31 • Balões Livres Tripulados</span>
                    <span>RBAC 21 • Certificação de Produto</span>
                    <span>Rastreabilidade Lote-a-Lote</span>
                    <span>Controle de Revisão GED</span>
                  </div>
                </div>
              </section>

              {/* Ações Prioritárias & Pendências */}
              <section className="card-panel" style={{ marginBottom: 0 }}>
                <div className="panel-header" style={{ borderBottom: '1px solid #334155', paddingBottom: '0.85rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Central de Pendências da Qualidade</h2>
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Itens que exigem ação imediata do Controle da Qualidade
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.5rem' }}>
                  {rncsAbertas.map((rnc) => {
                    const sev = getMeta(RNC_SEVERIDADES, rnc.severidade);
                    return (
                      <div key={rnc.id} className="qualidade-alert-row" style={{ borderLeftColor: sev.color }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <strong style={{ color: sev.color, fontSize: '0.82rem' }}>{rnc.codigoRNC}</strong>
                            <span className="qualidade-mini-badge" style={{ background: sev.bg, color: sev.color }}>
                              {rnc.severidade}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Prazo: {rnc.prazo || '-'}</span>
                          </div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f8fafc', marginTop: '0.25rem' }}>
                            {rnc.titulo}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                            Etapa: {rnc.status} • Resp.: {rnc.responsavel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSubTab('rnc');
                            abrirEditarRNC(rnc);
                          }}
                          className="comercial-table-btn"
                        >
                          Tratar <ArrowRight size={13} />
                        </button>
                      </div>
                    );
                  })}

                  {docsEmRevisao.map((docItem) => (
                    <div key={docItem.id} className="qualidade-alert-row" style={{ borderLeftColor: '#60a5fa' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <strong style={{ color: '#60a5fa', fontSize: '0.82rem' }}>{docItem.codigo}</strong>
                          <span style={{ fontSize: '0.74rem', color: '#fbbf24', fontWeight: 700 }}>{docItem.status}</span>
                        </div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f8fafc', marginTop: '0.2rem' }}>
                          {docItem.titulo} ({docItem.revisao})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSubTab('documentos');
                          abrirEditarDocumento(docItem, false);
                        }}
                        className="comercial-table-btn"
                      >
                        Revisar <ArrowRight size={13} />
                      </button>
                    </div>
                  ))}

                  {opsSemInspecao.map((op) => (
                    <div key={op.id} className="qualidade-alert-row" style={{ borderLeftColor: '#c084fc' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <Factory size={13} color="#c084fc" />
                          <strong style={{ color: '#c084fc', fontSize: '0.82rem' }}>{op.codigoOP} sem inspeção CQ</strong>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
                          {op.cliente} — {op.modelo}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => abrirNovaInspecao(op)}
                        className="comercial-table-btn comercial-table-btn--primary"
                      >
                        Inspecionar
                      </button>
                    </div>
                  ))}

                  {rncsAbertas.length === 0 && docsEmRevisao.length === 0 && opsSemInspecao.length === 0 && (
                    <div className="comercial-viability-box comercial-viability-box--ok">
                      <CheckCircle2 size={18} />
                      <span>Nenhuma pendência crítica no momento. SGQ 100% em conformidade!</span>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* SUB-TAB 2: INSPEÇÕES & LAUDOS */}
        <div role="tabpanel" aria-labelledby={`${baseId}-qtab-inspecoes`} hidden={subTab !== 'inspecoes'}>
          {subTab === 'inspecoes' && (
            <section className="card-panel" style={{ marginBottom: 0 }}>
              <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Inspeções de Qualidade & Checklists Técnicos</h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Valide critérios de recebimento, processo e liberação final ANAC diretamente em cada inspeção
                  </p>
                </div>

                <search className="comercial-filter-bar">
                  <div className="comercial-search-wrap">
                    <Search size={16} color="#94a3b8" className="comercial-search-icon" aria-hidden="true" />
                    <label htmlFor={`${baseId}-busca-insp`} className="visually-hidden">Buscar inspeção</label>
                    <input
                      id={`${baseId}-busca-insp`}
                      type="search"
                      placeholder="Buscar código, OP, cliente ou lote..."
                      value={buscaInspecao}
                      onChange={(e) => setBuscaInspecao(e.target.value)}
                      autoCorrect="off"
                      spellCheck={false}
                      className="comercial-input comercial-input--search"
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Filter size={16} color="#94a3b8" aria-hidden="true" />
                    <label htmlFor={`${baseId}-filtro-insp`} className="visually-hidden">Filtrar por resultado</label>
                    <select
                      id={`${baseId}-filtro-insp`}
                      value={filtroResultadoInsp}
                      onChange={(e) => setFiltroResultadoInsp(e.target.value)}
                      className="comercial-input"
                    >
                      <option value="todos">Todos os Resultados</option>
                      {INSPECAO_RESULTADOS.map((r) => (
                        <option key={r.id} value={r.id}>{r.id}</option>
                      ))}
                    </select>
                  </div>
                </search>
              </div>

              {inspecoesFiltradas.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                  Nenhuma inspeção encontrada. Clique em <strong>Nova Inspeção CQ</strong> para iniciar um laudo.
                </div>
              ) : (
                <div className="qualidade-insp-list">
                  {inspecoesFiltradas.map((insp) => {
                    const resMeta = getMeta(INSPECAO_RESULTADOS, insp.resultado);
                    const totalChecks = insp.checklist?.length || 0;
                    const conformes = (insp.checklist || []).filter((c) => c.status === 'Conforme').length;
                    const pct = totalChecks > 0 ? Math.round((conformes / totalChecks) * 100) : 0;

                    return (
                      <article key={insp.id} className="qualidade-insp-card">
                        <div className="qualidade-insp-header">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 800, color: '#38bdf8', fontSize: '0.98rem' }}>
                                {insp.codigoInspecao}
                              </span>
                              <span
                                className="qualidade-status-badge"
                                style={{ background: resMeta.bg, color: resMeta.color, borderColor: resMeta.border }}
                              >
                                {insp.resultado}
                              </span>
                              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                                {insp.dataInspecao} • {insp.inspetor}
                              </span>
                            </div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginTop: '0.35rem' }}>
                              {insp.tipo}
                            </h3>
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.82rem', color: '#cbd5e1', marginTop: '0.3rem' }}>
                              {insp.codigoOP && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                  <Factory size={13} color="#60a5fa" /> OP: <strong>{insp.codigoOP}</strong>
                                </span>
                              )}
                              {insp.cliente && <span>Cliente: <strong>{insp.cliente}</strong></span>}
                              {insp.loteReferencia && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#fbbf24' }}>
                                  <Boxes size={13} /> Lote: <strong>{insp.loteReferencia}</strong>
                                </span>
                              )}
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <button
                              type="button"
                              onClick={() => setInspVisualizandoId(insp.id)}
                              className="comercial-table-btn"
                            >
                              <Eye size={14} /> Certificado PDF
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirEditarInspecao(insp)}
                              className="comercial-table-btn"
                            >
                              <Pencil size={14} /> Editar
                            </button>
                            {insp.resultado === 'Reprovado' && (
                              <button
                                type="button"
                                onClick={() =>
                                  abrirNovaRNC({
                                    codigoOP: insp.codigoOP,
                                    loteReferencia: insp.loteReferencia,
                                    titulo: `Desvio detectado na ${insp.codigoInspecao} (${insp.tipo})`,
                                    descricao: insp.observacoes || 'Reprovação em critérios do checklist de qualidade.'
                                  })
                                }
                                className="comercial-table-btn"
                                style={{ background: 'rgba(245, 158, 11, 0.2)', borderColor: '#f59e0b', color: '#fcd34d' }}
                              >
                                <AlertTriangle size={14} /> Abrir RNC
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleExcluirInspecao(insp)}
                              className="comercial-table-btn comercial-table-btn--danger"
                              aria-label={`Excluir inspeção ${insp.codigoInspecao}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Interactive Checklist */}
                        {totalChecks > 0 && (
                          <div className="qualidade-checklist-box">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                                Checklist de Verificação Técnica ({conformes}/{totalChecks} conformes • {pct}%)
                              </span>
                            </div>

                            <div className="qualidade-checklist-items">
                              {insp.checklist.map((chk, cIdx) => (
                                <div key={cIdx} className="qualidade-check-row">
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', color: '#e2e8f0' }}>
                                    {chk.status === 'Conforme' ? (
                                      <CheckCircle2 size={16} color="#34d399" />
                                    ) : chk.status === 'Não Conforme' ? (
                                      <XCircle size={16} color="#f87171" />
                                    ) : (
                                      <Clock size={16} color="#64748b" />
                                    )}
                                    <span>{chk.item}</span>
                                  </div>
                                  <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                                    {['Conforme', 'Não Conforme', 'Pendente'].map((st) => {
                                      const active = chk.status === st;
                                      return (
                                        <button
                                          key={st}
                                          type="button"
                                          onClick={() => handleToggleChecklistItemLive(insp, cIdx, st)}
                                          className={`qualidade-chk-btn ${active ? `qualidade-chk-btn--${st === 'Conforme' ? 'ok' : st === 'Não Conforme' ? 'fail' : 'pend'}` : ''}`}
                                        >
                                          {st === 'Conforme' ? 'Conforme' : st === 'Não Conforme' ? 'NC' : 'Pend.'}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>

        {/* SUB-TAB 3: RNC & CAPA */}
        <div role="tabpanel" aria-labelledby={`${baseId}-qtab-rnc`} hidden={subTab !== 'rnc'}>
          {subTab === 'rnc' && (
            <section className="card-panel" style={{ marginBottom: 0 }}>
              <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <h2 id={`${baseId}-rnc-caption`} style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    Registros de Não Conformidade (RNC) & Planos CAPA
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Análise de causa raiz, ação de contenção imediata, ação corretiva e verificação de eficácia
                  </p>
                </div>

                <search className="comercial-filter-bar">
                  <div className="comercial-search-wrap">
                    <Search size={16} color="#94a3b8" className="comercial-search-icon" aria-hidden="true" />
                    <label htmlFor={`${baseId}-busca-rnc`} className="visually-hidden">Buscar RNC</label>
                    <input
                      id={`${baseId}-busca-rnc`}
                      type="search"
                      placeholder="Buscar código RNC, título, OP ou lote..."
                      value={buscaRnc}
                      onChange={(e) => setBuscaRnc(e.target.value)}
                      autoCorrect="off"
                      spellCheck={false}
                      className="comercial-input comercial-input--search"
                    />
                  </div>
                  <select
                    aria-label="Filtrar por severidade"
                    value={filtroSevRnc}
                    onChange={(e) => setFiltroSevRnc(e.target.value)}
                    className="comercial-input"
                  >
                    <option value="todos">Todas Severidades</option>
                    {RNC_SEVERIDADES.map((s) => (
                      <option key={s.id} value={s.id}>{s.id}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Filtrar por status da RNC"
                    value={filtroStatusRnc}
                    onChange={(e) => setFiltroStatusRnc(e.target.value)}
                    className="comercial-input"
                  >
                    <option value="todos">Todos os Status</option>
                    {RNC_STATUS_LIST.map((s) => (
                      <option key={s.id} value={s.id}>{s.id}</option>
                    ))}
                  </select>
                </search>
              </div>

              <div tabIndex={0} role="region" aria-labelledby={`${baseId}-rnc-caption`} className="table-wrapper">
                <table className="op-table comercial-responsive-table">
                  <thead>
                    <tr>
                      <th scope="col">Código RNC</th>
                      <th scope="col">Não Conformidade & Origem</th>
                      <th scope="col">Severidade</th>
                      <th scope="col">Vínculo (OP / Lote)</th>
                      <th scope="col">Plano de Ação (CAPA)</th>
                      <th scope="col">Status</th>
                      <th scope="col" style={{ textAlign: 'center' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rncsFiltradas.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                          Nenhuma RNC encontrada para os filtros selecionados.
                        </td>
                      </tr>
                    ) : (
                      rncsFiltradas.map((rnc) => {
                        const sevMeta = getMeta(RNC_SEVERIDADES, rnc.severidade);
                        const stMeta = getMeta(RNC_STATUS_LIST, rnc.status);
                        return (
                          <tr key={rnc.id}>
                            <th scope="row" style={{ fontWeight: 700, color: '#fbbf24', whiteSpace: 'nowrap' }}>
                              <div>{rnc.codigoRNC}</div>
                              <div style={{ fontSize: '0.73rem', color: '#64748b', fontWeight: 500 }}>
                                Prazo: {rnc.prazo || '-'}
                              </div>
                            </th>
                            <td data-label="Não Conformidade">
                              <div style={{ fontWeight: 600, color: '#f8fafc' }}>{rnc.titulo}</div>
                              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                                {rnc.origem} • Resp.: {rnc.responsavel}
                              </div>
                            </td>
                            <td data-label="Severidade">
                              <span
                                className="qualidade-status-badge"
                                style={{ background: sevMeta.bg, color: sevMeta.color, borderColor: sevMeta.border }}
                              >
                                {rnc.severidade}
                              </span>
                            </td>
                            <td data-label="Vínculo" style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                              {rnc.codigoOP && <div>OP: <strong>{rnc.codigoOP}</strong></div>}
                              {rnc.loteAfetado && <div style={{ color: '#fbbf24' }}>Lote: {rnc.loteAfetado}</div>}
                              {!rnc.codigoOP && !rnc.loteAfetado && <span style={{ color: '#64748b' }}>Geral SGQ</span>}
                            </td>
                            <td data-label="Plano CAPA" style={{ fontSize: '0.8rem', color: '#cbd5e1', maxWidth: '280px' }}>
                              {rnc.acaoCorretiva || rnc.causaRaiz || <span style={{ color: '#64748b' }}>Aguardando análise de causa</span>}
                            </td>
                            <td data-label="Status">
                              <select
                                aria-label={`Status da ${rnc.codigoRNC}`}
                                value={rnc.status}
                                onChange={(e) => onSaveRNC({ status: e.target.value }, rnc.id)}
                                className="comercial-status-pill-select"
                                style={{ background: stMeta.bg, color: stMeta.color, borderColor: stMeta.border }}
                              >
                                {RNC_STATUS_LIST.map((st) => (
                                  <option key={st.id} value={st.id} style={{ background: '#0f172a', color: '#fff' }}>
                                    {st.id}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td data-label="Ações" style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => abrirEditarRNC(rnc)}
                                  className="comercial-table-btn"
                                >
                                  <Pencil size={14} /> Tratar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleExcluirRNC(rnc)}
                                  className="comercial-table-btn comercial-table-btn--danger"
                                  aria-label={`Excluir ${rnc.codigoRNC}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        {/* SUB-TAB 4: DOCUMENTAÇÕES CONTROLADAS (GED) */}
        <div role="tabpanel" aria-labelledby={`${baseId}-qtab-documentos`} hidden={subTab !== 'documentos'}>
          {subTab === 'documentos' && (
            <section className="card-panel" style={{ marginBottom: 0 }}>
              <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <h2 id={`${baseId}-docs-caption`} style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    Lista Mestra de Documentações Controladas (GED / SGQ)
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Manuais, POPs, Instruções de Trabalho, Certificações ANAC e Laudos com controle de revisão e cópia controlada
                  </p>
                </div>

                <search className="comercial-filter-bar">
                  <div className="comercial-search-wrap">
                    <Search size={16} color="#94a3b8" className="comercial-search-icon" aria-hidden="true" />
                    <label htmlFor={`${baseId}-busca-doc`} className="visually-hidden">Buscar documento</label>
                    <input
                      id={`${baseId}-busca-doc`}
                      type="search"
                      placeholder="Buscar código, título ou norma..."
                      value={buscaDoc}
                      onChange={(e) => setBuscaDoc(e.target.value)}
                      autoCorrect="off"
                      spellCheck={false}
                      className="comercial-input comercial-input--search"
                    />
                  </div>
                  <select
                    aria-label="Filtrar por categoria documental"
                    value={filtroCatDoc}
                    onChange={(e) => setFiltroCatDoc(e.target.value)}
                    className="comercial-input"
                  >
                    <option value="todos">Todas as Categorias</option>
                    {DOC_CATEGORIAS.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Filtrar por status documental"
                    value={filtroStatusDoc}
                    onChange={(e) => setFiltroStatusDoc(e.target.value)}
                    className="comercial-input"
                  >
                    <option value="todos">Todos os Status</option>
                    {DOC_STATUS_LIST.map((st) => (
                      <option key={st.id} value={st.id}>{st.id}</option>
                    ))}
                  </select>
                </search>
              </div>

              <div tabIndex={0} role="region" aria-labelledby={`${baseId}-docs-caption`} className="table-wrapper">
                <table className="op-table comercial-responsive-table">
                  <thead>
                    <tr>
                      <th scope="col">Código / Rev.</th>
                      <th scope="col">Título & Escopo</th>
                      <th scope="col">Categoria</th>
                      <th scope="col">Norma / Referência</th>
                      <th scope="col">Validade</th>
                      <th scope="col">Status</th>
                      <th scope="col" style={{ textAlign: 'center' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docsFiltrados.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                          Nenhum documento controlado encontrado.
                        </td>
                      </tr>
                    ) : (
                      docsFiltrados.map((docItem) => {
                        const stMeta = getMeta(DOC_STATUS_LIST, docItem.status);
                        return (
                          <tr key={docItem.id}>
                            <th scope="row" style={{ fontWeight: 700, color: '#38bdf8', whiteSpace: 'nowrap' }}>
                              <div>{docItem.codigo}</div>
                              <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700 }}>
                                {docItem.revisao}
                              </div>
                            </th>
                            <td data-label="Título & Escopo">
                              <div style={{ fontWeight: 600, color: '#f8fafc' }}>{docItem.titulo}</div>
                              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                                {docItem.resumoEscopo || `Resp.: ${docItem.responsavel}`}
                              </div>
                            </td>
                            <td data-label="Categoria">
                              <span className="comercial-segment-badge" style={{ whiteSpace: 'nowrap' }}>
                                {docItem.categoria}
                              </span>
                            </td>
                            <td data-label="Norma" style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                              <div>{docItem.normaReferencia || 'ISO 9001:2015'}</div>
                              {docItem.opVinculada && (
                                <div style={{ fontSize: '0.74rem', color: '#60a5fa' }}>OP: {docItem.opVinculada}</div>
                              )}
                            </td>
                            <td data-label="Validade" style={{ whiteSpace: 'nowrap', fontSize: '0.84rem', color: '#cbd5e1' }}>
                              {docItem.dataValidade || '-'}
                            </td>
                            <td data-label="Status">
                              <select
                                aria-label={`Status do documento ${docItem.codigo}`}
                                value={docItem.status}
                                onChange={(e) => onSaveDocumento({ status: e.target.value }, docItem.id)}
                                className="comercial-status-pill-select"
                                style={{ background: stMeta.bg, color: stMeta.color, borderColor: stMeta.border }}
                              >
                                {DOC_STATUS_LIST.map((st) => (
                                  <option key={st.id} value={st.id} style={{ background: '#0f172a', color: '#fff' }}>
                                    {st.id}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td data-label="Ações" style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  onClick={() => setDocVisualizandoId(docItem.id)}
                                  className="comercial-table-btn"
                                >
                                  <Eye size={14} /> Abrir / PDF
                                </button>
                                <button
                                  type="button"
                                  onClick={() => abrirEditarDocumento(docItem, true)}
                                  className="comercial-table-btn comercial-table-btn--primary"
                                  title="Criar nova revisão controlada"
                                >
                                  <RefreshCw size={13} /> Nova Rev.
                                </button>
                                <button
                                  type="button"
                                  onClick={() => abrirEditarDocumento(docItem, false)}
                                  className="comercial-table-btn"
                                  aria-label={`Editar ${docItem.codigo}`}
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleExcluirDocumento(docItem)}
                                  className="comercial-table-btn comercial-table-btn--danger"
                                  aria-label={`Excluir ${docItem.codigo}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* MODAL: NOVA / EDITAR INSPEÇÃO CQ */}
      <NativeQualityDialog
        open={modalInspAberto}
        onClose={() => setModalInspAberto(false)}
        labelledBy={`${baseId}-modal-insp-title`}
        className="erp-dialog--lg"
      >
        <div className="erp-dialog-header">
          <h1 id={`${baseId}-modal-insp-title`} className="erp-dialog-title">
            <ClipboardCheck size={20} color="#34d399" />
            <span>{inspEditandoId ? 'Editar Inspeção da Qualidade' : 'Registrar Nova Inspeção CQ'}</span>
          </h1>
          <button type="button" onClick={() => setModalInspAberto(false)} className="erp-dialog-close" aria-label="Fechar janela">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmitInspecao} className="comercial-form">
          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-insp-cod`}>Código da Inspeção *</label>
              <input
                id={`${baseId}-insp-cod`}
                type="text"
                required
                autoFocus
                autoCorrect="off"
                spellCheck={false}
                value={inspForm.codigoInspecao}
                onChange={(e) => setInspForm({ ...inspForm, codigoInspecao: e.target.value })}
                className="comercial-input"
                style={{ color: '#38bdf8', fontWeight: 700 }}
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-insp-res`}>Resultado da Inspeção</label>
              <select
                id={`${baseId}-insp-res`}
                value={inspForm.resultado}
                onChange={(e) => setInspForm({ ...inspForm, resultado: e.target.value })}
                className="comercial-input"
              >
                {INSPECAO_RESULTADOS.map((r) => (
                  <option key={r.id} value={r.id}>{r.id}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-insp-tipo`}>Tipo / Etapa de Inspeção *</label>
            <select
              id={`${baseId}-insp-tipo`}
              value={inspForm.tipo}
              onChange={(e) => handleChangeTipoInspecao(e.target.value)}
              className="comercial-input"
            >
              {INSPECAO_TIPOS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-insp-op`}>Ordem de Produção (OP) Vinculada</label>
              <select
                id={`${baseId}-insp-op`}
                value={inspForm.codigoOP}
                onChange={(e) => handleSelectOPInInspecao(e.target.value)}
                className="comercial-input"
              >
                <option value="">-- Sem vínculo direto com OP --</option>
                {ordensProducao.map((op) => (
                  <option key={op.id} value={op.codigoOP}>
                    {op.codigoOP} — {op.cliente} ({op.modelo})
                  </option>
                ))}
              </select>
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-insp-lote`}>Lote de Matéria-Prima (opcional)</label>
              <input
                id={`${baseId}-insp-lote`}
                type="text"
                placeholder="Ex: LT-2026-N90"
                value={inspForm.loteReferencia}
                onChange={(e) => setInspForm({ ...inspForm, loteReferencia: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-insp-inspetor`}>Inspetor Responsável *</label>
              <input
                id={`${baseId}-insp-inspetor`}
                type="text"
                required
                value={inspForm.inspetor}
                onChange={(e) => setInspForm({ ...inspForm, inspetor: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-insp-modelo`}>Modelo / Equipamento</label>
              <input
                id={`${baseId}-insp-modelo`}
                type="text"
                value={inspForm.modelo}
                onChange={(e) => setInspForm({ ...inspForm, modelo: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-field">
            <label>Critérios do Checklist ({inspForm.checklist.length} itens)</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {inspForm.checklist.map((chk, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '0.45rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={chk.item}
                    onChange={(e) => {
                      const next = [...inspForm.checklist];
                      next[idx] = { ...next[idx], item: e.target.value };
                      setInspForm({ ...inspForm, checklist: next });
                    }}
                    className="comercial-input"
                    style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                  />
                  <select
                    value={chk.status}
                    onChange={(e) => {
                      const next = [...inspForm.checklist];
                      next[idx] = { ...next[idx], status: e.target.value };
                      setInspForm({ ...inspForm, checklist: next });
                    }}
                    className="comercial-input"
                    style={{ width: 'auto', padding: '0.45rem 0.55rem', fontSize: '0.82rem' }}
                  >
                    <option value="Pendente">Pendente</option>
                    <option value="Conforme">Conforme</option>
                    <option value="Não Conforme">Não Conforme</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setInspForm({
                        ...inspForm,
                        checklist: inspForm.checklist.filter((_, i) => i !== idx)
                      })
                    }
                    className="comercial-icon-action comercial-icon-action--danger"
                    aria-label="Remover critério"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setInspForm({
                    ...inspForm,
                    checklist: [...inspForm.checklist, { item: 'Novo critério de verificação técnica', status: 'Pendente' }]
                  })
                }
                className="comercial-btn comercial-btn--secondary"
                style={{ alignSelf: 'flex-start', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              >
                <Plus size={14} /> Adicionar Critério
              </button>
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-insp-obs`}>Parecer Técnico / Observações</label>
            <textarea
              id={`${baseId}-insp-obs`}
              rows={2}
              value={inspForm.observacoes}
              onChange={(e) => setInspForm({ ...inspForm, observacoes: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="erp-dialog-footer">
            <button type="button" onClick={() => setModalInspAberto(false)} className="comercial-btn comercial-btn--secondary">
              Cancelar
            </button>
            <button type="submit" disabled={salvando} className="comercial-btn comercial-btn--primary">
              {salvando ? 'Salvando...' : inspEditandoId ? 'Salvar Alterações' : 'Registrar Inspeção'}
            </button>
          </div>
        </form>
      </NativeQualityDialog>

      {/* MODAL: NOVA / EDITAR RNC & CAPA */}
      <NativeQualityDialog
        open={modalRncAberto}
        onClose={() => setModalRncAberto(false)}
        labelledBy={`${baseId}-modal-rnc-title`}
        className="erp-dialog--lg"
      >
        <div className="erp-dialog-header">
          <h1 id={`${baseId}-modal-rnc-title`} className="erp-dialog-title">
            <AlertTriangle size={20} color="#fbbf24" />
            <span>{rncEditandoId ? `Tratar Não Conformidade (${rncForm.codigoRNC})` : 'Abrir Registro de Não Conformidade (RNC)'}</span>
          </h1>
          <button type="button" onClick={() => setModalRncAberto(false)} className="erp-dialog-close" aria-label="Fechar janela">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmitRNC} className="comercial-form">
          <div className="comercial-form-grid-3">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-cod`}>Código RNC *</label>
              <input
                id={`${baseId}-rnc-cod`}
                type="text"
                required
                autoFocus
                autoCorrect="off"
                spellCheck={false}
                value={rncForm.codigoRNC}
                onChange={(e) => setRncForm({ ...rncForm, codigoRNC: e.target.value })}
                className="comercial-input"
                style={{ color: '#fbbf24', fontWeight: 700 }}
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-sev`}>Severidade *</label>
              <select
                id={`${baseId}-rnc-sev`}
                value={rncForm.severidade}
                onChange={(e) => setRncForm({ ...rncForm, severidade: e.target.value })}
                className="comercial-input"
              >
                {RNC_SEVERIDADES.map((s) => (
                  <option key={s.id} value={s.id}>{s.id}</option>
                ))}
              </select>
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-status`}>Status do Fluxo</label>
              <select
                id={`${baseId}-rnc-status`}
                value={rncForm.status}
                onChange={(e) => setRncForm({ ...rncForm, status: e.target.value })}
                className="comercial-input"
              >
                {RNC_STATUS_LIST.map((s) => (
                  <option key={s.id} value={s.id}>{s.id}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-rnc-titulo`}>Título da Não Conformidade *</label>
            <input
              id={`${baseId}-rnc-titulo`}
              type="text"
              required
              placeholder="Ex: Variação de porosidade acima do especificado no lote de Nylon 40D"
              value={rncForm.titulo}
              onChange={(e) => setRncForm({ ...rncForm, titulo: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="comercial-form-grid-3">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-origem`}>Origem</label>
              <select
                id={`${baseId}-rnc-origem`}
                value={rncForm.origem}
                onChange={(e) => setRncForm({ ...rncForm, origem: e.target.value })}
                className="comercial-input"
              >
                {RNC_ORIGENS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-op`}>OP Afetada</label>
              <select
                id={`${baseId}-rnc-op`}
                value={rncForm.codigoOP}
                onChange={(e) => setRncForm({ ...rncForm, codigoOP: e.target.value })}
                className="comercial-input"
              >
                <option value="">-- Nenhuma / Geral --</option>
                {ordensProducao.map((op) => (
                  <option key={op.id} value={op.codigoOP}>{op.codigoOP} ({op.cliente})</option>
                ))}
              </select>
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-lote`}>Lote Segregado</label>
              <input
                id={`${baseId}-rnc-lote`}
                type="text"
                placeholder="Ex: LT-NOM-88"
                value={rncForm.loteAfetado}
                onChange={(e) => setRncForm({ ...rncForm, loteAfetado: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-rnc-desc`}>Descrição da Evidência Objetiva</label>
            <textarea
              id={`${baseId}-rnc-desc`}
              rows={2}
              value={rncForm.descricao}
              onChange={(e) => setRncForm({ ...rncForm, descricao: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-causa`}>Análise de Causa Raiz (5 Porquês)</label>
              <textarea
                id={`${baseId}-rnc-causa`}
                rows={2}
                value={rncForm.causaRaiz}
                onChange={(e) => setRncForm({ ...rncForm, causaRaiz: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-cont`}>Ação de Contenção Imediata</label>
              <textarea
                id={`${baseId}-rnc-cont`}
                rows={2}
                value={rncForm.acaoContencao}
                onChange={(e) => setRncForm({ ...rncForm, acaoContencao: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-rnc-capa`}>Plano de Ação Corretiva & Preventiva (CAPA)</label>
            <textarea
              id={`${baseId}-rnc-capa`}
              rows={2}
              value={rncForm.acaoCorretiva}
              onChange={(e) => setRncForm({ ...rncForm, acaoCorretiva: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-resp`}>Responsável pelo Tratamento *</label>
              <input
                id={`${baseId}-rnc-resp`}
                type="text"
                required
                value={rncForm.responsavel}
                onChange={(e) => setRncForm({ ...rncForm, responsavel: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-rnc-prazo`}>Prazo de Conclusão *</label>
              <input
                id={`${baseId}-rnc-prazo`}
                type="date"
                required
                value={rncForm.prazo}
                onChange={(e) => setRncForm({ ...rncForm, prazo: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="erp-dialog-footer">
            <button type="button" onClick={() => setModalRncAberto(false)} className="comercial-btn comercial-btn--secondary">
              Cancelar
            </button>
            <button type="submit" disabled={salvando} className="comercial-btn comercial-btn--primary">
              {salvando ? 'Salvando...' : rncEditandoId ? 'Salvar Tratamento CAPA' : 'Registrar RNC'}
            </button>
          </div>
        </form>
      </NativeQualityDialog>

      {/* MODAL: NOVO / EDITAR DOCUMENTO CONTROLADO */}
      <NativeQualityDialog
        open={modalDocAberto}
        onClose={() => setModalDocAberto(false)}
        labelledBy={`${baseId}-modal-doc-title`}
        className="erp-dialog--lg"
      >
        <div className="erp-dialog-header">
          <h1 id={`${baseId}-modal-doc-title`} className="erp-dialog-title">
            <FileText size={20} color="#38bdf8" />
            <span>{docEditandoId ? `Editar Documento (${docForm.codigo})` : 'Publicar Novo Documento Controlado'}</span>
          </h1>
          <button type="button" onClick={() => setModalDocAberto(false)} className="erp-dialog-close" aria-label="Fechar janela">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmitDocumento} className="comercial-form">
          <div className="comercial-form-grid-3">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-cod`}>Código Documental *</label>
              <input
                id={`${baseId}-doc-cod`}
                type="text"
                required
                autoFocus
                autoCorrect="off"
                spellCheck={false}
                value={docForm.codigo}
                onChange={(e) => setDocForm({ ...docForm, codigo: e.target.value })}
                className="comercial-input"
                style={{ color: '#38bdf8', fontWeight: 700 }}
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-rev`}>Revisão *</label>
              <input
                id={`${baseId}-doc-rev`}
                type="text"
                required
                value={docForm.revisao}
                onChange={(e) => setDocForm({ ...docForm, revisao: e.target.value })}
                className="comercial-input"
                style={{ color: '#34d399', fontWeight: 700 }}
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-status`}>Status</label>
              <select
                id={`${baseId}-doc-status`}
                value={docForm.status}
                onChange={(e) => setDocForm({ ...docForm, status: e.target.value })}
                className="comercial-input"
              >
                {DOC_STATUS_LIST.map((s) => (
                  <option key={s.id} value={s.id}>{s.id}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-doc-titulo`}>Título do Documento *</label>
            <input
              id={`${baseId}-doc-titulo`}
              type="text"
              required
              placeholder="Ex: Procedimento de Costura Estrutural de Envelopes Nylon 40D"
              value={docForm.titulo}
              onChange={(e) => setDocForm({ ...docForm, titulo: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-cat`}>Categoria Documental</label>
              <select
                id={`${baseId}-doc-cat`}
                value={docForm.categoria}
                onChange={(e) => setDocForm({ ...docForm, categoria: e.target.value })}
                className="comercial-input"
              >
                {DOC_CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-norma`}>Norma / Requisito de Referência</label>
              <input
                id={`${baseId}-doc-norma`}
                type="text"
                value={docForm.normaReferencia}
                onChange={(e) => setDocForm({ ...docForm, normaReferencia: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-form-grid-3">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-resp`}>Elaborador / Responsável</label>
              <input
                id={`${baseId}-doc-resp`}
                type="text"
                value={docForm.responsavel}
                onChange={(e) => setDocForm({ ...docForm, responsavel: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-aprov`}>Aprovador SGQ</label>
              <input
                id={`${baseId}-doc-aprov`}
                type="text"
                value={docForm.aprovador}
                onChange={(e) => setDocForm({ ...docForm, aprovador: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-doc-val`}>Próxima Revisão / Validade</label>
              <input
                id={`${baseId}-doc-val`}
                type="date"
                value={docForm.dataValidade}
                onChange={(e) => setDocForm({ ...docForm, dataValidade: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-doc-resumo`}>Resumo / Escopo de Aplicação</label>
            <input
              id={`${baseId}-doc-resumo`}
              type="text"
              placeholder="Descreva em uma linha onde este documento se aplica"
              value={docForm.resumoEscopo}
              onChange={(e) => setDocForm({ ...docForm, resumoEscopo: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-doc-conteudo`}>Conteúdo Controlado do Documento (Procedimento / Especificações)</label>
            <textarea
              id={`${baseId}-doc-conteudo`}
              rows={7}
              value={docForm.conteudoDocumento}
              onChange={(e) => setDocForm({ ...docForm, conteudoDocumento: e.target.value })}
              className="comercial-input"
              style={{ lineHeight: 1.5 }}
            />
          </div>

          <div className="erp-dialog-footer">
            <button type="button" onClick={() => setModalDocAberto(false)} className="comercial-btn comercial-btn--secondary">
              Cancelar
            </button>
            <button type="submit" disabled={salvando} className="comercial-btn comercial-btn--primary">
              {salvando ? 'Salvando...' : docEditandoId ? 'Salvar Documento' : 'Publicar no GED'}
            </button>
          </div>
        </form>
      </NativeQualityDialog>

      {/* MODAL: VISUALIZAR / IMPRIMIR DOCUMENTO CONTROLADO (CÓPIA CONTROLADA PDF) */}
      <NativeQualityDialog
        open={Boolean(docVisualizando)}
        onClose={() => setDocVisualizandoId(null)}
        labelledBy={`${baseId}-preview-doc-title`}
        className="erp-dialog--xl erp-dialog--flush"
      >
        {docVisualizando && (
          <div>
            <div className="erp-dialog-header no-print" style={{ padding: '1rem 1.5rem', marginBottom: 0 }}>
              <h1 id={`${baseId}-preview-doc-title`} className="erp-dialog-title">
                <BookOpen size={20} color="#38bdf8" />
                <span>{docVisualizando.codigo} — {docVisualizando.revisao}</span>
              </h1>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="comercial-btn comercial-btn--info"
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                >
                  <Printer size={15} /> Imprimir / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setDocVisualizandoId(null)}
                  className="erp-dialog-close"
                  aria-label="Fechar visualização"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="proposal-print-sheet">
              {/* Controlled Document Header Table (ISO 9001 style) */}
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #0f172a', marginBottom: '1.75rem' }}>
                <tbody>
                  <tr>
                    <td rowSpan={3} style={{ width: '24%', padding: '0.8rem', border: '1px solid #cbd5e1', textAlign: 'center' }}>
                      <img src={logoGolfier} alt="Golfier Balloons" style={{ height: '48px', display: 'block', margin: '0 auto 0.35rem' }} />
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#334155' }}>SGQ AERONÁUTICO</div>
                    </td>
                    <td rowSpan={2} style={{ width: '50%', padding: '0.8rem', border: '1px solid #cbd5e1', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
                        {docVisualizando.categoria}
                      </div>
                      <h2 style={{ margin: '0.25rem 0 0', fontSize: '1.15rem', color: '#0f172a' }}>
                        {docVisualizando.titulo}
                      </h2>
                    </td>
                    <td style={{ padding: '0.45rem 0.7rem', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
                      <strong>Código:</strong> {docVisualizando.codigo}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.7rem', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
                      <strong>Revisão:</strong> {docVisualizando.revisao}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.45rem 0.7rem', border: '1px solid #cbd5e1', fontSize: '0.78rem', color: '#475569' }}>
                      <strong>Referência:</strong> {docVisualizando.normaReferencia || 'ISO 9001:2015'}
                    </td>
                    <td style={{ padding: '0.45rem 0.7rem', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
                      <strong>Status:</strong> {docVisualizando.status}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.9rem 1.1rem', marginBottom: '1.5rem', fontSize: '0.84rem', color: '#334155' }}>
                <strong>Escopo:</strong> {docVisualizando.resumoEscopo || 'Aplicável a todos os setores produtivos e de inspeção da Golfier Balloons.'}
              </div>

              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: '0.92rem', color: '#1e293b', minHeight: '280px', padding: '0.5rem 0' }}>
                {docVisualizando.conteudoDocumento}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginTop: '2.5rem', paddingTop: '1rem', borderTop: '1px solid #cbd5e1', fontSize: '0.8rem', color: '#475569' }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>Elaborado por:</div>
                  <div>{docVisualizando.responsavel || 'Engenharia da Qualidade'}</div>
                  <div>Emissão: {docVisualizando.dataEmissao}</div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>Aprovado por:</div>
                  <div>{docVisualizando.aprovador || 'Diretoria Técnica'}</div>
                  <div>Validade: {docVisualizando.dataValidade || '-'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: '#0284c7' }}>CÓPIA CONTROLADA ELETRÔNICA</div>
                  <div>ERP Golfier Balloons • SGQ</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </NativeQualityDialog>

      {/* MODAL: CERTIFICADO DE INSPEÇÃO DA QUALIDADE (PDF) */}
      <NativeQualityDialog
        open={Boolean(inspVisualizando)}
        onClose={() => setInspVisualizandoId(null)}
        labelledBy={`${baseId}-preview-insp-title`}
        className="erp-dialog--xl erp-dialog--flush"
      >
        {inspVisualizando && (
          <div>
            <div className="erp-dialog-header no-print" style={{ padding: '1rem 1.5rem', marginBottom: 0 }}>
              <h1 id={`${baseId}-preview-insp-title`} className="erp-dialog-title">
                <CheckSquare size={20} color="#34d399" />
                <span>Certificado de Inspeção {inspVisualizando.codigoInspecao}</span>
              </h1>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="comercial-btn comercial-btn--info"
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                >
                  <Printer size={15} /> Imprimir / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInspVisualizandoId(null)}
                  className="erp-dialog-close"
                  aria-label="Fechar certificado"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="proposal-print-sheet">
              <div className="proposal-sheet-header">
                <div>
                  <img src={logoGolfier} alt="Golfier Balloons" style={{ height: '52px', marginBottom: '0.45rem', display: 'block' }} />
                  <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                    <strong>Golfier Balloons Indústria Aeronáutica LTDA</strong><br />
                    Controle da Qualidade & Certificação ANAC (RBAC 31)
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h2 style={{ color: '#059669', fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
                    LAUDO DE INSPEÇÃO CQ
                  </h2>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginTop: '0.2rem' }}>
                    {inspVisualizando.codigoInspecao}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#64748b' }}>Data: {inspVisualizando.dataInspecao}</div>
                </div>
              </div>

              <div className="proposal-client-box">
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
                    Identificação do Produto / OP
                  </div>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '0.2rem' }}>
                    {inspVisualizando.tipo}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#475569' }}>
                    OP: {inspVisualizando.codigoOP || 'Não vinculada'} • Cliente: {inspVisualizando.cliente || 'Interno'}
                  </div>
                  {inspVisualizando.modelo && (
                    <div style={{ fontSize: '0.84rem', color: '#475569' }}>Modelo: {inspVisualizando.modelo}</div>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
                    Parecer Final & Rastreabilidade
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: inspVisualizando.resultado === 'Reprovado' ? '#dc2626' : '#059669', marginTop: '0.2rem' }}>
                    RESULTADO: {inspVisualizando.resultado.toUpperCase()}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#475569' }}>
                    Inspetor: {inspVisualizando.inspetor}
                  </div>
                  {inspVisualizando.loteReferencia && (
                    <div style={{ fontSize: '0.84rem', color: '#475569' }}>Lote: {inspVisualizando.loteReferencia}</div>
                  )}
                </div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.5rem' }}>
                <thead>
                  <tr style={{ background: '#0f172a', color: '#ffffff', textAlign: 'left', fontSize: '0.84rem' }}>
                    <th style={{ padding: '0.6rem' }}>#</th>
                    <th style={{ padding: '0.6rem' }}>Critério Técnico Verificado</th>
                    <th style={{ padding: '0.6rem', textAlign: 'center' }}>Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {(inspVisualizando.checklist || []).map((c, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
                      <td style={{ padding: '0.65rem' }}>{idx + 1}</td>
                      <td style={{ padding: '0.65rem' }}>{c.item}</td>
                      <td style={{ padding: '0.65rem', textAlign: 'center', fontWeight: 700, color: c.status === 'Conforme' ? '#059669' : c.status === 'Não Conforme' ? '#dc2626' : '#64748b' }}>
                        {c.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {inspVisualizando.observacoes && (
                <div style={{ background: '#f1f5f9', padding: '0.9rem 1.1rem', borderRadius: '8px', fontSize: '0.85rem', color: '#334155', marginBottom: '2rem' }}>
                  <strong>Observações Técnicas:</strong> {inspVisualizando.observacoes}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginTop: '2.5rem', textAlign: 'center' }}>
                <div>
                  <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '0.5rem', fontWeight: 700, fontSize: '0.85rem' }}>
                    {inspVisualizando.inspetor}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Inspetor de Qualidade (CQ)</div>
                </div>
                <div>
                  <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '0.5rem', fontWeight: 700, fontSize: '0.85rem' }}>
                    Responsável Técnico SGQ
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Liberação Aeronáutica Golfier Balloons</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </NativeQualityDialog>
    </div>
  );
}
