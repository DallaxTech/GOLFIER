import React, { useState, useEffect, useRef, useId } from 'react';
import {
  Briefcase,
  FileText,
  DollarSign,
  FileCheck,
  Layers,
  Plus,
  Eye,
  Factory,
  Printer,
  Search,
  Filter,
  Building2,
  Phone,
  Mail,
  Users,
  Trash2,
  Pencil,
  CheckCircle2,
  ArrowRight,
  X,
  TrendingUp,
  MapPin,
  Tag,
  AlertTriangle,
  Send,
  Kanban,
  ClipboardList
} from 'lucide-react';
import logoGolfier from '../assets/logo_original_transparent.png';

const PIPELINE_STAGES = [
  { id: 'Rascunho', label: 'Rascunho', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.14)', border: 'rgba(148, 163, 184, 0.35)' },
  { id: 'Enviada', label: 'Enviada', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.14)', border: 'rgba(59, 130, 246, 0.4)' },
  { id: 'Em Negociação', label: 'Em Negociação', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.4)' },
  { id: 'Aprovada', label: 'Aprovada', color: '#34d399', bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.45)' },
  { id: 'Rejeitada', label: 'Rejeitada', color: '#f87171', bg: 'rgba(239, 68, 68, 0.14)', border: 'rgba(239, 68, 68, 0.4)' }
];

const SEGMENTOS_CLIENTE = [
  'Turismo & Voos Panorâmicos',
  'Aeroclube / Escola',
  'Publicidade & Eventos',
  'Piloto Particular',
  'Corporativo / Frota'
];

const DEFAULT_PROPOSTA_FORM = () => ({
  numeroProposta: `PROP-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
  clienteId: '',
  cliente: '',
  contato: '',
  email: '',
  telefone: '',
  vendedor: 'Equipe Comercial Golfier',
  modeloBOM: '',
  quantidade: 1,
  valorUnitario: 125000,
  desconto: 0,
  condicaoPagamento: '50% Entrada + 50% na Entrega com Vistoria ANAC',
  prazoEntregaDias: 30,
  validadeDias: 15,
  status: 'Enviada',
  observacoes: 'Proposta sujeita à aprovação cadastral e disponibilidade dos lotes de nylon resinado 40D.'
});

const DEFAULT_CLIENTE_FORM = () => ({
  razaoSocial: '',
  documento: '',
  contato: '',
  email: '',
  telefone: '',
  cidadeUf: '',
  segmento: 'Turismo & Voos Panorâmicos',
  observacoes: ''
});

function formatBRL(value) {
  return (Number(value) || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function getStageMeta(status) {
  return PIPELINE_STAGES.find((s) => s.id === status) || PIPELINE_STAGES[1];
}

/**
 * Reusable native <dialog> wrapper following Modern Web Guidance:
 * - Uses native showModal() for top-layer, inert background, Esc dismissal, and focus return
 * - Uses closedby="any" with bounding-rect pointerdown/pointerup fallback for browsers without closedBy
 * - No redundant role="dialog" or aria-modal attributes
 */
function NativeModalDialog({ open, onClose, labelledBy, className = '', children }) {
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

    // Progressive enhancement fallback for closedby="any" where unsupported (e.g., Safari)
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

export default function ComercialScreen({
  propostasComerciais = [],
  clientesComerciais = [],
  bomModelos = [],
  itensEstoque = [],
  ordensProducao = [],
  onSaveProposta,
  onDeleteProposta,
  onMudarStatusProposta,
  onGerarOPDaProposta,
  onSaveCliente,
  onDeleteCliente,
  onNavigateToPCP
}) {
  const baseId = useId();
  const [subTab, setSubTab] = useState('pipeline'); // 'pipeline' | 'propostas' | 'clientes'
  const tabRefs = useRef({});

  // Search & filter state
  const [buscaProposta, setBuscaProposta] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');
  const [buscaCliente, setBuscaCliente] = useState('');
  const [filtroSegmento, setFiltroSegmento] = useState('todos');

  // Modals state
  const [modalPropostaAberto, setModalPropostaAberto] = useState(false);
  const [propostaEditandoId, setPropostaEditandoId] = useState(null);
  const [propostaForm, setPropostaForm] = useState(DEFAULT_PROPOSTA_FORM);

  const [propostaVisualizandoId, setPropostaVisualizandoId] = useState(null);
  const propostaVisualizando = propostasComerciais.find((p) => p.id === propostaVisualizandoId) || null;

  const [modalClienteAberto, setModalClienteAberto] = useState(false);
  const [clienteEditandoId, setClienteEditandoId] = useState(null);
  const [clienteForm, setClienteForm] = useState(DEFAULT_CLIENTE_FORM);

  const [salvando, setSalvando] = useState(false);
  const [gerandoOPId, setGerandoOPId] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'info' | 'error', text: string, showPcpLink?: boolean }

  const showFeedback = (type, text, showPcpLink = false) => {
    setFeedback({ type, text, showPcpLink });
  };

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 6000);
    return () => clearTimeout(timer);
  }, [feedback]);

  // KPI calculations
  const propostasAtivas = propostasComerciais.filter(
    (p) => p.status === 'Rascunho' || p.status === 'Enviada' || p.status === 'Em Negociação'
  );
  const valorPipelineAtivo = propostasAtivas.reduce((acc, p) => acc + (Number(p.valorTotal) || 0), 0);

  const propostasAprovadas = propostasComerciais.filter((p) => p.status === 'Aprovada');
  const valorAprovado = propostasAprovadas.reduce((acc, p) => acc + (Number(p.valorTotal) || 0), 0);

  const propostasDecididas = propostasComerciais.filter(
    (p) => p.status === 'Aprovada' || p.status === 'Rejeitada'
  );
  const taxaConversao =
    propostasDecididas.length > 0
      ? Math.round((propostasAprovadas.length / propostasDecididas.length) * 100)
      : propostasComerciais.length > 0
        ? Math.round((propostasAprovadas.length / propostasComerciais.length) * 100)
        : 0;

  const valorTotalGeral = propostasComerciais.reduce((acc, p) => acc + (Number(p.valorTotal) || 0), 0);
  const ticketMedio = propostasComerciais.length > 0 ? valorTotalGeral / propostasComerciais.length : 0;

  // Filtered lists
  const propostasFiltradas = propostasComerciais.filter((prop) => {
    const q = buscaProposta.trim().toLowerCase();
    const matchBusca =
      !q ||
      (prop.numeroProposta || '').toLowerCase().includes(q) ||
      (prop.cliente || '').toLowerCase().includes(q) ||
      (prop.contato || '').toLowerCase().includes(q) ||
      (prop.modeloBOM || '').toLowerCase().includes(q);
    const matchStatus = filtroStatus === 'todos' || prop.status === filtroStatus;
    return matchBusca && matchStatus;
  });

  const clientesFiltrados = clientesComerciais.filter((cli) => {
    const q = buscaCliente.trim().toLowerCase();
    const matchBusca =
      !q ||
      (cli.razaoSocial || '').toLowerCase().includes(q) ||
      (cli.contato || '').toLowerCase().includes(q) ||
      (cli.cidadeUf || '').toLowerCase().includes(q) ||
      (cli.email || '').toLowerCase().includes(q);
    const matchSeg = filtroSegmento === 'todos' || cli.segmento === filtroSegmento;
    return matchBusca && matchSeg;
  });

  // Check BOM stock feasibility for selected model in proposal form
  const getBomViabilidade = (nomeModelo, quantidade = 1) => {
    const bom = bomModelos.find((b) => b.nomeModelo === nomeModelo);
    if (!bom) return null;
    const faltantes = [];
    (bom.etapas || []).forEach((etapa) => {
      (etapa.consumiveis || []).forEach((cons) => {
        const item = itensEstoque.find((i) => i.codigo === cons.codigo);
        const saldo = item ? Number(item.quantidadeTotal) || 0 : 0;
        const necessario = (Number(cons.qtdNecessaria) || 0) * (Number(quantidade) || 1);
        if (saldo < necessario) {
          faltantes.push({
            nome: cons.nome,
            faltando: necessario - saldo,
            unidade: cons.unidade
          });
        }
      });
    });
    return {
      etapasCount: (bom.etapas || []).length,
      viavel: faltantes.length === 0,
      faltantes
    };
  };

  const viabilidadeFormAtual = propostaForm.modeloBOM
    ? getBomViabilidade(propostaForm.modeloBOM, propostaForm.quantidade)
    : null;

  const valorTotalCalculadoForm = Math.max(
    0,
    (Number(propostaForm.quantidade) || 0) * (Number(propostaForm.valorUnitario) || 0) -
      (Number(propostaForm.desconto) || 0)
  );

  // Handlers
  const abrirNovaProposta = (clientePreSelecionado = null) => {
    setPropostaEditandoId(null);
    const base = DEFAULT_PROPOSTA_FORM();
    if (clientePreSelecionado) {
      base.clienteId = clientePreSelecionado.id || '';
      base.cliente = clientePreSelecionado.razaoSocial || '';
      base.contato = clientePreSelecionado.contato || '';
      base.email = clientePreSelecionado.email || '';
      base.telefone = clientePreSelecionado.telefone || '';
    }
    setPropostaForm(base);
    setModalPropostaAberto(true);
  };

  const abrirEditarProposta = (prop) => {
    setPropostaEditandoId(prop.id);
    setPropostaForm({
      numeroProposta: prop.numeroProposta || '',
      clienteId: prop.clienteId || '',
      cliente: prop.cliente || '',
      contato: prop.contato || '',
      email: prop.email || '',
      telefone: prop.telefone || '',
      vendedor: prop.vendedor || 'Equipe Comercial Golfier',
      modeloBOM: prop.modeloBOM || '',
      quantidade: prop.quantidade || 1,
      valorUnitario: prop.valorUnitario || 0,
      desconto: prop.desconto || 0,
      condicaoPagamento: prop.condicaoPagamento || '',
      prazoEntregaDias: prop.prazoEntregaDias || 30,
      validadeDias: prop.validadeDias || 15,
      status: prop.status || 'Enviada',
      observacoes: prop.observacoes || ''
    });
    setModalPropostaAberto(true);
  };

  const handleSelecionarClienteNoForm = (clienteId) => {
    const cli = clientesComerciais.find((c) => c.id === clienteId);
    if (!cli) {
      setPropostaForm((prev) => ({ ...prev, clienteId: '' }));
      return;
    }
    setPropostaForm((prev) => ({
      ...prev,
      clienteId: cli.id,
      cliente: cli.razaoSocial || prev.cliente,
      contato: cli.contato || prev.contato,
      email: cli.email || prev.email,
      telefone: cli.telefone || prev.telefone
    }));
  };

  const handleSubmitProposta = async (e) => {
    e.preventDefault();
    if (!propostaForm.cliente.trim() || !propostaForm.modeloBOM) return;

    setSalvando(true);
    try {
      const qtd = Number(propostaForm.quantidade) || 1;
      const unit = Number(propostaForm.valorUnitario) || 0;
      const desc = Number(propostaForm.desconto) || 0;
      const total = Math.max(0, qtd * unit - desc);

      await onSaveProposta(
        {
          numeroProposta: propostaForm.numeroProposta.trim(),
          clienteId: propostaForm.clienteId || null,
          cliente: propostaForm.cliente.trim(),
          contato: propostaForm.contato.trim() || 'Responsável Comercial',
          email: propostaForm.email.trim(),
          telefone: propostaForm.telefone.trim(),
          vendedor: propostaForm.vendedor.trim() || 'Equipe Comercial Golfier',
          modeloBOM: propostaForm.modeloBOM,
          quantidade: qtd,
          valorUnitario: unit,
          desconto: desc,
          valorTotal: total,
          condicaoPagamento: propostaForm.condicaoPagamento.trim(),
          prazoEntregaDias: Number(propostaForm.prazoEntregaDias) || 30,
          validadeDias: Number(propostaForm.validadeDias) || 15,
          status: propostaForm.status || 'Enviada',
          observacoes: propostaForm.observacoes.trim()
        },
        propostaEditandoId
      );

      setModalPropostaAberto(false);
      showFeedback(
        'success',
        propostaEditandoId
          ? `Proposta ${propostaForm.numeroProposta} atualizada com sucesso.`
          : `Proposta ${propostaForm.numeroProposta} emitida e salva no Firestore.`
      );
    } catch (err) {
      console.error('Erro ao salvar proposta:', err);
      showFeedback('error', 'Não foi possível salvar a proposta comercial.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluirProposta = async (prop) => {
    if (!window.confirm(`Deseja realmente excluir a proposta ${prop.numeroProposta} (${prop.cliente})?`)) {
      return;
    }
    try {
      await onDeleteProposta(prop.id);
      showFeedback('info', `Proposta ${prop.numeroProposta} removida.`);
    } catch (err) {
      console.error('Erro ao excluir proposta:', err);
      showFeedback('error', 'Erro ao excluir a proposta.');
    }
  };

  const handleConverterEmOP = async (prop) => {
    setGerandoOPId(prop.id);
    try {
      const codigoOP = await onGerarOPDaProposta(prop);
      if (codigoOP) {
        showFeedback(
          'success',
          `Proposta ${prop.numeroProposta} aprovada! Ordem de Produção ${codigoOP} enviada à Programação PCP.`,
          true
        );
      }
    } catch (err) {
      console.error('Erro ao gerar OP:', err);
      showFeedback('error', 'Erro ao gerar Ordem de Produção a partir da proposta.');
    } finally {
      setGerandoOPId(null);
    }
  };

  const abrirNovoCliente = () => {
    setClienteEditandoId(null);
    setClienteForm(DEFAULT_CLIENTE_FORM());
    setModalClienteAberto(true);
  };

  const abrirEditarCliente = (cli) => {
    setClienteEditandoId(cli.id);
    setClienteForm({
      razaoSocial: cli.razaoSocial || '',
      documento: cli.documento || '',
      contato: cli.contato || '',
      email: cli.email || '',
      telefone: cli.telefone || '',
      cidadeUf: cli.cidadeUf || '',
      segmento: cli.segmento || 'Turismo & Voos Panorâmicos',
      observacoes: cli.observacoes || ''
    });
    setModalClienteAberto(true);
  };

  const handleSubmitCliente = async (e) => {
    e.preventDefault();
    if (!clienteForm.razaoSocial.trim()) return;

    setSalvando(true);
    try {
      await onSaveCliente(
        {
          razaoSocial: clienteForm.razaoSocial.trim(),
          documento: clienteForm.documento.trim(),
          contato: clienteForm.contato.trim(),
          email: clienteForm.email.trim(),
          telefone: clienteForm.telefone.trim(),
          cidadeUf: clienteForm.cidadeUf.trim(),
          segmento: clienteForm.segmento,
          observacoes: clienteForm.observacoes.trim()
        },
        clienteEditandoId
      );
      setModalClienteAberto(false);
      showFeedback(
        'success',
        clienteEditandoId
          ? `Cadastro de ${clienteForm.razaoSocial} atualizado.`
          : `Cliente ${clienteForm.razaoSocial} adicionado à carteira comercial.`
      );
    } catch (err) {
      console.error('Erro ao salvar cliente:', err);
      showFeedback('error', 'Erro ao salvar cadastro do cliente.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluirCliente = async (cli) => {
    if (!window.confirm(`Deseja remover o cliente "${cli.razaoSocial}" da carteira?`)) {
      return;
    }
    try {
      await onDeleteCliente(cli.id);
      showFeedback('info', `Cliente ${cli.razaoSocial} removido da carteira.`);
    } catch (err) {
      console.error('Erro ao excluir cliente:', err);
      showFeedback('error', 'Erro ao remover cliente.');
    }
  };

  // Accessible keyboard navigation for sub-tabs (selection follows focus)
  const subTabs = [
    { id: 'pipeline', label: 'Funil de Vendas', icon: Kanban, count: propostasAtivas.length },
    { id: 'propostas', label: 'Propostas & Orçamentos', icon: ClipboardList, count: propostasComerciais.length },
    { id: 'clientes', label: 'Carteira de Clientes', icon: Users, count: clientesComerciais.length }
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

  // Find OP status if proposal has a generated OP
  const getLinkedOP = (prop) => {
    if (prop.codigoOPGerada) {
      return ordensProducao.find((o) => o.codigoOP === prop.codigoOPGerada);
    }
    return ordensProducao.find(
      (o) => o.cliente === prop.cliente && o.modelo === prop.modeloBOM && prop.status === 'Aprovada'
    );
  };

  return (
    <div className="comercial-screen">
      {/* Live Feedback Banner */}
      <div role="status" aria-live="polite" className="comercial-live-region">
        {feedback && (
          <div className={`comercial-toast comercial-toast--${feedback.type}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <CheckCircle2 size={18} />
              <span>{feedback.text}</span>
              {feedback.showPcpLink && onNavigateToPCP && (
                <button
                  type="button"
                  onClick={onNavigateToPCP}
                  className="comercial-btn comercial-btn--ghost-sm"
                >
                  Ver na Programação PCP <ArrowRight size={14} />
                </button>
              )}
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

      {/* Commercial Action Toolbar */}
      <div className="comercial-hero-bar">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            <Briefcase size={15} />
            <span>Módulo Comercial & CRM Aeronáutico</span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginTop: '0.25rem' }}>
            Gerencie negociações, emita propostas em PDF vinculadas à engenharia BOM e converta pedidos direto em Ordens de Produção.
          </p>
        </div>

        <div className="comercial-hero-actions">
          <button
            type="button"
            onClick={abrirNovoCliente}
            className="comercial-btn comercial-btn--secondary"
          >
            <Building2 size={17} /> Novo Cliente
          </button>
          <button
            type="button"
            onClick={() => abrirNovaProposta()}
            className="comercial-btn comercial-btn--primary"
          >
            <Plus size={18} /> Nova Proposta Comercial
          </button>
        </div>
      </div>

      {/* Commercial KPI Strip */}
      <section className="stats-grid" aria-label="Indicadores Comerciais">
        <div className="stat-card">
          <div>
            <div className="stat-label">Pipeline em Aberto</div>
            <div className="stat-val" style={{ color: '#38bdf8', fontSize: '1.5rem' }}>
              {formatBRL(valorPipelineAtivo)}
            </div>
            <div className="comercial-stat-sub">
              {propostasAtivas.length} {propostasAtivas.length === 1 ? 'proposta ativa' : 'propostas ativas'}
            </div>
          </div>
          <Send size={30} color="#38bdf8" opacity={0.65} />
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Vendas Aprovadas</div>
            <div className="stat-val" style={{ color: '#34d399', fontSize: '1.5rem' }}>
              {formatBRL(valorAprovado)}
            </div>
            <div className="comercial-stat-sub">
              {propostasAprovadas.length} {propostasAprovadas.length === 1 ? 'pedido fechado' : 'pedidos fechados'}
            </div>
          </div>
          <FileCheck size={30} color="#34d399" opacity={0.65} />
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Taxa de Conversão</div>
            <div className="stat-val" style={{ color: '#f59e0b', fontSize: '1.5rem' }}>
              {taxaConversao}%
            </div>
            <div className="comercial-stat-sub">
              {propostasAprovadas.length} aprovadas de {propostasComerciais.length} emitidas
            </div>
          </div>
          <TrendingUp size={30} color="#f59e0b" opacity={0.65} />
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Ticket Médio & Carteira</div>
            <div className="stat-val" style={{ color: '#c084fc', fontSize: '1.5rem' }}>
              {formatBRL(ticketMedio)}
            </div>
            <div className="comercial-stat-sub">
              {clientesComerciais.length} clientes • {bomModelos.length} modelos BOM
            </div>
          </div>
          <DollarSign size={30} color="#c084fc" opacity={0.65} />
        </div>
      </section>

      {/* Accessible Sub-Tabs */}
      <div className="comercial-tabs-container">
        <div
          role="tablist"
          aria-label="Áreas do Módulo Comercial"
          className="comercial-tablist"
        >
          {subTabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isSelected = subTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => { tabRefs.current[tab.id] = el; }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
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

        {/* SUB-TAB 1: PIPELINE KANBAN */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-pipeline`}
          hidden={subTab !== 'pipeline'}
        >
          {subTab === 'pipeline' && (
            <div className="comercial-kanban-grid">
              {PIPELINE_STAGES.map((stage) => {
                const stageProps = propostasComerciais.filter((p) => (p.status || 'Enviada') === stage.id);
                const stageTotal = stageProps.reduce((acc, p) => acc + (Number(p.valorTotal) || 0), 0);

                return (
                  <section
                    key={stage.id}
                    aria-label={`Etapa ${stage.label}`}
                    className="comercial-kanban-col"
                  >
                    <header className="comercial-kanban-col-header" style={{ borderTopColor: stage.color }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <h2 style={{ fontSize: '0.92rem', fontWeight: 700, color: stage.color }}>
                          {stage.label}
                        </h2>
                        <span
                          className="comercial-stage-count"
                          style={{ background: stage.bg, color: stage.color, borderColor: stage.border }}
                        >
                          {stageProps.length}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.3rem', fontWeight: 600 }}>
                        {formatBRL(stageTotal)}
                      </div>
                    </header>

                    <div className="comercial-kanban-cards">
                      {stageProps.length === 0 ? (
                        <div className="comercial-kanban-empty">
                          Nenhuma proposta nesta etapa
                        </div>
                      ) : (
                        stageProps.map((prop) => {
                          const linkedOP = getLinkedOP(prop);
                          return (
                            <article key={prop.id} className="comercial-kanban-card">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8' }}>
                                  {prop.numeroProposta}
                                </span>
                                <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                                  {prop.dataEmissao}
                                </span>
                              </div>

                              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginTop: '0.35rem', lineHeight: 1.3 }}>
                                {prop.cliente}
                              </h3>

                              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                                A/C: {prop.contato || 'Não informado'}
                              </div>

                              <div className="comercial-kanban-model">
                                <Layers size={13} color="#a855f7" />
                                <span>{prop.modeloBOM}</span>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '0.65rem' }}>
                                <span style={{ fontSize: '1rem', fontWeight: 700, color: '#34d399' }}>
                                  {formatBRL(prop.valorTotal)}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                                  {prop.quantidade} un • {prop.prazoEntregaDias}d
                                </span>
                              </div>

                              {linkedOP && (
                                <div className="comercial-op-tag">
                                  <Factory size={12} />
                                  <span>{linkedOP.codigoOP} • {linkedOP.progressoPct}%</span>
                                </div>
                              )}

                              <div className="comercial-kanban-card-footer">
                                <select
                                  aria-label={`Alterar etapa da proposta ${prop.numeroProposta}`}
                                  value={prop.status || 'Enviada'}
                                  onChange={(e) => onMudarStatusProposta(prop.id, e.target.value)}
                                  className="comercial-status-select"
                                >
                                  {PIPELINE_STAGES.map((st) => (
                                    <option key={st.id} value={st.id}>
                                      {st.label}
                                    </option>
                                  ))}
                                </select>

                                <div style={{ display: 'flex', gap: '0.35rem' }}>
                                  <button
                                    type="button"
                                    onClick={() => setPropostaVisualizandoId(prop.id)}
                                    className="comercial-icon-action"
                                    title="Visualizar / Imprimir PDF"
                                    aria-label={`Visualizar proposta ${prop.numeroProposta}`}
                                  >
                                    <Eye size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => abrirEditarProposta(prop)}
                                    className="comercial-icon-action"
                                    title="Editar Proposta"
                                    aria-label={`Editar proposta ${prop.numeroProposta}`}
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  {prop.status !== 'Aprovada' && (
                                    <button
                                      type="button"
                                      disabled={gerandoOPId === prop.id}
                                      onClick={() => handleConverterEmOP(prop)}
                                      className="comercial-icon-action comercial-icon-action--accent"
                                      title="Aprovar e Gerar Ordem de Produção (OP)"
                                      aria-label={`Aprovar e gerar OP para ${prop.numeroProposta}`}
                                    >
                                      <Factory size={14} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* SUB-TAB 2: PROPOSTAS & ORÇAMENTOS */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-propostas`}
          hidden={subTab !== 'propostas'}
        >
          {subTab === 'propostas' && (
            <section className="card-panel" style={{ marginBottom: 0 }}>
              <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <h2 id={`${baseId}-propostas-caption`} style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    Orçamentos & Propostas Comerciais
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Acompanhe valores, descontos, prazos de entrega e conversão para a produção
                  </p>
                </div>

                <search className="comercial-filter-bar">
                  <div className="comercial-search-wrap">
                    <Search size={16} color="#94a3b8" className="comercial-search-icon" aria-hidden="true" />
                    <label htmlFor={`${baseId}-busca-prop`} className="visually-hidden">
                      Buscar proposta comercial
                    </label>
                    <input
                      id={`${baseId}-busca-prop`}
                      type="search"
                      name="buscaProposta"
                      placeholder="Buscar nº, cliente, contato ou modelo..."
                      value={buscaProposta}
                      onChange={(e) => setBuscaProposta(e.target.value)}
                      autoCorrect="off"
                      spellCheck={false}
                      className="comercial-input comercial-input--search"
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Filter size={16} color="#94a3b8" aria-hidden="true" />
                    <label htmlFor={`${baseId}-filtro-status`} className="visually-hidden">
                      Filtrar por status
                    </label>
                    <select
                      id={`${baseId}-filtro-status`}
                      name="filtroStatus"
                      value={filtroStatus}
                      onChange={(e) => setFiltroStatus(e.target.value)}
                      className="comercial-input"
                    >
                      <option value="todos">Todos os Status</option>
                      {PIPELINE_STAGES.map((st) => (
                        <option key={st.id} value={st.id}>{st.label}</option>
                      ))}
                    </select>
                  </div>
                </search>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby={`${baseId}-propostas-caption`}
                className="table-wrapper"
              >
                <table className="op-table comercial-responsive-table">
                  <thead>
                    <tr>
                      <th scope="col">Nº Proposta</th>
                      <th scope="col">Cliente & Contato</th>
                      <th scope="col">Modelo de Balão (BOM)</th>
                      <th scope="col">Qtd / Prazo</th>
                      <th scope="col">Valor Total</th>
                      <th scope="col">Status</th>
                      <th scope="col" style={{ textAlign: 'center' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {propostasFiltradas.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                          Nenhuma proposta encontrada para os filtros aplicados.
                        </td>
                      </tr>
                    ) : (
                      propostasFiltradas.map((prop) => {
                        const stageMeta = getStageMeta(prop.status);
                        const linkedOP = getLinkedOP(prop);
                        return (
                          <tr key={prop.id}>
                            <th scope="row" style={{ fontWeight: 700, color: '#34d399', whiteSpace: 'nowrap' }}>
                              <div>{prop.numeroProposta}</div>
                              <div style={{ fontSize: '0.73rem', color: '#64748b', fontWeight: 500 }}>
                                {prop.dataEmissao}
                              </div>
                            </th>
                            <td data-label="Cliente & Contato">
                              <div style={{ fontWeight: 600, color: '#f8fafc' }}>{prop.cliente}</div>
                              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                                {prop.contato} {prop.telefone ? `• ${prop.telefone}` : ''}
                              </div>
                            </td>
                            <td data-label="Modelo (BOM)" style={{ color: '#cbd5e1', fontSize: '0.86rem' }}>
                              <div>{prop.modeloBOM}</div>
                              {linkedOP && (
                                <span className="comercial-op-tag" style={{ marginTop: '0.3rem' }}>
                                  <Factory size={12} /> {linkedOP.codigoOP} ({linkedOP.statusGeral})
                                </span>
                              )}
                            </td>
                            <td data-label="Qtd / Prazo" style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ fontWeight: 700 }}>{prop.quantidade} un</div>
                              <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                                {prop.prazoEntregaDias} dias úteis
                              </div>
                            </td>
                            <td data-label="Valor Total" style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ fontWeight: 700, color: '#38bdf8' }}>
                                {formatBRL(prop.valorTotal)}
                              </div>
                              {Number(prop.desconto) > 0 && (
                                <div style={{ fontSize: '0.74rem', color: '#f59e0b' }}>
                                  Desc: -{formatBRL(prop.desconto)}
                                </div>
                              )}
                            </td>
                            <td data-label="Status">
                              <select
                                aria-label={`Status da proposta ${prop.numeroProposta}`}
                                value={prop.status || 'Enviada'}
                                onChange={(e) => onMudarStatusProposta(prop.id, e.target.value)}
                                className="comercial-status-pill-select"
                                style={{
                                  background: stageMeta.bg,
                                  color: stageMeta.color,
                                  borderColor: stageMeta.border
                                }}
                              >
                                {PIPELINE_STAGES.map((st) => (
                                  <option key={st.id} value={st.id} style={{ background: '#0f172a', color: '#fff' }}>
                                    {st.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td data-label="Ações" style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  onClick={() => setPropostaVisualizandoId(prop.id)}
                                  className="comercial-table-btn"
                                >
                                  <Eye size={14} /> PDF
                                </button>
                                <button
                                  type="button"
                                  onClick={() => abrirEditarProposta(prop)}
                                  className="comercial-table-btn"
                                  aria-label={`Editar ${prop.numeroProposta}`}
                                >
                                  <Pencil size={14} /> Editar
                                </button>
                                {prop.status !== 'Aprovada' && (
                                  <button
                                    type="button"
                                    disabled={gerandoOPId === prop.id}
                                    onClick={() => handleConverterEmOP(prop)}
                                    className="comercial-table-btn comercial-table-btn--primary"
                                  >
                                    <Factory size={14} /> {gerandoOPId === prop.id ? 'Gerando...' : 'Gerar OP'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleExcluirProposta(prop)}
                                  className="comercial-table-btn comercial-table-btn--danger"
                                  aria-label={`Excluir ${prop.numeroProposta}`}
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

        {/* SUB-TAB 3: CARTEIRA DE CLIENTES (CRM) */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-clientes`}
          hidden={subTab !== 'clientes'}
        >
          {subTab === 'clientes' && (
            <section className="card-panel" style={{ marginBottom: 0 }}>
              <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Carteira de Clientes & Contas Comerciais</h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Histórico comercial de aeroclubes, operadoras de turismo, empresas e pilotos
                  </p>
                </div>

                <search className="comercial-filter-bar">
                  <div className="comercial-search-wrap">
                    <Search size={16} color="#94a3b8" className="comercial-search-icon" aria-hidden="true" />
                    <label htmlFor={`${baseId}-busca-cli`} className="visually-hidden">
                      Buscar cliente
                    </label>
                    <input
                      id={`${baseId}-busca-cli`}
                      type="search"
                      name="buscaCliente"
                      placeholder="Buscar empresa, contato ou cidade..."
                      value={buscaCliente}
                      onChange={(e) => setBuscaCliente(e.target.value)}
                      autoCorrect="off"
                      spellCheck={false}
                      className="comercial-input comercial-input--search"
                    />
                  </div>

                  <label htmlFor={`${baseId}-filtro-seg`} className="visually-hidden">
                    Filtrar por segmento
                  </label>
                  <select
                    id={`${baseId}-filtro-seg`}
                    name="filtroSegmento"
                    value={filtroSegmento}
                    onChange={(e) => setFiltroSegmento(e.target.value)}
                    className="comercial-input"
                  >
                    <option value="todos">Todos os Segmentos</option>
                    {SEGMENTOS_CLIENTE.map((seg) => (
                      <option key={seg} value={seg}>{seg}</option>
                    ))}
                  </select>
                </search>
              </div>

              {clientesFiltrados.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                  Nenhum cliente encontrado. Clique em <strong>Novo Cliente</strong> para cadastrar.
                </div>
              ) : (
                <div className="comercial-clients-grid">
                  {clientesFiltrados.map((cli) => {
                    const propsDoCliente = propostasComerciais.filter(
                      (p) => p.clienteId === cli.id || (p.cliente || '').toLowerCase() === (cli.razaoSocial || '').toLowerCase()
                    );
                    const totalAprovadoCli = propsDoCliente
                      .filter((p) => p.status === 'Aprovada')
                      .reduce((acc, p) => acc + (Number(p.valorTotal) || 0), 0);

                    return (
                      <article key={cli.id} className="comercial-client-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                          <div>
                            <span className="comercial-segment-badge">
                              <Tag size={12} /> {cli.segmento || 'Comercial'}
                            </span>
                            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginTop: '0.45rem' }}>
                              {cli.razaoSocial}
                            </h3>
                            {cli.documento && (
                              <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '0.15rem' }}>
                                CNPJ/CPF: {cli.documento}
                              </div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: '0.3rem' }}>
                            <button
                              type="button"
                              onClick={() => abrirEditarCliente(cli)}
                              className="comercial-icon-action"
                              aria-label={`Editar cliente ${cli.razaoSocial}`}
                              title="Editar Cliente"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleExcluirCliente(cli)}
                              className="comercial-icon-action comercial-icon-action--danger"
                              aria-label={`Remover cliente ${cli.razaoSocial}`}
                              title="Remover Cliente"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="comercial-client-details">
                          <div><Users size={14} color="#60a5fa" /> <span>{cli.contato || 'Sem contato principal'}</span></div>
                          {cli.email && <div><Mail size={14} color="#94a3b8" /> <span>{cli.email}</span></div>}
                          {cli.telefone && <div><Phone size={14} color="#34d399" /> <span>{cli.telefone}</span></div>}
                          {cli.cidadeUf && <div><MapPin size={14} color="#f59e0b" /> <span>{cli.cidadeUf}</span></div>}
                        </div>

                        <div className="comercial-client-metrics">
                          <div>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'block' }}>Propostas</span>
                            <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>{propsDoCliente.length}</strong>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'block' }}>Volume Fechado</span>
                            <strong style={{ color: '#34d399', fontSize: '0.95rem' }}>{formatBRL(totalAprovadoCli)}</strong>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => abrirNovaProposta(cli)}
                          className="comercial-btn comercial-btn--secondary"
                          style={{ width: '100%', justifyContent: 'center', marginTop: '0.85rem' }}
                        >
                          <Plus size={15} /> Gerar Proposta para este Cliente
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* MODAL NATIVE DIALOG: NOVA / EDITAR PROPOSTA COMERCIAL */}
      <NativeModalDialog
        open={modalPropostaAberto}
        onClose={() => setModalPropostaAberto(false)}
        labelledBy={`${baseId}-modal-prop-title`}
        className="erp-dialog--lg"
      >
        <div className="erp-dialog-header">
          <h1 id={`${baseId}-modal-prop-title`} className="erp-dialog-title">
            <FileText size={20} color="#34d399" />
            <span>{propostaEditandoId ? 'Editar Proposta Comercial' : 'Elaborar Nova Proposta Comercial'}</span>
          </h1>
          <button
            type="button"
            onClick={() => setModalPropostaAberto(false)}
            className="erp-dialog-close"
            aria-label="Fechar janela de proposta"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmitProposta} className="comercial-form" aria-labelledby={`${baseId}-modal-prop-title`}>
          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-num`}>Nº da Proposta *</label>
              <input
                id={`${baseId}-prop-num`}
                name="numeroProposta"
                type="text"
                required
                autoFocus
                autoCorrect="off"
                spellCheck={false}
                value={propostaForm.numeroProposta}
                onChange={(e) => setPropostaForm({ ...propostaForm, numeroProposta: e.target.value })}
                className="comercial-input"
                style={{ color: '#34d399', fontWeight: 700 }}
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-status`}>Etapa no Funil</label>
              <select
                id={`${baseId}-prop-status`}
                name="status"
                value={propostaForm.status}
                onChange={(e) => setPropostaForm({ ...propostaForm, status: e.target.value })}
                className="comercial-input"
              >
                {PIPELINE_STAGES.map((st) => (
                  <option key={st.id} value={st.id}>{st.label}</option>
                ))}
              </select>
            </div>
          </div>

          {clientesComerciais.length > 0 && (
            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-cli-select`}>Preencher a partir da Carteira de Clientes (opcional)</label>
              <select
                id={`${baseId}-prop-cli-select`}
                name="clienteId"
                value={propostaForm.clienteId}
                onChange={(e) => handleSelecionarClienteNoForm(e.target.value)}
                className="comercial-input"
              >
                <option value="">-- Digitar novo cliente manualmente --</option>
                {clientesComerciais.map((cli) => (
                  <option key={cli.id} value={cli.id}>
                    {cli.razaoSocial} {cli.cidadeUf ? `(${cli.cidadeUf})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-cliente`}>Cliente / Razão Social *</label>
              <input
                id={`${baseId}-prop-cliente`}
                name="cliente"
                type="text"
                required
                autoComplete="organization"
                placeholder="Ex: Sky Adventures LTDA"
                value={propostaForm.cliente}
                onChange={(e) => setPropostaForm({ ...propostaForm, cliente: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-contato`}>Nome do Contato</label>
              <input
                id={`${baseId}-prop-contato`}
                name="contato"
                type="text"
                autoComplete="name"
                placeholder="Ex: Capitão Eduardo Ramos"
                value={propostaForm.contato}
                onChange={(e) => setPropostaForm({ ...propostaForm, contato: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-form-grid-3">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-email`}>E-mail</label>
              <input
                id={`${baseId}-prop-email`}
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="contato@empresa.com.br"
                value={propostaForm.email}
                onChange={(e) => setPropostaForm({ ...propostaForm, email: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-tel`}>Telefone / WhatsApp</label>
              <input
                id={`${baseId}-prop-tel`}
                name="telefone"
                type="tel"
                autoComplete="tel"
                placeholder="(15) 99999-9999"
                value={propostaForm.telefone}
                onChange={(e) => setPropostaForm({ ...propostaForm, telefone: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-vend`}>Consultor Responsável</label>
              <input
                id={`${baseId}-prop-vend`}
                name="vendedor"
                type="text"
                value={propostaForm.vendedor}
                onChange={(e) => setPropostaForm({ ...propostaForm, vendedor: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-prop-bom`}>Modelo de Balão (Engenharia BOM) *</label>
            <select
              id={`${baseId}-prop-bom`}
              name="modeloBOM"
              required
              value={propostaForm.modeloBOM}
              onChange={(e) => setPropostaForm({ ...propostaForm, modeloBOM: e.target.value })}
              className="comercial-input"
              style={{ borderColor: '#38bdf8', fontWeight: 600 }}
            >
              <option value="">-- Selecione o Modelo do Catálogo BOM --</option>
              {bomModelos.map((b) => (
                <option key={b.id} value={b.nomeModelo}>
                  {b.nomeModelo} ({(b.etapas || []).length} etapas)
                </option>
              ))}
            </select>

            {viabilidadeFormAtual && (
              <div
                className={`comercial-viability-box ${viabilidadeFormAtual.viavel ? 'comercial-viability-box--ok' : 'comercial-viability-box--warn'}`}
              >
                {viabilidadeFormAtual.viavel ? (
                  <>
                    <CheckCircle2 size={15} />
                    <span>
                      Estoque suficiente para fabricar {propostaForm.quantidade} un ({viabilidadeFormAtual.etapasCount} etapas BOM).
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={15} />
                    <span>
                      Atenção de Suprimentos: faltam{' '}
                      {viabilidadeFormAtual.faltantes
                        .map((f) => `${f.faltando} ${f.unidade} de ${f.nome}`)
                        .join('; ')}
                      .
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="comercial-form-grid-3">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-qtd`}>Quantidade *</label>
              <input
                id={`${baseId}-prop-qtd`}
                name="quantidade"
                type="number"
                min="1"
                required
                inputMode="numeric"
                value={propostaForm.quantidade}
                onChange={(e) => setPropostaForm({ ...propostaForm, quantidade: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-unit`}>Valor Unitário (R$) *</label>
              <input
                id={`${baseId}-prop-unit`}
                name="valorUnitario"
                type="number"
                min="0"
                step="100"
                required
                inputMode="decimal"
                value={propostaForm.valorUnitario}
                onChange={(e) => setPropostaForm({ ...propostaForm, valorUnitario: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-desc`}>Desconto Comercial (R$)</label>
              <input
                id={`${baseId}-prop-desc`}
                name="desconto"
                type="number"
                min="0"
                step="100"
                inputMode="decimal"
                value={propostaForm.desconto}
                onChange={(e) => setPropostaForm({ ...propostaForm, desconto: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-total-banner">
            <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Valor Líquido da Proposta:</span>
            <strong style={{ fontSize: '1.35rem', color: '#34d399' }}>
              {formatBRL(valorTotalCalculadoForm)}
            </strong>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-prop-pag`}>Condição de Pagamento *</label>
            <input
              id={`${baseId}-prop-pag`}
              name="condicaoPagamento"
              type="text"
              required
              value={propostaForm.condicaoPagamento}
              onChange={(e) => setPropostaForm({ ...propostaForm, condicaoPagamento: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-prazo`}>Prazo de Entrega (dias úteis) *</label>
              <input
                id={`${baseId}-prop-prazo`}
                name="prazoEntregaDias"
                type="number"
                min="1"
                required
                inputMode="numeric"
                value={propostaForm.prazoEntregaDias}
                onChange={(e) => setPropostaForm({ ...propostaForm, prazoEntregaDias: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-prop-val`}>Validade da Proposta (dias) *</label>
              <input
                id={`${baseId}-prop-val`}
                name="validadeDias"
                type="number"
                min="1"
                required
                inputMode="numeric"
                value={propostaForm.validadeDias}
                onChange={(e) => setPropostaForm({ ...propostaForm, validadeDias: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-prop-obs`}>Observações Técnicas & Customizações</label>
            <textarea
              id={`${baseId}-prop-obs`}
              name="observacoes"
              rows={3}
              value={propostaForm.observacoes}
              onChange={(e) => setPropostaForm({ ...propostaForm, observacoes: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="erp-dialog-footer">
            <button
              type="button"
              onClick={() => setModalPropostaAberto(false)}
              className="comercial-btn comercial-btn--secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="comercial-btn comercial-btn--primary"
            >
              {salvando ? 'Salvando...' : propostaEditandoId ? 'Salvar Alterações' : 'Emitir & Salvar Proposta'}
            </button>
          </div>
        </form>
      </NativeModalDialog>

      {/* MODAL NATIVE DIALOG: NOVO / EDITAR CLIENTE */}
      <NativeModalDialog
        open={modalClienteAberto}
        onClose={() => setModalClienteAberto(false)}
        labelledBy={`${baseId}-modal-cli-title`}
        className="erp-dialog--md"
      >
        <div className="erp-dialog-header">
          <h1 id={`${baseId}-modal-cli-title`} className="erp-dialog-title">
            <Building2 size={20} color="#38bdf8" />
            <span>{clienteEditandoId ? 'Editar Cliente Comercial' : 'Cadastrar Novo Cliente'}</span>
          </h1>
          <button
            type="button"
            onClick={() => setModalClienteAberto(false)}
            className="erp-dialog-close"
            aria-label="Fechar janela de cliente"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmitCliente} className="comercial-form" aria-labelledby={`${baseId}-modal-cli-title`}>
          <div className="comercial-field">
            <label htmlFor={`${baseId}-cli-razao`}>Razão Social / Nome do Cliente *</label>
            <input
              id={`${baseId}-cli-razao`}
              name="razaoSocial"
              type="text"
              required
              autoFocus
              autoComplete="organization"
              placeholder="Ex: Aeroclube de Boituva"
              value={clienteForm.razaoSocial}
              onChange={(e) => setClienteForm({ ...clienteForm, razaoSocial: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-cli-doc`}>CNPJ / CPF</label>
              <input
                id={`${baseId}-cli-doc`}
                name="documento"
                type="text"
                autoCorrect="off"
                spellCheck={false}
                placeholder="00.000.000/0001-00"
                value={clienteForm.documento}
                onChange={(e) => setClienteForm({ ...clienteForm, documento: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-cli-seg`}>Segmento</label>
              <select
                id={`${baseId}-cli-seg`}
                name="segmento"
                value={clienteForm.segmento}
                onChange={(e) => setClienteForm({ ...clienteForm, segmento: e.target.value })}
                className="comercial-input"
              >
                {SEGMENTOS_CLIENTE.map((seg) => (
                  <option key={seg} value={seg}>{seg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-cli-contato`}>Contato Principal</label>
              <input
                id={`${baseId}-cli-contato`}
                name="contato"
                type="text"
                autoComplete="name"
                placeholder="Nome do responsável"
                value={clienteForm.contato}
                onChange={(e) => setClienteForm({ ...clienteForm, contato: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-cli-cidade`}>Cidade / UF</label>
              <input
                id={`${baseId}-cli-cidade`}
                name="cidadeUf"
                type="text"
                placeholder="Boituva - SP"
                value={clienteForm.cidadeUf}
                onChange={(e) => setClienteForm({ ...clienteForm, cidadeUf: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-form-grid-2">
            <div className="comercial-field">
              <label htmlFor={`${baseId}-cli-email`}>E-mail</label>
              <input
                id={`${baseId}-cli-email`}
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="comercial@cliente.com.br"
                value={clienteForm.email}
                onChange={(e) => setClienteForm({ ...clienteForm, email: e.target.value })}
                className="comercial-input"
              />
            </div>

            <div className="comercial-field">
              <label htmlFor={`${baseId}-cli-tel`}>Telefone / WhatsApp</label>
              <input
                id={`${baseId}-cli-tel`}
                name="telefone"
                type="tel"
                autoComplete="tel"
                placeholder="(15) 99999-9999"
                value={clienteForm.telefone}
                onChange={(e) => setClienteForm({ ...clienteForm, telefone: e.target.value })}
                className="comercial-input"
              />
            </div>
          </div>

          <div className="comercial-field">
            <label htmlFor={`${baseId}-cli-obs`}>Observações Comerciais</label>
            <textarea
              id={`${baseId}-cli-obs`}
              name="observacoes"
              rows={2}
              value={clienteForm.observacoes}
              onChange={(e) => setClienteForm({ ...clienteForm, observacoes: e.target.value })}
              className="comercial-input"
            />
          </div>

          <div className="erp-dialog-footer">
            <button
              type="button"
              onClick={() => setModalClienteAberto(false)}
              className="comercial-btn comercial-btn--secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="comercial-btn comercial-btn--primary"
            >
              {salvando ? 'Salvando...' : clienteEditandoId ? 'Salvar Cliente' : 'Cadastrar Cliente'}
            </button>
          </div>
        </form>
      </NativeModalDialog>

      {/* MODAL NATIVE DIALOG: VISUALIZAR / IMPRIMIR PROPOSTA (PDF) */}
      <NativeModalDialog
        open={Boolean(propostaVisualizando)}
        onClose={() => setPropostaVisualizandoId(null)}
        labelledBy={`${baseId}-modal-preview-title`}
        className="erp-dialog--xl erp-dialog--flush"
      >
        {propostaVisualizando && (
          <div>
            <div className="erp-dialog-header no-print" style={{ padding: '1rem 1.5rem', marginBottom: 0 }}>
              <h1 id={`${baseId}-modal-preview-title`} className="erp-dialog-title">
                <FileText size={20} color="#38bdf8" />
                <span>Proposta Comercial {propostaVisualizando.numeroProposta}</span>
              </h1>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                {propostaVisualizando.status !== 'Aprovada' && (
                  <button
                    type="button"
                    disabled={gerandoOPId === propostaVisualizando.id}
                    onClick={() => handleConverterEmOP(propostaVisualizando)}
                    className="comercial-btn comercial-btn--primary"
                    style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                  >
                    <Factory size={15} /> Aprovar & Gerar OP
                  </button>
                )}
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
                  onClick={() => setPropostaVisualizandoId(null)}
                  className="erp-dialog-close"
                  aria-label="Fechar visualização da proposta"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="proposal-print-sheet">
              <div className="proposal-sheet-header">
                <div>
                  <img
                    src={logoGolfier}
                    alt="Golfier Balloons"
                    style={{ height: '56px', marginBottom: '0.5rem', display: 'block' }}
                  />
                  <div style={{ fontSize: '0.8rem', color: '#475569', lineHeight: 1.5 }}>
                    <strong>Golfier Balloons Indústria Aeronáutica LTDA</strong>
                    <br />
                    CNPJ: 12.345.678/0001-90 • Inscrição ANAC Nº 9874
                    <br />
                    Pólo Aeronáutico de Boituva - SP | (15) 3322-1000
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h2 style={{ color: '#0284c7', fontSize: '1.55rem', fontWeight: 800, margin: 0 }}>
                    PROPOSTA COMERCIAL
                  </h2>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginTop: '0.2rem' }}>
                    {propostaVisualizando.numeroProposta}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
                    Emissão: {propostaVisualizando.dataEmissao}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#16a34a', fontWeight: 700 }}>
                    Validade: {propostaVisualizando.validadeDias} dias
                  </div>
                </div>
              </div>

              <div className="proposal-client-box">
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                    Dados do Cliente / Contratante
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>
                    {propostaVisualizando.cliente}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                    A/C: {propostaVisualizando.contato}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                    Contatos & Consultor
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#475569' }}>
                    E-mail: {propostaVisualizando.email || 'Não informado'}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#475569' }}>
                    Telefone: {propostaVisualizando.telefone || 'Não informado'}
                  </div>
                  {propostaVisualizando.vendedor && (
                    <div style={{ fontSize: '0.84rem', color: '#475569' }}>
                      Consultor: {propostaVisualizando.vendedor}
                    </div>
                  )}
                </div>
              </div>

              <h3 style={{ color: '#0f172a', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.4rem' }}>
                ESPECIFICAÇÕES DOS BALÕES & EQUIPAMENTOS AERONÁUTICOS
              </h3>

              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.75rem' }}>
                <thead>
                  <tr style={{ background: '#0284c7', color: '#ffffff', textAlign: 'left', fontSize: '0.84rem' }}>
                    <th style={{ padding: '0.65rem' }}>Item / Descrição do Modelo</th>
                    <th style={{ padding: '0.65rem', textAlign: 'center' }}>Qtd</th>
                    <th style={{ padding: '0.65rem', textAlign: 'right' }}>Valor Unit.</th>
                    <th style={{ padding: '0.65rem', textAlign: 'right' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', fontSize: '0.9rem' }}>
                    <td style={{ padding: '0.85rem 0.65rem' }}>
                      <strong style={{ color: '#0f172a' }}>{propostaVisualizando.modeloBOM}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                        Inclui envelope em nylon resinado 40D, cesto em junco reforçado, queimador duplo inox e sistema de desinsuflação certificado.
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 0.65rem', textAlign: 'center', fontWeight: 700 }}>
                      {propostaVisualizando.quantidade}
                    </td>
                    <td style={{ padding: '0.85rem 0.65rem', textAlign: 'right' }}>
                      {formatBRL(propostaVisualizando.valorUnitario)}
                    </td>
                    <td style={{ padding: '0.85rem 0.65rem', textAlign: 'right', fontWeight: 700 }}>
                      {formatBRL((Number(propostaVisualizando.quantidade) || 1) * (Number(propostaVisualizando.valorUnitario) || 0))}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.75rem' }}>
                <div style={{ width: '320px', background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#475569', marginBottom: '0.4rem' }}>
                    <span>Subtotal:</span>
                    <span>
                      {formatBRL((Number(propostaVisualizando.quantidade) || 1) * (Number(propostaVisualizando.valorUnitario) || 0))}
                    </span>
                  </div>
                  {Number(propostaVisualizando.desconto) > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#dc2626', marginBottom: '0.4rem' }}>
                      <span>Desconto Comercial:</span>
                      <span>- {formatBRL(propostaVisualizando.desconto)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 800, color: '#0284c7', borderTop: '2px solid #e2e8f0', paddingTop: '0.5rem' }}>
                    <span>TOTAL DA PROPOSTA:</span>
                    <span>{formatBRL(propostaVisualizando.valorTotal)}</span>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f1f5f9', padding: '1rem 1.2rem', borderRadius: '8px', fontSize: '0.85rem', color: '#334155', marginBottom: '2.25rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '0.35rem', color: '#0f172a' }}>
                  CONDIÇÕES GERAIS DE FORNECIMENTO:
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.6 }}>
                  <li><strong>Condições de Pagamento:</strong> {propostaVisualizando.condicaoPagamento}</li>
                  <li><strong>Prazo Estimado de Fabricação:</strong> {propostaVisualizando.prazoEntregaDias} dias úteis após confirmação do pedido.</li>
                  <li><strong>Garantia Aeronáutica:</strong> 12 meses contra defeitos de fabricação ou 100 horas de voo.</li>
                  {propostaVisualizando.observacoes && (
                    <li><strong>Observações:</strong> {propostaVisualizando.observacoes}</li>
                  )}
                </ul>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginTop: '2.5rem', textAlign: 'center' }}>
                <div>
                  <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '0.5rem', fontWeight: 700, color: '#0f172a', fontSize: '0.85rem' }}>
                    Golfier Balloons Indústria Aeronáutica
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Departamento Comercial</div>
                </div>
                <div>
                  <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '0.5rem', fontWeight: 700, color: '#0f172a', fontSize: '0.85rem' }}>
                    {propostaVisualizando.cliente}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Aceite do Cliente</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </NativeModalDialog>
    </div>
  );
}
