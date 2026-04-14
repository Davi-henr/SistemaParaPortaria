"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Consorcio = { id: string; nome: string };
type Turma = { id: string; nome: string; consorcio_id: string };
type Funcionario = { id: string; nome: string; cpf: string; cargo: string; ativo: boolean; turmas?: { nome: string } };

export default function GestaoFuncionarios() {
  const [consorcios, setConsorcios] = useState<Consorcio[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  
  // Estados - Turma
  const [nomeTurma, setNomeTurma] = useState("");
  const [consorcioTurmaId, setConsorcioTurmaId] = useState("");
  const [salvandoTurma, setSalvandoTurma] = useState(false);

  // Estados - Funcionário
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [cargo, setCargo] = useState("Colhedor");
  const [consorcioId, setConsorcioId] = useState("");
  const [turmaId, setTurmaId] = useState("");
  const [salvandoFunc, setSalvandoFunc] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    const { data: consData } = await supabase.from("consorcios").select("*");
    const { data: turmasData } = await supabase.from("turmas").select("*");
    // O Supabase já traz o nome da turma junto usando essa sintaxe mágica "turmas(nome)"
    const { data: funcData } = await supabase.from("funcionarios").select("*, turmas(nome)").order("nome");
    
    if (consData) {
      setConsorcios(consData);
      if (consData.length > 0) {
        setConsorcioId(consData[0].id);
        setConsorcioTurmaId(consData[0].id);
      }
    }
    if (turmasData) setTurmas(turmasData);
    if (funcData) setFuncionarios(funcData);
  }

  async function cadastrarTurma(e: React.FormEvent) {
    e.preventDefault();
    setSalvandoTurma(true);
    const { error } = await supabase.from("turmas").insert([{ nome: nomeTurma, consorcio_id: consorcioTurmaId }]);
    setSalvandoTurma(false);

    if (error) alert("Erro ao criar turma.");
    else {
      setNomeTurma("");
      carregarDados();
    }
  }

  async function cadastrarFuncionario(e: React.FormEvent) {
    e.preventDefault();
    setSalvandoFunc(true);

    const { error } = await supabase.from("funcionarios").insert([{
      nome, cpf, cargo, consorcio_id: consorcioId, turma_id: turmaId || null
    }]);

    setSalvandoFunc(false);

    if (error) alert("Erro ao salvar! Verifique o CPF.");
    else {
      setNome(""); setCpf(""); carregarDados();
    }
  }

  // Filtra as turmas para aparecer só as do consórcio selecionado no formulário
  const turmasFiltradas = turmas.filter(t => t.consorcio_id === consorcioId);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Gestão de Colhedores</h1>
        <p className="text-slate-500 mt-1">Organize as turmas e gerencie a lista CLT autorizada.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Lado Esquerdo: Formulários */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Card: Nova Turma */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-md font-bold text-slate-800 mb-3 border-b pb-2">➕ Criar Turma</h2>
            <form onSubmit={cadastrarTurma} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Consórcio</label>
                <select value={consorcioTurmaId} onChange={(e) => setConsorcioTurmaId(e.target.value)} className="w-full text-sm border rounded p-2 outline-none focus:ring-2 focus:ring-green-500">
                  {consorcios.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nome da Turma</label>
                <input type="text" required value={nomeTurma} onChange={(e) => setNomeTurma(e.target.value)} className="w-full text-sm border rounded p-2 outline-none focus:ring-2 focus:ring-green-500" placeholder="Ex: Turma A - Caminhão 1" />
              </div>
              <button type="submit" disabled={salvandoTurma} className="w-full bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold py-2 rounded transition">
                {salvandoTurma ? "Criando..." : "Salvar Turma"}
              </button>
            </form>
          </div>

          {/* Card: Novo Funcionário */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-md font-bold text-slate-800 mb-3 border-b pb-2">👤 Cadastrar Colhedor</h2>
            <form onSubmit={cadastrarFuncionario} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nome Completo</label>
                <input type="text" required value={nome} onChange={(e) => setNome(e.target.value)} className="w-full text-sm border rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">CPF</label>
                <input type="text" required value={cpf} onChange={(e) => setCpf(e.target.value)} className="w-full text-sm border rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Consórcio</label>
                <select value={consorcioId} onChange={(e) => { setConsorcioId(e.target.value); setTurmaId(""); }} className="w-full text-sm border rounded p-2 outline-none focus:ring-2 focus:ring-blue-500">
                  {consorcios.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Turma</label>
                <select required value={turmaId} onChange={(e) => setTurmaId(e.target.value)} className="w-full text-sm border rounded p-2 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50">
                  <option value="" disabled>Selecione uma turma</option>
                  {turmasFiltradas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
                </select>
                {turmasFiltradas.length === 0 && <p className="text-xs text-red-500 mt-1">Crie uma turma primeiro.</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Cargo</label>
                <select value={cargo} onChange={(e) => setCargo(e.target.value)} className="w-full text-sm border rounded p-2 outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Colhedor">Colhedor</option>
                  <option value="Empreiteiro">Empreiteiro</option>
                  <option value="Carregador">Carregador</option>
                  <option value="Apontador">Apontador</option>
                </select>
              </div>
              <button type="submit" disabled={salvandoFunc || turmasFiltradas.length === 0} className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-2 rounded transition disabled:bg-blue-300">
                {salvandoFunc ? "Salvando..." : "Cadastrar Colhedor"}
              </button>
            </form>
          </div>

        </div>

        {/* Lado Direito: Tabela */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-fit">
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-800">Lista Ativa (Liberados)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3 font-semibold">Nome</th>
                  <th className="p-3 font-semibold">CPF</th>
                  <th className="p-3 font-semibold">Turma</th>
                  <th className="p-3 font-semibold">Cargo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {funcionarios.length === 0 ? (
                  <tr><td colSpan={4} className="p-4 text-center text-slate-500">Nenhum colhedor cadastrado.</td></tr>
                ) : (
                  funcionarios.map((func) => (
                    <tr key={func.id} className="hover:bg-slate-50">
                      <td className="p-3 font-medium text-slate-800">{func.nome}</td>
                      <td className="p-3 text-slate-500">{func.cpf}</td>
                      <td className="p-3 font-medium text-green-700">{func.turmas?.nome || "Sem Turma"}</td>
                      <td className="p-3 text-slate-600">{func.cargo}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}