import React, { useState, useEffect } from 'react';
// Importações de TIPOS do Firebase
import type { User as FirebaseAuthUser } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

// Imports de VALORES do Firebase
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, signInAnonymously, type Auth } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { setLogLevel } from 'firebase/firestore';

// Imports de Componentes (VALORES) e o Tipo (TYPE) do Lucide-React
import { User, Activity, Calendar, TrendingUp, LogOut, AlertCircle, CheckCircle, X, Dumbbell, Coffee, Sun, Moon, Utensils, Mail, Lock, UserPlus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// --- INTERFACES TS ---

interface Profile {
  name: string;
  sex: 'M' | 'F';
  weight: number;
  height: number;
  goal: 'Hipertrofia' | 'Emagrecimento' | 'Resistência';
  frequency: number;
  updatedAt?: string;
}

interface WorkoutDay {
  day: string;
  type: string;
  active: boolean;
}

interface MealItem {
  time: string;
  icon: LucideIcon;
  items: string[];
}

// Interface para o objeto de configuração do Firebase (REQUERIDO)
interface IFirebaseConfig {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
    measurementId?: string;
}

// --- CONFIGURAÇÃO FALLBACK DE DEMONSTRAÇÃO ---

const FALLBACK_CONFIG: IFirebaseConfig = {
    // Configurações fictícias, mas estruturalmente corretas, para o modo demo
    apiKey: "dummy-api-key-safe", 
    authDomain: "fitpro-fallback-dummy.firebaseapp.com",
    projectId: "fitpro-fallback-dummy",
    storageBucket: "fitpro-fallback-dummy.appspot.com",
    messagingSenderId: "999999999999",
    appId: "1:999999999999:web:abcdefg"
};

const initialFormData: Profile = {
    name: '',
    sex: 'M',
    weight: 0,
    height: 0,
    goal: 'Hipertrofia',
    frequency: 3
};

// --- COMPONENTES UI BÁSICOS (Mantidos) ---

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string, icon: LucideIcon }> = ({ label, icon: Icon, type = "text", ...props }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="relative">
      <Icon size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      <input 
        type={type} 
        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        {...props}
      />
    </div>
  </div>
);

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline', isLoading?: boolean }> = ({ children, variant = "primary", isLoading, ...props }) => {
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

// --- FUNÇÕES UTILITÁRIAS (Mantidas) ---

const calculateWorkoutPlan = (goal: Profile['goal'], frequency: number): WorkoutDay[] => {
  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  let routine: WorkoutDay[] = [];
  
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

const calculateMealPlan = (goal: Profile['goal']): MealItem[] => {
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

// --- COMPONENTE AUTH SCREEN (Mantido) ---

const AuthScreen: React.FC<{ auth: Auth; onAuthSuccess: (user: FirebaseAuthUser) => void; isDemoMode: boolean }> = ({ auth, onAuthSuccess, isDemoMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegistering) {
        // CADASTRO
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        onAuthSuccess(userCredential.user);
      } else {
        // LOGIN
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        onAuthSuccess(userCredential.user);
      }
    } catch (err) {
      console.error("Erro de Autenticação:", err);
      let message = 'Erro de autenticação. Tente novamente.';
      if (err instanceof Error && 'code' in err) {
        const code = (err as any).code;
        if (code === 'auth/invalid-email') message = 'E-mail inválido.';
        else if (code === 'auth/user-disabled') message = 'Usuário desabilitado.';
        else if (code === 'auth/user-not-found') message = 'Usuário não encontrado.';
        else if (code === 'auth/wrong-password') message = 'Senha incorreta.';
        else if (code === 'auth/email-already-in-use') message = 'Este e-mail já está cadastrado.';
        else if (code === 'auth/weak-password') message = 'A senha deve ter pelo menos 6 caracteres.';
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-300">
        <div className="text-center mb-6">
          <Activity className="w-12 h-12 text-blue-600 mx-auto" />
          <h2 className="text-3xl font-extrabold text-gray-900 mt-2">FitPro</h2>
          <p className="text-gray-500 mt-1">{isRegistering ? 'Crie sua conta' : 'Acesse seu painel'}</p>
        </div>
        
        {isDemoMode && (
             <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg mb-4 text-sm flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" /> Modo de Demonstração: Não há persistência de dados.
            </div>
        )}
        
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}

        <form onSubmit={handleSubmit}>
          <Input 
            label="E-mail" 
            icon={Mail}
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required
          />
          <Input 
            label="Senha" 
            icon={Lock}
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required
          />

          <div className="mt-6">
            <Button type="submit" isLoading={loading}>
              {isRegistering ? <><UserPlus size={20} className="mr-2" /> Cadastrar</> : 'Entrar'}
            </Button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsRegistering(!isRegistering)} 
            className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
            disabled={loading}
          >
            {isRegistering ? 'Já tem conta? Faça Login' : 'Não tem conta? Cadastre-se'}
          </button>
        </div>
        <div className="mt-4 text-center">
            <p className="text-xs text-gray-400">Ao logar, você concorda com os termos de uso.</p>
        </div>
      </div>
    </div>
  );
};

// --- COMPONENTE MODAL DE TREINO (Mantido) ---

const WorkoutModal: React.FC<{ dayData: WorkoutDay; onClose: () => void }> = ({ dayData, onClose }) => {
    const getExercises = (type: string): string[] => {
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
              <h3 className={`text-2xl font-bold ${dayData.active ? 'text-white' : 'text-gray-700'}`}>{dayData.day}-feira</h3>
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
                      <div className="h-5 w-5 rounded border border-slate-300 bg-white mr-3 flex-shrink-0 mt-1.5"></div>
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


// --- APP PRINCIPAL ---

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null); 
  const [db, setDb] = useState<Firestore | null>(null);
  const [auth, setAuth] = useState<Auth | null>(null);
  const [user, setUser] = useState<FirebaseAuthUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false); 
  const [loading, setLoading] = useState<boolean>(true); 
  const [error, setError] = useState<string>('');
  
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false); 
  const [appId, setAppId] = useState<string>('default-app-id');
  
  const [selectedDay, setSelectedDay] = useState<WorkoutDay | null>(null); 
  const [formData, setFormData] = useState<Profile>(initialFormData);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    // Lida com a conversão de valores numéricos
    const parsedValue = type === 'number' || name === 'frequency' ? parseFloat(value) : value;

    setFormData(prev => ({
        ...prev,
        [name]: parsedValue
    } as Profile));
  };


  // 1. Inicialização e Autenticação Firebase
  useEffect(() => {
    
    let firebaseConfig: IFirebaseConfig = FALLBACK_CONFIG;
    let initialDemoMode = true;
    let currentAppId = 'default-app-id';
    
    // Tenta ler as variáveis globais
    try {
        currentAppId = (globalThis as any).__app_id || 'default-app-id';
        const firebaseConfigString = (globalThis as any).__firebase_config;
        
        if (firebaseConfigString && firebaseConfigString.trim() !== "") {
            const parsedConfig = JSON.parse(firebaseConfigString);
            
            // Verifica se a configuração parece válida (não é o placeholder)
            if (parsedConfig && typeof parsedConfig === 'object' && parsedConfig.apiKey && parsedConfig.apiKey !== 'YOUR_API_KEY') {
                 firebaseConfig = parsedConfig as IFirebaseConfig;
                 initialDemoMode = false; // Configuração real encontrada
                 console.log("Firebase: Configuração real carregada.");
            } else {
                 console.warn("Firebase: Configuração inválida ou com placeholder. Usando fallback.");
            }
        } else {
             console.warn("Firebase: Variável de configuração global não encontrada. Usando fallback.");
        }
    } catch (e) {
        console.error("Erro ao ler ou fazer parse das variáveis globais. Usando fallback.", e);
    }
    
    setAppId(currentAppId);
    setIsDemoMode(initialDemoMode);

    // Tenta inicializar com a configuração determinada (real ou fallback)
    try {
        // Inicialização do Firebase
        const app: FirebaseApp = initializeApp(firebaseConfig);
        const authInstance: Auth = getAuth(app);
        const dbInstance: Firestore = getFirestore(app);
        
        // Ativa o logging de debug para o Firestore
        setLogLevel('debug'); 

        setDb(dbInstance);
        setAuth(authInstance);

        const initialAuthToken = (globalThis as any).__initial_auth_token;

        // Ouve o estado de autenticação real.
        const unsubscribe = onAuthStateChanged(authInstance, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                // Tenta logar via token (se existir) ou anonimamente (fallback)
                if (initialAuthToken) {
                    try {
                        const userCredential = await signInWithCustomToken(authInstance, initialAuthToken);
                        setUser(userCredential.user);
                    } catch(e) {
                         console.error("Erro ao fazer login com token inicial. Tentando anônimo.", e);
                         // Se o token falhar, tenta login anônimo
                         const anonUser = await signInAnonymously(authInstance);
                         setUser(anonUser.user);
                    }
                } else {
                    // Sem token, tenta login anônimo (padrão)
                    const anonUser = await signInAnonymously(authInstance);
                    setUser(anonUser.user);
                }
            }
            setIsAuthReady(true);
            setLoading(false); 
        });

        // Limpa o listener ao desmontar
        return () => unsubscribe();

    } catch (e) {
        const errorMsg = e instanceof Error ? e.message : String(e);
        console.error("Erro CRÍTICO na inicialização do Firebase:", e);
        
        // Se a inicialização falhar, força o Modo Demo e carrega o app
        setIsDemoMode(true);
        setIsAuthReady(true);
        setLoading(false);
        setAuth(null); setDb(null); // Garante que os serviços não foram inicializados
        
        // Define o erro apenas se o modo demo for ativado por falha (e não por configuração ausente)
        setError(`O app falhou ao inicializar o Firebase. Detalhes: ${errorMsg}`);
    }
  }, []); 

  // 2. Carregamento do Perfil do Usuário
  useEffect(() => {
    // Só executa se o auth estiver pronto, tiver um usuário logado e db estiver inicializado
    if (!isAuthReady || !user) return;
    
    // 2a. Se estiver em modo de demonstração ou db não inicializado, cria um perfil dummy automaticamente
    if (isDemoMode || !db) {
        console.log("Modo Demo: Criando perfil inicial para visualização.");
        const demoProfile: Profile = {
            ...initialFormData,
            name: "Usuário Demo",
            weight: 75,
            height: 1.75,
            goal: "Emagrecimento",
            frequency: 4
        };
        setProfile(demoProfile);
        setFormData(demoProfile);
        setLoading(false);
        return;
    }

    // 2b. Carrega o perfil do Firestore
    const fetchProfile = async () => {
      setLoading(true); 
      try {
        const userId = user.uid;
        // Caminho de dados: /artifacts/{appId}/users/{userId}/profiles/main
        const profilePath = `/artifacts/${appId}/users/${userId}/profiles/main`;
        const profileRef = doc(db, profilePath);
        const docSnap = await getDoc(profileRef);

        if (docSnap.exists()) {
          const loadedProfile = docSnap.data() as Profile;
          setProfile(loadedProfile);
          setFormData(loadedProfile);
        } else {
          setProfile(null); // Vai para a tela de Onboarding/Cadastro
        }
      } catch (e) {
        console.error("Erro ao carregar perfil:", e);
        setError("Erro ao carregar dados do perfil do Firestore. Verifique as Regras de Segurança.");
      } finally {
        setLoading(false); 
      }
    };

    fetchProfile();

  }, [isAuthReady, user, db, isDemoMode, appId]); 

  // 3. Função de Onboarding/Criação de Perfil no Firestore
  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || formData.weight <= 0 || formData.height <= 0) {
        setError("Preencha todos os campos corretamente com valores positivos.");
        return;
    }
    
    const profileData: Profile = { 
        ...formData,
        weight: parseFloat(formData.weight.toString()),
        height: parseFloat(formData.height.toString()),
        frequency: parseInt(formData.frequency.toString()),
        updatedAt: new Date().toISOString()
    };


    // Se for modo demo, apenas seta o estado local (não salva no Firestore)
    if (isDemoMode || !db || !user) {
        setProfile(profileData);
        setError('');
        console.log("Modo Demo: Perfil criado localmente.");
        return;
    }

    setLoading(true); setError('');
    
    try {
      
      const profilePath = `/artifacts/${appId}/users/${user.uid}/profiles/main`;
      const profileRef = doc(db, profilePath);
      
      await setDoc(profileRef, profileData);
      
      setProfile(profileData);
      setLoading(false);
      
    } catch (err) { 
      const errMessage = err instanceof Error ? err.message : "Erro desconhecido ao salvar.";
      console.error("Erro ao salvar perfil:", err);
      setError('Erro ao salvar perfil no Firestore: ' + errMessage); 
      setLoading(false); 
    }
  };

  const handleLogout = () => {
    if(auth) {
        signOut(auth).then(() => {
            // Limpa o estado após logout
            setUser(null);
            setProfile(null);
            setError('');
            setIsAuthReady(false); // Força a re-inicialização/cheque de auth
        }).catch(e => {
            console.error("Erro ao fazer logout:", e);
            setError("Não foi possível fazer logout.");
        });
    }
  };


  // --- RENDERIZAÇÃO CONDICIONAL ---

  // 1. TELA DE CARREGAMENTO INICIAL
  if (loading && !isAuthReady) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
        <div className="flex flex-col items-center p-8 rounded-xl bg-white shadow-xl">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-700">Iniciando FitPro...</p>
        </div>
      </div>
    );
  }
  
  // 2. TELA DE ERRO DE INICIALIZAÇÃO CRÍTICO (Modo Demo Ativado)
  // Esta tela agora aparece se houver um erro de inicialização E o usuário ainda não tiver um perfil carregado.
  if (isDemoMode && error) { 
      return (
          <div className="min-h-screen bg-red-50 flex items-center justify-center p-4 font-sans">
              <div className="flex flex-col items-center p-8 rounded-xl bg-white shadow-xl border border-red-300 max-w-md text-center">
                  <AlertCircle className="w-10 h-10 text-red-600 mb-4" />
                  <h3 className="text-xl font-bold text-red-800 mb-2">Falha na Inicialização do Aplicativo</h3>
                  <p className="text-red-700 font-medium">
                      O FitPro não conseguiu se conectar ao sistema de banco de dados.
                      O aplicativo está sendo executado no **Modo de Demonstração**.
                  </p>
                  <p className="mt-4 text-sm text-gray-700 text-left w-full border-t pt-3">
                      **Detalhes:** {error}
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                      Clique abaixo para prosseguir. Os dados não serão salvos.
                  </p>
                  <Button onClick={() => setError('')} className="mt-4 bg-green-600 hover:bg-green-700">Prosseguir para Demonstração</Button>
                  <p className="mt-6 text-center text-xs text-gray-400">ID do App (Ambiente): {appId}</p>
              </div>
          </div>
      );
  }

  
  // 3. TELA DE AUTENTICAÇÃO (Login/Cadastro)
  if (!user || user.isAnonymous) {
      if (isDemoMode) {
          // No modo demo, o login anônimo já aconteceu, então permite seguir para o onboarding
      } else {
          // Ambiente real: se não logado, exibe tela de login/registro
          return <AuthScreen auth={auth!} onAuthSuccess={setUser} isDemoMode={isDemoMode} />;
      }
  }
  
  // 4. TELA DE ONBOARDING (Cadastro de Perfil) - Para usuários logados sem perfil
  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4 font-sans">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">👋 Bem-vindo! Vamos montar seu perfil</h2>
          <p className="text-slate-500 mb-6">Precisamos de alguns dados para criar seu plano de treino e dieta.</p>
          {isDemoMode && (
             <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg mb-4 text-sm flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" /> Modo de Demonstração Ativo. Seu perfil não será salvo.
            </div>
          )}
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}
          <form onSubmit={handleOnboarding} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2"><Input label="Nome Completo" icon={User} name="name" value={formData.name} onChange={handleChange} required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Sexo</label><select name="sex" value={formData.sex} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"><option value="M">Masculino</option><option value="F">Feminino</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Objetivo</label><select name="goal" value={formData.goal} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"><option value="Hipertrofia">Hipertrofia</option><option value="Emagrecimento">Emagrecimento</option><option value="Resistência">Resistência/Condicionamento</option></select></div>
            <Input label="Peso (kg)" icon={Dumbbell} type="number" name="weight" value={formData.weight === 0 ? '' : formData.weight} onChange={handleChange} required min="1" step="0.1" />
            <Input label="Altura (m)" icon={TrendingUp} type="number" step="0.01" name="height" value={formData.height === 0 ? '' : formData.height} onChange={handleChange} required min="0.5" />
            <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Frequência de Treino (Dias/Semana): {formData.frequency}</label><input type="range" min="1" max="7" name="frequency" value={formData.frequency} onChange={handleChange} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" /><div className="flex justify-between text-xs text-gray-500 mt-1"><span>1x</span><span>4x</span><span>7x</span></div></div>
            <div className="md:col-span-2 mt-4"><Button type="submit" isLoading={loading}>Gerar Meu Plano</Button></div>
          </form>
          {user && <p className="mt-6 text-center text-xs text-gray-400">ID de Usuário: {user.uid} (Logado via {user.email || 'token/anônimo'})</p>}
        </div>
      </div>
    );
  }

  // 5. DASHBOARD (Tela principal) - Apenas para usuários logados COM perfil
  
  const p = profile; 
  const imc = (p.weight / (p.height * p.height)).toFixed(1);
  const routine = calculateWorkoutPlan(p.goal, p.frequency);
  const mealPlan = calculateMealPlan(p.goal);
  const todayDay = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][new Date().getDay()];
  const todayWorkout = routine.find(r => r.day === todayDay);
  
  // Garantia de que selectedDay é do tipo correto
  const currentSelectedDay = selectedDay as WorkoutDay; 

  return (
    <div className="min-h-screen bg-gray-50 font-sans relative pb-20">
      {selectedDay && <WorkoutModal dayData={currentSelectedDay} onClose={() => setSelectedDay(null)} />}

      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2"><Activity className="text-blue-600" /><span className="text-xl font-bold text-gray-800">FitPro</span></div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 hidden sm:block">Olá, <b>{p.name}</b></span>
            {user && !user.isAnonymous && <button onClick={handleLogout} className="text-gray-500 hover:text-red-500"><LogOut size={20} /></button>}
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isDemoMode && (
             <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg mb-4 text-sm flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" /> Modo de Demonstração Ativo. A persistência de dados está desabilitada.
            </div>
        )}
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}
        
        {todayWorkout && (
            <div onClick={() => setSelectedDay(todayWorkout)} className="bg-blue-600 rounded-2xl p-6 text-white shadow-lg mb-8 relative overflow-hidden cursor-pointer hover:shadow-xl transition-shadow">
              <div className="relative z-10">
                <h2 className="text-2xl font-bold mb-2">Hoje é {todayDay}-feira</h2>
                <p className="opacity-90 text-lg">{todayWorkout.active ? `🔥 Foco total! Hoje é dia de: ${todayWorkout.type}` : '🍃 Hoje é dia de Descanso. Recupere as energias!'}</p>
                <p className="text-xs mt-4 bg-white/20 inline-block px-3 py-1 rounded-full">Toque para ver detalhes</p>
              </div>
              <div className="absolute right-0 top-0 opacity-10 transform translate-x-10 -translate-y-10"><Activity size={200} /></div>
            </div>
        )}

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
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform"><Dumbbell size={16} /></div>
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
        {user && <p className="mt-6 text-center text-xs text-gray-400">ID de Usuário: {user.uid} (Logado via {user.email || 'token/anônimo'})</p>}
      </main>
    </div>
  );
}