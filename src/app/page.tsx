"use client";
// Tela principal: se não há login, mostra o formulário de entrada; senão, as abas.
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Cadastro from "@/components/Cadastro";

// Cada aba = uma tabela do banco + os campos que aparecem na tela.
const ABAS = {
  Receitas: { tabela: "fontes_renda", campos: [
    { nome: "fonte", rotulo: "Fonte", tipo: "text" },
    { nome: "provedor", rotulo: "Provedor", tipo: "text" },
    { nome: "valor_bruto", rotulo: "Valor bruto", tipo: "number" },
    { nome: "mes", rotulo: "Mês", tipo: "date" } ] },
  Cartões: { tabela: "cartoes", campos: [
    { nome: "nome", rotulo: "Nome do cartão", tipo: "text" },
    { nome: "titular", rotulo: "Titular", tipo: "text" },
    { nome: "bandeira", rotulo: "Bandeira", tipo: "text" },
    { nome: "ultimos4", rotulo: "Últimos 4 dígitos", tipo: "text" },
    { nome: "tem_pontos", rotulo: "Tem pontos", tipo: "checkbox" } ] },
  Compras: { tabela: "compras_cartao", campos: [
    { nome: "cartao_id", rotulo: "Cartão", tipo: "fk", tabela: "cartoes", mostrar: "nome" },
    { nome: "data", rotulo: "Data", tipo: "date" },
    { nome: "local", rotulo: "Local", tipo: "text" },
    { nome: "categoria", rotulo: "Categoria", tipo: "text" },
    { nome: "valor", rotulo: "Valor", tipo: "number" },
    { nome: "parcelas", rotulo: "Parcelas", tipo: "number" },
    { nome: "devedor", rotulo: "De quem é (se for de outro)", tipo: "text" } ] },
  "Contas fixas": { tabela: "contas_fixas", campos: [
    { nome: "nome", rotulo: "Conta", tipo: "text" },
    { nome: "tipo", rotulo: "Tipo", tipo: "text" },
    { nome: "valor", rotulo: "Valor", tipo: "number" },
    { nome: "parcelas", rotulo: "Parcelas", tipo: "number" },
    { nome: "debito_automatico", rotulo: "Débito automático", tipo: "checkbox" } ] },
} as const;

export default function Home() {
  const [logado, setLogado] = useState<boolean | null>(null);
  const [aba, setAba] = useState<keyof typeof ABAS>("Receitas");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setLogado(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setLogado(!!s));
    return () => data.subscription.unsubscribe();
  }, []);

  async function entrar(criarConta: boolean) {
    const { error } = criarConta
      ? await supabase.auth.signUp({ email, password: senha })
      : await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) alert(error.message);
  }

  if (logado === null) return <p>Carregando...</p>;

  if (!logado) return (
    <div>
      <h1>Prumo</h1>
      <form onSubmit={(e) => { e.preventDefault(); entrar(false); }}>
        <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} />
        <button className="add">Entrar</button>
        <button type="button" onClick={() => entrar(true)}>Criar conta</button>
      </form>
    </div>
  );

  const atual = ABAS[aba];
  return (
    <div>
      <h1>Prumo <button onClick={() => supabase.auth.signOut()}>Sair</button></h1>
      <nav>
        {(Object.keys(ABAS) as (keyof typeof ABAS)[]).map((n) => (
          <button key={n} className={n === aba ? "on" : ""} onClick={() => setAba(n)}>{n}</button>
        ))}
      </nav>
      <Cadastro key={aba} tabela={atual.tabela} campos={atual.campos as any} />
    </div>
  );
}
