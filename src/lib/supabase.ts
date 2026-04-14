import { createClient } from '@supabase/supabase-js';

// Puxa as variáveis que colocamos no .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Trava de segurança para avisar se esquecermos de colocar as chaves no .env
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltam as variáveis de ambiente do Supabase!');
}

// Cria e exporta a conexão pronta para ser usada no sistema
export const supabase = createClient(supabaseUrl, supabaseAnonKey);