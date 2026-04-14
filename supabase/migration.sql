-- ============================================================
-- SISTEMA DE PORTARIA — SQL MIGRATION COMPLETO
-- Execute no Supabase SQL Editor
-- ============================================================

-- ---- TIPOS ENUM ----
CREATE TYPE user_role AS ENUM ('admin', 'porteiro');
CREATE TYPE person_status AS ENUM ('dentro', 'fora');
CREATE TYPE worker_cargo AS ENUM ('Colhedor', 'Empreiteiro', 'Carregador', 'Apontador');
CREATE TYPE roll_call_status AS ENUM ('presente', 'falta', 'falta_justificada');

-- ---- TABELA: profiles ----
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'porteiro',
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Criar profile automaticamente ao criar usuário
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, nome, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', NEW.email), 
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'porteiro'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ---- TABELA: visitors ----
CREATE TABLE visitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  documento TEXT NOT NULL,
  motivo TEXT NOT NULL,
  destino TEXT NOT NULL,
  veiculo_placa TEXT,
  status person_status NOT NULL DEFAULT 'dentro',
  entrada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  saida_em TIMESTAMPTZ,
  operador_entrada_id UUID REFERENCES profiles(id),
  operador_saida_id UUID REFERENCES profiles(id),
  observacao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---- TABELA: service_providers ----
CREATE TABLE service_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  empresa TEXT NOT NULL,
  documento TEXT NOT NULL,
  servico TEXT NOT NULL,
  telefone TEXT,
  veiculo_placa TEXT,
  status person_status NOT NULL DEFAULT 'dentro',
  entrada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  saida_em TIMESTAMPTZ,
  operador_entrada_id UUID REFERENCES profiles(id),
  operador_saida_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---- TABELA: harvest_companies ----
CREATE TABLE harvest_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL UNIQUE,
  cnpj TEXT,
  contato TEXT,
  ativa BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---- TABELA: harvest_teams ----
CREATE TABLE harvest_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_turma TEXT NOT NULL,
  empresa_id UUID NOT NULL REFERENCES harvest_companies(id) ON DELETE CASCADE,
  ativa BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(nome_turma, empresa_id)
);

-- ---- TABELA: harvest_workers ----
CREATE TABLE harvest_workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_completo TEXT NOT NULL,
  cargo worker_cargo NOT NULL,
  turma_id UUID NOT NULL REFERENCES harvest_teams(id) ON DELETE CASCADE,
  documento TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER harvest_workers_updated_at
  BEFORE UPDATE ON harvest_workers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ---- TABELA: team_access_log ----
CREATE TABLE team_access_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID NOT NULL REFERENCES harvest_teams(id),
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  entrada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  saida_em TIMESTAMPTZ,
  operador_entrada_id UUID REFERENCES profiles(id),
  operador_saida_id UUID REFERENCES profiles(id),
  observacao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---- TABELA: daily_roll_calls ----
CREATE TABLE daily_roll_calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID NOT NULL REFERENCES harvest_teams(id),
  data_chamada DATE NOT NULL DEFAULT CURRENT_DATE,
  horario_chamada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  encerrada BOOLEAN NOT NULL DEFAULT false,
  encerrada_em TIMESTAMPTZ,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(turma_id, data_chamada)
);

-- ---- TABELA: roll_call_entries ----
CREATE TABLE roll_call_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chamada_id UUID NOT NULL REFERENCES daily_roll_calls(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES harvest_workers(id),
  status roll_call_status NOT NULL DEFAULT 'presente',
  observacao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(chamada_id, worker_id)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvest_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvest_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvest_workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_access_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_roll_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE roll_call_entries ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper: is admin?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---- RLS: profiles ----
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins view all profiles" ON profiles FOR SELECT USING (is_admin());
CREATE POLICY "Admins update profiles" ON profiles FOR UPDATE USING (is_admin());
CREATE POLICY "Admins insert profiles" ON profiles FOR INSERT WITH CHECK (is_admin());

-- ---- RLS: visitors (todos leem, todos inserem, admin deleta) ----
CREATE POLICY "Authenticated read visitors" ON visitors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert visitors" ON visitors FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated update visitors" ON visitors FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin delete visitors" ON visitors FOR DELETE USING (is_admin());

-- ---- RLS: service_providers ----
CREATE POLICY "Authenticated read providers" ON service_providers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert providers" ON service_providers FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated update providers" ON service_providers FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin delete providers" ON service_providers FOR DELETE USING (is_admin());

-- ---- RLS: harvest_companies (admin CRUD, porteiro lê) ----
CREATE POLICY "Authenticated read companies" ON harvest_companies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin insert companies" ON harvest_companies FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admin update companies" ON harvest_companies FOR UPDATE USING (is_admin());
CREATE POLICY "Admin delete companies" ON harvest_companies FOR DELETE USING (is_admin());

-- ---- RLS: harvest_teams ----
CREATE POLICY "Authenticated read teams" ON harvest_teams FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin insert teams" ON harvest_teams FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admin update teams" ON harvest_teams FOR UPDATE USING (is_admin());
CREATE POLICY "Admin delete teams" ON harvest_teams FOR DELETE USING (is_admin());

-- ---- RLS: harvest_workers ----
CREATE POLICY "Authenticated read workers" ON harvest_workers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin insert workers" ON harvest_workers FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admin update workers" ON harvest_workers FOR UPDATE USING (is_admin());
CREATE POLICY "Admin delete workers" ON harvest_workers FOR DELETE USING (is_admin());

-- ---- RLS: team_access_log ----
CREATE POLICY "Authenticated read access log" ON team_access_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert access log" ON team_access_log FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated update access log" ON team_access_log FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin delete access log" ON team_access_log FOR DELETE USING (is_admin());

-- ---- RLS: daily_roll_calls ----
CREATE POLICY "Authenticated read roll calls" ON daily_roll_calls FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert roll calls" ON daily_roll_calls FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated update roll calls" ON daily_roll_calls FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin delete roll calls" ON daily_roll_calls FOR DELETE USING (is_admin());

-- ---- RLS: roll_call_entries ----
CREATE POLICY "Authenticated read entries" ON roll_call_entries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert entries" ON roll_call_entries FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated update entries" ON roll_call_entries FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin delete entries" ON roll_call_entries FOR DELETE USING (is_admin());

-- ============================================================
-- ÍNDICES DE PERFORMANCE
-- ============================================================
CREATE INDEX idx_visitors_status ON visitors(status);
CREATE INDEX idx_visitors_entrada ON visitors(entrada_em);
CREATE INDEX idx_providers_status ON service_providers(status);
CREATE INDEX idx_workers_turma ON harvest_workers(turma_id);
CREATE INDEX idx_workers_ativo ON harvest_workers(ativo);
CREATE INDEX idx_teams_empresa ON harvest_teams(empresa_id);
CREATE INDEX idx_roll_calls_data ON daily_roll_calls(data_chamada);
CREATE INDEX idx_roll_calls_turma ON daily_roll_calls(turma_id);
CREATE INDEX idx_entries_chamada ON roll_call_entries(chamada_id);
CREATE INDEX idx_team_access_data ON team_access_log(data);
CREATE INDEX idx_team_access_turma ON team_access_log(turma_id);
