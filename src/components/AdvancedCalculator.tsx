import React, { useState } from 'react';
import { evaluate } from 'mathjs';

interface CalculationStep {
  expression: string;
  result: string;
  timestamp: Date;
}

export const AdvancedCalculator: React.FC = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [steps, setSteps] = useState<CalculationStep[]>([]);
  const [showSteps, setShowSteps] = useState(false);
  const [mode, setMode] = useState<'basic' | 'scientific' | 'engineering'>('basic');

  const handleCalculate = () => {
    try {
      const evaluated = evaluate(input);
      const resultStr = typeof evaluated === 'number' ? evaluated.toString() : evaluated;
      setResult(resultStr);
      setSteps([
        {
          expression: input,
          result: resultStr,
          timestamp: new Date(),
        },
        ...steps,
      ]);
      setInput('');
    } catch (error) {
      setResult('Erro na expressão');
    }
  };

  const handleButtonClick = (value: string) => {
    if (value === '=') {
      handleCalculate();
    } else if (value === 'C') {
      setInput('');
      setResult('');
    } else if (value === 'DEL') {
      setInput(input.slice(0, -1));
    } else if (value === 'Enter') {
      handleCalculate();
    } else {
      setInput(input + value);
    }
  };

  const engineeringFunctions = [
    { label: 'sen', func: 'sin' },
    { label: 'cos', func: 'cos' },
    { label: 'tan', func: 'tan' },
    { label: 'asen', func: 'asin' },
    { label: 'acos', func: 'acos' },
    { label: 'atan', func: 'atan' },
    { label: '√', func: 'sqrt' },
    { label: '∛', func: 'cbrt' },
    { label: 'log', func: 'log10' },
    { label: 'ln', func: 'log' },
    { label: 'e^x', func: 'exp' },
    { label: 'π', func: 'pi' },
    { label: 'e', func: 'e' },
    { label: 'abs', func: 'abs' },
    { label: 'deg→rad', func: 'deg2rad' },
    { label: 'rad→deg', func: 'rad2deg' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">🧮 Calculadora Avançada</h2>

      {/* Modo */}
      <div className="flex gap-2 mb-4">
        {(['basic', 'scientific', 'engineering'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              mode === m
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {m === 'basic' ? 'Básico' : m === 'scientific' ? 'Científico' : 'Engenharia'}
          </button>
        ))}
      </div>

      {/* Display */}
      <div className="bg-gray-900 text-white rounded-lg p-4 mb-4">
        <div className="text-right text-sm text-gray-400 mb-2 min-h-6 break-words">
          {input || '0'}
        </div>
        <div className="text-right text-3xl font-mono font-bold break-words">
          {result || '0'}
        </div>
      </div>

      {/* Botões */}
      <div className="flex-1 overflow-y-auto mb-4">
        {mode === 'basic' && (
          <div className="grid grid-cols-4 gap-2">
            {[
              ['7', '8', '9', '/'],
              ['4', '5', '6', '*'],
              ['1', '2', '3', '-'],
              ['0', '.', '=', '+'],
            ].map((row, idx) => (
              <React.Fragment key={idx}>
                {row.map((btn) => (
                  <button
                    key={btn}
                    onClick={() => handleButtonClick(btn)}
                    className={`p-3 rounded-lg font-semibold transition-colors ${
                      btn === '='
                        ? 'bg-green-500 text-white hover:bg-green-600'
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
          </div>
        )}

        {(mode === 'scientific' || mode === 'engineering') && (
          <div className="grid grid-cols-4 gap-2">
            {[
              ['7', '8', '9', '/'],
              ['4', '5', '6', '*'],
              ['1', '2', '3', '-'],
              ['0', '.', '=', '+'],
            ].map((row, idx) => (
              <React.Fragment key={idx}>
                {row.map((btn) => (
                  <button
                    key={btn}
                    onClick={() => handleButtonClick(btn)}
                    className={`p-2 rounded text-sm font-semibold transition-colors ${
                      btn === '='
                        ? 'bg-green-500 text-white hover:bg-green-600'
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

            {/* Funções científicas */}
            {engineeringFunctions.map((func) => (
              <button
                key={func.func}
                onClick={() => {
                  if (func.func === 'pi') {
                    setInput(input + 'pi');
                  } else if (func.func === 'e') {
                    setInput(input + 'e');
                  } else if (['sqrt', 'cbrt', 'log10', 'log', 'exp', 'abs'].includes(func.func)) {
                    setInput(input + func.func + '(');
                  } else if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan'].includes(func.func)) {
                    setInput(input + func.func + '(');
                  } else if (func.func === 'deg2rad') {
                    setInput(input + '* pi / 180');
                  } else if (func.func === 'rad2deg') {
                    setInput(input + '* 180 / pi');
                  } else {
                    setInput(input + func.func + '(');
                  }
                }}
                className="p-2 bg-purple-500 text-white rounded text-xs font-semibold hover:bg-purple-600 transition-colors"
              >
                {func.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Botões de Controle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => handleButtonClick('C')}
          className="flex-1 p-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
        >
          Limpar
        </button>
        <button
          onClick={() => handleButtonClick('DEL')}
          className="flex-1 p-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
        >
          Apagar
        </button>
      </div>

      {/* Histórico */}
      <div className="border-t border-gray-200 pt-4">
        <button
          onClick={() => setShowSteps(!showSteps)}
          className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition-colors mb-3"
        >
          {showSteps ? '✕ Fechar Histórico' : '📋 Ver Histórico'} ({steps.length})
        </button>

        {showSteps && steps.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
            {steps.map((step, idx) => (
              <div key={idx} className="py-2 border-b border-gray-200 text-sm">
                <div className="text-gray-600 font-mono text-xs">{step.expression}</div>
                <div className="text-gray-900 font-semibold">{step.result}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
