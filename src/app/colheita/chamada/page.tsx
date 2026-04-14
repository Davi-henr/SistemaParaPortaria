"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

// Definindo o formato dos dados que vêm do banco
type Funcionario = {
  id: string;
  nome: string;
  cargo: string;
};

export default function ChamadaColheita() {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [presencas, setPresencas] = useState<Record<string, boolean>>({});
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  // Busca a lista de funcionários ativos ao carregar a página
  useEffect(() => {
    async function buscarFuncionarios() {
      const { data, error } = await supabase
        .from("funcionarios")
        .select("id, nome, cargo")
        .eq("ativo", true)
        .order("nome");

      if (error) {
        console.error("Erro ao buscar funcionários:", error);
      } else if (data) {
        setFuncionarios(data);
        // Inicia todo mundo sem status (nem presença, nem falta)
        const presencasIniciais: Record<string, boolean> = {};
        data.forEach((f) => (presencasIniciais[f.id] = true)); // Padrão: Presente
        setPresencas(presencasIniciais);
      }
      setCarregando(false);
    }

    buscarFuncionarios();
  }, []);

  // Função para alternar entre presença e falta
  const alternarPresenca = (id: string, status: boolean) => {
    setPresencas((prev) => ({ ...prev, [id]: status }));
  };

  // Função para salvar a chamada no banco de dados
  const salvarChamada = async () => {
    setSalvando(true);
    const hoje = new Date().toISOString().split("T")[0]; // Formato YYYY-MM-DD

    // Prepara os dados no formato que a tabela 'chamadas' exige
    const registros = funcionarios.map((f) => ({
      funcionario_id: f.id,
      data_chamada: hoje,
      presente: presencas[f.id],
    }));

    const { error } = await supabase.from("chamadas").insert(registros);

    setSalvando(false);

    if (error) {
      if (error.code === '23505') {
        alert("Erro: A chamada de hoje já foi feita e salva no sistema!");
      } else {
        alert("Erro ao salvar chamada. Tente novamente.");
        console.error(error);
      }
    } else {
      alert("Chamada salva com sucesso!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
          Controle de Chamada - Colheita
        </h1>

        {carregando ? (
          <p className="text-gray-500">Carregando lista de funcionários...</p>
        ) : funcionarios.length === 0 ? (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
            <p className="text-yellow-700">
              Nenhum funcionário ativo encontrado. O escritório precisa cadastrar a lista CLT primeiro.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              {funcionarios.map((func) => (
                <div
                  key={func.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded border hover:bg-gray-100 transition"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{func.nome}</p>
                    <p className="text-sm text-gray-500">{func.cargo}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => alternarPresenca(func.id, true)}
                      className={`px-4 py-2 rounded font-medium transition ${
                        presencas[func.id]
                          ? "bg-green-600 text-white shadow-inner"
                          : "bg-gray-200 text-gray-600 hover:bg-green-100"
                      }`}
                    >
                      Presente
                    </button>
                    <button
                      onClick={() => alternarPresenca(func.id, false)}
                      className={`px-4 py-2 rounded font-medium transition ${
                        !presencas[func.id]
                          ? "bg-red-600 text-white shadow-inner"
                          : "bg-gray-200 text-gray-600 hover:bg-red-100"
                      }`}
                    >
                      Falta
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={salvarChamada}
              disabled={salvando}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded transition disabled:opacity-50"
            >
              {salvando ? "Salvando no sistema..." : "Salvar Chamada do Dia"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}