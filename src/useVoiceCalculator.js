import { useState, useEffect } from 'react';
import { evaluate } from 'mathjs';
import wordsToNumbers from 'word-to-numbers';

const useVoiceCalculator = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [history, setHistory] = useState([]);
  const [language, setLanguage] = useState('en-US');
  
  
  const [availableVoices, setAvailableVoices] = useState([]);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;


  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      console.log("Loaded Voices:", voices.map(v => `${v.name} (${v.lang})`));
    };

    
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);


  const formatToIndianSpeech = (num, lang) => {
    if (isNaN(num)) return "Error";
    
    let prefix = '';
   
    if (num < 0) {
      prefix = lang === 'ta-IN' ? 'மைனஸ் ' : 'Minus ';
    }

    const n = Math.floor(Math.abs(num));
    
    if (n === 0) return "0"; 

    let text = '';
    const crore = Math.floor(n / 10000000);
    const lakh = Math.floor((n % 10000000) / 100000);
    const thousand = Math.floor((n % 100000) / 1000);
    const remainder = n % 1000;

    const labels = lang === 'ta-IN' 
      ? { cr: 'கோடி', lk: 'லட்சம்', th: 'ஆயிரம்' }
      : { cr: 'Crore', lk: 'Lakh', th: 'Thousand' };

    if (crore > 0) text += `${crore} ${labels.cr} `;
    if (lakh > 0) text += `${lakh} ${labels.lk} `;
    if (thousand > 0) text += `${thousand} ${labels.th} `;
    
    
    if (remainder > 0) text += `${remainder}`;

    
    return (prefix + text).trim();
  };

  const parseTamilText = (text) => {
    let t = text;
  
    t = t.replace(/கூட்டல்/g, '+').replace(/கூட்டு/g, '+').replace(/சேர்/g, '+').replace(/பிளஸ்/g, '+')
         .replace(/கழித்தல்/g, '-').replace(/கழி/g, '-').replace(/மைனஸ்/g, '-')
         .replace(/பெருக்கல்/g, '*').replace(/பெருக்கு/g, '*').replace(/இன்டு/g, '*')
         .replace(/வகுத்தல்/g, '/').replace(/வகு/g, '/').replace(/பை/g, '/');

   
    t = t.replace(/(கோடி|கோடியே)\s+(?=\d)/g, '* 10000000 + ') 
         .replace(/(கோடி|கோடியே)/g, '* 10000000 ');           
    
   
    t = t.replace(/(இலட்சம்|லட்சம்|லாக்|இலட்சத்து|லட்சத்து)\s+(?=\d)/g, '* 100000 + ')
         .replace(/(இலட்சம்|லட்சம்|லாக்|இலட்சத்து|லட்சத்து)/g, '* 100000 ');

    
    t = t.replace(/(ஆயிரம்|ஆயிரத்து)\s+(?=\d)/g, '* 1000 + ')
         .replace(/(ஆயிரம்|ஆயிரத்து)/g, '* 1000 ');

    
    t = t.replace(/பூஜ்ஜியம்/g, '0').replace(/ஒன்று/g, '1').replace(/இரண்டு/g, '2')
         .replace(/மூன்று/g, '3').replace(/நான்கு/g, '4').replace(/ஐந்து/g, '5')
         .replace(/ஆறு/g, '6').replace(/ஏழு/g, '7').replace(/எட்டு/g, '8')
         .replace(/ஒன்பது/g, '9').replace(/பத்து/g, '10');
    return t;
  };

  const startListening = () => {
    setIsListening(true);
    recognition.lang = language;
    try { recognition.start(); } catch (e) { console.log("Mic busy"); }
  };

  recognition.onresult = (event) => {
    const rawText = event.results[0][0].transcript;
    setTranscript(rawText);
    processCalculation(rawText);
    setIsListening(false);
  };

  recognition.onerror = () => {
    setIsListening(false);
    speakResult(language === 'ta-IN' ? "பிழை" : "Error");
  };

  recognition.onend = () => setIsListening(false);

  const processCalculation = (spokenText) => {
    try {
     
      let processed = spokenText.replace(/,/g, '').toLowerCase();

      if (language === 'ta-IN') {
        processed = parseTamilText(processed);
      } else {
       
        const hasWords = /[a-z]/i.test(processed); 
        
        if (hasWords) {
          const numberized = wordsToNumbers(processed, { fuzzy: true });
          if (numberized) processed = numberized.toString();
        }
        
       
        processed = processed.replace(/\b(crores?)\s+(?=\d)/g, '* 10000000 + ')
                             .replace(/\b(crores?)\b/g, '* 10000000 ');

        
        processed = processed.replace(/\b(lakhs?|lacs?)\s+(?=\d)/g, '* 100000 + ')
                             .replace(/\b(lakhs?|lacs?)\b/g, '* 100000 ');

        
        processed = processed.replace(/\b(thousands?)\s+(?=\d)/g, '* 1000 + ')
                             .replace(/\b(thousands?)\b/g, '* 1000 ');

       
        processed = processed
          .replace(/plus/g, '+').replace(/minus/g, '-')
          .replace(/times/g, '*').replace(/into/g, '*')
          .replace(/divided by/g, '/').replace(/over/g, '/');
      }

      
      let cleanMath = processed.replace(/[^0-9+\-*/.() ]/g, '');
      
      
      cleanMath = cleanMath.replace(/(\d)\s+(\d)/g, '$1$2');

      console.log("Evaluating:", cleanMath);

      if (!cleanMath) throw new Error("Empty Math");

      const result = evaluate(cleanMath);
      setHistory(prev => [{ input: spokenText, result, lang: language }, ...prev]);
      
   
      const speechText = formatToIndianSpeech(result, language);
      speakResult(speechText);

    } catch (error) {
      console.error(error);
      speakResult(language === 'ta-IN' ? "கணக்கிட முடியவில்லை" : "Could not calculate");
    }
  };

  const speakResult = (text) => {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text.toString());
    utterance.lang = language;

    if (language === 'ta-IN') {
      const tamilVoice = availableVoices.find(voice => 
        voice.lang === 'ta-IN' || 
        voice.lang.includes('ta-') ||
        voice.name.toLowerCase().includes('tamil')
      );
      
      if (tamilVoice) {
        utterance.voice = tamilVoice;
      }
    }

    synth.speak(utterance);
  };

  return {
    isListening,
    transcript,
    history,
    startListening,
    setHistory,
    language,
    setLanguage
  };
};

export default useVoiceCalculator;