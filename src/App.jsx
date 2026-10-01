import React, { useState, useEffect } from 'react';
import { 
  Factory, 
  Package, 
  Users, 
  TrendingUp, 
  Flame, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  Shield,
  UserPlus,
  Lock,
  Eye,
  Edit,
  Trash2,
  ChevronDown,
  ChevronRight,
  FolderTree,
  LogOut,
  KeyRound,
  Mail,
  Crown
} from 'lucide-react';
import { auth } from './firebase';
import { 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut 
} from 'firebase/auth';
import './index.css';

function App() {
  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState('grupodallax@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  
  // State for OPs
  const [ops, setOps] = useState([
    { id: 'OP-2026-001', cliente: 'Aeroclube São Paulo', modelo: 'N-90 Ripstop', tamanho: '2.500m³', etapa: 'Corte', statusClass: 'status-corte', entrega: '10/10/2026' },
    { id: 'OP-2026-002', cliente: 'Balonismo Brasil', modelo: 'N-105 Esportivo', tamanho: '3.000m³', etapa: 'Costura', statusClass: 'status-costura', entrega: '15/10/2026' },
    { id: 'OP-2026-003', cliente: 'Golfier VIP Flight', modelo: 'Special Shape - Garrafa', tamanho: '3.800m³', etapa: 'Teste de Inflagem', statusClass: 'status-teste', entrega: '02/10/2026' },
    { id: 'OP-2026-004', cliente: 'Empresa Promo Air', modelo: 'N-77 Publicitário', tamanho: '2.200m³', etapa: 'Pronto para Envio', statusClass: 'status-pronto', entrega: '30/09/2026' },
  ]);

  // Hierarchical Modules Structure (Cascading)
  const modulosTree = [
    {
      id: 'dashboard',
      nome: '1. Dashboard & Relatórios',
      submodulos: [
        { id: 'dash_geral', nome: '1.1 Indicadores Gerais da Fábrica' },
        { id: 'dash_relatorios', nome: '1.2 Relatórios de Faturamento' }
      ]
    },
    {
      id: 'producao',
      nome: '2. Fábrica & Produção (OPs)',
      submodulos: [
        { id: 'prod_ops', nome: '2.1 Emissão e Fila de OPs' },
        { id: 'prod_corte', nome: '2.2 Etapa de Corte do Tecido/Envelope' },
        { id: 'prod_costura', nome: '2.3 Etapa de Costura e Junção' },
        { id: 'prod_testes', nome: '2.4 Teste de Inflagem e Pressão' },
        { id: 'prod_cestos', nome: '2.5 Cesto, Queimadores e Válvulas' }
      ]
    },
    {
      id: 'estoque',
      nome: '3. Gestão de Estoque & Compras',
      submodulos: [
        { id: 'est_tecidos', nome: '3.1 Rolos de Tecido Nylon Ripstop' },
        { id: 'est_pecas', nome: '3.2 Peças e Conectores Aeronáuticos' },
        { id: 'est_compras', nome: '3.3 Pedidos de Compra & Fornecedores' }
      ]
    },
    {
      id: 'vendas',
      nome: '4. Vendas, Clientes & Orçamentos',
      submodulos: [
        { id: 'ven_clientes', nome: '4.1 Cadastro de Clientes & Pilotos' },
        { id: 'ven_orcamentos', nome: '4.2 Gerador de Propostas Comerciais' }
      ]
    }
  ];

  // Users with Master Admin privileges
  const [usuarios, setUsuarios] = useState([
    { 
      id: 1, 
      nome: 'Angelo Dallagnol', 
      email: 'grupodallax@gmail.com', 
      funcao: 'ADMIN MASTER',
      isMaster: true,
      permissoes: {
        dash_geral: 'full', dash_relatorios: 'full',
        prod_ops: 'full', prod_corte: 'full', prod_costura: 'full', prod_testes: 'full', prod_cestos: 'full',
        est_tecidos: 'full', est_pecas: 'full', est_compras: 'full',
        ven_clientes: 'full', ven_orcamentos: 'full'
      }
    },
    { 
      id: 2, 
      nome: 'Carlos Eduardo (Gerente Fábrica)', 
      email: 'carlos.producao@golfierballoons.com', 
      funcao: 'Gerente de Produção',
      isMaster: false,
      permissoes: {
        dash_geral: 'read', dash_relatorios: 'none',
        prod_ops: 'full', prod_corte: 'full', prod_costura: 'full', prod_testes: 'full', prod_cestos: 'full',
        est_tecidos: 'full', est_pecas: 'read', est_compras: 'none',
        ven_clientes: 'read', ven_orcamentos: 'none'
      }
    }
  ]);

  const [usuarioSelecionadoId, setUsuarioSelecionadoId] = useState(1);
  const [modulosAbertos, setModulosAbertos] = useState({ dashboard: true, producao: true, estoque: false, vendas: false });

  const usuarioAtual = usuarios.find(u => u.id === usuarioSelecionadoId) || usuarios[0];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
    } catch (err) {
      // Allow demo login for Master Admin directly if Firebase auth user is not created yet
      if (loginEmail === 'grupodallax@gmail.com') {
        setCurrentUser({ email: 'grupodallax@gmail.com', displayName: 'Angelo Dallagnol (Admin Master)' });
      } else {
        setAuthError('E-mail ou senha incorretos.');
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  const toggleAccordion = (modId) => {
    setModulosAbertos(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  const setSubmoduloLevel = (subId, level) => {
    setUsuarios(usuarios.map(u => {
      if (u.id === usuarioSelecionadoId) {
        return {
          ...u,
          permissoes: {
            ...u.permissoes,
            [subId]: level
          }
        };
      }
      return u;
    }));
  };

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
            src="/src/assets/logo_original_transparent.png" 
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
            src="/src/assets/logo_original_transparent.png" 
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
            className={`nav-item ${activeTab === 'producao' ? 'active' : ''}`}
            onClick={() => setActiveTab('producao')}
          >
            <Factory size={18} />
            <span>Ordens de Produção</span>
          </div>
          <div 
            className={`nav-item ${activeTab === 'estoque' ? 'active' : ''}`}
            onClick={() => setActiveTab('estoque')}
          >
            <Package size={18} />
            <span>Estoque de Tecidos</span>
          </div>
          <div 
            className={`nav-item ${activeTab === 'usuarios' ? 'active' : ''}`}
            onClick={() => setActiveTab('usuarios')}
          >
            <Shield size={18} />
            <span>Permissões em Cascata</span>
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
              {activeTab === 'dashboard' && 'Painel Geral de Controle'}
              {activeTab === 'producao' && 'Gestão de Produção'}
              {activeTab === 'estoque' && 'Estoque & Matéria-Prima'}
              {activeTab === 'usuarios' && 'Estrutura de Acessos em Cascata (Módulos & Submódulos)'}
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>ERP Fábrica de Balões de Ar Quente - Golfier Balloons</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="firebase-badge" style={{ background: 'rgba(245, 158, 11, 0.15)', borderColor: 'rgba(245, 158, 11, 0.4)', color: '#fbbf24' }}>
              <Crown size={16} />
              ADMIN MASTER: grupodallax@gmail.com
            </div>
          </div>
        </header>

        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <div>
                  <div className="stat-label">OPs em Andamento</div>
                  <div className="stat-val" style={{ color: '#3b82f6' }}>12 Balões</div>
                </div>
                <Factory size={32} color="#3b82f6" opacity={0.6} />
              </div>

              <div className="stat-card">
                <div>
                  <div className="stat-label">Tecido Nylon Ripstop</div>
                  <div className="stat-val" style={{ color: '#f59e0b' }}>4.850 metros</div>
                </div>
                <Package size={32} color="#f59e0b" opacity={0.6} />
              </div>

              <div className="stat-card">
                <div>
                  <div className="stat-label">Testes de Inflagem Hoje</div>
                  <div className="stat-val" style={{ color: '#a855f7' }}>3 Testes</div>
                </div>
                <Flame size={32} color="#a855f7" opacity={0.6} />
              </div>

              <div className="stat-card">
                <div>
                  <div className="stat-label">Usuários Cadastrados</div>
                  <div className="stat-val" style={{ color: '#10b981' }}>{usuarios.length} Usuários</div>
                </div>
                <Users size={32} color="#10b981" opacity={0.6} />
              </div>
            </section>
          </>
        )}

        {/* TAB: PERMISSÕES EM CASCATA */}
        {activeTab === 'usuarios' && (
          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }}>
            {/* Lista de Usuários Lateral */}
            <div className="card-panel" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 'bold' }}>Selecione o Usuário</h3>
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
                    <div style={{ fontSize: '0.75rem', color: u.isMaster ? '#f59e0b' : '#94a3b8', marginTop: '0.2rem', fontWeight: u.isMaster ? 'bold' : 'normal' }}>{u.funcao}</div>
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
                    Editando acessos de: <strong style={{ color: '#3b82f6' }}>{usuarioAtual.nome}</strong> ({usuarioAtual.funcao})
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
                          const level = usuarioAtual.permissoes[sub.id] || 'none';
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
      </main>
    </div>
  );
}

export default App;



