import React, { useState, useEffect } from 'react';
import { Plus, Trash2, DollarSign, PieChart, Calendar, Wallet, Target, CheckCircle2, XCircle, Loader2, WifiOff, RefreshCw } from 'lucide-react';
import { supabase } from './supabaseClient';

const CATEGORIES = [
  { id: 'alimentacao', label: 'Alimentação', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  { id: 'transporte', label: 'Transporte', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { id: 'saude', label: 'Saúde', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  { id: 'lazer', label: 'Lazer', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  { id: 'moradia', label: 'Moradia', color: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' },
  { id: 'educacao', label: 'Educação', color: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
  { id: 'outros', label: 'Outros', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30' }
];

const getCurrentMonthString = () => new Date().toISOString().slice(0, 7);

const getDeviceId = () => {
  let deviceId = localStorage.getItem('kuromi_device_id');
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem('kuromi_device_id', deviceId);
  }
  return deviceId;
};

const loadAvailableMonths = async (deviceId) => {
  const { data } = await supabase
    .from('kuromi_months')
    .select('month, income')
    .eq('device_id', deviceId)
    .order('month', { ascending: false });
  return data || [];
};

const loadMonthData = async (deviceId, month) => {
  const { data, error } = await supabase
    .from('kuromi_months')
    .select('*')
    .eq('device_id', deviceId)
    .eq('month', month)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw error;
  }
  return data;
};

const saveMonthData = async (deviceId, month, { income, goal, fixedExpenses, variableExpenses }) => {
  const { error } = await supabase
    .from('kuromi_months')
    .upsert({
      device_id: deviceId,
      month,
      income: Number(income) || 0,
      goal: Number(goal) || 0,
      fixed_expenses: fixedExpenses,
      variable_expenses: variableExpenses,
      updated_at: new Date().toISOString()
    }, {
      onConflict: 'device_id,month'
    });
  
  if (error) throw error;
};

export default function App() {
  const deviceId = getDeviceId();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [income, setIncome] = useState('');
  const [savingsGoal, setSavingsGoal] = useState('');
  const [fixedExpenses, setFixedExpenses] = useState([]);
  const [variableExpenses, setVariableExpenses] = useState([]);
  
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [pendingMonth, setPendingMonth] = useState(null);
  const [availableMonths, setAvailableMonths] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  
  const [fixedName, setFixedName] = useState('');
  const [fixedAmount, setFixedAmount] = useState('');
  const [fixedCategory, setFixedCategory] = useState('outros');
  
  const [varName, setVarName] = useState('');
  const [varAmount, setVarAmount] = useState('');
  const [varDate, setVarDate] = useState('');
  const [varCategory, setVarCategory] = useState('outros');
  
  useEffect(() => {
    loadDataForMonth(selectedMonth);
  }, [selectedMonth]);
  
  useEffect(() => {
    if (!showCopyModal) return;
    loadAvailableMonths(deviceId).then(setAvailableMonths);
  }, [showCopyModal]);
  
  const loadDataForMonth = async (month) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await loadMonthData(deviceId, month);
      if (data) {
        setIncome(data.income || '');
        setSavingsGoal(data.goal || '');
        setFixedExpenses(data.fixed_expenses || []);
        setVariableExpenses(data.variable_expenses || []);
      } else {
        setIncome('');
        setSavingsGoal('');
        setFixedExpenses([]);
        setVariableExpenses([]);
        setPendingMonth(month);
        setShowCopyModal(true);
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      setError('Não foi possível conectar ao banco de dados. Verifique sua conexão.');
      setIncome('');
      setSavingsGoal('');
      setFixedExpenses([]);
      setVariableExpenses([]);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveMonthData(deviceId, selectedMonth, {
        income,
        goal: savingsGoal,
        fixedExpenses,
        variableExpenses
      });
    } catch (err) {
      console.error('Erro ao salvar:', err);
    } finally {
      setIsSaving(false);
    }
  };
  
  useEffect(() => {
    if (loading || error) return;
    handleSave();
  }, [income, savingsGoal, fixedExpenses, variableExpenses, selectedMonth]);
  
  const handleCopyFrom = async (fromMonth) => {
    const data = await loadMonthData(deviceId, fromMonth);
    if (data) {
      setIncome(data.income || '');
      setSavingsGoal(data.goal || '');
      setFixedExpenses((data.fixed_expenses || []).map(f => ({ ...f, id: Date.now() + Math.random() })));
      setVariableExpenses([]);
    }
    setShowCopyModal(false);
    setPendingMonth(null);
  };
  
  const handleNewMonth = () => {
    setIncome('');
    setSavingsGoal('');
    setFixedExpenses([]);
    setVariableExpenses([]);
    setShowCopyModal(false);
    setPendingMonth(null);
  };
  
  const addFixed = (e) => {
    e.preventDefault();
    if (!fixedName || !fixedAmount) return;
    setFixedExpenses([...fixedExpenses, { id: Date.now(), name: fixedName, amount: Number(fixedAmount), category: fixedCategory }]);
    setFixedName('');
    setFixedAmount('');
    setFixedCategory('outros');
  };
  
  const removeFixed = (id) => {
    setFixedExpenses(fixedExpenses.filter(exp => exp.id !== id));
  };
  
  const addVariable = (e) => {
    e.preventDefault();
    if (!varName || !varAmount || !varDate) return;
    setVariableExpenses([...variableExpenses, { id: Date.now(), name: varName, amount: Number(varAmount), date: varDate, category: varCategory }]);
    setVarName('');
    setVarAmount('');
    setVarDate('');
    setVarCategory('outros');
  };
  
  const removeVariable = (id) => {
    setVariableExpenses(variableExpenses.filter(exp => exp.id !== id));
  };
  
  const filteredVariables = variableExpenses.filter(exp => exp.date.startsWith(selectedMonth));
  
  const totalFixed = fixedExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalVariable = filteredVariables.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpenses = totalFixed + totalVariable;
  const balance = Number(income) - totalExpenses;
  
  const percentageSpent = income > 0 ? Math.min((totalExpenses / income) * 100, 100) : 0;
  
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };
  
  const getCategoryStyles = (categoryId) => {
    const cat = CATEGORIES.find(c => c.id === categoryId);
    return cat ? cat.color : CATEGORIES[CATEGORIES.length - 1].color;
  };
  
  const getCategoryLabel = (categoryId) => {
    const cat = CATEGORIES.find(c => c.id === categoryId);
    return cat ? cat.label : 'Outros';
  };
  
  const refreshData = () => {
    loadDataForMonth(selectedMonth);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-kuromiBg flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-kuromiPink animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Carregando dados...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-kuromiBg flex items-center justify-center p-4">
        <div className="bg-kuromiCard rounded-3xl p-8 max-w-md w-full border border-red-500/30 text-center">
          <WifiOff className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Ops! Algo deu errado 💜</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={refreshData}
            className="bg-kuromiPurple hover:bg-kuromiPink text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 mx-auto"
          >
            <RefreshCw className="w-5 h-5" />
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto w-full pb-10 relative">
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'url(/kuromi-1.png)', backgroundSize: '150px' }}></div>
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url(/kuromi-2.jpg)', backgroundSize: '250px', backgroundPosition: '75px 75px' }}></div>
      </div>
      <img src="/kuromi-1.png" alt="" className="fixed bottom-0 right-0 w-48 opacity-20 pointer-events-none z-[-1] transform -scale-x-100" />
      <img src="/kuromi-2.jpg" alt="" className="fixed top-10 left-[-20px] w-32 h-32 object-cover opacity-15 pointer-events-none rounded-full border-4 border-kuromiPurple z-[-1] -rotate-12" />
      
      {isSaving && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-kuromiCard px-3 py-2 rounded-full border border-kuromiPurple/30">
          <Loader2 className="w-4 h-4 text-kuromiPink animate-spin" />
          <span className="text-xs text-gray-400">Salvando...</span>
        </div>
      )}
      
      <header className="mb-8 text-center mt-10 relative z-10 flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-kuromiPink to-kuromiPurple drop-shadow-[0_0_10px_rgba(138,43,226,0.3)] mb-3 flex items-center justify-center gap-3">
          <img src="/kuromi-1.png" alt="Kuromi" className="w-14 h-auto object-contain drop-shadow-[0_0_15px_rgba(255,105,180,0.6)] animate-bounce" style={{ animationDuration: '3s' }} />
          Kuromi Finance 🎀
        </h1>
        <div className="inline-block bg-[#1a1525]/80 backdrop-blur-md px-6 py-2 rounded-full border border-kuromiPink/30 shadow-[0_0_15px_rgba(255,183,197,0.2)] mb-4">
          <p className="text-kuromiPink text-lg md:text-xl font-bold flex items-center justify-center gap-2 drop-shadow-md">
            Para Jordana controlar seus impulsos 💜
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-kuromiCard px-4 py-2 rounded-2xl border border-kuromiPurple/30 mt-2">
          <Calendar className="text-kuromiPurple w-5 h-5" />
          <input 
            type="month" 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent text-white font-bold focus:outline-none [color-scheme:dark] cursor-pointer"
          />
        </div>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="col-span-1 md:col-span-3 bg-kuromiCard rounded-3xl p-6 shadow-soft border border-kuromiPurple/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-kuromiPurple/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
              <PieChart className="text-kuromiPink" /> Resumo do Mês
            </h2>
            {Number(savingsGoal) > 0 && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold shadow-lg ${balance >= Number(savingsGoal) ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-500 border-red-500/30'}`}>
                {balance >= Number(savingsGoal) ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                Meta: {formatCurrency(savingsGoal)}
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 relative z-10">
            <div className="bg-[#1a1525] rounded-2xl p-4 border border-kuromiPurple/30">
              <p className="text-sm text-gray-400 mb-1">Renda Total</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(income)}</p>
            </div>
            <div className="bg-[#1a1525] rounded-2xl p-4 border border-kuromiPurple/30">
              <p className="text-sm text-gray-400 mb-1">Total de Gastos ({selectedMonth.substring(5,7)}/{selectedMonth.substring(0,4)})</p>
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
        <div className="space-y-6">
          
          <div className="bg-kuromiCard rounded-3xl p-6 shadow-soft border border-kuromiPurple/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
              <Wallet className="text-kuromiPurple" /> Finanças
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1 ml-1">Renda Mensal</label>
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
              
              <div>
                <label className="block text-sm text-gray-400 mb-1 ml-1">Meta de Economia Mensal</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Target className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="number"
                    value={savingsGoal}
                    onChange={(e) => setSavingsGoal(e.target.value)}
                    className="w-full bg-[#1a1525] border border-kuromiPurple/30 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-kuromiPink transition-colors"
                    placeholder="Quanto quer guardar?"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-kuromiCard rounded-3xl p-6 shadow-soft border border-kuromiPurple/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
              <Calendar className="text-kuromiPurple" /> Despesas Fixas
            </h3>
            <p className="text-xs text-gray-400 mb-4 ml-1">Essas despesas entram em todos os meses.</p>
            
            <form onSubmit={addFixed} className="flex flex-col gap-3 mb-6">
              <div className="flex gap-2">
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
                  className="w-28 bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-kuromiPink"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={fixedCategory}
                  onChange={(e) => setFixedCategory(e.target.value)}
                  className="flex-1 bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-4 py-2 text-gray-300 focus:outline-none focus:border-kuromiPink"
                >
                  {CATEGORIES.map(cat => <option key={`fix-${cat.id}`} value={cat.id}>{cat.label}</option>)}
                </select>
                <button type="submit" className="bg-kuromiPurple hover:bg-kuromiPink text-white px-4 py-2 rounded-xl transition-colors flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </form>
            
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {fixedExpenses.map((exp) => (
                <div key={exp.id} className="flex flex-col gap-2 bg-[#1a1525] p-3 rounded-xl border border-kuromiPurple/10 group hover:border-kuromiPink/30 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-200">{exp.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-kuromiPink font-bold">{formatCurrency(exp.amount)}</span>
                      <button onClick={() => removeFixed(exp.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border ${getCategoryStyles(exp.category)}`}>
                      {getCategoryLabel(exp.category)}
                    </span>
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
        
        <div className="space-y-6">
          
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
              </div>
              <div className="flex gap-2">
                <select
                  value={varCategory}
                  onChange={(e) => setVarCategory(e.target.value)}
                  className="flex-1 bg-[#1a1525] border border-kuromiPurple/30 rounded-xl px-4 py-2 text-gray-300 focus:outline-none focus:border-kuromiPink"
                >
                  {CATEGORIES.map(cat => <option key={`var-${cat.id}`} value={cat.id}>{cat.label}</option>)}
                </select>
                <button type="submit" className="bg-kuromiPurple hover:bg-kuromiPink text-white px-4 py-2 rounded-xl transition-colors flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </form>
            
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredVariables.map((exp) => (
                <div key={exp.id} className="flex flex-col gap-2 bg-[#1a1525] p-3 rounded-xl border border-kuromiPurple/10 group hover:border-kuromiPink/30 transition-colors">
                  <div className="flex justify-between items-center">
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
                  <div>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border ${getCategoryStyles(exp.category)}`}>
                      {getCategoryLabel(exp.category)}
                    </span>
                  </div>
                </div>
              ))}
              {filteredVariables.length === 0 && (
                <div className="flex flex-col items-center justify-center py-6">
                  <img src="/kuromi-2.jpg" alt="Kuromi Vazia" className="w-24 h-24 object-cover rounded-full mb-3 opacity-70 border-2 border-kuromiPurple/30 grayscale-[20%]" />
                  <p className="text-center text-gray-500 text-sm">Nenhum gasto neste mês. ✨</p>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-kuromiPurple/20 flex justify-between items-center">
              <span className="text-gray-400 text-sm">Subtotal Deste Mês</span>
              <span className="text-lg font-bold text-white">{formatCurrency(totalVariable)}</span>
            </div>
          </div>
          
        </div>
      </div>
      
      {showCopyModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-kuromiCard rounded-3xl p-6 max-w-md w-full border border-kuromiPurple/30 shadow-xl">
            <h3 className="text-xl font-bold text-white mb-4 text-center">Novo Mês: {pendingMonth} ✨</h3>
            <p className="text-gray-400 mb-4 text-center">Quer copiar dados de outro mês ou começar do zero?</p>
            
            <div className="space-y-3 mb-6 max-h-48 overflow-y-auto">
              {availableMonths.length > 0 ? (
                availableMonths.map(m => (
                  <button
                    key={m.month}
                    onClick={() => handleCopyFrom(m.month)}
                    className="w-full bg-[#1a1525] hover:bg-kuromiPurple/30 border border-kuromiPurple/20 hover:border-kuromiPink/50 rounded-xl px-4 py-3 text-left transition-colors"
                  >
                    <span className="text-white font-medium">{m.month}</span>
                    <span className="text-gray-400 text-sm ml-2">- {formatCurrency(m.income)}</span>
                  </button>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Nenhum mês com dados salvos ainda.</p>
              )}
            </div>
            
            <button
              onClick={handleNewMonth}
              className="w-full bg-kuromiPurple hover:bg-kuromiPink text-white font-bold py-3 rounded-xl transition-colors"
            >
              Começar do Zero
            </button>
          </div>
        </div>
      )}
    </div>
  );
}