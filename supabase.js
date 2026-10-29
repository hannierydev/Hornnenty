const SUPABASE_URL      = 'https://okkzgreqagffshtqghft.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ra3pncmVxYWdmZnNodHFnaGZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMzMDM5NDAsImV4cCI6MjEwODg3OTk0MH0.3-iFTA8Ha8ueyyF_jpYaczVfQxbeSipySZUbf49rKDE';

// Inicializa o cliente do Supabase (disponível globalmente via CDN)
let supabaseClient = null;

try {
  if (window.supabase) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase conectado com sucesso!');
  } else {
    console.warn('SDK do Supabase não encontrado no carregamento.');
  }
} catch (err) {
  console.error('Erro ao inicializar o Supabase:', err);
}
```[cite: 9]