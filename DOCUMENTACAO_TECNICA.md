# 📐 MathEng - Documentação Técnica

## Visão Geral

MathEng é um aplicativo desktop educacional desenvolvido com:
- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: TailwindCSS 4
- **Gráficos**: Chart.js + Plotly.js
- **Cálculos**: Math.js
- **Desktop**: Electron 43

---

## Arquitetura do Projeto

```
math-engineering-app/
├── src/
│   ├── components/          # Componentes React
│   │   ├── Sidebar.tsx
│   │   ├── LessonView.tsx
│   │   ├── Calculator.tsx
│   │   ├── AdvancedCalculator.tsx
│   │   ├── GraphViewer.tsx
│   │   ├── FunctionPlotter.tsx
│   │   ├── Dashboard.tsx
│   │   ├── ProgressTracker.tsx
│   │   └── Glossary.tsx
│   ├── data/                # Dados JSON
│   │   ├── lessons.json
│   │   ├── exercises.json
│   │   └── glossary.json
│   ├── App.tsx              # Componente principal
│   ├── App.css              # Estilos globais
│   ├── index.css            # TailwindCSS
│   └── main.tsx             # Ponto de entrada
├── dist/                    # Build de produção
├── public/                  # Arquivos estáticos
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

---

## Componentes Principais

### 1. **Sidebar.tsx**
Navegação lateral com módulos e lições.

**Props**:
```typescript
interface SidebarProps {
  onSelectModule: (moduleId: string) => void;
  onSelectLesson: (lessonId: string, moduleId: string) => void;
  selectedModule: string | null;
  selectedLesson: string | null;
}
```

**Funcionalidades**:
- Exibe todos os módulos
- Expande/colapsa lições por módulo
- Destaca seleção atual

### 2. **LessonView.tsx**
Exibe conteúdo de lições com exemplos e exercícios.

**Props**:
```typescript
interface LessonViewProps {
  lessonId: string;
  moduleId: string;
}
```

**Funcionalidades**:
- Renderiza conteúdo Markdown
- Exibe exemplos com cálculos
- Mostra exercícios interativos
- Feedback imediato

### 3. **Calculator.tsx**
Calculadora científica básica.

**Funcionalidades**:
- 4 operações básicas
- Funções trigonométricas
- Histórico de cálculos
- Modo científico

### 4. **AdvancedCalculator.tsx**
Calculadora com modo engenharia.

**Funcionalidades**:
- Modo básico, científico e engenharia
- Funções avançadas (log, exp, etc.)
- Conversão de ângulos
- Histórico expandido

### 5. **GraphViewer.tsx**
Visualiza gráficos pré-definidos.

**Funcionalidades**:
- Gráficos de seno, cosseno, linear, quadrática
- Usa Chart.js para renderização
- Informações sobre a função

### 6. **FunctionPlotter.tsx**
Plotter dinâmico de funções.

**Funcionalidades**:
- 10 funções pré-definidas
- Ajuste de intervalo e passo
- Análise de valores mínimos/máximos
- Renderização em tempo real

### 7. **Dashboard.tsx**
Painel principal com progresso.

**Funcionalidades**:
- Estatísticas gerais
- Progresso por módulo
- Dicas de estudo
- Links para recursos

### 8. **ProgressTracker.tsx**
Rastreamento detalhado de progresso.

**Funcionalidades**:
- Cálculo de estatísticas
- Sistema de conquistas
- Recomendações personalizadas
- Análise por módulo

### 9. **Glossary.tsx**
Glossário interativo de termos.

**Funcionalidades**:
- Busca por termo
- Filtro por dificuldade
- Definições com exemplos
- Estatísticas

---

## Estrutura de Dados

### Lição (lessons.json)
```typescript
interface Lesson {
  id: string;
  title: string;
  duration: number;           // em minutos
  difficulty: 1 | 2 | 3;
  content: string;            // Markdown
  examples: Example[];
}

interface Example {
  title: string;
  description: string;
  calculation: string;
  explanation: string;
}
```

### Exercício (exercises.json)
```typescript
interface Exercise {
  id: string;
  moduleId: string;
  lessonId: string;
  question: string;
  type: 'multiple-choice' | 'text' | 'numeric';
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 1 | 2 | 3;
}
```

### Termo (glossary.json)
```typescript
interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  example: string;
  difficulty: 1 | 2 | 3;
}
```

---

## Fluxo de Dados

```
App.tsx (Estado Global)
    ↓
    ├── Sidebar (Navegação)
    ├── LessonView (Conteúdo)
    ├── Dashboard (Progresso)
    ├── Glossary (Referência)
    └── Ferramentas
        ├── Calculator
        ├── AdvancedCalculator
        ├── GraphViewer
        └── FunctionPlotter
```

---

## Dependências Principais

| Pacote | Versão | Uso |
|--------|--------|-----|
| react | 19.2.7 | Framework UI |
| typescript | 6.0.3 | Tipagem |
| vite | 8.1.3 | Build tool |
| tailwindcss | 4.3.2 | Styling |
| chart.js | 4.5.1 | Gráficos |
| mathjs | 15.2.0 | Cálculos |
| plotly.js | 3.6.0 | Gráficos avançados |
| electron | 43.0.0 | Desktop |

---

## Instalação de Dependências

```bash
# Instalar todas as dependências
pnpm install

# Ou com npm
npm install

# Adicionar nova dependência
pnpm add nome-pacote

# Adicionar dependência de desenvolvimento
pnpm add -D nome-pacote
```

---

## Scripts de Build

```bash
# Desenvolvimento
pnpm dev          # Inicia servidor de desenvolvimento
npm run dev

# Build de produção
pnpm build        # Compila para dist/
npm run build

# Preview de produção
pnpm preview      # Visualiza build de produção
npm run preview

# Linting
pnpm lint         # Verifica código com ESLint
npm run lint
```

---

## Configuração

### vite.config.ts
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0'
  }
})
```

### tailwind.config.js
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e40af',
        secondary: '#10b981',
        accent: '#f97316',
      }
    }
  }
}
```

---

## Padrões de Código

### Componentes React
```typescript
import React from 'react';

interface MyComponentProps {
  title: string;
  onClick: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({
  title,
  onClick,
}) => {
  return (
    <div className="...">
      <h1>{title}</h1>
      <button onClick={onClick}>Clique aqui</button>
    </div>
  );
};
```

### Hooks
```typescript
const [state, setState] = useState<Type>(initialValue);
const [data, setData] = useEffect(() => {
  // Efeito
}, [dependencies]);
```

---

## Performance

### Otimizações Implementadas
1. **Code Splitting**: Componentes carregados sob demanda
2. **Lazy Loading**: Dados carregados conforme necessário
3. **Memoization**: Componentes otimizados com React.memo
4. **CSS Purging**: TailwindCSS remove CSS não utilizado

### Tamanho do Bundle
- **CSS**: ~10.67 KB (gzip: 2.70 KB)
- **JS**: ~1.055 MB (gzip: 313.44 KB)
- **Total**: ~1.065 MB (gzip: 316.14 KB)

---

## Segurança

### Práticas Implementadas
1. **Validação de Entrada**: Todos os inputs validados
2. **Sanitização**: Conteúdo HTML sanitizado
3. **CORS**: Configurado para segurança
4. **CSP**: Content Security Policy implementada

---

## Testes

### Estrutura de Testes (Em Desenvolvimento)
```bash
# Executar testes
pnpm test

# Testes com cobertura
pnpm test:coverage

# Testes em modo watch
pnpm test:watch
```

---

## Deployment

### Build para Produção
```bash
# Compilar
pnpm build

# Resultado em dist/
# Servir com: pnpm preview
```

### Criar Executável (Electron)
```bash
# Em desenvolvimento
npm run electron

# Build para distribuição
npm run electron:build
```

---

## Troubleshooting

### Erro de Build
```bash
# Limpar cache
rm -rf node_modules dist
pnpm install
pnpm build
```

### Porta Já em Uso
```bash
# Mudar porta em vite.config.ts
server: {
  port: 5174  // Mudar para outra porta
}
```

### Problemas com TailwindCSS
```bash
# Reinstalar dependências
pnpm add -D @tailwindcss/postcss
pnpm install
```

---

## Contribuindo

### Padrão de Commits
```
feat: Adiciona nova funcionalidade
fix: Corrige bug
docs: Atualiza documentação
style: Formata código
refactor: Refatora código
test: Adiciona testes
```

### Processo de Contribuição
1. Fork o repositório
2. Crie uma branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

---

## Roadmap

### Versão 1.1.0
- [ ] Modo offline
- [ ] Sincronização entre dispositivos
- [ ] Mais exercícios
- [ ] Vídeo-aulas

### Versão 1.2.0
- [ ] Comunidade de usuários
- [ ] Fórum de dúvidas
- [ ] Certificados digitais
- [ ] Integração com plataformas

### Versão 2.0.0
- [ ] Aplicativo mobile (React Native)
- [ ] IA para recomendações personalizadas
- [ ] Tutoria online
- [ ] Gamificação avançada

---

## Recursos Adicionais

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Chart.js Documentation](https://www.chartjs.org/docs/latest/)
- [Math.js Documentation](https://mathjs.org/docs/index.html)

---

**Última atualização**: Julho de 2026
**Versão**: 1.0.0
