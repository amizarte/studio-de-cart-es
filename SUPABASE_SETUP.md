# Configuração do Supabase

1. Crie um projeto no Supabase.
2. Em **Project settings → API**, copie a URL do projeto e a chave `anon` pública para `.env.local`, usando `.env.example` como modelo.
3. Em **SQL Editor**, execute o conteúdo de `supabase/migrations/202612100001_create_card_projects.sql`.
4. Na mesma tela, execute também `supabase/migrations/202612100002_add_public_card_sharing.sql` para ativar links públicos.
5. Em **Authentication → Providers**, deixe Email habilitado. O app usa confirmação de email quando ela estiver ativa.

A chave `anon` é usada apenas no navegador. A segurança dos projetos fica nas políticas RLS: cada usuário só acessa as próprias linhas.
