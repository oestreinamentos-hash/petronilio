import React, { useState } from 'react';
import glossaryData from '../data/glossary.json';

export const Glossary: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<number | null>(null);

  const filteredTerms = glossaryData.terms.filter((term) => {
    const matchesSearch =
      term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
      term.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty =
      selectedDifficulty === null || term.difficulty === selectedDifficulty;
    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">📖 Glossário</h1>

      {/* Filtros */}
      <div className="mb-8 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buscar termo:
          </label>
          <input
            type="text"
            placeholder="Digite um termo ou conceito..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filtrar por dificuldade:
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedDifficulty(null)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedDifficulty === null
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Todos
            </button>
            {[1, 2, 3].map((level) => (
              <button
                key={level}
                onClick={() => setSelectedDifficulty(level)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedDifficulty === level
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                {level === 1 ? '⭐ Básico' : level === 2 ? '⭐⭐ Intermediário' : '⭐⭐⭐ Avançado'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resultados */}
      <div className="space-y-6">
        {filteredTerms.length > 0 ? (
          filteredTerms.map((term) => (
            <div key={term.id} className="bg-gray-50 rounded-lg p-6 border-l-4 border-blue-500">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-2xl font-bold text-gray-900">{term.term}</h3>
                <span className="text-sm font-medium text-gray-600">
                  {'⭐'.repeat(term.difficulty)}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-gray-700 text-lg">{term.definition}</p>
              </div>

              <div className="bg-white rounded p-4 border-l-4 border-green-500">
                <p className="text-sm text-gray-600 mb-1">
                  <strong>Exemplo:</strong>
                </p>
                <p className="text-gray-800 font-mono">{term.example}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-2xl text-gray-500 mb-2">😕 Nenhum termo encontrado</p>
            <p className="text-gray-400">Tente buscar por outro termo ou ajuste os filtros</p>
          </div>
        )}
      </div>

      {/* Estatísticas */}
      <div className="mt-12 bg-blue-50 rounded-lg p-6 border-l-4 border-blue-500">
        <h3 className="font-bold text-blue-900 mb-3">📊 Estatísticas do Glossário</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-blue-600">Total de Termos</p>
            <p className="text-3xl font-bold text-blue-900">{glossaryData.terms.length}</p>
          </div>
          <div>
            <p className="text-sm text-blue-600">Termos Básicos</p>
            <p className="text-3xl font-bold text-blue-900">
              {glossaryData.terms.filter((t) => t.difficulty === 1).length}
            </p>
          </div>
          <div>
            <p className="text-sm text-blue-600">Termos Avançados</p>
            <p className="text-3xl font-bold text-blue-900">
              {glossaryData.terms.filter((t) => t.difficulty === 3).length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
