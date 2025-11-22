import React, { useState } from 'react';
import { User, Activity, Calendar, TrendingUp, LogOut, AlertCircle, CheckCircle, X, Dumbbell, Coffee, Sun, Moon, Utensils } from 'lucide-react';

// URL base da API (ajuste se necessário)
const API_URL = 'http://localhost:3001';

// --- COMPONENTES UI ---

const Input = ({ label, type = "text", ...props }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <input 
      type={type} 
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
      {...props}
    />
  </div>
);

const Button = ({ children, variant = "primary", isLoading, ...props }) => {
  const baseClass = "w-full py-2 px-4 rounded-md font-medium transition-all duration-200 flex justify-center items-center";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50"
  };
  
  return (
    <button 
      className={`${baseClass} ${variants[variant]} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> : null}
      {children}
    </button>
  );
};

// --- COMPONENTE MODAL DE TREINO ---
const WorkoutModal = ({ dayData, onClose }) => {
  if (!dayData) return null;

  const getExercises = (type) => {
    if (!type) return [];
    const t = type.toLowerCase();
    
    if (t.includes('peito')) return ['Supino Reto com Barra - 4x12', 'Supino Inclinado Halteres - 3x12', 'Crucifixo na Máquina - 3x15', 'Tríceps Pulley - 4x12', 'Tríceps Testa - 3x12'];
    if (t.includes('costas')) return ['Puxada Alta Frontal - 4x12', 'Remada Baixa Triângulo - 3x12', 'Remada Curvada - 3x12', 'Rosca Direta Barra W - 4x12', 'Rosca Martelo - 3x12'];
    if (t.includes('pernas')) return ['Agachamento Livre - 4x10', 'Leg Press 45º - 3x12', 'Cadeira Extensora - 3x15', 'Mesa Flexora - 3x15', 'Elevação Lateral (Ombros) - 4x12'];
    if (t.includes('cardio')) return ['Corrida Leve - 10min', 'Polichinelos - 3x50', 'Agachamento Peso do Corpo - 4x20', 'Burpees - 3x10', 'Prancha Abdominal - 3x 1min'];
    if (t.includes('hiit')) return ['Sprint 30s / Caminhada 30s (20min)', 'Mountain Climbers - 4x30s', 'Abdominal Remador - 4x20', 'Flexão de Braços - 3x15'];
    if (t.includes('fullbody a')) return ['Agachamento - 3x12', 'Supino Reto - 3x12', 'Remada Curvada - 3x12', 'Desenvolvimento Militar - 3x12', 'Prancha - 3x 1min'];
    if (t.includes('fullbody b')) return ['Levantamento Terra - 3x10', 'Barra Fixa ou Puxada - 3x10', 'Flexão de Braços - 3x15', 'Passada (Afundo) - 3x12', 'Abdominal Infra - 3x15'];
    
    return ['Alongamento Geral - 15min', 'Caminhada Leve - 20min', 'Descanso Ativo'];
  };

  const exercises = getExercises(dayData.type);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        <div className={`p-6 ${dayData.active ? 'bg-blue-600' : 'bg-gray-200'} text-white flex justify-between items-start`}>
          <div>
            <h3 className={`text-2xl font-bold ${dayData.active ? 'text-white' : 'text-gray-700'}`}>{dayData.day}-Feira</h3>
            <p className={`text-sm opacity-90 ${dayData.active ? 'text-blue-100' : 'text-gray-500'}`}>{dayData.type}</p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white bg-black/10 hover:bg-black/20 rounded-full p-1 transition-colors">
            <X size={20} className={dayData.active ? "" : "text-gray-600"} />
          </button>
        </div>
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {dayData.active ? (
            <div>
              <div className="flex items-center gap-2 mb-4 text-blue-800 font-semibold">
                <Dumbbell size={18} />
                <span>Lista de Exercícios</span>
              </div>
              <ul className="space-y-3">
                {exercises.map((ex, idx) => (
                  <li key={idx} className="flex items-start p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-blue-200 transition-colors">
                    <div className="h-5 w-5 rounded border border-slate-300 bg-white mr-3 flex-shrink-0 mt-0.5"></div>
                    <span className="text-slate-700 text-sm">{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-500" />
              </div>
              <p className="text-lg font-medium text-gray-700">Dia de Descanso</p>
              <p className="text-sm mt-2">A recuperação é essencial. Hidrate-se bem!</p>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800">Fechar</button>
        </div>
      </div>
    </div>
  );
};

// --- FUNÇÕES UTILITÁRIAS ---

const calculateWorkoutPlan = (goal, frequency) => {
  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  let routine = [];
  
  if (frequency >= 5) {
    const workouts = ['Treino A (Peito/Tríceps)', 'Treino B (Costas/Bíceps)', 'Treino C (Pernas/Ombros)'];
    let wIndex = 0;
    for(let i=0; i<7; i++) {
      if (i === 0 || i === 6) routine.push({ day: daysOfWeek[i], type: 'Descanso', active: false });
      else {
        routine.push({ day: daysOfWeek[i], type: workouts[wIndex % 3], active: true });
        wIndex++;
      }
    }
  } else {
    const workouts = goal === 'Emagrecimento' ? ['Cardio + Funcional', 'HIIT + Core'] : ['Fullbody A', 'Fullbody B'];
    let trainCount = 0;
    for(let i=0; i<7; i++) {
      if (i % 2 !== 0 && trainCount < frequency) {
        routine.push({ day: daysOfWeek[i], type: workouts[trainCount % 2], active: true });
        trainCount++;
      } else {
        routine.push({ day: daysOfWeek[i], type: 'Descanso', active: false });
      }
    }
  }
  
  const activeDays = routine.filter(r => r.active).length;
  if(activeDays < frequency) {
     const restDay = routine.find(r => !r.active && r.day !== 'Dom');
     if(restDay) { restDay.active = true; restDay.type = 'Extra / Cardio'; }
  }
  return routine;
};

// Nova função para calcular plano alimentar
const calculateMealPlan = (goal) => {
  if (goal === 'Hipertrofia') {
    return [
      { time: 'Café da Manhã', icon: Coffee, items: ['3 Ovos mexidos', '2 Fatias Pão integral', '1 Banana com Aveia', 'Café preto s/ açúcar'] },
      { time: 'Almoço', icon: Sun, items: ['150g Peito de Frango/Carne', 'Arroz integral ou Batata Doce', 'Feijão', 'Salada variada à vontade'] },
      { time: 'Lanche da Tarde', icon: Utensils, items: ['Iogurte Natural + Whey Protein', '1 Fruta (Maçã/Pera)'] },
      { time: 'Jantar', icon: Moon, items: ['150g Peixe ou Carne moída', 'Legumes no vapor (Brócolis/Cenoura)', 'Azeite de Oliva'] }
    ];
  } else if (goal === 'Emagrecimento') {
    return [
      { time: 'Café da Manhã', icon: Coffee, items: ['2 Ovos cozidos', '1/2 Mamão papaia com chia', 'Chá Verde ou Café preto'] },
      { time: 'Almoço', icon: Sun, items: ['120g Proteína magra (Peixe/Frango)', 'Mix de folhas verdes (Rúcula/Alface)', 'Legumes assados', '1 col. chá Azeite'] },
      { time: 'Lanche da Tarde', icon: Utensils, items: ['30g Mix de Castanhas', '1 fatia de Melão ou Morangos'] },
      { time: 'Jantar', icon: Moon, items: ['Omelete com espinafre (2 ovos)', 'Salada de tomate e pepino', '1/4 Abacate'] }
    ];
  } else {
    // Resistência
    return [
      { time: 'Café da Manhã', icon: Coffee, items: ['Pão com queijo cottage', 'Suco de Laranja Natural', '1 Fruta'] },
      { time: 'Almoço', icon: Sun, items: ['Macarrão integral com molho caseiro', 'Carne magra (120g)', 'Salada de Grão de Bico'] },
      { time: 'Lanche da Tarde', icon: Utensils, items: ['Sanduíche natural de Atum', 'Água de Coco ou Suco de Uva'] },
      { time: 'Jantar', icon: Moon, items: ['Sopa de legumes com frango desfiado', 'Torrada integral', 'Chá de Camomila'] }
    ];
  }
};

// --- APP PRINCIPAL ---

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedDay, setSelectedDay] = useState(null);
  const [formData, setFormData] = useState({
    email: '', phone: '', password: '', name: '',
    sex: 'M', weight: '', height: '', goal: 'Hipertrofia', frequency: 3
  });

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const response = await fetch(`${API_URL}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: formData.email, password: formData.password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Falha no login');
      setUser(data);
      setView(data.profile ? 'dashboard' : 'onboarding');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const response = await fetch(`${API_URL}/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: formData.email, phone: formData.phone, password: formData.password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Falha no cadastro');
      alert("Cadastro realizado! Faça login para continuar."); setView('login');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleOnboarding = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const profileData = { name: formData.name, sex: formData.sex, weight: parseFloat(formData.weight), height: parseFloat(formData.height), goal: formData.goal, frequency: parseInt(formData.frequency) };
      const response = await fetch(`${API_URL}/profile`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: user.id, ...profileData }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erro ao salvar perfil');
      setUser(data); setView('dashboard');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  // Views Login/Register/Onboarding
  if (view === 'login' || view === 'register') {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"><Activity className="w-8 h-8 text-blue-600" /></div>
            <h1 className="text-2xl font-bold text-slate-800">FitPro Planner</h1>
            <p className="text-slate-500">Gestão inteligente de treinos</p>
          </div>
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}
          <form onSubmit={view === 'login' ? handleLogin : handleRegister}>
            <Input label="E-mail ou Celular" name="email" placeholder="ex: joao@email.com" value={formData.email} onChange={handleChange} required />
            {view === 'register' && <Input label="Celular (Backup)" name="phone" placeholder="(11) 99999-9999" value={formData.phone} onChange={handleChange} />}
            <Input label="Senha" type="password" name="password" value={formData.password} onChange={handleChange} required />
            <Button type="submit" isLoading={loading}>{view === 'login' ? 'Entrar' : 'Cadastrar Conta'}</Button>
          </form>
          <div className="mt-6 text-center text-sm">{view === 'login' ? <p>Não tem conta? <button onClick={() => setView('register')} className="text-blue-600 font-semibold hover:underline">Cadastre-se</button></p> : <p>Já tem conta? <button onClick={() => setView('login')} className="text-blue-600 font-semibold hover:underline">Fazer Login</button></p>}</div>
        </div>
      </div>
    );
  }

  if (view === 'onboarding') {
    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4 font-sans">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Vamos montar seu perfil</h2>
          <p className="text-slate-500 mb-6">Precisamos de alguns dados para criar seu treino ideal.</p>
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}
          <form onSubmit={handleOnboarding} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2"><Input label="Nome Completo" name="name" value={formData.name} onChange={handleChange} required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Sexo</label><select name="sex" value={formData.sex} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md"><option value="M">Masculino</option><option value="F">Feminino</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Objetivo</label><select name="goal" value={formData.goal} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md"><option value="Hipertrofia">Hipertrofia</option><option value="Emagrecimento">Emagrecimento</option><option value="Resistência">Resistência/Condicionamento</option></select></div>
            <Input label="Peso (kg)" type="number" name="weight" value={formData.weight} onChange={handleChange} required />
            <Input label="Altura (m)" type="number" step="0.01" name="height" value={formData.height} onChange={handleChange} required />
            <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Frequência de Treino (Dias/Semana): {formData.frequency}</label><input type="range" min="1" max="7" name="frequency" value={formData.frequency} onChange={handleChange} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" /><div className="flex justify-between text-xs text-gray-500 mt-1"><span>1x</span><span>4x</span><span>7x</span></div></div>
            <div className="md:col-span-2 mt-4"><Button type="submit" isLoading={loading}>Gerar Meu Plano</Button></div>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard Logic
  const p = user.profile;
  const imc = (p.weight / (p.height * p.height)).toFixed(1);
  const routine = calculateWorkoutPlan(p.goal, p.frequency);
  const mealPlan = calculateMealPlan(p.goal);
  const todayDay = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][new Date().getDay()];
  const todayWorkout = routine.find(r => r.day === todayDay);

  return (
    <div className="min-h-screen bg-gray-50 font-sans relative pb-20">
      {selectedDay && <WorkoutModal dayData={selectedDay} onClose={() => setSelectedDay(null)} />}

      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2"><Activity className="text-blue-600" /><span className="text-xl font-bold text-gray-800">FitPro</span></div>
          <div className="flex items-center space-x-4"><span className="text-sm text-gray-600 hidden sm:block">Olá, <b>{p.name}</b></span><button onClick={() => { setUser(null); setView('login'); }} className="text-gray-500 hover:text-red-500"><LogOut size={20} /></button></div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div onClick={() => setSelectedDay(todayWorkout)} className="bg-blue-600 rounded-2xl p-6 text-white shadow-lg mb-8 relative overflow-hidden cursor-pointer hover:shadow-xl transition-shadow">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2">Hoje é {todayDay}-feira</h2>
            <p className="opacity-90 text-lg">{todayWorkout.active ? `🔥 Foco total! Hoje é dia de: ${todayWorkout.type}` : '🍃 Hoje é dia de Descanso. Recupere as energias!'}</p>
            <p className="text-xs mt-4 bg-white/20 inline-block px-3 py-1 rounded-full">Toque para ver detalhes</p>
          </div>
          <div className="absolute right-0 top-0 opacity-10 transform translate-x-10 -translate-y-10"><Activity size={200} /></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3 mb-2"><User className="text-blue-500" size={20} /><h3 className="font-semibold text-gray-700">Seu Perfil</h3></div>
            <div className="text-3xl font-bold text-gray-800">{imc} <span className="text-sm font-normal text-gray-500">IMC</span></div>
            <p className="text-sm text-gray-500 mt-1">{p.weight}kg • {p.height}m</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3 mb-2"><TrendingUp className="text-green-500" size={20} /><h3 className="font-semibold text-gray-700">Objetivo</h3></div>
            <div className="text-2xl font-bold text-gray-800">{p.goal}</div>
            <p className="text-sm text-gray-500 mt-1">Foco em resultados</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3 mb-2"><Calendar className="text-purple-500" size={20} /><h3 className="font-semibold text-gray-700">Frequência</h3></div>
            <div className="text-3xl font-bold text-gray-800">{p.frequency}x <span className="text-sm font-normal text-gray-500">/ semana</span></div>
            <p className="text-sm text-gray-500 mt-1">Consistência é a chave</p>
          </div>
        </div>

        <h3 className="text-xl font-bold text-gray-800 mb-4">Sua Semana de Treinos</h3>
        <p className="text-sm text-gray-500 mb-4 -mt-3">Clique em um dia para ver os exercícios</p>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-12">
          <div className="grid grid-cols-1 sm:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
            {routine.map((day, index) => (
              <div key={index} onClick={() => setSelectedDay(day)} className={`p-4 flex flex-col items-center justify-center text-center transition-all cursor-pointer hover:bg-blue-50 group ${day.day === todayDay ? 'bg-blue-50 ring-2 ring-inset ring-blue-200' : ''}`}>
                <span className={`text-xs font-bold uppercase mb-2 ${day.day === todayDay ? 'text-blue-600' : 'text-gray-400'}`}>{day.day}</span>
                {day.active ? (
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform"><Activity size={16} /></div>
                    <span className="text-sm font-medium text-gray-800 leading-tight">{day.type.split(' ')[0]}</span>
                    <span className="text-xs text-gray-500 mt-1">{day.type.split('(')[1]?.replace(')', '') || ''}</span>
                  </div>
                ) : (
                   <div className="flex flex-col items-center opacity-50"><div className="w-8 h-8 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-2"><CheckCircle size={16} /></div><span className="text-sm font-medium text-gray-600">Descanso</span></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* SEÇÃO DE PLANO ALIMENTAR */}
        <div className="mb-4 flex items-center space-x-2 text-orange-600">
          <Utensils className="w-6 h-6" />
          <h3 className="text-xl font-bold text-gray-800">Sugestão de Plano Alimentar</h3>
        </div>
        <p className="text-sm text-gray-500 mb-6 -mt-3">Baseado no seu objetivo: <span className="font-semibold text-orange-600">{p.goal}</span></p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {mealPlan.map((meal, idx) => (
            <div key={idx} className="bg-white p-5 rounded-xl shadow-sm border border-orange-100 hover:border-orange-300 transition-colors relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <meal.icon size={60} className="text-orange-600" />
              </div>
              <div className="flex items-center space-x-2 mb-3">
                <meal.icon size={20} className="text-orange-500" />
                <h4 className="font-bold text-gray-800">{meal.time}</h4>
              </div>
              <ul className="space-y-2">
                {meal.items.map((item, i) => (
                  <li key={i} className="text-sm text-gray-600 flex items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-300 mr-2 mt-1.5 flex-shrink-0"></div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}