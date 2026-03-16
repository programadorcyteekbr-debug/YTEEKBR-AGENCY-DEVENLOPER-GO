import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings, 
  Shield, 
  Zap, 
  Target, 
  Folder, 
  Gamepad2, 
  Power, 
  Activity, 
  Cpu,
  ChevronRight,
  Database,
  Smartphone,
  Eye,
  Crosshair
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Game {
  id: string;
  name: string;
  packageName: string;
  icon: string;
  status: 'idle' | 'injecting' | 'injected';
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  distance: number;
  isEliminated: boolean;
}

// --- Mock Data ---
const INITIAL_GAMES: Game[] = [
  { id: '1', name: 'Free Fire', packageName: 'com.dts.freefireth', icon: '🔥', status: 'idle' },
  { id: '2', name: 'PUBG Mobile', packageName: 'com.tencent.ig', icon: '🔫', status: 'idle' },
  { id: '3', name: 'Call of Duty Mobile', packageName: 'com.activision.callofduty.shooter', icon: '🎖️', status: 'idle' },
  { id: '4', name: 'Stumble Guys', packageName: 'com.kitkagames.fallbuddy', icon: '🏃', status: 'idle' },
];

export default function App() {
  const [espEnabled, setEspEnabled] = useState(false);
  const [aimbotEnabled, setAimbotEnabled] = useState(false);
  const [dpi, setDpi] = useState(800);
  const [speed, setSpeed] = useState(1.0);
  const [games, setGames] = useState<Game[]>(INITIAL_GAMES);
  const [activeTab, setActiveTab] = useState<'main' | 'games' | 'files' | 'settings'>('main');
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // --- ESP Logic Simulation ---
  useEffect(() => {
    if (!espEnabled) {
      setEnemies([]);
      return;
    }

    const interval = setInterval(() => {
      setEnemies(prev => {
        // Randomly eliminate an enemy to show line switching
        if (prev.length > 0 && Math.random() > 0.95) {
          const indexToEliminate = Math.floor(Math.random() * prev.length);
          const newEnemies = [...prev];
          newEnemies[indexToEliminate] = { ...newEnemies[indexToEliminate], isEliminated: true };
          return newEnemies;
        }

        // Add new enemies if needed
        if (prev.filter(e => !e.isEliminated).length < 4) {
          return [
            ...prev.filter(e => !e.isEliminated),
            {
              id: Math.random(),
              x: Math.random() * 100,
              y: 20 + Math.random() * 60,
              distance: Math.floor(Math.random() * 100),
              isEliminated: false
            }
          ];
        }

        // Move existing enemies slightly
        return prev.map(e => ({
          ...e,
          x: e.x + (Math.random() - 0.5) * 2,
          y: e.y + (Math.random() - 0.5) * 2,
        }));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [espEnabled]);

  // --- Canvas Drawing ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (espEnabled) {
        const activeEnemies = enemies.filter(e => !e.isEliminated).slice(0, 4);
        
        activeEnemies.forEach((enemy, index) => {
          const screenX = (enemy.x / 100) * canvas.width;
          const screenY = (enemy.y / 100) * canvas.height;
          
          // Draw Lines from Top (4 lines as requested)
          ctx.beginPath();
          ctx.moveTo(canvas.width / 2, 0);
          ctx.lineTo(screenX, screenY);
          ctx.strokeStyle = '#3b82f6'; // Blue
          ctx.lineWidth = 1.5;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#3b82f6';
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Draw Box
          const boxSize = 40;
          ctx.strokeStyle = '#3b82f6';
          ctx.strokeRect(screenX - boxSize/2, screenY - boxSize/2, boxSize, boxSize);
          
          // Info
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.fillText(`${enemy.distance}m`, screenX - 15, screenY - boxSize/2 - 5);
        });
      }

      animationFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrame);
  }, [espEnabled, enemies]);

  const handleInject = (id: string) => {
    setGames(prev => prev.map(g => g.id === id ? { ...g, status: 'injecting' } : g));
    setTimeout(() => {
      setGames(prev => prev.map(g => g.id === id ? { ...g, status: 'injected' } : g));
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-200 font-mono selection:bg-blue-500/30 overflow-hidden flex flex-col">
      {/* --- Header --- */}
      <header className="h-16 border-b border-white/5 bg-[#0f0f12] flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tighter text-white">EspName <span className="text-[10px] font-normal text-blue-400 ml-1">v2.4.0</span></h1>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest leading-none">System Active • Secure Connection</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] text-green-500 font-bold uppercase">Bypass Online</span>
          </div>
          <Activity className="w-4 h-4 text-slate-500" />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* --- Sidebar --- */}
        <nav className="w-20 border-r border-white/5 bg-[#0f0f12] flex flex-col items-center py-8 gap-8">
          <button 
            onClick={() => setActiveTab('main')}
            className={`p-3 rounded-xl transition-all ${activeTab === 'main' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Target className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setActiveTab('games')}
            className={`p-3 rounded-xl transition-all ${activeTab === 'games' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Gamepad2 className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setActiveTab('files')}
            className={`p-3 rounded-xl transition-all ${activeTab === 'files' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Folder className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`p-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Settings className="w-6 h-6" />
          </button>
        </nav>

        {/* --- Main Content --- */}
        <main className="flex-1 relative overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#1a1a20_0%,#0a0a0c_100%)]">
          
          {/* Simulation Overlay (Canvas) */}
          <div className="absolute inset-0 pointer-events-none z-10">
            <canvas 
              ref={canvasRef} 
              width={800} 
              height={600} 
              className="w-full h-full opacity-80"
            />
            {/* Crosshair */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Crosshair className="w-8 h-8 text-blue-500/50" />
            </div>
          </div>

          <div className="relative z-20 p-8 h-full overflow-y-auto">
            <AnimatePresence mode="wait">
              {activeTab === 'main' && (
                <motion.div 
                  key="main"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  {/* ESP Toggle */}
                  <div className="bg-[#151619] border border-white/5 rounded-2xl p-6 hover:border-blue-500/30 transition-colors group">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <Eye className="w-5 h-5 text-blue-400" />
                        <h3 className="font-bold text-white uppercase tracking-wider">Espeline</h3>
                      </div>
                      <button 
                        onClick={() => setEspEnabled(!espEnabled)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${espEnabled ? 'bg-blue-600' : 'bg-slate-800'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${espEnabled ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Ativa 4 linhas de rastreamento azul em um raio de 100 metros. Modo box automático em inimigos próximos.
                    </p>
                    <div className="mt-4 flex gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded border ${espEnabled ? 'border-blue-500/50 text-blue-400' : 'border-white/5 text-slate-600'}`}>
                        BOX: {espEnabled ? 'ON' : 'OFF'}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded border ${espEnabled ? 'border-blue-500/50 text-blue-400' : 'border-white/5 text-slate-600'}`}>
                        LINES: {espEnabled ? 'ON' : 'OFF'}
                      </span>
                    </div>
                  </div>

                  {/* Aimbot Toggle */}
                  <div className="bg-[#151619] border border-white/5 rounded-2xl p-6 hover:border-blue-500/30 transition-colors">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <Target className="w-5 h-5 text-red-400" />
                        <h3 className="font-bold text-white uppercase tracking-wider">Aimbot</h3>
                      </div>
                      <button 
                        onClick={() => setAimbotEnabled(!aimbotEnabled)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${aimbotEnabled ? 'bg-red-600' : 'bg-slate-800'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${aimbotEnabled ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Mira suave assistida. Foca no peito do oponente com dano variável (150-89). Troca automática de alvo.
                    </p>
                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 w-3/4" />
                      </div>
                      <span className="text-[10px] text-red-400 font-bold">SMOOTH: 75%</span>
                    </div>
                  </div>

                  {/* DPI & Speed */}
                  <div className="bg-[#151619] border border-white/5 rounded-2xl p-6 md:col-span-2">
                    <h3 className="font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-400" />
                      Performance Mods
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">DPI SENSITIVITY</span>
                          <span className="text-blue-400 font-bold">{dpi} DPI</span>
                        </div>
                        <input 
                          type="range" min="400" max="3200" step="100" value={dpi}
                          onChange={(e) => setDpi(Number(e.target.value))}
                          className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">MOVEMENT SPEED</span>
                          <span className="text-yellow-400 font-bold">{speed.toFixed(1)}x</span>
                        </div>
                        <input 
                          type="range" min="1" max="5" step="0.1" value={speed}
                          onChange={(e) => setSpeed(Number(e.target.value))}
                          className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-600"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'games' && (
                <motion.div 
                  key="games"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white uppercase tracking-tighter">Installed Games</h2>
                    <span className="text-[10px] text-slate-500">{games.length} Games Detected</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {games.map(game => (
                      <div key={game.id} className="bg-[#151619] border border-white/5 rounded-xl p-4 flex items-center justify-between group hover:bg-[#1a1b1f] transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-2xl">
                            {game.icon}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-white">{game.name}</h4>
                            <p className="text-[10px] text-slate-500">{game.packageName}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleInject(game.id)}
                          disabled={game.status !== 'idle'}
                          className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                            game.status === 'idle' ? 'bg-blue-600 text-white hover:bg-blue-500' :
                            game.status === 'injecting' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                            'bg-green-500/20 text-green-500 border border-green-500/30'
                          }`}
                        >
                          {game.status === 'idle' ? 'Inject Mod' : 
                           game.status === 'injecting' ? 'Injecting...' : 'Injected'}
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'files' && (
                <motion.div 
                  key="files"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="space-y-6"
                >
                  <div className="bg-[#151619] border border-white/5 rounded-2xl overflow-hidden">
                    <div className="bg-white/5 p-4 flex items-center gap-3 border-b border-white/5">
                      <Smartphone className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-bold text-white">Internal Storage / Android</span>
                    </div>
                    <div className="p-2">
                      <div className="flex items-center gap-4 p-3 hover:bg-white/5 rounded-lg cursor-pointer group">
                        <Folder className="w-5 h-5 text-yellow-500 fill-yellow-500/20" />
                        <div className="flex-1">
                          <span className="text-sm text-slate-200">data</span>
                          <p className="text-[10px] text-slate-500">System app data and configurations</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
                      </div>
                      <div className="flex items-center gap-4 p-3 hover:bg-white/5 rounded-lg cursor-pointer group">
                        <Folder className="w-5 h-5 text-blue-500 fill-blue-500/20" />
                        <div className="flex-1">
                          <span className="text-sm text-slate-200">obb</span>
                          <p className="text-[10px] text-slate-500">Game expansion files (Main assets)</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-600/10 border border-blue-500/20 rounded-xl p-4 flex items-center gap-4">
                    <Database className="w-8 h-8 text-blue-400" />
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase">Auto-Injection Ready</h4>
                      <p className="text-[10px] text-slate-400">O sistema detectou arquivos OBB compatíveis. Clique em injetar nos jogos para modificar os binários.</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div 
                  key="settings"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-[#151619] border border-white/5 rounded-2xl p-6 space-y-6">
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/5 pb-4">System Configuration</h3>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">Overlay Permission</h4>
                        <p className="text-[10px] text-slate-500">Allow drawing over other applications</p>
                      </div>
                      <div className="w-10 h-5 bg-green-600 rounded-full relative">
                        <div className="absolute top-0.5 left-5.5 w-4 h-4 bg-white rounded-full" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">Anti-Ban Bypass</h4>
                        <p className="text-[10px] text-slate-500">Encrypted packet filtering</p>
                      </div>
                      <div className="w-10 h-5 bg-green-600 rounded-full relative">
                        <div className="absolute top-0.5 left-5.5 w-4 h-4 bg-white rounded-full" />
                      </div>
                    </div>

                    <div className="pt-4">
                      <button className="w-full py-3 bg-red-500/10 border border-red-500/30 text-red-500 rounded-xl text-xs font-bold uppercase hover:bg-red-500 hover:text-white transition-all">
                        Reset All Configurations
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* --- Footer Status Bar --- */}
      <footer className="h-8 border-t border-white/5 bg-[#0f0f12] flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Cpu className="w-3 h-3 text-slate-500" />
            <span className="text-[9px] text-slate-500 uppercase">CPU: 24%</span>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-3 h-3 text-slate-500" />
            <span className="text-[9px] text-slate-500 uppercase">RAM: 1.2GB / 8GB</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-blue-500 font-bold uppercase">System Secured</span>
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
        </div>
      </footer>
    </div>
  );
}
