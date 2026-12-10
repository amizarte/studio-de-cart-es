import { useEffect, useMemo, useRef, useState } from "react";
import { LogIn, LogOut, Plus, Save, Trash2, FolderOpen, ArrowLeft, Sparkles } from "lucide-react";
import { supabase, supabaseConfigured, type CardProject } from "@/lib/supabase";
import { toast } from "sonner";

type SessionUser = { id: string; email?: string | null };

const DEFAULT_CARD = {
  bg: ["#ffffff", "#2b2b2b"], f: 1, r: 0.4, th: 0.3, gl: 0.7,
  it: [
    [
      { t: "tx", x: 50, y: 42, s: 9, c: "#2b2b2b", v: "Seu nome", b: 1 },
      { t: "tx", x: 50, y: 62, s: 4.5, c: "#a8a8a8", v: "O que você faz" },
    ],
    [{ t: "lk", x: 50, y: 50, s: 5, c: "#ffffff", v: "Visitar", u: "https://" }],
  ],
};

function SetupNotice() {
  return <main className="setup-page"><div className="setup-card"><Sparkles size={28} /><h1>Studio de cartões</h1><p>O editor está pronto. Falta conectar o seu projeto Supabase para ativar login e salvamento na nuvem.</p><ol><li>Copie <code>.env.example</code> para <code>.env.local</code>.</li><li>Preencha a URL e a chave anon do Supabase.</li><li>Execute a migração SQL que está em <code>supabase/migrations</code>.</li></ol><p className="muted">Nenhum dado será enviado para os serviços do Manus.</p></div></main>;
}

function Auth({ onUser }: { onUser: (user: SessionUser) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const result = mode === "login" ? await supabase.auth.signInWithPassword({ email, password }) : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (result.error) return toast.error(result.error.message);
    if (result.data.user) onUser({ id: result.data.user.id, email: result.data.user.email });
    toast.success(mode === "login" ? "Bem-vindo de volta." : "Conta criada. Confira seu email se a confirmação estiver ativa.");
  };
  return <main className="auth-page"><div className="auth-card"><div className="brand-mark">SC</div><p className="eyebrow">EDITOR DE CARTÕES</p><h1>Crie algo que as pessoas lembrem.</h1><p className="muted">Entre para guardar seus cartões e continuar de qualquer dispositivo.</p><form onSubmit={submit}><label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" /></label><label>Senha<input required minLength={6} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></label><button className="primary" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? <><LogIn size={17} /> Entrar</> : "Criar conta"}</button></form><button className="link-button" onClick={() => setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "Ainda não tenho conta" : "Já tenho uma conta"}</button></div></main>;
}

export default function Home() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [projects, setProjects] = useState<CardProject[]>([]);
  const [current, setCurrent] = useState<CardProject | null>(null);
  const [name, setName] = useState("Meu cartão");
  const [draft, setDraft] = useState<Record<string, unknown>>(DEFAULT_CARD);
  const [saving, setSaving] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { if (data.session?.user) setUser({ id: data.session.user.id, email: data.session.user.email }); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ? { id: session.user.id, email: session.user.email } : null));
    return () => listener.subscription.unsubscribe();
  }, []);

  const loadProjects = async () => {
    if (!supabase || !user) return;
    const { data, error } = await supabase.from("card_projects").select("*").order("updated_at", { ascending: false });
    if (error) toast.error(error.message); else setProjects((data ?? []) as CardProject[]);
  };
  useEffect(() => { loadProjects(); }, [user?.id]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "studioState") setDraft(event.data.state);
      if (event.data?.type === "studioReady") frame.current?.contentWindow?.postMessage({ type: "loadStudioState", state: draft }, "*");
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [draft]);

  const openProject = (project: CardProject) => { setCurrent(project); setName(project.name); setDraft(project.data); setTimeout(() => frame.current?.contentWindow?.postMessage({ type: "loadStudioState", state: project.data }, "*"), 120); };
  const newProject = () => { setCurrent(null); setName("Meu cartão"); setDraft(DEFAULT_CARD); setTimeout(() => frame.current?.contentWindow?.postMessage({ type: "loadStudioState", state: DEFAULT_CARD }, "*"), 120); };
  const saveProject = async () => {
    if (!supabase || !user) return;
    setSaving(true);
    frame.current?.contentWindow?.postMessage({ type: "requestStudioState" }, "*");
    await new Promise(resolve => setTimeout(resolve, 120));
    const payload = { name: name.trim() || "Meu cartão", data: draft, updated_at: new Date().toISOString(), user_id: user.id };
    const query = current ? supabase.from("card_projects").update(payload).eq("id", current.id).select().single() : supabase.from("card_projects").insert(payload).select().single();
    const { data, error } = await query;
    setSaving(false);
    if (error) return toast.error(error.message);
    setCurrent(data as CardProject); setName((data as CardProject).name); await loadProjects(); toast.success("Projeto salvo.");
  };
  const deleteProject = async (project: CardProject) => { if (!supabase || !confirm(`Excluir “${project.name}”?`)) return; const { error } = await supabase.from("card_projects").delete().eq("id", project.id); if (error) toast.error(error.message); else { if (current?.id === project.id) newProject(); await loadProjects(); toast.success("Projeto excluído."); } };
  const signOut = async () => { await supabase?.auth.signOut(); setUser(null); };
  const dateLabel = useMemo(() => current ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date(current.updated_at)) : "Novo projeto", [current]);

  if (!supabaseConfigured) return <SetupNotice />;
  if (!user) return <Auth onUser={setUser} />;
  return <div className="app-shell"><aside className="sidebar"><div className="sidebar-brand"><div className="brand-mark small">SC</div><strong>Studio de cartões</strong></div><button className="new-button" onClick={newProject}><Plus size={18} /> Novo cartão</button><div className="project-heading"><span>Meus projetos</span><span>{projects.length}</span></div><div className="project-list">{projects.map(project => <button key={project.id} className={`project-row ${current?.id === project.id ? "active" : ""}`} onClick={() => openProject(project)}><FolderOpen size={16} /><span>{project.name}</span><Trash2 size={15} onClick={e => { e.stopPropagation(); deleteProject(project); }} /></button>)}{projects.length === 0 && <p className="muted empty">Seus cartões salvos aparecem aqui.</p>}</div><div className="account"><div className="avatar">{(user.email ?? "S")[0].toUpperCase()}</div><div><strong>{user.email}</strong><span>Conta pessoal</span></div><button aria-label="Sair" onClick={signOut}><LogOut size={16} /></button></div></aside><main className="workspace"><header className="topbar"><div><button className="back-button" onClick={newProject}><ArrowLeft size={16} /> Projetos</button><div className="title-line"><input aria-label="Nome do projeto" value={name} onChange={e => setName(e.target.value)} /><span>{dateLabel}</span></div></div><button className="save-button" onClick={saveProject} disabled={saving}><Save size={17} /> {saving ? "Salvando…" : "Salvar projeto"}</button></header><section className="editor-frame"><iframe ref={frame} title="Editor de cartões" src={`${import.meta.env.BASE_URL}studio-editor.html`} /></section></main></div>;
}
