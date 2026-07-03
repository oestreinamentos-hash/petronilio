# 🏗️ Módulo 3D - Simulador de Engenharia

## Visão Geral

O módulo 3D do MathEng oferece um **simulador profissional de engenharia** similar ao SolidWorks, permitindo visualizar, simular e analisar componentes de engenharia em tempo real.

---

## 🎯 Funcionalidades Principais

### 1. **Visualizador 3D Interativo**
- Renderização em tempo real com Three.js
- 8 modelos pré-definidos de engenharia
- Rotação, zoom e pan interativos
- Visualização de deformação sob carga
- Mudança de cor baseada em tensão

**Modelos Disponíveis:**
- 📦 Viga Simples
- ⚙️ Eixo Cilíndrico
- 📋 Placa Plana
- 🔩 Tubo Cilíndrico
- I Viga em Perfil I
- ⌐ Suporte em L
- ⚪ Esfera
- 🔺 Cone

### 2. **Simulação de Cargas**
- 6 tipos de carregamento diferentes
- Ajuste de força em tempo real (0-1000 N)
- Visualização imediata de deformação
- Cálculos automáticos de tensão

**Tipos de Carregamento:**
- ➡️ Tração
- ⬅️ Compressão
- ⬇️ Flexão
- 🔄 Torção
- ↗️ Cisalhamento
- ⊙ Pressão

### 3. **Análise de Tensão e Deformação**
- Cálculo automático de tensão (σ)
- Deformação unitária (ε)
- Deformação total em mm
- Fator de segurança
- Distribuição de tensão ao longo do componente
- Gráficos interativos de distribuição

### 4. **Banco de Materiais**
- 8 materiais pré-definidos com propriedades reais
- Dados de densidade, módulo Young, limite de escoamento
- Comparação entre materiais
- Cálculo de massa e peso

**Materiais Disponíveis:**
- Aço Carbono
- Aço Inoxidável
- Alumínio 6061
- Cobre
- Titânio
- Plástico ABS
- Concreto
- Vidro

### 5. **Tipos de Análise**
- 📊 Análise Estática
- 📈 Análise Modal
- 🔥 Análise Térmica
- ⚡ Análise de Fadiga

### 6. **Sistema de Recomendações**
- Status automático (Seguro, Aviso, Perigo)
- Recomendações de design
- Sugestões de otimização
- Alertas de risco

### 7. **Exportação de Relatórios**
- Exportar resultados em JSON
- Dados completos da simulação
- Propriedades de material
- Timestamp da análise

---

## 📊 Cálculos Implementados

### Tensão (σ)
```
σ = F / A
onde:
  F = Força aplicada (N)
  A = Área de seção transversal (mm²)
```

### Deformação Unitária (ε)
```
ε = σ / E
onde:
  σ = Tensão (MPa)
  E = Módulo de Young (MPa)
```

### Deformação Total (Δ)
```
Δ = ε × L
onde:
  ε = Deformação unitária
  L = Comprimento (mm)
```

### Fator de Segurança (FS)
```
FS = σ_escoamento / σ_aplicada
onde:
  σ_escoamento = Limite de escoamento do material (MPa)
  σ_aplicada = Tensão aplicada (MPa)
```

### Massa (m)
```
m = ρ × V
onde:
  ρ = Densidade do material (kg/m³)
  V = Volume (m³)
```

---

## 🎮 Como Usar

### Passo 1: Selecionar Modelo
1. Clique em "Simulador 3D" na navegação principal
2. Escolha um modelo na seção "Modelo"
3. O modelo será exibido no visualizador 3D

### Passo 2: Escolher Material
1. Selecione um material na seção "Material"
2. As propriedades serão exibidas automaticamente
3. Use "Comparar Materiais" para análise comparativa

### Passo 3: Definir Carregamento
1. Escolha o tipo de carregamento (Tração, Compressão, etc.)
2. Ajuste a força com o slider (0-1000 N)
3. Visualize a deformação em tempo real

### Passo 4: Executar Simulação
1. Clique em "Executar Simulação"
2. Acesse a aba "Análise de Tensão"
3. Visualize os resultados detalhados

### Passo 5: Exportar Resultados
1. Clique em "Exportar Relatório"
2. Um arquivo JSON será baixado
3. Use os dados para documentação

---

## 📈 Interpretação de Resultados

### Fator de Segurança (FS)

| FS | Status | Ação |
|----|--------|------|
| > 3 | ✅ Superdimensionado | Reduzir dimensões ou usar material mais leve |
| 2-3 | ✅ Adequado | Design bem dimensionado |
| 1-2 | ⚠️ Limite | Aumentar dimensões ou material mais resistente |
| < 1 | ❌ Risco | Aumentar significativamente ou trocar material |

### Status da Análise

- **✅ SAFE**: Componente seguro para operação
- **⚠️ WARNING**: Componente em limite de segurança
- **❌ DANGER**: Componente em risco de falha

---

## 🔧 Componentes Técnicos

### Viewer3D.tsx
Renderizador 3D principal usando Three.js
- Geometrias parametrizadas
- Iluminação realista
- Animação de deformação
- Mudança de cor por tensão

### StressAnalysis.tsx
Análise de tensão e deformação
- Cálculos de engenharia
- Gráficos de distribuição
- Recomendações automáticas
- Análise comparativa

### MaterialProperties.tsx
Propriedades de materiais
- Tabela de propriedades
- Comparação de materiais
- Cálculos parametrizados
- Análise de custo

### Simulator3D.tsx
Interface principal
- Controles de simulação
- Gerenciamento de abas
- Exportação de dados
- Integração de componentes

---

## 📊 Dados Técnicos

### Modelos 3D
Arquivo: `src/data/models3d.json`
- 8 modelos com geometrias
- Dimensões parametrizadas
- Materiais padrão
- Categorias de engenharia

### Materiais
Arquivo: `src/data/models3d.json`
- 8 materiais com propriedades reais
- Densidade (kg/m³)
- Módulo de Young (MPa)
- Limite de escoamento (MPa)
- Resistência à tração (MPa)

### Casos de Carga
Arquivo: `src/data/models3d.json`
- 6 tipos de carregamento
- Direção de aplicação
- Descrições técnicas

---

## 🎓 Exemplos de Uso

### Exemplo 1: Análise de Viga em Aço
1. Modelo: Viga Simples
2. Material: Aço Carbono
3. Carregamento: Tração
4. Força: 500 N
5. Resultado: FS ≈ 1.75 (Limite)

### Exemplo 2: Comparação Alumínio vs Aço
1. Selecione Viga Simples
2. Teste com Aço Carbono (FS ≈ 1.75)
3. Teste com Alumínio (FS ≈ 2.0)
4. Compare massa e custo

### Exemplo 3: Otimização de Design
1. Comece com superdimensionado (FS > 3)
2. Reduza dimensões gradualmente
3. Encontre FS ≈ 2.0 (ótimo)
4. Exporte relatório final

---

## 🚀 Recursos Futuros

### Versão 1.1.0
- [ ] Mais modelos 3D (vigas complexas, estruturas)
- [ ] Carregamento distribuído
- [ ] Análise térmica visual
- [ ] Modo escuro

### Versão 1.2.0
- [ ] Importar modelos STL/STEP
- [ ] Análise FEA completa
- [ ] Simulação de vibração
- [ ] Otimização automática

### Versão 2.0.0
- [ ] Análise dinâmica avançada
- [ ] Integração com CAD
- [ ] Simulação multifísica
- [ ] Colaboração em tempo real

---

## 📚 Referências Técnicas

### Fórmulas Utilizadas
- Lei de Hooke: σ = E × ε
- Resistência dos Materiais: σ = F / A
- Deformação: Δ = σ × L / E

### Normas Aplicadas
- ASTM E8: Testes de tração
- ISO 6892: Ensaio de tração
- NBR 6152: Ensaio de tração de metais

### Propriedades de Materiais
Baseadas em:
- Catálogos de fabricantes
- Normas técnicas internacionais
- Dados experimentais

---

## 🐛 Troubleshooting

### Visualizador 3D não aparece
- Verifique se WebGL está habilitado
- Atualize o navegador
- Limpe o cache

### Cálculos incorretos
- Verifique as unidades (N, mm, MPa)
- Confirme propriedades do material
- Valide a geometria

### Exportação não funciona
- Verifique permissões de download
- Tente outro navegador
- Limpe cache do navegador

---

## 📞 Suporte

Para dúvidas ou sugestões sobre o módulo 3D:
- Email: support@matheng.com
- GitHub Issues: [Abrir issue](https://github.com/matheng/issues)

---

**Última atualização**: Julho de 2026
**Versão**: 1.0.0
**Status**: ✅ Pronto para Produção
