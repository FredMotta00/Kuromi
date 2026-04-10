import React, { useState, useEffect } from 'react';
import { Plus, Trash2, DollarSign, PieChart, Calendar, Wallet } from 'lucide-react';

export default function App() {
  const [income, setIncome] = useState(() => {
    const saved = localStorage.getItem('kuromiIncome');
    return saved !== null ? Number(saved) : '';
  });

  const [fixedExpenses, setFixedExpenses] = useState(() => {
    const saved = localStorage.getItem('kuromiFixed');
    return saved !== null ? JSON.parse(saved) : [];
  });

  const [variableExpenses, setVariableExpenses] = useState(() => {
    const saved = localStorage.getItem('kuromiVariable');
    return saved !== null ? JSON.parse(saved) : [];
  });

  const [fixedName, setFixedName] = useState('');
  const [fixedAmount, setFixedAmount] = useState('');

  const [varName, setVarName] = useState('');
  const [varAmount, setVarAmount] = useState('');
  const [varDate, setVarDate] = useState('');

  useEffect(() => {
    localStorage.setItem('kuromiIncome', income);
    localStorage.setItem('kuromiFixed', JSON.stringify(fixedExpenses));
    localStorage.setItem('kuromiVariable', JSON.stringify(variableExpenses));
  }, [income, fixedExpenses, variableExpenses]);

  const addFixed = (e) => {
    e.preventDefault();
    if (!fixedName || !fixedAmount) return;
    setFixedExpenses([...fixedExpenses, { id: Date.now(), name: fixedName, amount: Number(fixedAmount) }]);
    setFixedName('');
    setFixedAmount('');
  };

  const removeFixed = (id) => {
    setFixedExpenses(fixedExpenses.filter(exp => exp.id !== id));
  };

  const addVariable = (e) => {
    e.preventDefault();
    if (!varName || !varAmount || !varDate) return;
    setVariableExpenses([...variableExpenses, { id: Date.now(), name: varName, amount: Number(varAmount), date: varDate }]);
    setVarName('');
    setVarAmount('');
    setVarDate('');
  };

  const removeVariable = (id) => {
    setVariableExpenses(variableExpenses.filter(exp => exp.id !== id));
  };

  const totalFixed = fixedExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalVariable = variableExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpenses = totalFixed + totalVariable;
  const balance = Number(income) - totalExpenses;
  
  const percentageSpent = income > 0 ? Math.min((totalExpenses / income) * 100, 100) : 0;
  
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-10 relative">
      
      {/* Fun Background Images */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'url(/kuromi-1.png)', backgroundSize: '150px' }}></div>
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url(/kuromi-2.jpg)', backgroundSize: '250px', backgroundPosition: '75px 75px' }}></div>
      </div>
      <img src="/kuromi-1.png" alt="" className="fixed bottom-0 right-0 w-48 opacity-20 pointer-events-none z-[-1] transform -scale-x-100" />
      <img src="/kuromi-2.jpg" alt="" className="fixed top-10 left-[-20px] w-32 h-32 object-cover opacity-15 pointer-events-none rounded-full border-4 border-kuromiPurple z-[-1] -rotate-12" />

      {/* Header */}
      <header className="mb-8 text-center mt-10 relative z-10">
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-kuromiPink to-kuromiPurple drop-shadow-[0_0_10px_rgba(138,43,226,0.3)] mb-3 flex items-center justify-center gap-3">
          <img src="/kuromi-1.png" alt="Kuromi" className="w-14 h-auto object-contain drop-shadow-[0_0_15px_rgba(255,105,180,0.6)] animate-bounce" style={{ animationDuration: '3s' }} />
          Kuromi Finance 🎀
        </h1>
        <div className="inline-block bg-[#1a1525]/80 backdrop-blur-md px-6 py-2 rounded-full border border-kuromiPink/30 shadow-[0_0_15px_rgba(255,183,197,0.2)]">
            <p className="text-kuromiPink text-lg md:text-xl font-bold flex items-center justify-center gap-2 drop-shadow-md">
              Para Jordana controlar seus impulsos 💜
            </p>
        </div>
      </header>

      {/* Main Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="col-span-1 md:col-span-3 bg-kuromiCard rounded-3xl p-6 shadow-soft border border-kuromiPurple/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-kuromiPurple/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-white">
            <PieChart className="text-kuromiPink" /> Resumo do Mês
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 relative z-10">
            <div className="bg-[#1a1525] rounded-2xl p-4 border border-kuromiPurple/30">
              <p className="text-sm text-gray-400 mb-1">Renda Total</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(income)}</p>
            </div>
            <div className="bg-[#1a1525] rounded-2xl p-4 border border-kuromiPurple/30">
              <p className="text-sm text-gray-400 mb-1">Total de Gastos</p>
              <p className="text-2xl font-bold text-kuromiPink">{formatCurrency(totalExpenses)}</p>
            </div>
            <div className={`rounded-2xl p-4 border ${balance >= 0 ? 'bg-kuromiPurple/20 border-kuromiPurple text-kuromiPink' : 'bg-red-900/30 border-red-500/50 text-red-400'}`}>
              <p className="text-sm opacity-80 mb-1">Saldo Restante</p>
              <p className="text-2xl font-bold">{formatCurrency(balance)}</p>
            </div>
          </div>

          <div className="relative z-10">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Progresso de Gastos</span>
              <span className="font-bold text-white">{percentageSpent.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-[#1a1525] rounded-full h-4 border border-kuromiPurple/30 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${percentageSpent > 90 ? 'bg-red-500' : 'bg-gradient-to-r from-kuromiPurple to-kuromiPink'}`}
                style={{ width: `${percentageSpent}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          
          {/* Income Input */}
          <div className="bg-kuromiCard rounded-3xl p-6 shadow-soft border border-kuromiPurple/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
              <Wallet className="text-kuromiPurple" /> Renda Mensal
            </h3>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="w-full bg-[#1a1525] border border-kuromiPurple/30 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-kuromiPink transition-colors"
                placeholder="Ex: 5000"
              />
            </div>
          </div>

          {/* Fixed Expenses */}
          <div className="bg-kuromiCard rounded-3xl p-6 shadow-soft border border-kuromiPurple/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
              <Calendar className="text-kuromiPurple" /> Despesas Fixas
            </h3>
            
            <form onSubmit={addFixed} className="flex gap-2 mb-6">
              <input 
                type="text" 
                placeholder="Ex: Aluguel" 
                value={fixedName}
                onChange={(e) => setFixedName(e.target.value)}
                className="flex-1 min-w-0 bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-kuromiPink"
              />
              <input 
                type="number" 
                placeholder="Valor" 
                value={fixedAmount}
                onChange={(e) => setFixedAmount(e.target.value)}
                className="w-24 bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-2 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-kuromiPink"
              />
              <button type="submit" className="bg-kuromiPurple hover:bg-kuromiPink text-white p-2 rounded-xl transition-colors flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" />
              </button>
            </form>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {fixedExpenses.map((exp) => (
                <div key={exp.id} className="flex justify-between items-center bg-[#1a1525] p-3 rounded-xl border border-kuromiPurple/10 group">
                  <span className="font-medium text-gray-200">{exp.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-kuromiPink font-bold">{formatCurrency(exp.amount)}</span>
                    <button onClick={() => removeFixed(exp.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {fixedExpenses.length === 0 && (
                <div className="flex flex-col items-center justify-center py-6">
                  <img src="/kuromi-2.jpg" alt="Kuromi Vazia" className="w-24 h-24 object-cover rounded-full mb-3 opacity-70 border-2 border-kuromiPurple/30 grayscale-[20%]" />
                  <p className="text-center text-gray-500 text-sm">Nenhuma despesa fixa adicionada. 🎀</p>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-kuromiPurple/20 flex justify-between items-center">
              <span className="text-gray-400 text-sm">Subtotal Fixas</span>
              <span className="text-lg font-bold text-white">{formatCurrency(totalFixed)}</span>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* Variable Expenses */}
          <div className="bg-kuromiCard rounded-3xl p-6 shadow-soft border border-kuromiPurple/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
              <DollarSign className="text-kuromiPurple" /> Gastos do Dia a Dia
            </h3>
            
            <form onSubmit={addVariable} className="flex flex-col gap-3 mb-6">
              <input 
                type="text" 
                placeholder="Descrição (Ex: iFood, Uber)" 
                value={varName}
                onChange={(e) => setVarName(e.target.value)}
                className="w-full bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-kuromiPink"
              />
              <div className="flex gap-2">
                <input 
                  type="date" 
                  value={varDate}
                  onChange={(e) => setVarDate(e.target.value)}
                  className="flex-1 bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-4 py-2 text-gray-300 focus:outline-none focus:border-kuromiPink [color-scheme:dark]"
                />
                <input 
                  type="number" 
                  placeholder="Valor" 
                  value={varAmount}
                  onChange={(e) => setVarAmount(e.target.value)}
                  className="w-28 bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-kuromiPink"
                />
                <button type="submit" className="bg-kuromiPurple hover:bg-kuromiPink text-white px-3 py-2 rounded-xl transition-colors flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </form>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {variableExpenses.map((exp) => (
                <div key={exp.id} className="flex justify-between items-center bg-[#1a1525] p-3 rounded-xl border border-kuromiPurple/10 group">
                  <div className="overflow-hidden">
                    <p className="font-medium text-gray-200 truncate pr-2">{exp.name}</p>
                    <p className="text-xs text-gray-500">{new Date(exp.date + 'T12:00:00Z').toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-kuromiPink font-bold">{formatCurrency(exp.amount)}</span>
                    <button onClick={() => removeVariable(exp.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {variableExpenses.length === 0 && (
                <div className="flex flex-col items-center justify-center py-6">
                  <img src="/kuromi-2.jpg" alt="Kuromi Vazia" className="w-24 h-24 object-cover rounded-full mb-3 opacity-70 border-2 border-kuromiPurple/30 grayscale-[20%]" />
                  <p className="text-center text-gray-500 text-sm">Nenhum gasto adicionado. ✨</p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-kuromiPurple/20 flex justify-between items-center">
              <span className="text-gray-400 text-sm">Subtotal Variáveis</span>
              <span className="text-lg font-bold text-white">{formatCurrency(totalVariable)}</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
