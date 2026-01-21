# LAB LABELS - Sistema de Etiquetas para Laboratórios

Gerador de etiquetas térmicas (50x30mm) com extração automática de dados via IA (Google Gemini).

## 🚀 Como Executar Localmente

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar API:**
   Renomeie `.env.local` (ou crie um) e adicione sua chave:
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   ```
   *Obtenha uma chave gratuita em [Google AI Studio](https://aistudio.google.com/app/apikey).*

3. **Iniciar servidor:**
   ```bash
   npm run dev
   ```

## 🌍 Implantação no Vercel

O projeto está pronto para ser publicado no Vercel ou qualquer plataforma de hospedagem estática.

1. Conecte seu repositório GitHub ao Vercel.
2. Nas configurações do projeto (**Project Settings > Environment Variables**), adicione:
   - `GEMINI_API_KEY`: Sua chave da API do Gemini.
3. O Vercel detectará automaticamente o Vite e executará o `npm run build`.

## 🛠️ Tecnologias
- React + Vite
- Tailwind CSS
- Lucide React
- Google Gemini AI (Extração de dados)
- Impressão via browser otimizada para térmicas (50x30mm)
