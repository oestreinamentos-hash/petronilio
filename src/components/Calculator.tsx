import React, { useState } from 'react';
import { evaluate } from 'mathjs';

export const Calculator: React.FC = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState<{ expression: string; result: string }[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleButtonClick = (value: string) => {
    if (value === '=') {
      try {
        const evaluated = evaluate(input);
        const resultStr = typeof evaluated === 'number' ? evaluated.toString() : evaluated;
        setResult(resultStr);
        setHistory([{ expression: input, result: resultStr }, ...history]);
        setInput('');
      } catch (error) {
        setResult('Erro');
      }
    } else if (value === 'C') {
      setInput('');
      setResult('');
    } else if (value === 'DEL') {
      setInput(input.slice(0, -1));
    } else {
      setInput(input + value);
    }
  };

  const buttons = [
    ['7', '8', '9', '/'],
    ['4', '5', '6', '*'],
    ['1', '2', '3', '-'],
    ['0', '.', '=', '+'],
    ['sin', 'cos', 'tan', 'sqrt'],
    ['π', 'e', '^', 'log'],
  ];

  const handleScientificFunction = (func: string) => {
    if (func === 'π') {
      setInput(input + 'pi');
    } else if (func === 'e') {
      setInput(input + 'e');
    } else if (func === 'sqrt') {
      setInput(input + 'sqrt(');
    } else if (func === 'log') {
      setInput(input + 'log(');
    } else {
      setInput(input + func + '(');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">🧮 Calculadora</h2>

      {/* Display */}
      <div className="bg-gray-900 text-white rounded-lg p-4 mb-4">
        <div className="text-right text-sm text-gray-400 mb-2 min-h-6">
          {input || '0'}
        </div>
        <div className="text-right text-3xl font-mono font-bold">
          {result || '0'}
        </div>
      </div>

      {/* Botões */}
      <div className="grid grid-cols-4 gap-2 mb-4 flex-1 overflow-y-auto">
        {buttons.map((row, rowIdx) => (
          <React.Fragment key={rowIdx}>
            {row.map((btn) => (
              <button
                key={btn}
                onClick={() => {
                  if (['sin', 'cos', 'tan', 'sqrt', 'π', 'e', '^', 'log'].includes(btn)) {
                    handleScientificFunction(btn);
                  } else {
                    handleButtonClick(btn);
                  }
                }}
                className={`p-3 rounded-lg font-semibold transition-colors ${
                  btn === '='
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : btn === 'C'
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : btn === 'DEL'
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : ['sin', 'cos', 'tan', 'sqrt', 'π', 'e', '^', 'log'].includes(btn)
                    ? 'bg-purple-500 text-white hover:bg-purple-600'
                    : ['+', '-', '*', '/'].includes(btn)
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                }`}
              >
                {btn}
              </button>
            ))}
          </React.Fragment>
        ))}
        <button
          onClick={() => handleButtonClick('C')}
          className="col-span-2 p-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
        >
          Limpar
        </button>
        <button
          onClick={() => handleButtonClick('DEL')}
          className="col-span-2 p-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
        >
          Apagar
        </button>
      </div>

      {/* Histórico */}
      <div className="border-t border-gray-200 pt-4">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full btn-secondary mb-3"
        >
          {showHistory ? '✕ Fechar Histórico' : '📋 Ver Histórico'}
        </button>

        {showHistory && history.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-3 max-h-48 overflow-y-auto">
            {history.map((item, idx) => (
              <div key={idx} className="py-2 border-b border-gray-200 text-sm">
                <div className="text-gray-600">{item.expression}</div>
                <div className="text-gray-900 font-semibold">{item.result}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
