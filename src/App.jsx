import React, { useState, useEffect } from 'react';
import { 
  Factory, 
  Package, 
  Users, 
  TrendingUp, 
  Flame, 
  ShieldCheck,
  Shield,
  UserPlus,
  Lock,
  ChevronDown,
  ChevronRight,
  FolderTree,
  LogOut,
  KeyRound,
  Mail,
  Crown,
  Key,
  CheckCircle2,
  Trash2,
  Search,
  Plus,
  Filter,
  AlertTriangle,
  Layers,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  Boxes,
  PieChart,
  PlusCircle,
  Component,
  Calendar,
  Clock,
  PlayCircle,
  CheckCircle,
  PauseCircle,
  ArrowRight,
  Wrench,
  ClipboardList,
  CheckSquare,
  Activity,
  DollarSign,
  Send,
  Printer,
  Download,
  Eye,
  FileCheck,
  Building2,
  Phone,
  Briefcase
} from 'lucide-react';
import { auth, db } from './firebase';
import { 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  updatePassword
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  setDoc,
  arrayUnion,
  query,
  orderBy,
  where
} from 'firebase/firestore';
import ComercialScreen from './components/ComercialScreen';
import QualidadeScreen from './components/QualidadeScreen';
import logoGolfier from './assets/logo_original_transparent.png';
import './index.css';

// Initial Mock Data if Firestore is empty
const INITIAL_ITENS = [
  {
    codigo: 'TEC-NYL-01',
    nome: 'Tecido Nylon Ripstop 40D Resinado',
    categoria: 'Tecidos & Envelopes',
    unidade: 'Metros',
    quantidadeTotal: 4850,
    estoqueMinimo: 1000,
    estoqueMaximo: 8000,
    localizacao: 'Prateleira A-04',
    lotes: [
      { numLote: 'LT-2026-N90', qtd: 2500, dataEntrada: '12/09/2026', fornecedor: 'Apex Fabrics Inc' },
      { numLote: 'LT-2026-N91', qtd: 2350, dataEntrada: '25/09/2026', fornecedor: 'Apex Fabrics Inc' }
    ]
  },
  {
    codigo: 'TEC-NOMEX-02',
    nome: 'Tecido Nomex Anti-Chama (Boca do Balão)',
    categoria: 'Tecidos & Envelopes',
    unidade: 'Metros',
    quantidadeTotal: 420,
    estoqueMinimo: 500,
    estoqueMaximo: 2000,
    localizacao: 'Prateleira A-08',
    lotes: [
      { numLote: 'LT-NOM-88', qtd: 420, dataEntrada: '05/08/2026', fornecedor: 'Dupont Protective' }
    ]
  },
  {
    codigo: 'CAB-KEV-08',
    nome: 'Cabo de Kevlar Aeronáutico 4mm',
    categoria: 'Cabos & Cargas',
    unidade: 'Metros',
    quantidadeTotal: 1200,
    estoqueMinimo: 300,
    estoqueMaximo: 3000,
    localizacao: 'Caixa B-12',
    lotes: [
      { numLote: 'LT-KEV-102', qtd: 1200, dataEntrada: '18/09/2026', fornecedor: 'AeroCables Br' }
    ]
  },
  {
    codigo: 'QUEIM-DBL-01',
    nome: 'Maçarico / Queimador Duplo Inox High-Output',
    categoria: 'Queimadores & Válvulas',
    unidade: 'Unidades',
    quantidadeTotal: 6,
    estoqueMinimo: 2,
    estoqueMaximo: 15,
    localizacao: 'Setor C-01',
    lotes: [
      { numLote: 'LT-QMD-04', qtd: 6, dataEntrada: '01/09/2026', fornecedor: 'Golfier Power Burners' }
    ]
  },
  {
    codigo: 'VALV-TOPO-03',
    nome: 'Válvula de Parachute de Desinsuflação',
    categoria: 'Queimadores & Válvulas',
    unidade: 'Kits',
    quantidadeTotal: 8,
    estoqueMinimo: 4,
    estoqueMaximo: 20,
    localizacao: 'Setor C-03',
    lotes: [
      { numLote: 'LT-VAL-99', qtd: 8, dataEntrada: '14/09/2026', fornecedor: 'Golfier Mechanical' }
    ]
  },
  {
    codigo: 'CST-BAMBU-02',
    nome: 'Cesto de Junco & Bambu Reforçado (4 a 6 Passag.)',
    categoria: 'Cestos & Estruturas',
    unidade: 'Unidades',
    quantidadeTotal: 3,
    estoqueMinimo: 3,
    estoqueMaximo: 10,
    localizacao: 'Galpão Principal D-01',
    lotes: [
      { numLote: 'LT-CST-22', qtd: 3, dataEntrada: '20/09/2026', fornecedor: 'Golfier Weaving Co.' }
    ]
  }
];

const INITIAL_BOMS = [
  {
    nomeModelo: 'Balão N-90 Ripstop Standard (2.500m³)',
    categoria: 'Balões Esportivos',
    etapas: [
      {
        nomeEtapa: '1. Corte do Envelope',
        consumiveis: [
          { codigo: 'TEC-NYL-01', nome: 'Tecido Nylon Ripstop 40D Resinado', qtdNecessaria: 950, unidade: 'Metros' },
          { codigo: 'TEC-NOMEX-02', nome: 'Tecido Nomex Anti-Chama (Boca do Balão)', qtdNecessaria: 65, unidade: 'Metros' }
        ]
      },
      {
        nomeEtapa: '2. Costura e Cordoaria',
        consumiveis: [
          { codigo: 'CAB-KEV-08', nome: 'Cabo de Kevlar Aeronáutico 4mm', qtdNecessaria: 180, unidade: 'Metros' }
        ]
      },
      {
        nomeEtapa: '3. Montagem do Cesto & Queimador',
        consumiveis: [
          { codigo: 'QUEIM-DBL-01', nome: 'Maçarico / Queimador Duplo Inox High-Output', qtdNecessaria: 1, unidade: 'Unidades' },
          { codigo: 'VALV-TOPO-03', nome: 'Válvula de Parachute de Desinsuflação', qtdNecessaria: 1, unidade: 'Kits' },
          { codigo: 'CST-BAMBU-02', nome: 'Cesto de Junco & Bambu Reforçado', qtdNecessaria: 1, unidade: 'Unidades' }
        ]
      }
    ]
  },
  {
    nomeModelo: 'Balão N-105 Esportivo High Performance (3.000m³)',
    categoria: 'Balões Esportivos',
    etapas: [
      {
        nomeEtapa: '1. Corte do Envelope',
        consumiveis: [
          { codigo: 'TEC-NYL-01', nome: 'Tecido Nylon Ripstop 40D Resinado', qtdNecessaria: 1180, unidade: 'Metros' },
          { codigo: 'TEC-NOMEX-02', nome: 'Tecido Nomex Anti-Chama (Boca do Balão)', qtdNecessaria: 80, unidade: 'Metros' }
        ]
      },
      {
        nomeEtapa: '2. Costura e Cordoaria',
        consumiveis: [
          { codigo: 'CAB-KEV-08', nome: 'Cabo de Kevlar Aeronáutico 4mm', qtdNecessaria: 220, unidade: 'Metros' }
        ]
      },
      {
        nomeEtapa: '3. Montagem do Cesto & Queimador',
        consumiveis: [
          { codigo: 'QUEIM-DBL-01', nome: 'Maçarico / Queimador Duplo Inox High-Output', qtdNecessaria: 1, unidade: 'Unidades' },
          { codigo: 'VALV-TOPO-03', nome: 'Válvula de Parachute de Desinsuflação', qtdNecessaria: 1, unidade: 'Kits' },
          { codigo: 'CST-BAMBU-02', nome: 'Cesto de Junco & Bambu Reforçado', qtdNecessaria: 1, unidade: 'Unidades' }
        ]
      }
    ]
  }
];

const INITIAL_OPS = [
  {
    codigoOP: 'OP-2026-001',
    cliente: 'Aeroclube São Paulo',
    modelo: 'Balão N-90 Ripstop Standard (2.500m³)',
    quantidade: 1,
    prioridade: 'Alta',
    dataEmissao: '01/10/2026',
    previsaoEntrega: '15/10/2026',
    statusGeral: 'Em Produção',
    etapaAtual: '1. Corte do Envelope',
    progressoPct: 35,
    historicoEtapas: [
      { 
        nomeEtapa: '1. Corte do Envelope', 
        status: 'Em Andamento', 
        responsavel: 'Carlos Silva', 
        dataInicio: '01/10/2026',
        dataFim: '-',
        insumosConsumidos: [
          { itemCodigo: 'TEC-NYL-01', nome: 'Tecido Nylon Ripstop 40D Resinado', numLote: 'LT-2026-N90', qtdConsumida: 950, unidade: 'Metros' }
        ]
      },
      { 
        nomeEtapa: '2. Costura e Cordoaria', 
        status: 'Pendente', 
        responsavel: 'Maria Santos', 
        dataInicio: '-',
        dataFim: '-',
        insumosConsumidos: []
      },
      { 
        nomeEtapa: '3. Montagem do Cesto & Queimador', 
        status: 'Pendente', 
        responsavel: 'Roberto Lima', 
        dataInicio: '-',
        dataFim: '-',
        insumosConsumidos: []
      }
    ]
  },
  {
    codigoOP: 'OP-2026-002',
    cliente: 'Balonismo Brasil VIP',
    modelo: 'Balão N-105 Esportivo High Performance (3.000m³)',
    quantidade: 2,
    prioridade: 'Urgente',
    dataEmissao: '28/09/2026',
    previsaoEntrega: '10/10/2026',
    statusGeral: 'Em Produção',
    etapaAtual: '2. Costura e Cordoaria',
    progressoPct: 65,
    historicoEtapas: [
      { 
        nomeEtapa: '1. Corte do Envelope', 
        status: 'Concluído', 
        responsavel: 'Carlos Silva', 
        dataInicio: '28/09/2026',
        dataFim: '30/09/2026',
        insumosConsumidos: [
          { itemCodigo: 'TEC-NYL-01', nome: 'Tecido Nylon Ripstop 40D Resinado', numLote: 'LT-2026-N90', qtdConsumida: 1180, unidade: 'Metros' }
        ]
      },
      { 
        nomeEtapa: '2. Costura e Cordoaria', 
        status: 'Em Andamento', 
        responsavel: 'Maria Santos', 
        dataInicio: '01/10/2026',
        dataFim: '-',
        insumosConsumidos: []
      },
      { 
        nomeEtapa: '3. Montagem do Cesto & Queimador', 
        status: 'Pendente', 
        responsavel: 'Roberto Lima', 
        dataInicio: '-',
        dataFim: '-',
        insumosConsumidos: []
      }
    ]
  }
];

const INITIAL_PROPOSTAS = [
  {
    numeroProposta: 'PROP-2026-088',
    cliente: 'Sky Adventures & Turismo de Aventura LTDA',
    contato: 'Capitão Eduardo Ramos',
    email: 'eduardo@skyadventures.com.br',
    telefone: '(11) 98765-4321',
    vendedor: 'Equipe Comercial Golfier',
    modeloBOM: 'Balão N-105 Esportivo High Performance (3.000m³)',
    quantidade: 1,
    valorUnitario: 145000.00,
    desconto: 5000.00,
    valorTotal: 140000.00,
    condicaoPagamento: '40% no Pedido + 40% no Início da Costura + 20% na Entrega Certificada ANAC',
    prazoEntregaDias: 30,
    validadeDias: 15,
    dataEmissao: '02/10/2026',
    status: 'Em Negociação',
    observacoes: 'Incluso logotipo personalizado impresso por sublimação aeronáutica em 2 gomos opostos do envelope.'
  },
  {
    numeroProposta: 'PROP-2026-089',
    cliente: 'Aeroclube de Boituva',
    contato: 'Marcos Vinicius',
    email: 'comercial@aeroclubeboituva.com.br',
    telefone: '(15) 99123-8899',
    vendedor: 'Equipe Comercial Golfier',
    modeloBOM: 'Balão N-90 Ripstop Standard (2.500m³)',
    quantidade: 2,
    valorUnitario: 115000.00,
    desconto: 10000.00,
    valorTotal: 220000.00,
    condicaoPagamento: '50% Entrada + 50% no Faturamento com Nota Fiscal Aeronáutica',
    prazoEntregaDias: 45,
    validadeDias: 10,
    dataEmissao: '01/10/2026',
    status: 'Aprovada',
    observacoes: 'Acompanha 2 cestos reforçados para 4 passageiros e queimador inox de alta performance.'
  },
  {
    numeroProposta: 'PROP-2026-090',
    cliente: 'Balonismo Brasil VIP',
    contato: 'Fernanda Albuquerque',
    email: 'fernanda@balonismobrasilvip.com.br',
    telefone: '(19) 99812-4410',
    vendedor: 'Equipe Comercial Golfier',
    modeloBOM: 'Balão N-105 Esportivo High Performance (3.000m³)',
    quantidade: 1,
    valorUnitario: 148000.00,
    desconto: 3000.00,
    valorTotal: 145000.00,
    condicaoPagamento: '50% Entrada + 50% na Entrega com Vistoria ANAC',
    prazoEntregaDias: 35,
    validadeDias: 15,
    dataEmissao: '02/10/2026',
    status: 'Enviada',
    observacoes: 'Paleta de cores personalizada azul royal, dourado e branco.'
  }
];

const INITIAL_CLIENTES = [
  {
    razaoSocial: 'Sky Adventures & Turismo de Aventura LTDA',
    documento: '28.451.902/0001-34',
    contato: 'Capitão Eduardo Ramos',
    email: 'eduardo@skyadventures.com.br',
    telefone: '(11) 98765-4321',
    cidadeUf: 'Boituva - SP',
    segmento: 'Turismo & Voos Panorâmicos',
    observacoes: 'Operadora de voos turísticos em expansão de frota para temporada 2026/2027.'
  },
  {
    razaoSocial: 'Aeroclube de Boituva',
    documento: '45.112.334/0001-10',
    contato: 'Marcos Vinicius',
    email: 'comercial@aeroclubeboituva.com.br',
    telefone: '(15) 99123-8899',
    cidadeUf: 'Boituva - SP',
    segmento: 'Aeroclube / Escola',
    observacoes: 'Cliente recorrente com foco em balões escola e certificação ANAC.'
  },
  {
    razaoSocial: 'Balonismo Brasil VIP',
    documento: '33.890.120/0001-77',
    contato: 'Fernanda Albuquerque',
    email: 'fernanda@balonismobrasilvip.com.br',
    telefone: '(19) 99812-4410',
    cidadeUf: 'Campinas - SP',
    segmento: 'Turismo & Voos Panorâmicos',
    observacoes: 'Demanda recorrente por envelopes personalizados e cestos de alta capacidade.'
  },
  {
    razaoSocial: 'Aeroclube São Paulo',
    documento: '61.209.445/0001-55',
    contato: 'Cmte. Henrique Duarte',
    email: 'operacoes@aeroclubesp.org.br',
    telefone: '(11) 97410-2200',
    cidadeUf: 'São Paulo - SP',
    segmento: 'Aeroclube / Escola',
    observacoes: 'Parceiro institucional com pedidos anuais de manutenção e novos envelopes.'
  }
];

const INITIAL_INSPECOES = [
  {
    codigoInspecao: 'INSP-2026-041',
    tipo: 'Inspeção de Processo (Corte & Costura)',
    codigoOP: 'OP-2026-002',
    cliente: 'Balonismo Brasil VIP',
    modelo: 'Balão N-105 Esportivo High Performance (3.000m³)',
    loteReferencia: 'LT-2026-N90',
    inspetor: 'Eng. Juliana Ferreira (CQ ANAC)',
    dataInspecao: '01/10/2026',
    resultado: 'Aprovado',
    observacoes: 'Costura dupla francesa e alinhamento dos 24 gomos dentro da tolerância RBAC 31.',
    checklist: [
      { item: 'Gabarito de corte dos gomos conferido (tolerância ±2mm)', status: 'Conforme' },
      { item: 'Costura dupla francesa com tensão de linha calibrada', status: 'Conforme' },
      { item: 'Costura da boca em Nomex anti-chama sem falhas ou desfiamentos', status: 'Conforme' },
      { item: 'Fixação das fitas verticais de carga e cabos Kevlar verificada', status: 'Conforme' }
    ]
  },
  {
    codigoInspecao: 'INSP-2026-042',
    tipo: 'Inspeção de Recebimento de Matéria-Prima',
    codigoOP: 'OP-2026-001',
    cliente: 'Aeroclube São Paulo',
    modelo: 'Balão N-90 Ripstop Standard (2.500m³)',
    loteReferencia: 'LT-NOM-88',
    inspetor: 'Eng. Juliana Ferreira (CQ ANAC)',
    dataInspecao: '02/10/2026',
    resultado: 'Em Inspeção',
    observacoes: 'Aguardando confirmação do ensaio de resistência à chama da amostra do rolo #3.',
    checklist: [
      { item: 'Certificado de qualidade do fornecedor anexado ao lote', status: 'Conforme' },
      { item: 'Teste de porosidade / permeabilidade do tecido dentro da tolerância', status: 'Conforme' },
      { item: 'Integridade visual, gramatura e cor conforme especificação BOM', status: 'Pendente' },
      { item: 'Identificação e rastreabilidade do número de lote validadas', status: 'Conforme' }
    ]
  }
];

const INITIAL_RNCS = [
  {
    codigoRNC: 'RNC-2026-014',
    titulo: 'Desvio de tonalidade e gramatura em borda do lote de Nomex anti-chama',
    origem: 'Recebimento de Lote / Fornecedor',
    severidade: 'Maior',
    codigoOP: 'OP-2026-001',
    loteAfetado: 'LT-NOM-88',
    descricao: 'Durante conferência de recebimento foi identificada variação de espessura de 6% nos primeiros 15 metros do rolo.',
    causaRaiz: 'Ajuste de calandragem no fornecedor sem bloqueio de extremidade de rolo na expedição.',
    acaoContencao: 'Segregados 20 metros iniciais em área de quarentena CQ; restante do lote liberado após ensaio.',
    acaoCorretiva: 'Emitir notificação técnica ao fornecedor Dupont Protective e exigir laudo por extremidade de rolo.',
    responsavel: 'Eng. Juliana Ferreira',
    prazo: '2026-10-12',
    status: 'Plano de Ação',
    dataAbertura: '01/10/2026'
  },
  {
    codigoRNC: 'RNC-2026-013',
    titulo: 'Calibração de torquímetro da bancada de montagem de queimadores vencendo em 5 dias',
    origem: 'Auditoria Interna SGQ',
    severidade: 'Menor',
    codigoOP: '',
    loteAfetado: '',
    descricao: 'Auditoria interna ISO 9001 apontou certificado RBC do torquímetro TQ-02 próximo do vencimento.',
    causaRaiz: 'Alerta de calibração estava apenas em planilha local e não integrado ao ERP.',
    acaoContencao: 'Equipamento substituído pelo torquímetro reserva TQ-03 calibrado.',
    acaoCorretiva: 'Enviar TQ-02 para laboratório RBC e registrar controle no calendário SGQ.',
    responsavel: 'Roberto Lima',
    prazo: '2026-10-05',
    status: 'Encerrada',
    dataAbertura: '26/09/2026'
  }
];

const INITIAL_DOCUMENTOS_SGQ = [
  {
    codigo: 'MQ-SGQ-001',
    titulo: 'Manual do Sistema de Gestão da Qualidade Aeronáutica',
    categoria: 'Manual da Qualidade (MQ)',
    revisao: 'Rev. 04',
    normaReferencia: 'ISO 9001:2015 • RBAC 21 / RBAC 31',
    responsavel: 'Eng. Juliana Ferreira',
    aprovador: 'Angelo Dallagnol (Diretor Técnico)',
    dataEmissao: '15/01/2026',
    dataValidade: '2027-01-15',
    status: 'Vigente',
    opVinculada: '',
    loteVinculado: '',
    resumoEscopo: 'Define política da qualidade, contexto da organização, mapeamento de processos e governança SGQ.',
    conteudoDocumento:
      '1. POLÍTICA DA QUALIDADE GOLFIER BALLOONS\nProjetar, fabricar e certificar balões de ar quente tripulados com excelência em segurança aeronáutica, rastreabilidade integral de matérias-primas e melhoria contínua do Sistema de Gestão da Qualidade.\n\n2. ESCOPO DO SGQ\nAbrange comercialização, engenharia BOM, suprimentos, corte e costura de envelopes, montagem de queimadores e cestos, testes de inflação e entrega certificada ANAC.\n\n3. CONTROLE DE REGISTROS\nTodos os lotes consumidos em Ordens de Produção e laudos de inspeção são mantidos em formato digital auditável por no mínimo 10 anos.'
  },
  {
    codigo: 'POP-COR-004',
    titulo: 'Procedimento Operacional de Corte e Costura Estrutural de Envelopes',
    categoria: 'Procedimento Operacional (POP)',
    revisao: 'Rev. 03',
    normaReferencia: 'RBAC 31 • Especificação Nylon 40D',
    responsavel: 'Maria Santos',
    aprovador: 'Eng. Juliana Ferreira',
    dataEmissao: '10/06/2026',
    dataValidade: '2027-06-10',
    status: 'Vigente',
    opVinculada: '',
    loteVinculado: '',
    resumoEscopo: 'Padroniza gabaritos de corte, ponto de costura dupla francesa, reforço de boca em Nomex e fitas de carga.',
    conteudoDocumento:
      '1. CONDIÇÕES PRÉVIAS\nConfirmar aprovação do lote de Tecido Nylon Ripstop 40D e Tecido Nomex na inspeção de recebimento.\n\n2. EXECUÇÃO DO CORTE\nCortar gomos sobre mesa calibrada com tolerância máxima de ±2mm.\n\n3. COSTURA E INSPEÇÃO EM PROCESSO\nAplicar costura dupla francesa com linha de alta tenacidade protegida contra UV. Acionar CQ antes da montagem das fitas verticais de Kevlar.'
  },
  {
    codigo: 'IT-QMD-012',
    titulo: 'Instrução de Trabalho — Teste Hidrostático e de Chama de Queimadores Duplos',
    categoria: 'Instrução de Trabalho (IT)',
    revisao: 'Rev. 02',
    normaReferencia: 'RBAC 31.47 • Segurança GLP',
    responsavel: 'Roberto Lima',
    aprovador: 'Eng. Juliana Ferreira',
    dataEmissao: '20/08/2026',
    dataValidade: '2027-08-20',
    status: 'Em Revisão',
    opVinculada: '',
    loteVinculado: '',
    resumoEscopo: 'Detalha ensaio de estanqueidade, pressão de trabalho das válvulas e estabilidade da chama piloto.',
    conteudoDocumento:
      '1. ENSAIO DE ESTANQUEIDADE\nPressurizar linha a 1,5x a pressão nominal de operação por 15 minutos sem queda de manômetro.\n\n2. TESTE DE ACIONAMENTO\nExecutar 20 ciclos completos de válvula principal e chama piloto registrando vazão e retorno imediato ao fechamento.'
  },
  {
    codigo: 'CERT-ANAC-031',
    titulo: 'Dossiê de Conformidade RBAC 31 — Série Balões N-90 e N-105',
    categoria: 'Certificação ANAC / RBAC',
    revisao: 'Rev. 05',
    normaReferencia: 'ANAC RBAC 31 / RBAC 21',
    responsavel: 'Eng. Juliana Ferreira',
    aprovador: 'Angelo Dallagnol (Diretor Técnico)',
    dataEmissao: '01/03/2026',
    dataValidade: '2027-03-01',
    status: 'Vigente',
    opVinculada: 'OP-2026-002',
    loteVinculado: 'LT-2026-N90',
    resumoEscopo: 'Requisitos de aeronavegabilidade, memoriais de cálculo estrutural e checklists obrigatórios para liberação.',
    conteudoDocumento:
      '1. AERONAVEGABILIDADE\nEste dossiê consolida os critérios de conformidade exigidos pela ANAC para emissão do Certificado de Aeronavegabilidade Especial e liberação de entrega dos modelos N-90 e N-105.\n\n2. DOCUMENTOS OBRIGATÓRIOS NA ENTREGA\n- Laudo de Inspeção Final CQ assinado;\n- Mapa de rastreabilidade de lotes da OP;\n- Manual de Voo (AFM) e Caderneta de Manutenção.'
  }
];

function App() {
  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState('grupodallax@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // First Login Password Reset Modal State
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const [activeTab, setActiveTab] = useState('comercial'); // Default 'comercial', 'dashboard', 'programacao', 'apontamento', 'estoque', 'bom', 'usuarios'
  
  // Real Firestore State
  const [itensEstoque, setItensEstoque] = useState([]);
  const [bomModelos, setBomModelos] = useState([]);
  const [ordensProducao, setOrdensProducao] = useState([]);
  const [propostasComerciais, setPropostasComerciais] = useState([]);
  const [clientesComerciais, setClientesComerciais] = useState([]);
  const [inspecoesQualidade, setInspecoesQualidade] = useState([]);
  const [rncsQualidade, setRncsQualidade] = useState([]);
  const [documentosQualidade, setDocumentosQualidade] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Inventory State
  const [buscaEstoque, setBuscaEstoque] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('todos');

  // Modal State
  const [modalNovoItem, setModalNovoItem] = useState(false);
  const [modalEntradaLote, setModalEntradaLote] = useState(false);
  const [modalNovaBOM, setModalNovaBOM] = useState(false);
  const [modalNovaOP, setModalNovaOP] = useState(false);
  const [modalApontarFabrica, setModalApontarFabrica] = useState(false);
  const [opApontando, setOpApontando] = useState(null);
  const [etapaIndexApontando, setEtapaIndexApontando] = useState(null);
  const [itemSelecionadoLote, setItemSelecionadoLote] = useState(null);
  const [savingItem, setSavingItem] = useState(false);

  // State for Apontamento de Fábrica Modal Form
  const [apontamentoForm, setApontamentoForm] = useState({
    responsavel: 'Carlos Silva (Operador Fábrica)',
    itemCodigoConsumo: '',
    numLoteConsumo: '',
    qtdConsumida: 0
  });

  const [novoItemForm, setNovoItemForm] = useState({
    codigo: '',
    nome: '',
    categoria: 'Tecidos & Envelopes',
    unidade: 'Metros',
    estoqueMinimo: 100,
    estoqueMaximo: 1000,
    localizacao: 'Galpão A',
    qtdInicial: 0,
    loteInicial: 'LT-2026-01',
    fornecedorInicial: 'Fornecedor Exemplo'
  });

  const [novoLoteForm, setNovoLoteForm] = useState({
    numLote: '',
    qtd: 0,
    fornecedor: '',
    dataEntrada: new Date().toLocaleDateString('pt-BR')
  });

  const [novaBOMForm, setNovaBOMForm] = useState({
    nomeModelo: '',
    categoria: 'Balões Esportivos',
    etapas: [
      {
        nomeEtapa: '1. Corte do Envelope',
        consumiveis: [{ itemCodigo: '', qtdNecessaria: 1 }]
      }
    ]
  });

  const [novaOPForm, setNovaOPForm] = useState({
    codigoOP: `OP-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
    cliente: '',
    bomModeloId: '',
    quantidade: 1,
    prioridade: 'Normal',
    previsaoEntrega: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const [bomSelecionadoId, setBomSelecionadoId] = useState(null);
  const [opSelecionadaId, setOpSelecionadaId] = useState(null);

  // Hierarchical Modules Structure (Cascading)
  const modulosTree = [
    {
      id: 'vendas',
      nome: '1. Vendas & Orçamentos Comerciais',
      submodulos: [
        { id: 'vendas_propostas', nome: '1.1 Elaboração de Orçamentos & PDF' },
        { id: 'vendas_clientes', nome: '1.2 Carteira de Clientes & Status' }
      ]
    },
    {
      id: 'dashboard',
      nome: '2. Dashboard & Relatórios',
      submodulos: [
        { id: 'dash_geral', nome: '2.1 Indicadores Gerais da Fábrica' },
        { id: 'dash_relatorios', nome: '2.2 Relatórios de Faturamento' }
      ]
    },
    {
      id: 'programacao',
      nome: '3. Programação de Fábrica (PCP)',
      submodulos: [
        { id: 'prog_fila', nome: '3.1 Fila & Lançamento de OPs' },
        { id: 'prog_acompanhamento', nome: '3.2 Acompanhamento de Prazos' }
      ]
    },
    {
      id: 'apontamento',
      nome: '4. Apontamento de Produção & Fábrica',
      submodulos: [
        { id: 'apt_inicio', nome: '4.1 Iniciar / Finalizar Serviço' },
        { id: 'apt_consumo', nome: '4.2 Baixa de Matéria-Prima & Lotes' }
      ]
    },
    {
      id: 'estoque',
      nome: '5. Gestão de Estoque de Itens & Lotes',
      submodulos: [
        { id: 'est_itens', nome: '5.1 Catálogo de Itens & Saldos' },
        { id: 'est_lotes', nome: '5.2 Rastreabilidade de Lotes & Entradas' }
      ]
    },
    {
      id: 'bom',
      nome: '6. Engenharia & Estrutura BOM',
      submodulos: [
        { id: 'bom_modelos', nome: '6.1 Lista de Materiais por Modelo (BOM)' },
        { id: 'bom_simulacao', nome: '6.2 Análise de Viabilidade de Estoque' }
      ]
    },
    {
      id: 'qualidade',
      nome: '7. Qualidade, SGQ & Documentações',
      submodulos: [
        { id: 'qual_inspecoes', nome: '7.1 Inspeções CQ & Liberação ANAC' },
        { id: 'qual_rnc', nome: '7.2 Não Conformidades (RNC) & CAPA' },
        { id: 'qual_docs', nome: '7.3 Documentações Controladas (GED / SGQ)' }
      ]
    }
  ];

  // Modal Novo Usuário State
  const [modalNovoUsuario, setModalNovoUsuario] = useState(false);
  const [novoUsuario, setNovoUsuario] = useState({
    nome: '',
    email: '',
    funcao: 'Operador de Fábrica',
    senhaTemporaria: 'Temp1234!'
  });

  const [usuarioSelecionadoId, setUsuarioSelecionadoId] = useState(null);
  const [modulosAbertos, setModulosAbertos] = useState({ vendas: true, dashboard: true, programacao: true, apontamento: true, estoque: true, bom: true, qualidade: true });

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
        setIsFirstLogin(false);
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Firestore Listener for Stock Items (`itens_estoque`)
  useEffect(() => {
    if (!currentUser) return;

    const unsub = onSnapshot(collection(db, 'itens_estoque'), async (snapshot) => {
      if (snapshot.empty) {
        console.log('Populating Firestore with initial inventory items...');
        for (const item of INITIAL_ITENS) {
          await addDoc(collection(db, 'itens_estoque'), item);
        }
      } else {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setItensEstoque(docs);
      }
      setLoadingData(false);
    }, (err) => {
      console.error("Firestore itens_estoque Error:", err);
      setLoadingData(false);
    });

    return () => unsub();
  }, [currentUser]);

  // 3. Firestore Listener for BOM Models (`bom_estruturas`)
  useEffect(() => {
    if (!currentUser) return;

    const unsub = onSnapshot(collection(db, 'bom_estruturas'), async (snapshot) => {
      if (snapshot.empty) {
        console.log('Seeding initial BOM structures to Firestore...');
        for (const bom of INITIAL_BOMS) {
          await addDoc(collection(db, 'bom_estruturas'), bom);
        }
      } else {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setBomModelos(docs);
        if (!bomSelecionadoId && docs.length > 0) {
          setBomSelecionadoId(docs[0].id);
        }
      }
    }, (err) => {
      console.error("Firestore bom_estruturas Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  // 4. Firestore Listener for Production Orders (`ordens_producao`)
  useEffect(() => {
    if (!currentUser) return;

    const unsub = onSnapshot(collection(db, 'ordens_producao'), async (snapshot) => {
      if (snapshot.empty) {
        console.log('Seeding initial Production Orders to Firestore...');
        for (const op of INITIAL_OPS) {
          await addDoc(collection(db, 'ordens_producao'), op);
        }
      } else {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setOrdensProducao(docs);
        if (!opSelecionadaId && docs.length > 0) {
          setOpSelecionadaId(docs[0].id);
        }
      }
    }, (err) => {
      console.error("Firestore ordens_producao Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  // 5. Firestore Listener for Users (`usuarios`)
  useEffect(() => {
    if (!currentUser) return;
    const isMasterEmail = currentUser.email?.toLowerCase() === 'grupodallax@gmail.com';
    const usuariosRef = isMasterEmail
      ? collection(db, 'usuarios')
      : query(collection(db, 'usuarios'), where('email', '==', currentUser.email || ''));

    const unsub = onSnapshot(usuariosRef, async (snapshot) => {
      if (snapshot.empty && isMasterEmail) {
        console.log('Seeding Master Admin User to Firestore...');
        const masterUser = {
          nome: 'Angelo Dallagnol', 
          email: 'grupodallax@gmail.com', 
          funcao: 'ADMIN MASTER',
          isMaster: true,
          primeiroAcesso: false,
          permissoes: {
            dash_geral: 'full', dash_relatorios: 'full',
            vendas_propostas: 'full', vendas_clientes: 'full',
            prog_fila: 'full', prog_acompanhamento: 'full',
            apt_inicio: 'full', apt_consumo: 'full',
            est_itens: 'full', est_lotes: 'full',
            bom_modelos: 'full', bom_simulacao: 'full',
            qual_inspecoes: 'full', qual_rnc: 'full', qual_docs: 'full'
          }
        };
        const docRef = await addDoc(collection(db, 'usuarios'), masterUser);
        setUsuarioSelecionadoId(docRef.id);
      } else {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setUsuarios(docs);
        if (!usuarioSelecionadoId && docs.length > 0) {
          setUsuarioSelecionadoId(docs[0].id);
        }

        const currentDoc = docs.find(u => u.email?.toLowerCase() === currentUser?.email?.toLowerCase());
        if (currentDoc && currentDoc.primeiroAcesso) {
          setIsFirstLogin(true);
        }
      }
    }, (err) => {
      console.error("Firestore usuarios Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  // 6. Firestore Listener for Commercial Proposals (`propostas_comerciais`)
  useEffect(() => {
    if (!currentUser) return;
    let seeding = false;

    const unsub = onSnapshot(collection(db, 'propostas_comerciais'), async (snapshot) => {
      if (snapshot.empty && !seeding) {
        seeding = true;
        console.log('Seeding initial Commercial Proposals to Firestore...');
        for (const prop of INITIAL_PROPOSTAS) {
          await addDoc(collection(db, 'propostas_comerciais'), prop);
        }
      } else if (!snapshot.empty) {
        const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setPropostasComerciais(docs);
      }
    }, (err) => {
      console.error("Firestore propostas_comerciais Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  // 7. Firestore Listener for Commercial Clients (`clientes_comerciais`)
  useEffect(() => {
    if (!currentUser) return;
    let seeding = false;

    const unsub = onSnapshot(collection(db, 'clientes_comerciais'), async (snapshot) => {
      if (snapshot.empty && !seeding) {
        seeding = true;
        console.log('Seeding initial Commercial Clients to Firestore...');
        for (const cli of INITIAL_CLIENTES) {
          await addDoc(collection(db, 'clientes_comerciais'), cli);
        }
      } else if (!snapshot.empty) {
        const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setClientesComerciais(docs);
      }
    }, (err) => {
      console.error("Firestore clientes_comerciais Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  // 8. Firestore Listener for Quality Inspections (`qualidade_inspecoes`)
  useEffect(() => {
    if (!currentUser) return;
    let seeding = false;

    const unsub = onSnapshot(collection(db, 'qualidade_inspecoes'), async (snapshot) => {
      if (snapshot.empty && !seeding) {
        seeding = true;
        for (const insp of INITIAL_INSPECOES) {
          await addDoc(collection(db, 'qualidade_inspecoes'), insp);
        }
      } else if (!snapshot.empty) {
        setInspecoesQualidade(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }, (err) => {
      console.error("Firestore qualidade_inspecoes Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  // 9. Firestore Listener for Quality NCRs / CAPA (`qualidade_rncs`)
  useEffect(() => {
    if (!currentUser) return;
    let seeding = false;

    const unsub = onSnapshot(collection(db, 'qualidade_rncs'), async (snapshot) => {
      if (snapshot.empty && !seeding) {
        seeding = true;
        for (const rnc of INITIAL_RNCS) {
          await addDoc(collection(db, 'qualidade_rncs'), rnc);
        }
      } else if (!snapshot.empty) {
        setRncsQualidade(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }, (err) => {
      console.error("Firestore qualidade_rncs Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  // 10. Firestore Listener for Controlled SGQ Documents (`qualidade_documentos`)
  useEffect(() => {
    if (!currentUser) return;
    let seeding = false;

    const unsub = onSnapshot(collection(db, 'qualidade_documentos'), async (snapshot) => {
      if (snapshot.empty && !seeding) {
        seeding = true;
        for (const docItem of INITIAL_DOCUMENTOS_SGQ) {
          await addDoc(collection(db, 'qualidade_documentos'), docItem);
        }
      } else if (!snapshot.empty) {
        setDocumentosQualidade(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }, (err) => {
      console.error("Firestore qualidade_documentos Error:", err);
    });

    return () => unsub();
  }, [currentUser]);

  const usuarioAtual = usuarios.find(u => u.id === usuarioSelecionadoId) || usuarios[0] || {};

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!loginPassword || loginPassword.trim() === '') {
      setAuthError('Por favor, digite a sua senha de acesso.');
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
    } catch (err) {
      console.error("Erro no Auth Firebase:", err.code, err.message);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setAuthError('E-mail ou senha temporária incorretos.');
      } else if (err.code === 'auth/too-many-requests') {
        setAuthError('Muitas tentativas malsucedidas. Tente novamente mais tarde.');
      } else {
        setAuthError('Erro na autenticação: ' + (err.message || 'Verifique suas credenciais.'));
      }
    }
  };

  const handleCreateUserWithTempPassword = async (e) => {
    e.preventDefault();
    if (!novoUsuario.nome || !novoUsuario.email || !novoUsuario.senhaTemporaria) return;

    try {
      const userObj = {
        nome: novoUsuario.nome,
        email: novoUsuario.email,
        funcao: novoUsuario.funcao,
        isMaster: false,
        primeiroAcesso: true,
        senhaTemporaria: novoUsuario.senhaTemporaria,
        permissoes: {
          vendas_propostas: 'full', vendas_clientes: 'read',
          dash_geral: 'read', dash_relatorios: 'none',
          prog_fila: 'read', prog_acompanhamento: 'read',
          apt_inicio: 'full', apt_consumo: 'full',
          est_itens: 'read', est_lotes: 'none',
          bom_modelos: 'read', bom_simulacao: 'none',
          qual_inspecoes: 'read', qual_rnc: 'read', qual_docs: 'read'
        }
      };

      await addDoc(collection(db, 'usuarios'), userObj);

      setNovoUsuario({
        nome: '',
        email: '',
        funcao: 'Operador de Fábrica',
        senhaTemporaria: 'Temp1234!'
      });
      setModalNovoUsuario(false);
    } catch (err) {
      console.error("Erro ao salvar usuário no Firestore:", err);
      alert("Erro ao salvar usuário no banco de dados.");
    }
  };

  const handleCreateItemEstoque = async (e) => {
    e.preventDefault();
    if (!novoItemForm.codigo || !novoItemForm.nome) return;

    setSavingItem(true);
    try {
      const qtd = Number(novoItemForm.qtdInicial) || 0;
      const itemObj = {
        codigo: novoItemForm.codigo,
        nome: novoItemForm.nome,
        categoria: novoItemForm.categoria,
        unidade: novoItemForm.unidade,
        quantidadeTotal: qtd,
        estoqueMinimo: Number(novoItemForm.estoqueMinimo),
        estoqueMaximo: Number(novoItemForm.estoqueMaximo),
        localizacao: novoItemForm.localizacao,
        lotes: qtd > 0 ? [{
          numLote: novoItemForm.loteInicial || 'LT-2026-01',
          qtd: qtd,
          dataEntrada: new Date().toLocaleDateString('pt-BR'),
          fornecedor: novoItemForm.fornecedorInicial || 'Fornecedor Padrão'
        }] : []
      };

      await addDoc(collection(db, 'itens_estoque'), itemObj);

      setModalNovoItem(false);
      setNovoItemForm({
        codigo: '',
        nome: '',
        categoria: 'Tecidos & Envelopes',
        unidade: 'Metros',
        estoqueMinimo: 100,
        estoqueMaximo: 1000,
        localizacao: 'Galpão A',
        qtdInicial: 0,
        loteInicial: 'LT-2026-01',
        fornecedorInicial: 'Fornecedor Exemplo'
      });
    } catch (err) {
      console.error("Erro ao criar item no Firestore:", err);
      alert("Erro ao salvar item no banco de dados.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleAddLoteEntrada = async (e) => {
    e.preventDefault();
    if (!itemSelecionadoLote || !novoLoteForm.numLote || novoLoteForm.qtd <= 0) return;

    setSavingItem(true);
    try {
      const qtdNova = Number(novoLoteForm.qtd);
      const novoLote = {
        numLote: novoLoteForm.numLote,
        qtd: qtdNova,
        dataEntrada: novoLoteForm.dataEntrada,
        fornecedor: novoLoteForm.fornecedor
      };

      const itemRef = doc(db, 'itens_estoque', itemSelecionadoLote.id);
      const novaQtdTotal = (itemSelecionadoLote.quantidadeTotal || 0) + qtdNova;
      const lotesAtualizados = [novoLote, ...(itemSelecionadoLote.lotes || [])];

      await updateDoc(itemRef, {
        quantidadeTotal: novaQtdTotal,
        lotes: lotesAtualizados
      });

      setModalEntradaLote(false);
      setNovoLoteForm({ numLote: '', qtd: 0, fornecedor: '', dataEntrada: new Date().toLocaleDateString('pt-BR') });
    } catch (err) {
      console.error("Erro ao dar entrada no lote:", err);
      alert("Erro ao registrar entrada de lote no banco de dados.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleStartStage = async (opDoc, etapaIdx) => {
    try {
      const opRef = doc(db, 'ordens_producao', opDoc.id);
      const historico = [...(opDoc.historicoEtapas || [])];

      if (historico[etapaIdx]) {
        historico[etapaIdx].status = 'Em Andamento';
        historico[etapaIdx].dataInicio = new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      }

      await updateDoc(opRef, {
        historicoEtapas: historico,
        etapaAtual: historico[etapaIdx].nomeEtapa,
        statusGeral: 'Em Produção'
      });
    } catch (err) {
      console.error("Erro ao iniciar etapa:", err);
    }
  };

  const handleOpenApontamentoModal = (opDoc, etapaIdx) => {
    setOpApontando(opDoc);
    setEtapaIndexApontando(etapaIdx);
    setApontamentoForm({
      responsavel: 'Carlos Silva (Operador Fábrica)',
      itemCodigoConsumo: '',
      numLoteConsumo: '',
      qtdConsumida: 0
    });
    setModalApontarFabrica(true);
  };

  const handleConfirmApontamentoEFinalizar = async (e) => {
    e.preventDefault();
    if (!opApontando || etapaIndexApontando === null) return;

    setSavingItem(true);
    try {
      const opRef = doc(db, 'ordens_producao', opApontando.id);
      const historico = [...(opApontando.historicoEtapas || [])];
      const etapaAtualObj = historico[etapaIndexApontando];

      if (apontamentoForm.itemCodigoConsumo && apontamentoForm.qtdConsumida > 0) {
        const itemInDB = itensEstoque.find(i => i.codigo === apontamentoForm.itemCodigoConsumo);
        if (itemInDB) {
          const itemRef = doc(db, 'itens_estoque', itemInDB.id);
          const novaQtdTotal = Math.max(0, (itemInDB.quantidadeTotal || 0) - Number(apontamentoForm.qtdConsumida));
          
          const lotesAtualizados = (itemInDB.lotes || []).map(l => {
            if (l.numLote === apontamentoForm.numLoteConsumo) {
              return { ...l, qtd: Math.max(0, l.qtd - Number(apontamentoForm.qtdConsumida)) };
            }
            return l;
          });

          await updateDoc(itemRef, {
            quantidadeTotal: novaQtdTotal,
            lotes: lotesAtualizados
          });
        }

        const consumoRegistro = {
          itemCodigo: apontamentoForm.itemCodigoConsumo,
          nome: itensEstoque.find(i => i.codigo === apontamentoForm.itemCodigoConsumo)?.nome || 'Insumo',
          numLote: apontamentoForm.numLoteConsumo || 'S/L',
          qtdConsumida: Number(apontamentoForm.qtdConsumida),
          unidade: itensEstoque.find(i => i.codigo === apontamentoForm.itemCodigoConsumo)?.unidade || 'Un'
        };

        if (!etapaAtualObj.insumosConsumidos) etapaAtualObj.insumosConsumidos = [];
        etapaAtualObj.insumosConsumidos.push(consumoRegistro);
      }

      etapaAtualObj.status = 'Concluído';
      etapaAtualObj.dataFim = new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      etapaAtualObj.responsavel = apontamentoForm.responsavel;

      if (historico[etapaIndexApontando + 1]) {
        historico[etapaIndexApontando + 1].status = 'Pendente';
      }

      const total = historico.length;
      const concluídas = historico.filter(h => h.status === 'Concluído').length;
      const pct = Math.round((concluídas / total) * 100);
      const isTotalDone = concluídas === total;

      await updateDoc(opRef, {
        historicoEtapas: historico,
        etapaAtual: isTotalDone ? 'Finalizado (Pronto ANAC)' : (historico[etapaIndexApontando + 1]?.nomeEtapa || 'Final'),
        statusGeral: isTotalDone ? 'Concluído' : 'Em Produção',
        progressoPct: pct
      });

      setModalApontarFabrica(false);
    } catch (err) {
      console.error("Erro ao apontar consumo e finalizar etapa:", err);
      alert("Erro ao gravar apontamento da fábrica.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleCreateOP = async (e) => {
    e.preventDefault();
    if (!novaOPForm.cliente || !novaOPForm.bomModeloId) {
      alert("Selecione o cliente e o Modelo de Balão (BOM)!");
      return;
    }

    setSavingItem(true);
    try {
      const selectedBOM = bomModelos.find(b => b.id === novaOPForm.bomModeloId);
      const etapasIniciais = (selectedBOM?.etapas || []).map((et, index) => ({
        nomeEtapa: et.nomeEtapa,
        status: index === 0 ? 'Pendente' : 'Pendente',
        responsavel: 'Equipe de Fábrica',
        dataInicio: '-',
        dataFim: '-',
        insumosConsumidos: []
      }));

      const opObj = {
        codigoOP: novaOPForm.codigoOP,
        cliente: novaOPForm.cliente,
        modelo: selectedBOM ? selectedBOM.nomeModelo : 'Balão Custom',
        bomModeloId: novaOPForm.bomModeloId,
        quantidade: Number(novaOPForm.quantidade) || 1,
        prioridade: novaOPForm.prioridade,
        dataEmissao: new Date().toLocaleDateString('pt-BR'),
        previsaoEntrega: novaOPForm.previsaoEntrega,
        statusGeral: 'Programado',
        etapaAtual: etapasIniciais[0]?.nomeEtapa || '1. Corte do Envelope',
        progressoPct: 0,
        historicoEtapas: etapasIniciais
      };

      const docRef = await addDoc(collection(db, 'ordens_producao'), opObj);
      setOpSelecionadaId(docRef.id);

      setModalNovaOP(false);
      setNovaOPForm({
        codigoOP: `OP-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
        cliente: '',
        bomModeloId: '',
        quantidade: 1,
        prioridade: 'Normal',
        previsaoEntrega: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    } catch (err) {
      console.error("Erro ao criar Ordem de Produção:", err);
      alert("Erro ao salvar OP no Firestore.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleAddEtapaToBOM = () => {
    setNovaBOMForm(prev => ({
      ...prev,
      etapas: [
        ...prev.etapas,
        {
          nomeEtapa: `${prev.etapas.length + 1}. Nova Etapa de Fabricação`,
          consumiveis: [{ itemCodigo: '', qtdNecessaria: 1 }]
        }
      ]
    }));
  };

  const handleAddConsumivelToEtapa = (etapaIndex) => {
    setNovaBOMForm(prev => {
      const novasEtapas = [...prev.etapas];
      novasEtapas[etapaIndex].consumiveis.push({ itemCodigo: '', qtdNecessaria: 1 });
      return { ...prev, etapas: novasEtapas };
    });
  };

  const handleRemoveConsumivelFromEtapa = (etapaIndex, consumivelIndex) => {
    setNovaBOMForm(prev => {
      const novasEtapas = [...prev.etapas];
      novasEtapas[etapaIndex].consumiveis = novasEtapas[etapaIndex].consumiveis.filter((_, idx) => idx !== consumivelIndex);
      return { ...prev, etapas: novasEtapas };
    });
  };

  const handleCreateBOMStructure = async (e) => {
    e.preventDefault();
    if (!novaBOMForm.nomeModelo) {
      alert("Informe o nome do modelo de balão!");
      return;
    }

    setSavingItem(true);
    try {
      const etapasFormatadas = novaBOMForm.etapas.map(etapa => ({
        nomeEtapa: etapa.nomeEtapa,
        consumiveis: etapa.consumiveis.map(c => {
          const itemCadastrado = itensEstoque.find(i => i.codigo === c.itemCodigo);
          return {
            codigo: c.itemCodigo,
            nome: itemCadastrado ? itemCadastrado.nome : 'Item Desconhecido',
            qtdNecessaria: Number(c.qtdNecessaria) || 1,
            unidade: itemCadastrado ? itemCadastrado.unidade : 'Unidades'
          };
        })
      }));

      const bomObj = {
        nomeModelo: novaBOMForm.nomeModelo,
        categoria: novaBOMForm.categoria,
        etapas: etapasFormatadas
      };

      const docRef = await addDoc(collection(db, 'bom_estruturas'), bomObj);
      setBomSelecionadoId(docRef.id);

      setModalNovaBOM(false);
      setNovaBOMForm({
        nomeModelo: '',
        categoria: 'Balões Esportivos',
        etapas: [
          {
            nomeEtapa: '1. Corte do Envelope',
            consumiveis: [{ itemCodigo: '', qtdNecessaria: 1 }]
          }
        ]
      });
    } catch (err) {
      console.error("Erro ao salvar BOM no Firestore:", err);
      alert("Erro ao salvar Estrutura BOM no banco de dados.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleSaveProposta = async (propData, editId = null) => {
    if (editId) {
      await updateDoc(doc(db, 'propostas_comerciais', editId), propData);
    } else {
      await addDoc(collection(db, 'propostas_comerciais'), {
        ...propData,
        dataEmissao: new Date().toLocaleDateString('pt-BR')
      });
    }
  };

  const handleDeleteProposta = async (propostaId) => {
    await deleteDoc(doc(db, 'propostas_comerciais', propostaId));
  };

  const handleMudarStatusProposta = async (propostaId, novoStatus) => {
    try {
      const propRef = doc(db, 'propostas_comerciais', propostaId);
      await updateDoc(propRef, { status: novoStatus });
    } catch (err) {
      console.error("Erro ao atualizar status da proposta:", err);
    }
  };

  const handleGerarOPDaProposta = async (proposta) => {
    const matchedBOM = bomModelos.find(b => b.nomeModelo === proposta.modeloBOM);
    const historicoEtapas = matchedBOM?.etapas?.length
      ? matchedBOM.etapas.map((et, idx) => ({
          nomeEtapa: et.nomeEtapa,
          status: idx === 0 ? 'Em Andamento' : 'Pendente',
          responsavel: idx === 0 ? 'Carlos Silva' : 'Equipe de Fábrica',
          dataInicio: idx === 0 ? new Date().toLocaleDateString('pt-BR') : '-',
          dataFim: '-',
          insumosConsumidos: []
        }))
      : [
          { nomeEtapa: '1. Corte do Envelope', status: 'Em Andamento', responsavel: 'Carlos Silva', dataInicio: new Date().toLocaleDateString('pt-BR'), dataFim: '-', insumosConsumidos: [] },
          { nomeEtapa: '2. Costura e Cordoaria', status: 'Pendente', responsavel: 'Maria Santos', dataInicio: '-', dataFim: '-', insumosConsumidos: [] },
          { nomeEtapa: '3. Montagem do Cesto & Queimador', status: 'Pendente', responsavel: 'Roberto Lima', dataInicio: '-', dataFim: '-', insumosConsumidos: [] }
        ];

    const codigoOP = `OP-2026-${String(Math.floor(Math.random() * 900) + 100)}`;
    const novaOP = {
      codigoOP,
      propostaOrigem: proposta.numeroProposta || null,
      cliente: proposta.cliente,
      modelo: proposta.modeloBOM,
      bomModeloId: matchedBOM?.id || null,
      quantidade: Number(proposta.quantidade) || 1,
      prioridade: 'Normal',
      dataEmissao: new Date().toLocaleDateString('pt-BR'),
      previsaoEntrega: new Date(Date.now() + (Number(proposta.prazoEntregaDias) || 30) * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR'),
      statusGeral: 'Em Produção',
      etapaAtual: historicoEtapas[0]?.nomeEtapa || '1. Corte do Envelope',
      progressoPct: 0,
      historicoEtapas
    };

    const docRef = await addDoc(collection(db, 'ordens_producao'), novaOP);
    setOpSelecionadaId(docRef.id);
    await updateDoc(doc(db, 'propostas_comerciais', proposta.id), {
      status: 'Aprovada',
      codigoOPGerada: codigoOP
    });
    return codigoOP;
  };

  const handleSaveCliente = async (clienteData, editId = null) => {
    if (editId) {
      await updateDoc(doc(db, 'clientes_comerciais', editId), clienteData);
    } else {
      await addDoc(collection(db, 'clientes_comerciais'), {
        ...clienteData,
        dataCadastro: new Date().toLocaleDateString('pt-BR')
      });
    }
  };

  const handleDeleteCliente = async (clienteId) => {
    await deleteDoc(doc(db, 'clientes_comerciais', clienteId));
  };

  // Quality & SGQ Handlers
  const handleSaveInspecao = async (data, editId = null) => {
    if (editId) {
      await updateDoc(doc(db, 'qualidade_inspecoes', editId), data);
    } else {
      await addDoc(collection(db, 'qualidade_inspecoes'), {
        ...data,
        dataInspecao: new Date().toLocaleDateString('pt-BR')
      });
    }
  };

  const handleDeleteInspecao = async (id) => {
    await deleteDoc(doc(db, 'qualidade_inspecoes', id));
  };

  const handleSaveRNC = async (data, editId = null) => {
    if (editId) {
      await updateDoc(doc(db, 'qualidade_rncs', editId), data);
    } else {
      await addDoc(collection(db, 'qualidade_rncs'), {
        ...data,
        dataAbertura: new Date().toLocaleDateString('pt-BR')
      });
    }
  };

  const handleDeleteRNC = async (id) => {
    await deleteDoc(doc(db, 'qualidade_rncs', id));
  };

  const handleSaveDocumento = async (data, editId = null) => {
    if (editId) {
      await updateDoc(doc(db, 'qualidade_documentos', editId), data);
    } else {
      await addDoc(collection(db, 'qualidade_documentos'), data);
    }
  };

  const handleDeleteDocumento = async (id) => {
    await deleteDoc(doc(db, 'qualidade_documentos', id));
  };

  const handleUpdateFirstPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (newPassword.length < 6) {
      setResetError('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError('As senhas não coincidem.');
      return;
    }

    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
      }
      
      const foundUser = usuarios.find(u => u.email.toLowerCase() === currentUser?.email?.toLowerCase());
      if (foundUser) {
        await updateDoc(doc(db, 'usuarios', foundUser.id), {
          primeiroAcesso: false,
          senhaTemporaria: null
        });
      }

      setResetSuccess('Senha definitiva salva com sucesso!');
      setTimeout(() => {
        setIsFirstLogin(false);
      }, 1200);
    } catch (err) {
      console.error(err);
      setResetError('Erro ao atualizar a senha: ' + err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setIsFirstLogin(false);
  };

  const toggleAccordion = (modId) => {
    setModulosAbertos(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  const setSubmoduloLevel = async (subId, level) => {
    if (!usuarioSelecionadoId) return;

    try {
      const userRef = doc(db, 'usuarios', usuarioSelecionadoId);
      const targetUser = usuarios.find(u => u.id === usuarioSelecionadoId);
      if (targetUser) {
        const novasPermissoes = {
          ...(targetUser.permissoes || {}),
          [subId]: level
        };
        await updateDoc(userRef, { permissoes: novasPermissoes });
      }
    } catch (err) {
      console.error("Erro ao atualizar permissão no Firestore:", err);
    }
  };

  const itensEstoqueFiltrados = itensEstoque.filter(item => {
    const matchBusca = (item.nome || '').toLowerCase().includes(buscaEstoque.toLowerCase()) || 
                       (item.codigo || '').toLowerCase().includes(buscaEstoque.toLowerCase()) ||
                       (item.localizacao || '').toLowerCase().includes(buscaEstoque.toLowerCase());
    const matchCat = categoriaFiltro === 'todos' || item.categoria === categoriaFiltro;
    return matchBusca && matchCat;
  });

  const bomAtual = bomModelos.find(b => b.id === bomSelecionadoId) || bomModelos[0] || { nomeModelo: '', etapas: [] };
  const opAtual = ordensProducao.find(o => o.id === opSelecionadaId) || ordensProducao[0] || { codigoOP: '', historicoEtapas: [] };


  if (loadingAuth) {
    return (
      <div style={{ background: '#0f172a', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
        <div>Carregando ERP Golfier Balloons...</div>
      </div>
    );
  }

  // Mandatory Login Screen
  if (!currentUser) {
    return (
      <div style={{ 
        background: 'radial-gradient(circle at center, #1e293b 0%, #0f172a 100%)', 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <div style={{ 
          background: 'rgba(30, 41, 59, 0.85)', 
          backdropFilter: 'blur(12px)',
          border: '1px solid #334155', 
          borderRadius: '16px', 
          padding: '2.5rem', 
          width: '400px', 
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          textAlign: 'center' 
        }}>
          <img 
            src={logoGolfier} 
            alt="Golfier Balloons Logo" 
            style={{ width: '150px', margin: '0 auto 1.5rem auto', display: 'block' }} 
          />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#fff', marginBottom: '0.2rem' }}>Acesso Restrito ao ERP</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.8rem' }}>Digite suas credenciais corporativas para entrar</p>

          {authError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', padding: '0.6rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', textAlign: 'left' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.4rem' }}>E-mail corporativo</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input 
                  type="email" 
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '0.7rem 0.7rem 0.7rem 2.5rem', 
                    borderRadius: '8px', 
                    background: '#0f172a', 
                    border: '1px solid #334155', 
                    color: '#fff',
                    fontSize: '0.9rem'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.4rem' }}>Senha de Acesso</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '0.7rem 0.7rem 0.7rem 2.5rem', 
                    borderRadius: '8px', 
                    background: '#0f172a', 
                    border: '1px solid #334155', 
                    color: '#fff',
                    fontSize: '0.9rem'
                  }}
                />
              </div>
            </div>

            <button 
              type="submit"
              style={{ 
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)', 
                color: '#fff', 
                border: 'none', 
                padding: '0.8rem', 
                borderRadius: '8px', 
                fontWeight: 'bold', 
                fontSize: '1rem',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                marginTop: '0.5rem'
              }}
            >
              Entrar no ERP Golfier
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: '#64748b' }}>
            Firebase Auth Protected • erp-golfier-balloons
          </div>
        </div>
      </div>
    );
  }

  // Logged-in App Layout
  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand" style={{ justifyContent: 'center', padding: '0.2rem 0' }}>
          <img 
            src={logoGolfier} 
            alt="Golfier Balloons Logo Original" 
            style={{ 
              width: '125px', 
              height: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))'
            }} 
          />
        </div>

        <nav className="nav-menu">
          <div 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <TrendingUp size={18} />
            <span>Dashboard</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'comercial' ? 'active' : ''}`}
            onClick={() => setActiveTab('comercial')}
          >
            <Briefcase size={18} />
            <span>Comercial</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'programacao' ? 'active' : ''}`}
            onClick={() => setActiveTab('programacao')}
          >
            <Calendar size={18} />
            <span>Programação PCP</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'apontamento' ? 'active' : ''}`}
            onClick={() => setActiveTab('apontamento')}
          >
            <Wrench size={18} />
            <span>Apontamento Fábrica</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'estoque' ? 'active' : ''}`}
            onClick={() => setActiveTab('estoque')}
          >
            <Boxes size={18} />
            <span>Estoque & Lotes</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'bom' ? 'active' : ''}`}
            onClick={() => setActiveTab('bom')}
          >
            <Layers size={18} />
            <span>Estrutura BOM</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'qualidade' ? 'active' : ''}`}
            onClick={() => setActiveTab('qualidade')}
          >
            <ShieldCheck size={18} />
            <span>Qualidade & SGQ</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'usuarios' ? 'active' : ''}`}
            onClick={() => setActiveTab('usuarios')}
          >
            <Shield size={18} />
            <span>Permissões</span>
          </div>
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #334155' }}>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Sessão Ativa:</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.4rem', color: '#f59e0b', fontSize: '0.85rem', fontWeight: 'bold' }}>
            <Crown size={16} />
            <span>Admin Master</span>
          </div>
          <button 
            onClick={handleLogout}
            style={{
              marginTop: '1rem',
              width: '100%',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
              padding: '0.5rem',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem'
            }}
          >
            <LogOut size={16} /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="header-bar">
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
              {activeTab === 'comercial' && 'Comercial • Funil de Vendas, Propostas & Clientes'}
              {activeTab === 'dashboard' && 'Painel Geral de Controle'}
              {activeTab === 'programacao' && 'Painel de Programação de Fábrica (PCP)'}
              {activeTab === 'apontamento' && 'Chão de Fábrica • Execução & Apontamento de Serviço'}
              {activeTab === 'estoque' && 'Gestão de Estoque de Itens & Lotes'}
              {activeTab === 'bom' && 'Estrutura BOM de Engenharia (Bill of Materials)'}
              {activeTab === 'qualidade' && 'Qualidade • SGQ, Inspeções & Documentações Controladas'}
              {activeTab === 'usuarios' && 'Estrutura de Acessos em Cascata (Módulos & Submódulos)'}
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>ERP Fábrica de Balões de Ar Quente - Golfier Balloons</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="firebase-badge" style={{ background: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.4)', color: '#34d399' }}>
              <CheckCircle2 size={16} />
              Firestore Live Linked • erp-golfier-balloons
            </div>
          </div>
        </header>

        {/* TELA DEDICADA: COMERCIAL (FUNIL, PROPOSTAS & CLIENTES) */}
        {activeTab === 'comercial' && (
          <ComercialScreen
            propostasComerciais={propostasComerciais}
            clientesComerciais={clientesComerciais}
            bomModelos={bomModelos}
            itensEstoque={itensEstoque}
            ordensProducao={ordensProducao}
            onSaveProposta={handleSaveProposta}
            onDeleteProposta={handleDeleteProposta}
            onMudarStatusProposta={handleMudarStatusProposta}
            onGerarOPDaProposta={handleGerarOPDaProposta}
            onSaveCliente={handleSaveCliente}
            onDeleteCliente={handleDeleteCliente}
            onNavigateToPCP={() => setActiveTab('programacao')}
          />
        )}

        {/* TELA DEDICADA: QUALIDADE, SGQ & DOCUMENTAÇÕES */}
        {activeTab === 'qualidade' && (
          <QualidadeScreen
            inspecoes={inspecoesQualidade}
            rncs={rncsQualidade}
            documentos={documentosQualidade}
            ordensProducao={ordensProducao}
            itensEstoque={itensEstoque}
            onSaveInspecao={handleSaveInspecao}
            onDeleteInspecao={handleDeleteInspecao}
            onSaveRNC={handleSaveRNC}
            onDeleteRNC={handleDeleteRNC}
            onSaveDocumento={handleSaveDocumento}
            onDeleteDocumento={handleDeleteDocumento}
          />
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <section className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">OPs em Andamento</div>
                <div className="stat-val" style={{ color: '#3b82f6' }}>{ordensProducao.length} Ordens</div>
              </div>
              <Factory size={32} color="#3b82f6" opacity={0.6} />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Itens Cadastrados</div>
                <div className="stat-val" style={{ color: '#f59e0b' }}>{itensEstoque.length} Tipos</div>
              </div>
              <Boxes size={32} color="#f59e0b" opacity={0.6} />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Alerta Estoque Mínimo</div>
                <div className="stat-val" style={{ color: '#ef4444' }}>
                  {itensEstoque.filter(i => (i.quantidadeTotal || 0) <= (i.estoqueMinimo || 0)).length} Itens Críticos
                </div>
              </div>
              <AlertTriangle size={32} color="#ef4444" opacity={0.6} />
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Estruturas BOM</div>
                <div className="stat-val" style={{ color: '#10b981' }}>{bomModelos.length} Modelos</div>
              </div>
              <Layers size={32} color="#10b981" opacity={0.6} />
            </div>
          </section>
        )}

        {/* TELA 1: PROGRAMAÇÃO DE FÁBRICA (PCP - GERÊNCIA) */}
        {activeTab === 'programacao' && (
          <section className="card-panel">
            <div className="panel-header" style={{ marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Fila & Cronograma de Programação da Fábrica</h2>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Acompanhe o andamento geral das Ordens de Produção em tempo real conforme a fábrica aponta os serviços</p>
              </div>
              <button 
                onClick={() => setModalNovaOP(true)}
                style={{
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  padding: '0.69rem 1.2rem',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer'
                }}
              >
                <Plus size={18} /> Nova Ordem de Produção (OP)
              </button>
            </div>

            {/* Tabela de Acompanhamento da Programação */}
            <table className="op-table">
              <thead>
                <tr>
                  <th>Código OP</th>
                  <th>Cliente / Destino</th>
                  <th>Modelo de Balão (BOM)</th>
                  <th>Prioridade</th>
                  <th>Previsão Entrega</th>
                  <th>Etapa Atual na Fábrica</th>
                  <th>Progresso Geral</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {ordensProducao.map((op) => (
                  <tr key={op.id}>
                    <td style={{ fontWeight: 'bold', color: '#38bdf8' }}>{op.codigoOP}</td>
                    <td style={{ fontWeight: '600' }}>{op.cliente}</td>
                    <td style={{ color: '#cbd5e1' }}>{op.modelo} ({op.quantidade} un)</td>
                    <td>
                      <span style={{
                        fontSize: '0.75rem',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '6px',
                        background: op.prioridade === 'Urgente' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                        color: op.prioridade === 'Urgente' ? '#ef4444' : '#60a5fa',
                        fontWeight: 'bold'
                      }}>
                        {op.prioridade}
                      </span>
                    </td>
                    <td style={{ color: '#f59e0b', fontWeight: 'bold' }}>{op.previsaoEntrega}</td>
                    <td style={{ color: '#34d399', fontWeight: 'bold' }}>{op.etapaAtual}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ flex: 1, background: '#0f172a', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                          <div style={{ background: 'linear-gradient(90deg, #3b82f6, #10b981)', width: `${op.progressoPct}%`, height: '100%' }}></div>
                        </div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#fff' }}>{op.progressoPct}%</span>
                      </div>
                    </td>
                    <td>
                      <span className="status-pill status-pronto" style={{ background: op.statusGeral === 'Concluído' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)', color: op.statusGeral === 'Concluído' ? '#34d399' : '#60a5fa' }}>
                        {op.statusGeral}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* TELA 2: CHÃO DE FÁBRICA & APONTAMENTO (RESPONSÁVEL DA PRODUÇÃO) */}
        {activeTab === 'apontamento' && (
          <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '1.5rem' }}>
            {/* Seleção de OP para Apontamento */}
            <div className="card-panel" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1rem' }}>Selecione a OP para Apontar</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {ordensProducao.map((op) => (
                  <div 
                    key={op.id}
                    onClick={() => setOpSelecionadaId(op.id)}
                    style={{
                      padding: '1rem',
                      borderRadius: '10px',
                      background: op.id === opSelecionadaId ? 'rgba(59, 130, 246, 0.15)' : '#0f172a',
                      border: '1px solid ' + (op.id === opSelecionadaId ? '#3b82f6' : '#334155'),
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#38bdf8' }}>{op.codigoOP}</span>
                      <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 'bold' }}>{op.progressoPct}%</span>
                    </div>
                    <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '0.9rem', marginTop: '0.3rem' }}>{op.cliente}</div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>Etapa Atual: <strong style={{ color: '#f59e0b' }}>{op.etapaAtual}</strong></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Painel do Apontador de Fábrica */}
            <div className="card-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid #334155', paddingBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#38bdf8' }}>Apontamento de Serviço: {opAtual.codigoOP}</h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                    Cliente: <strong style={{ color: '#fff' }}>{opAtual.cliente}</strong> • Modelo: <strong style={{ color: '#fff' }}>{opAtual.modelo}</strong>
                  </p>
                </div>
              </div>

              {/* Lista de Etapas para Iniciar, Baixar Matéria-Prima/Lote e Finalizar */}
              <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                {(opAtual.historicoEtapas || []).map((etapa, idx) => {
                  const isDone = etapa.status === 'Concluído';
                  const isInProgress = etapa.status === 'Em Andamento';
                  const isPending = etapa.status === 'Pendente';

                  return (
                    <div 
                      key={idx}
                      style={{
                        background: isInProgress ? 'rgba(59, 130, 246, 0.08)' : (isDone ? 'rgba(16, 185, 129, 0.05)' : '#0f172a'),
                        border: '1px solid ' + (isInProgress ? '#3b82f6' : (isDone ? '#10b981' : '#334155')),
                        borderRadius: '12px',
                        padding: '1.25rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          {isDone ? <CheckCircle size={22} color="#10b981" /> : (isInProgress ? <Activity size={22} color="#3b82f6" /> : <Clock size={22} color="#64748b" />)}
                          <div>
                            <h4 style={{ fontSize: '1.05rem', fontWeight: 'bold', color: isDone ? '#34d399' : (isInProgress ? '#60a5fa' : '#fff') }}>
                              {etapa.nomeEtapa}
                            </h4>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                              Status: <strong style={{ color: isDone ? '#34d399' : (isInProgress ? '#60a5fa' : '#64748b') }}>{etapa.status}</strong> 
                              {etapa.dataInicio !== '-' && ` • Início: ${etapa.dataInicio}`}
                              {etapa.dataFim !== '-' && ` • Fim: ${etapa.dataFim}`}
                            </div>
                          </div>
                        </div>

                        {/* Botões de Ação do Apontador */}
                        <div>
                          {isPending && (
                            <button 
                              onClick={() => handleStartStage(opAtual, idx)}
                              style={{
                                background: '#3b82f6',
                                color: '#fff',
                                border: 'none',
                                padding: '0.55rem 1rem',
                                borderRadius: '6px',
                                fontWeight: 'bold',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem'
                              }}
                            >
                              <PlayCircle size={16} /> Iniciar Serviço
                            </button>
                          )}

                          {isInProgress && (
                            <button 
                              onClick={() => handleOpenApontamentoModal(opAtual, idx)}
                              style={{
                                background: '#10b981',
                                color: '#fff',
                                border: 'none',
                                padding: '0.55rem 1rem',
                                borderRadius: '6px',
                                fontWeight: 'bold',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem'
                              }}
                            >
                              <CheckSquare size={16} /> Apontar Lote / Finalizar
                            </button>
                          )}

                          {isDone && (
                            <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 'bold', background: 'rgba(16, 185, 129, 0.1)', padding: '0.4rem 0.8rem', borderRadius: '6px' }}>
                              Serviço Concluído
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Exibir Insumos/Lotes Consumidos Apontados */}
                      {(etapa.insumosConsumidos || []).length > 0 && (
                        <div style={{ marginTop: '1rem', paddingTop: '0.8rem', borderTop: '1px dashed #334155' }}>
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold' }}>Matéria-Prima & Lote Consumido nesta etapa:</span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.4rem' }}>
                            {etapa.insumosConsumidos.map((ins, iIdx) => (
                              <span key={iIdx} style={{ fontSize: '0.75rem', background: '#0f172a', border: '1px solid #334155', color: '#f59e0b', padding: '0.3rem 0.6rem', borderRadius: '6px' }}>
                                📦 {ins.nome} • Lote: <strong>{ins.numLote}</strong> ({ins.qtdConsumida} {ins.unidade})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: ESTOQUE DE ITENS & LOTES */}
        {activeTab === 'estoque' && (
          <section className="card-panel">
            <div className="panel-header" style={{ marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Catálogo de Itens & Rastreio de Lotes (Firestore Vivo)</h2>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Controle de matéria-prima, tecidos, cabos, maçaricos e válvulas salvo em tempo real</p>
              </div>
              <button 
                onClick={() => setModalNovoItem(true)}
                style={{
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  padding: '0.69rem 1.2rem',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer'
                }}
              >
                <Plus size={18} /> Cadastrar Novo Item
              </button>
            </div>

            {/* Filtros e Busca */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
                <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input 
                  type="text" 
                  placeholder="Pesquisar por nome do item, código ou localização..."
                  value={buscaEstoque}
                  onChange={(e) => setBuscaEstoque(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.65rem 0.65rem 2.5rem',
                    borderRadius: '8px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    color: '#fff'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Filter size={18} color="#94a3b8" />
                <select 
                  value={categoriaFiltro}
                  onChange={(e) => setCategoriaFiltro(e.target.value)}
                  style={{
                    padding: '0.65rem 1rem',
                    borderRadius: '8px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    color: '#fff'
                  }}
                >
                  <option value="todos">Todas as Categorias</option>
                  <option value="Tecidos & Envelopes">Tecidos & Envelopes</option>
                  <option value="Cabos & Cargas">Cabos & Cargas</option>
                  <option value="Queimadores & Válvulas">Queimadores & Válvulas</option>
                  <option value="Cestos & Estruturas">Cestos & Estruturas</option>
                </select>
              </div>
            </div>

            {/* Tabela de Itens */}
            <table className="op-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Item / Descrição</th>
                  <th>Categoria</th>
                  <th>Saldo Atual</th>
                  <th>Mínimo / Máximo</th>
                  <th>Localização</th>
                  <th>Lotes Ativos</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {itensEstoqueFiltrados.map((item) => {
                  const isCritico = (item.quantidadeTotal || 0) <= (item.estoqueMinimo || 0);
                  return (
                    <tr key={item.id} style={{ background: isCritico ? 'rgba(239, 68, 68, 0.05)' : 'transparent' }}>
                      <td style={{ fontWeight: 'bold', color: '#3b82f6' }}>{item.codigo}</td>
                      <td>
                        <div style={{ fontWeight: '600' }}>{item.nome}</div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', background: '#0f172a', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid #334155', color: '#94a3b8' }}>
                          {item.categoria}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 'bold', fontSize: '1rem', color: isCritico ? '#ef4444' : '#34d399', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          {(item.quantidadeTotal || 0).toLocaleString('pt-BR')} {item.unidade}
                          {isCritico && <AlertTriangle size={16} color="#ef4444" title="Estoque Crítico!" />}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                          Mín: <strong style={{ color: '#ef4444' }}>{item.estoqueMinimo}</strong> | Máx: <strong style={{ color: '#3b82f6' }}>{item.estoqueMaximo}</strong>
                        </div>
                      </td>
                      <td style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>{item.localizacao}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                          {(item.lotes || []).map((lote, idx) => (
                            <span key={idx} style={{ fontSize: '0.75rem', color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                              {lote.numLote} ({lote.qtd} {item.unidade})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <button 
                          onClick={() => { setItemSelecionadoLote(item); setModalEntradaLote(true); }}
                          style={{
                            background: 'rgba(59, 130, 246, 0.15)',
                            border: '1px solid rgba(59, 130, 246, 0.4)',
                            color: '#60a5fa',
                            padding: '0.35rem 0.7rem',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem'
                          }}
                        >
                          <ArrowDownLeft size={14} /> Entrar Lote
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {/* TAB: ESTRUTURA BOM (BILL OF MATERIALS) */}
        {activeTab === 'bom' && (
          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem' }}>
            {/* Lista de Modelos de Balão Lateral */}
            <div className="card-panel" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 'bold' }}>Modelos de Balão (BOM)</h3>
                <button 
                  onClick={() => setModalNovaBOM(true)}
                  style={{
                    background: '#10b981',
                    color: '#fff',
                    border: 'none',
                    padding: '0.45rem 0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem'
                  }}
                >
                  <PlusCircle size={14} /> Nova BOM
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {bomModelos.map((bom) => (
                  <div 
                    key={bom.id}
                    onClick={() => setBomSelecionadoId(bom.id)}
                    style={{
                      padding: '1rem',
                      borderRadius: '10px',
                      background: bom.id === bomSelecionadoId ? 'rgba(59, 130, 246, 0.15)' : '#0f172a',
                      border: '1px solid ' + (bom.id === bomSelecionadoId ? '#3b82f6' : '#334155'),
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: bom.id === bomSelecionadoId ? '#60a5fa' : '#fff' }}>
                      {bom.nomeModelo}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.3rem' }}>
                      {(bom.etapas || []).length} Etapas de Fabricação
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Árvore de Etapas & Consumíveis por Etapa */}
            <div className="card-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid #334155', paddingBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>{bomAtual.nomeModelo || 'Selecione um Modelo'}</h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Árvore de Fabricação: Etapas de Montagem e Consumíveis Requeridos por Balão
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {(bomAtual.etapas || []).map((etapa, eIdx) => (
                  <div key={eIdx} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', overflow: 'hidden' }}>
                    {/* Header da Etapa */}
                    <div style={{ background: '#1e293b', padding: '0.8rem 1.2rem', fontWeight: 'bold', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Component size={18} color="#3b82f6" />
                      <span>{etapa.nomeEtapa}</span>
                    </div>

                    {/* Tabela de Consumíveis da Etapa */}
                    <table className="op-table" style={{ margin: 0 }}>
                      <thead>
                        <tr>
                          <th>Código Item</th>
                          <th>Insumo / Matéria-Prima</th>
                          <th>Qtd por Etapa</th>
                          <th>Saldo Atual (Estoque)</th>
                          <th>Status de Viabilidade</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(etapa.consumiveis || []).map((req, cIdx) => {
                          const itemNoEstoque = itensEstoque.find(i => i.codigo === req.codigo);
                          const saldoAtual = itemNoEstoque ? (itemNoEstoque.quantidadeTotal || 0) : 0;
                          const possivelFabricar = saldoAtual >= req.qtdNecessaria;

                          return (
                            <tr key={cIdx}>
                              <td style={{ fontWeight: 'bold', color: '#3b82f6' }}>{req.codigo}</td>
                              <td style={{ fontWeight: '600' }}>{req.nome}</td>
                              <td style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>{req.qtdNecessaria} {req.unidade}</td>
                              <td style={{ color: possivelFabricar ? '#34d399' : '#ef4444', fontWeight: 'bold' }}>
                                {saldoAtual.toLocaleString('pt-BR')} {req.unidade}
                              </td>
                              <td>
                                {possivelFabricar ? (
                                  <span className="status-pill status-pronto" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <CheckCircle2 size={12} /> Disponível
                                  </span>
                                ) : (
                                  <span className="status-pill" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <AlertTriangle size={12} /> Comprar ({req.qtdNecessaria - saldoAtual} {req.unidade})
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: PERMISSÕES EM CASCATA */}
        {activeTab === 'usuarios' && (
          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }}>
            {/* Lista de Usuários Lateral */}
            <div className="card-panel" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 'bold' }}>Usuários ERP</h3>
                <button 
                  onClick={() => setModalNovoUsuario(true)}
                  style={{
                    background: '#3b82f6',
                    color: '#fff',
                    border: 'none',
                    padding: '0.4rem 0.6rem',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem'
                  }}
                >
                  <UserPlus size={14} /> Novo
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {usuarios.map((u) => (
                  <div 
                    key={u.id}
                    onClick={() => setUsuarioSelecionadoId(u.id)}
                    style={{
                      padding: '0.8rem 1rem',
                      borderRadius: '8px',
                      background: u.id === usuarioSelecionadoId ? 'rgba(59, 130, 246, 0.15)' : '#0f172a',
                      border: '1px solid ' + (u.id === usuarioSelecionadoId ? '#3b82f6' : '#334155'),
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: u.id === usuarioSelecionadoId ? '#60a5fa' : '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      {u.isMaster && <Crown size={14} color="#f59e0b" />}
                      {u.nome}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: u.isMaster ? '#f59e0b' : '#94a3b8', marginTop: '0.2rem' }}>
                      {u.funcao} {u.primeiroAcesso && <span style={{ color: '#f59e0b', fontStyle: 'italic' }}>• (Senha Temp.)</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Árvore em Cascata de Módulos e Submódulos */}
            <div className="card-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid #334155', paddingBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Matriz de Permissões em Cascata</h2>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    Editando acessos de: <strong style={{ color: '#3b82f6' }}>{usuarioAtual.nome || 'Carregando...'}</strong> ({usuarioAtual.funcao})
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {modulosTree.map((mod) => (
                  <div 
                    key={mod.id}
                    style={{
                      border: '1px solid #334155',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      background: '#0f172a'
                    }}
                  >
                    {/* Header do Módulo Pai */}
                    <div 
                      onClick={() => toggleAccordion(mod.id)}
                      style={{
                        padding: '1rem 1.25rem',
                        background: '#1e293b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 'bold', fontSize: '1rem' }}>
                        {modulosAbertos[mod.id] ? <ChevronDown size={20} color="#3b82f6" /> : <ChevronRight size={20} color="#94a3b8" />}
                        <FolderTree size={18} color="#3b82f6" />
                        <span>{mod.nome}</span>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', background: '#0f172a', padding: '0.2rem 0.6rem', borderRadius: '12px' }}>
                        {mod.submodulos.length} Submódulos
                      </span>
                    </div>

                    {/* Submódulos em Cascata */}
                    {modulosAbertos[mod.id] && (
                      <div style={{ padding: '0.75rem 1rem 1rem 2.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: '#0f172a' }}>
                        {mod.submodulos.map((sub) => {
                          const level = (usuarioAtual.permissoes && usuarioAtual.permissoes[sub.id]) || 'none';
                          return (
                            <div 
                              key={sub.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '0.6rem 1rem',
                                background: '#1e293b',
                                borderRadius: '8px',
                                borderLeft: '3px solid #3b82f6'
                              }}
                            >
                              <div style={{ fontSize: '0.9rem', color: '#f8fafc', fontWeight: '500' }}>
                                {sub.nome}
                              </div>

                              {/* Seletor de Nível em Cascata */}
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button 
                                  onClick={() => setSubmoduloLevel(sub.id, 'none')}
                                  style={{
                                    padding: '0.3rem 0.6rem',
                                    borderRadius: '6px',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    border: 'none',
                                    cursor: 'pointer',
                                    background: level === 'none' ? '#ef4444' : '#334155',
                                    color: level === 'none' ? '#fff' : '#94a3b8'
                                  }}
                                >
                                  Bloqueado
                                </button>
                                <button 
                                  onClick={() => setSubmoduloLevel(sub.id, 'read')}
                                  style={{
                                    padding: '0.3rem 0.6rem',
                                    borderRadius: '6px',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    border: 'none',
                                    cursor: 'pointer',
                                    background: level === 'read' ? '#f59e0b' : '#334155',
                                    color: level === 'read' ? '#fff' : '#94a3b8'
                                  }}
                                >
                                  Visualizador
                                </button>
                                <button 
                                  onClick={() => setSubmoduloLevel(sub.id, 'full')}
                                  style={{
                                    padding: '0.3rem 0.6rem',
                                    borderRadius: '6px',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    border: 'none',
                                    cursor: 'pointer',
                                    background: level === 'full' ? '#10b981' : '#334155',
                                    color: level === 'full' ? '#fff' : '#94a3b8'
                                  }}
                                >
                                  Editor / Total
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MODAL APONTAR CONSUMO E FINALIZAR ETAPA DE FÁBRICA */}
        {modalApontarFabrica && opApontando && etapaIndexApontando !== null && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid #10b981',
              padding: '2rem',
              borderRadius: '16px',
              width: '500px',
              color: '#fff',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
            }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.3rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckSquare size={22} color="#10b981" /> Apontar Consumo & Finalizar Etapa
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.2rem' }}>
                Etapa: <strong style={{ color: '#60a5fa' }}>{opApontando.historicoEtapas[etapaIndexApontando]?.nomeEtapa}</strong> da OP <strong style={{ color: '#38bdf8' }}>{opApontando.codigoOP}</strong>
              </p>

              <form onSubmit={handleConfirmApontamentoEFinalizar} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Operador Responsável</label>
                  <input 
                    type="text" required
                    value={apontamentoForm.responsavel}
                    onChange={(e) => setApontamentoForm({ ...apontamentoForm, responsavel: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div style={{ borderTop: '1px solid #334155', paddingTop: '1rem', marginTop: '0.3rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#f59e0b', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    Baixa de Matéria-Prima no Estoque (Consumo)
                  </label>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Item Utilizado</label>
                      <select 
                        value={apontamentoForm.itemCodigoConsumo}
                        onChange={(e) => {
                          const code = e.target.value;
                          const selected = itensEstoque.find(i => i.codigo === code);
                          const firstLot = selected?.lotes && selected.lotes.length > 0 ? selected.lotes[0].numLote : '';
                          setApontamentoForm({ ...apontamentoForm, itemCodigoConsumo: code, numLoteConsumo: firstLot });
                        }}
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                      >
                        <option value="">Nenhum consumo adicional de estoque nesta etapa</option>
                        {itensEstoque.map(item => (
                          <option key={item.id} value={item.codigo}>
                            {item.codigo} - {item.nome} (Saldo: {item.quantidadeTotal} {item.unidade})
                          </option>
                        ))}
                      </select>
                    </div>

                    {apontamentoForm.itemCodigoConsumo && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Lote Específico Utilizado</label>
                          <select 
                            value={apontamentoForm.numLoteConsumo}
                            onChange={(e) => setApontamentoForm({ ...apontamentoForm, numLoteConsumo: e.target.value })}
                            style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#f59e0b', fontWeight: 'bold' }}
                          >
                            {(itensEstoque.find(i => i.codigo === apontamentoForm.itemCodigoConsumo)?.lotes || []).map((l, idx) => (
                              <option key={idx} value={l.numLote}>
                                Lote {l.numLote} ({l.qtd} disp.)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Qtd Baixada</label>
                          <input 
                            type="number" min="0.1" step="any" required
                            value={apontamentoForm.qtdConsumida}
                            onChange={(e) => setApontamentoForm({ ...apontamentoForm, qtdConsumida: e.target.value })}
                            style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.2rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setModalApontarFabrica(false)}
                    style={{ padding: '0.6rem 1rem', background: 'transparent', border: '1px solid #334155', color: '#fff', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    disabled={savingItem}
                    style={{ padding: '0.6rem 1.2rem', background: '#10b981', border: 'none', color: '#fff', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    {savingItem ? 'Gravando Baixa...' : 'Confirmar & Finalizar Etapa'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL CRIAR NOVA ORDEM DE PRODUÇÃO (OP) VINCULADA Á BOM */}
        {modalNovaOP && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid #3b82f6',
              padding: '2rem',
              borderRadius: '16px',
              width: '520px',
              color: '#fff',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
            }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.3rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Factory size={22} color="#3b82f6" /> Emissão de Ordem de Produção (OP)
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Vincule uma estrutura técnica BOM cadastrada para gerar as etapas da fábrica.
              </p>

              <form onSubmit={handleCreateOP} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Código da OP</label>
                  <input 
                    type="text" required
                    value={novaOPForm.codigoOP}
                    onChange={(e) => setNovaOPForm({ ...novaOPForm, codigoOP: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#38bdf8', fontWeight: 'bold' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Nome do Cliente / Piloto</label>
                  <input 
                    type="text" required placeholder="Ex: Aeroclube de Balonismo SP"
                    value={novaOPForm.cliente}
                    onChange={(e) => setNovaOPForm({ ...novaOPForm, cliente: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Modelo de Balão (BOM de Engenharia)</label>
                  <select 
                    required
                    value={novaOPForm.bomModeloId}
                    onChange={(e) => setNovaOPForm({ ...novaOPForm, bomModeloId: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  >
                    <option value="">Selecione o Modelo de Balão (BOM)...</option>
                    {bomModelos.map(bom => (
                      <option key={bom.id} value={bom.id}>
                        {bom.nomeModelo} ({(bom.etapas || []).length} Etapas)
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Quantidade de Balões</label>
                    <input 
                      type="number" min="1" required
                      value={novaOPForm.quantidade}
                      onChange={(e) => setNovaOPForm({ ...novaOPForm, quantidade: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Prioridade</label>
                    <select 
                      value={novaOPForm.prioridade}
                      onChange={(e) => setNovaOPForm({ ...novaOPForm, prioridade: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    >
                      <option value="Normal">Normal</option>
                      <option value="Alta">Alta</option>
                      <option value="Urgente">Urgente</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Previsão de Entrega Final</label>
                  <input 
                    type="date" required
                    value={novaOPForm.previsaoEntrega}
                    onChange={(e) => setNovaOPForm({ ...novaOPForm, previsaoEntrega: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setModalNovaOP(false)}
                    style={{ padding: '0.6rem 1rem', background: 'transparent', border: '1px solid #334155', color: '#fff', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    disabled={savingItem}
                    style={{ padding: '0.6rem 1.2rem', background: '#3b82f6', border: 'none', color: '#fff', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    {savingItem ? 'Gerando OP...' : 'Lançar Ordem na Fábrica'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL CRIAR NOVA ESTRUTURA BOM COM ÁRVORE DE ETAPAS & CONSUMÍVEIS */}
        {modalNovaBOM && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid #3b82f6',
              padding: '2rem',
              borderRadius: '16px',
              width: '750px',
              maxHeight: '90vh',
              overflowY: 'auto',
              color: '#fff',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
            }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.3rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers size={22} color="#10b981" /> Nova Estrutura BOM (Engenharia do Balão)
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Monte a árvore de fabricação definindo o modelo, etapas do processo e consumíveis requeridos em cada fase.
              </p>

              <form onSubmit={handleCreateBOMStructure} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Nome / Modelo do Balão</label>
                    <input 
                      type="text" required placeholder="Ex: Balão Special Shape Formato Garrafa (3.800m³)"
                      value={novaBOMForm.nomeModelo}
                      onChange={(e) => setNovaBOMForm({ ...novaBOMForm, nomeModelo: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Categoria</label>
                    <select 
                      value={novaBOMForm.categoria}
                      onChange={(e) => setNovaBOMForm({ ...novaBOMForm, categoria: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    >
                      <option value="Balões Esportivos">Balões Esportivos</option>
                      <option value="Balões Publicitários">Balões Publicitários</option>
                      <option value="Special Shapes">Special Shapes</option>
                    </select>
                  </div>
                </div>

                {/* Árvore Dinâmica de Etapas */}
                <div style={{ borderTop: '1px solid #334155', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 'bold', color: '#60a5fa' }}>Árvore de Etapas de Fabricação & Consumíveis</h4>
                    <button 
                      type="button"
                      onClick={handleAddEtapaToBOM}
                      style={{
                        background: 'rgba(59, 130, 246, 0.15)',
                        border: '1px solid #3b82f6',
                        color: '#60a5fa',
                        padding: '0.4rem 0.8rem',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem'
                      }}
                    >
                      <Plus size={16} /> Adicionar Etapa
                    </button>
                  </div>

                  {novaBOMForm.etapas.map((etapa, eIdx) => (
                    <div key={eIdx} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '1rem', marginBottom: '1rem' }}>
                      <div style={{ marginBottom: '0.8rem' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.2rem' }}>Nome da Etapa de Fabricação #{eIdx + 1}</label>
                        <input 
                          type="text" required
                          value={etapa.nomeEtapa}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNovaBOMForm(prev => {
                              const novas = [...prev.etapas];
                              novas[eIdx].nomeEtapa = val;
                              return { ...prev, etapas: novas };
                            });
                          }}
                          style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', background: '#1e293b', border: '1px solid #334155', color: '#38bdf8', fontWeight: 'bold' }}
                        />
                      </div>

                      {/* Lista de Consumíveis da Etapa */}
                      <div style={{ marginLeft: '1rem', borderLeft: '2px dashed #334155', paddingLeft: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 'bold' }}>Consumíveis / Materiais da Etapa:</span>
                          <button 
                            type="button"
                            onClick={() => handleAddConsumivelToEtapa(eIdx)}
                            style={{
                              background: 'rgba(16, 185, 129, 0.15)',
                              border: '1px solid #10b981',
                              color: '#34d399',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              cursor: 'pointer'
                            }}
                          >
                            + Insumo
                          </button>
                        </div>

                        {etapa.consumiveis.map((c, cIdx) => (
                          <div key={cIdx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                            <select 
                              value={c.itemCodigo}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNovaBOMForm(prev => {
                                  const novas = [...prev.etapas];
                                  novas[eIdx].consumiveis[cIdx].itemCodigo = val;
                                  return { ...prev, etapas: novas };
                                });
                              }}
                              style={{ padding: '0.45rem', borderRadius: '4px', background: '#1e293b', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
                            >
                              <option value="">Selecione o Insumo do Estoque...</option>
                              {itensEstoque.map(item => (
                                <option key={item.id} value={item.codigo}>
                                  {item.codigo} - {item.nome} ({item.unidade})
                                </option>
                              ))}
                            </select>

                            <input 
                              type="number" min="0.1" step="any" required placeholder="Qtd"
                              value={c.qtdNecessaria}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNovaBOMForm(prev => {
                                  const novas = [...prev.etapas];
                                  novas[eIdx].consumiveis[cIdx].qtdNecessaria = val;
                                  return { ...prev, etapas: novas };
                                });
                              }}
                              style={{ padding: '0.45rem', borderRadius: '4px', background: '#1e293b', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
                            />

                            <button 
                              type="button"
                              onClick={() => handleRemoveConsumivelFromEtapa(eIdx, cIdx)}
                              style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}
                              title="Remover insumo"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setModalNovaBOM(false)}
                    style={{ padding: '0.6rem 1rem', background: 'transparent', border: '1px solid #334155', color: '#fff', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    disabled={savingItem}
                    style={{ padding: '0.6rem 1.2rem', background: '#10b981', border: 'none', color: '#fff', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    {savingItem ? 'Gravando BOM...' : 'Salvar Árvore BOM no Firestore'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL NOVO ITEM DE ESTOQUE */}
        {modalNovoItem && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid #334155',
              padding: '2rem',
              borderRadius: '14px',
              width: '500px',
              color: '#fff'
            }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', fontWeight: 'bold' }}>Cadastrar Novo Item no Estoque</h3>
              <form onSubmit={handleCreateItemEstoque} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Código Item</label>
                    <input 
                      type="text" required placeholder="TEC-01"
                      value={novoItemForm.codigo}
                      onChange={(e) => setNovoItemForm({ ...novoItemForm, codigo: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Nome / Descrição</label>
                    <input 
                      type="text" required placeholder="Ex: Tecido Ripstop 40D"
                      value={novoItemForm.nome}
                      onChange={(e) => setNovoItemForm({ ...novoItemForm, nome: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Categoria</label>
                    <select 
                      value={novoItemForm.categoria}
                      onChange={(e) => setNovoItemForm({ ...novoItemForm, categoria: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    >
                      <option value="Tecidos & Envelopes">Tecidos & Envelopes</option>
                      <option value="Cabos & Cargas">Cabos & Cargas</option>
                      <option value="Queimadores & Válvulas">Queimadores & Válvulas</option>
                      <option value="Cestos & Estruturas">Cestos & Estruturas</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Unidade de Medida</label>
                    <select 
                      value={novoItemForm.unidade}
                      onChange={(e) => setNovoItemForm({ ...novoItemForm, unidade: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    >
                      <option value="Metros">Metros</option>
                      <option value="Unidades">Unidades</option>
                      <option value="Kits">Kits</option>
                      <option value="Kg">Kg</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#ef4444', marginBottom: '0.3rem' }}>Estoque Mínimo</label>
                    <input 
                      type="number" required
                      value={novoItemForm.estoqueMinimo}
                      onChange={(e) => setNovoItemForm({ ...novoItemForm, estoqueMinimo: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #ef4444', color: '#fff' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#3b82f6', marginBottom: '0.3rem' }}>Estoque Máximo</label>
                    <input 
                      type="number" required
                      value={novoItemForm.estoqueMaximo}
                      onChange={(e) => setNovoItemForm({ ...novoItemForm, estoqueMaximo: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #3b82f6', color: '#fff' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Localização</label>
                    <input 
                      type="text" placeholder="A-01"
                      value={novoItemForm.localizacao}
                      onChange={(e) => setNovoItemForm({ ...novoItemForm, localizacao: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setModalNovoItem(false)}
                    style={{ padding: '0.6rem 1rem', background: 'transparent', border: '1px solid #334155', color: '#fff', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={savingItem}
                    style={{ padding: '0.6rem 1rem', background: '#3b82f6', border: 'none', color: '#fff', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    {savingItem ? 'Salvando...' : 'Salvar Item'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL ENTRADA DE LOTE */}
        {modalEntradaLote && itemSelecionadoLote && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid #334155',
              padding: '2rem',
              borderRadius: '14px',
              width: '420px',
              color: '#fff'
            }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.3rem', fontWeight: 'bold' }}>Entrada de Lote de Estoque</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.2rem' }}>Item: <strong style={{ color: '#3b82f6' }}>{itemSelecionadoLote.nome}</strong></p>

              <form onSubmit={handleAddLoteEntrada} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Número do Lote</label>
                  <input 
                    type="text" required placeholder="LT-2026-X"
                    value={novoLoteForm.numLote}
                    onChange={(e) => setNovoLoteForm({ ...novoLoteForm, numLote: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Quantidade Entrando ({itemSelecionadoLote.unidade})</label>
                  <input 
                    type="number" required min="1"
                    value={novoLoteForm.qtd}
                    onChange={(e) => setNovoLoteForm({ ...novoLoteForm, qtd: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Fornecedor</label>
                  <input 
                    type="text" required placeholder="Nome do fabricante ou distribuidor"
                    value={novoLoteForm.fornecedor}
                    onChange={(e) => setNovoLoteForm({ ...novoLoteForm, fornecedor: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setModalEntradaLote(false)}
                    style={{ padding: '0.6rem 1rem', background: 'transparent', border: '1px solid #334155', color: '#fff', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    disabled={savingItem}
                    style={{ padding: '0.6rem 1rem', background: '#10b981', border: 'none', color: '#fff', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    {savingItem ? 'Gravando...' : 'Registrar Entrada'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL CADASTRAR USUÁRIO */}
        {modalNovoUsuario && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid #334155',
              padding: '2rem',
              borderRadius: '14px',
              width: '450px',
              color: '#fff'
            }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.3rem', fontWeight: 'bold' }}>Cadastrar Novo Usuário</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.2rem' }}>O usuário receberá um login e senha temporária para definir a definitiva no 1º acesso.</p>

              <form onSubmit={handleCreateUserWithTempPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Nome Completo</label>
                  <input 
                    type="text" 
                    required
                    value={novoUsuario.nome}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, nome: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>E-mail de Acesso</label>
                  <input 
                    type="email" 
                    required
                    value={novoUsuario.email}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, email: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Função no ERP</label>
                  <select 
                    value={novoUsuario.funcao}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, funcao: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  >
                    <option value="Gerente de Produção">Gerente de Produção</option>
                    <option value="Operador de Fábrica">Operador de Fábrica</option>
                    <option value="Inspetor de Qualidade">Inspetor de Qualidade</option>
                    <option value="Vendedor">Vendedor</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Senha Temporária Gerada</label>
                  <div style={{ position: 'relative' }}>
                    <Key size={16} color="#f59e0b" style={{ position: 'absolute', left: '10px', top: '10px' }} />
                    <input 
                      type="text" 
                      required
                      value={novoUsuario.senhaTemporaria}
                      onChange={(e) => setNovoUsuario({ ...novoUsuario, senhaTemporaria: e.target.value })}
                      style={{ width: '100%', padding: '0.6rem 0.6rem 0.6rem 2.3rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #334155', color: '#f59e0b', fontWeight: 'bold' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setModalNovoUsuario(false)}
                    style={{ padding: '0.6rem 1rem', background: 'transparent', border: '1px solid #334155', color: '#fff', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    style={{ padding: '0.6rem 1rem', background: '#3b82f6', border: 'none', color: '#fff', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Cadastrar Usuário
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL OBRIGATÓRIO: PRIMEIRO ACESSO - DEFINIR SENHA DEFINITIVA */}
        {isFirstLogin && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 2000
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid #f59e0b',
              padding: '2.5rem',
              borderRadius: '16px',
              width: '420px',
              color: '#fff',
              boxShadow: '0 0 30px rgba(245, 158, 11, 0.2)',
              textAlign: 'center'
            }}>
              <div style={{ width: '50px', height: '50px', background: 'rgba(245, 158, 11, 0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                <Key size={26} color="#f59e0b" />
              </div>

              <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '0.3rem' }}>Primeiro Acesso ao ERP</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Você entrou com uma senha temporária. Por motivos de segurança, defina sua nova senha definitiva agora.
              </p>

              {resetError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', padding: '0.6rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  {resetError}
                </div>
              )}

              {resetSuccess && (
                <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', color: '#34d399', padding: '0.6rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} />
                  {resetSuccess}
                </div>
              )}

              <form onSubmit={handleUpdateFirstPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', textAlign: 'left' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Nova Senha (mín. 6 caracteres)</label>
                  <input 
                    type="password" 
                    required
                    placeholder="Sua nova senha pessoal"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>Confirme a Nova Senha</label>
                  <input 
                    type="password" 
                    required
                    placeholder="Repita a nova senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                  />
                </div>

                <button 
                  type="submit"
                  style={{ 
                    background: '#f59e0b', 
                    color: '#0f172a', 
                    border: 'none', 
                    padding: '0.8rem', 
                    borderRadius: '8px', 
                    fontWeight: 'bold', 
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    marginTop: '0.5rem'
                  }}
                >
                  Salvar Nova Senha e Continuar
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
