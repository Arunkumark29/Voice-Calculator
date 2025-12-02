import React from 'react';
import useVoiceCalculator from './useVoiceCalculator';

function App() {
  const { 
    isListening, 
    transcript, 
    history, 
    startListening, 
    setHistory,
    language, 
    setLanguage 
  } = useVoiceCalculator();

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 font-sans">
      
      {/* --- Main Calculator Card --- */}
      <div className="w-full max-w-md bg-slate-800 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden relative">
        
        {/* Header & Settings */}
        <div className="bg-slate-700/50 p-4 flex justify-between items-center backdrop-blur-sm">
          <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            VOICE CALC
          </h1>
          
          {/* Language Toggle */}
          <div className="relative group">
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value)}
              className="appearance-none bg-slate-900 border border-slate-600 hover:border-cyan-400 text-cyan-400 text-sm font-semibold rounded-full px-4 py-2 pr-8 cursor-pointer outline-none transition-colors"
            >
              <option value="en-US">🇺🇸 English</option>
              <option value="ta-IN">🇮🇳 Tamil</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-cyan-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

        {/* Display Screen */}
        <div className="bg-black/80 p-8 text-right min-h-[160px] flex flex-col justify-end">
          {/* Transcript (What it heard) */}
          <div className="text-slate-400 text-sm italic mb-2 break-words">
            {isListening ? (
              <span className="animate-pulse">Listening...</span>
            ) : (
              transcript || (language === 'ta-IN' ? "பேசவும்..." : "Ready to listen...")
            )}
          </div>
          
          {/* Result (Big Number) */}
          <div className="text-6xl font-mono font-light text-white tracking-tight truncate">
            {history.length > 0 ? history[0].result : '0'}
          </div>
        </div>

        {/* Control Center */}
        <div className="p-10 flex flex-col items-center gap-6 bg-gradient-to-b from-slate-800 to-slate-900">
          
          {/* The Big Button */}
          <div className="relative group">
            <div className={`absolute -inset-1 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200 ${isListening ? 'animate-pulse opacity-100' : ''}`}></div>
            <button 
              onClick={startListening}
              className={`
                relative w-24 h-24 rounded-full flex items-center justify-center text-4xl shadow-xl transition-all duration-300
                ${isListening 
                  ? 'bg-red-500 scale-110 rotate-12' 
                  : 'bg-slate-700 hover:bg-slate-600 active:scale-95'
                }
              `}
            >
              {isListening ? '🛑' : '🎙️'}
            </button>
          </div>
          
          <p className="text-slate-500 text-sm font-medium">
            {language === 'ta-IN' 
              ? "மைக் பட்டனை அழுத்தி பேசவும்" 
              : "Tap microphone to speak"}
          </p>
        </div>

        {/* History Log */}
        <div className="bg-slate-950 border-t border-slate-800 h-48 overflow-y-auto custom-scrollbar">
          <div className="p-4 space-y-3">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">History</h3>
              {history.length > 0 && (
                <button onClick={() => setHistory([])} className="text-xs text-red-400 hover:text-red-300">Clear</button>
              )}
            </div>
            
            <ul className="space-y-2">
              {history.map((item, index) => (
                <li key={index} className="flex justify-between items-center text-sm p-2 rounded hover:bg-slate-900 transition-colors border border-transparent hover:border-slate-800">
                  <span className="text-slate-400 truncate max-w-[60%]">"{item.input}"</span>
                  <span className="text-cyan-400 font-mono font-bold">{item.result}</span>
                </li>
              ))}
              {history.length === 0 && (
                <li className="text-center text-slate-700 py-4 text-xs italic">
                  {language === 'ta-IN' ? "வரலாறு இல்லை" : "No history yet"}
                </li>
              )}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;