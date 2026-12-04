"use client";
// Componente GENÉRICO: mostra um formulário + tabela para qualquer tabela do banco.
// Para criar uma nova tela, basta usar <Cadastro tabela="..." campos={[...]} />.
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type Campo = {
  nome: string;                                     // nome da coluna no banco
  rotulo: string;                                   // texto na tela
  tipo: "text" | "number" | "date" | "checkbox" | "fk";
  tabela?: string;                                  // só para "fk": tabela ligada (ex.: cartoes)
  mostrar?: string;                                 // só para "fk": coluna exibida (ex.: nome)
};

export default function Cadastro({ tabela, campos }: { tabela: string; campos: Campo[] }) {
  const [linhas, setLinhas] = useState<any[]>([]);
  const [form, setForm] = useState<any>({});
  const [opcoes, setOpcoes] = useState<Record<string, any[]>>({}); // opções dos campos "fk"
  const fks = campos.filter((c) => c.tipo === "fk");

  async function carregar() {
    // Para campos fk, pedimos também o nome da tabela ligada: "*, cartoes(nome)"
    const extra = fks.map((f) => `${f.tabela}(${f.mostrar})`).join(",");
    const { data } = await supabase
      .from(tabela)
      .select(extra ? `*, ${extra}` : "*")
      .order("created_at", { ascending: false });
    setLinhas(data ?? []);
    for (const f of fks) {
      const { data: o } = await supabase.from(f.tabela!).select(`id, ${f.mostrar}`);
      setOpcoes((prev) => ({ ...prev, [f.nome]: o ?? [] }));
    }
  }
  useEffect(() => { carregar(); }, [tabela]);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from(tabela).insert(form); // user_id é preenchido pelo banco
    if (error) return alert(error.message);
    setForm({});
    carregar();
  }

  async function apagar(id: string) {
    if (!confirm("Apagar este item?")) return;
    await supabase.from(tabela).delete().eq("id", id);
    carregar();
  }

  return (
    <div>
      <form onSubmit={salvar}>
        {campos.map((c) =>
          c.tipo === "fk" ? (
            <select key={c.nome} required value={form[c.nome] ?? ""}
              onChange={(e) => setForm({ ...form, [c.nome]: e.target.value })}>
              <option value="">{c.rotulo}...</option>
              {(opcoes[c.nome] ?? []).map((o) => (
                <option key={o.id} value={o.id}>{o[c.mostrar!]}</option>
              ))}
            </select>
          ) : c.tipo === "checkbox" ? (
            <label key={c.nome}>
              <input type="checkbox" checked={!!form[c.nome]}
                onChange={(e) => setForm({ ...form, [c.nome]: e.target.checked })} /> {c.rotulo}
            </label>
          ) : (
            <input key={c.nome} type={c.tipo} step={c.tipo === "number" ? "0.01" : undefined}
              placeholder={c.rotulo} title={c.rotulo} value={form[c.nome] ?? ""}
              onChange={(e) => setForm({ ...form, [c.nome]: e.target.value })} />
          )
        )}
        <button className="add">Adicionar</button>
      </form>

      <table>
        <thead><tr>{campos.map((c) => <th key={c.nome}>{c.rotulo}</th>)}<th></th></tr></thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.id}>
              {campos.map((c) => (
                <td key={c.nome}>
                  {c.tipo === "fk" ? l[c.tabela!]?.[c.mostrar!] : c.tipo === "checkbox" ? (l[c.nome] ? "Sim" : "Não") : l[c.nome]}
                </td>
              ))}
              <td><button onClick={() => apagar(l.id)}>🗑</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
