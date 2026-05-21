import React, { useState, useEffect, useRef } from 'react';

// --- INITIALIZE SOUNDS AND GRAPHICS VIA SVG ---
// We use custom SVGs to render high-fidelity Mahjong tiles beautifully on both desktop and mobile screens.

// 2026 Mock NMJL Card Hand Rules & Database
const HAND_CATEGORIES = [
  { id: 'year', name: '2026 (Year Hands)' },
  { id: 'consec', name: 'Consecutive Runs' },
  { id: 'winds', name: 'Winds & Dragons' },
  { id: '369', name: '3-6-9 Combinations' },
  { id: '13579', name: '1-3-5-7-9 Odds' },
  { id: 'evens', name: '2-4-6-8 Evens' }
];

const MOCK_2026_CARD = [
  // Year Hands (2026)
  {
    id: 'y1',
    category: 'year',
    pattern: 'FFFF 2026 2026 22',
    display: 'F-F-F-F  2-0-2-6  2-0-2-6  D-D',
    description: 'Any 1 Suit for numbers. Soap (White Dragon) is used as 0. Flowers must be any suit. Dragon pair (DD) matches the number suit.',
    required: {
      'Flower': 4,
      '2-Dot': 2, 'White Dragon': 2, '6-Dot': 2, // 2026 suite 1 (Dots)
      '2-Bam': 2, '6-Bam': 2,                 // 2026 suite 2 (Bams) (Or Dots repeated)
      'Red Dragon': 2                          // Matching dragon
    },
    score: 25
  },
  {
    id: 'y2',
    category: 'year',
    pattern: '22 00 22 6666 2222',
    display: '22  00  22  6666  2222',
    description: 'Soap is used as 0. Must be in consecutive suits (e.g. 2 Dot, 0, 2 Crak, 6 Bam, etc.). No Jokers allowed (Singles/Pairs format).',
    required: {
      '2-Dot': 2, 'White Dragon': 2, '2-Crak': 2, '6-Bam': 4, 'Joker': 4
    },
    score: 50
  },
  {
    id: 'y3',
    category: 'year',
    pattern: '2026 2026 2026 DD',
    display: '2026  2026  2026  DD',
    description: 'Three different suits of 2026. Drag pair in matching or opposite suit.',
    required: {
      '2-Dot': 1, 'White Dragon': 1, '6-Dot': 1,
      '2-Bam': 1, '6-Bam': 1,
      '2-Crak': 1, '6-Crak': 1,
      'Green Dragon': 2
    },
    score: 30
  },
  
  // Consecutive Runs
  {
    id: 'c1',
    category: 'consec',
    pattern: '111 2222 333 4444',
    display: '111  2222  333  4444',
    description: 'Any 4 consecutive numbers in 2 matching suits (e.g., 1-2 in Dots, 3-4 in Bams).',
    required: {
      '1-Dot': 3, '2-Dot': 4, '3-Bam': 3, '4-Bam': 4
    },
    score: 25
  },
  {
    id: 'c2',
    category: 'consec',
    pattern: 'FFFF 555 6666 777',
    display: 'FFFF  555  6666  777',
    description: 'Flowers with any consecutive run of 3 numbers in 1 suit.',
    required: {
      'Flower': 4, '5-Crak': 3, '6-Crak': 4, '7-Crak': 3
    },
    score: 25
  },

  // Winds & Dragons
  {
    id: 'w1',
    category: 'winds',
    pattern: 'NNN EEE SSS WWW DD',
    display: 'NNN  EEE  SSS  WWW  DD',
    description: 'Pungs of North, East, South, West and a pair of any Dragon.',
    required: {
      'North Wind': 3, 'East Wind': 3, 'South Wind': 3, 'West Wind': 3, 'Red Dragon': 2
    },
    score: 30
  },
  {
    id: 'w2',
    category: 'winds',
    pattern: 'FFFF EEEE WWWW DD',
    display: 'FFFF  EEEE  WWWW  DD',
    description: 'Flowers with East, West, and any matching Dragon pair.',
    required: {
      'Flower': 4, 'East Wind': 4, 'West Wind': 4, 'Green Dragon': 2
    },
    score: 25
  },

  // 3-6-9 Combinations
  {
    id: 's1',
    category: '369',
    pattern: '333 666 999 3333',
    display: '333  666  999  3333',
    description: '3, 6, 9 in same or mixed suits, finishing with a Kong of matching/opposite suit.',
    required: {
      '3-Dot': 3, '6-Dot': 3, '9-Dot': 3, '3-Bam': 4
    },
    score: 25
  },

  // 1-3-5-7-9 Odds
  {
    id: 'o1',
    category: '13579',
    pattern: '11 33 555 77 999',
    display: '11  33  555  77  999',
    description: 'All odd numbers in a single suit.',
    required: {
      '1-Bam': 2, '3-Bam': 2, '5-Bam': 3, '7-Bam': 2, '9-Bam': 3
    },
    score: 30
  },

  // 2-4-6-8 Evens
  {
    id: 'e1',
    category: 'evens',
    pattern: '222 444 666 8888',
    display: '222  444  666  8888',
    description: 'Even numbers in a single suit, finishing with a Kong of the largest number.',
    required: {
      '2-Crak': 3, '4-Crak': 3, '6-Crak': 3, '8-Crak': 4
    },
    score: 25
  }
];

// All Possible Tiles for Manual Drawer
const TILE_REGISTRY = {
  Dots: ['1-Dot', '2-Dot', '3-Dot', '4-Dot', '5-Dot', '6-Dot', '7-Dot', '8-Dot', '9-Dot'],
  Bams: ['1-Bam', '2-Bam', '3-Bam', '4-Bam', '5-Bam', '6-Bam', '7-Bam', '8-Bam', '9-Bam'],
  Craks: ['1-Crak', '2-Crak', '3-Crak', '4-Crak', '5-Crak', '6-Crak', '7-Crak', '8-Crak', '9-Crak'],
  Winds: ['North Wind', 'East Wind', 'West Wind', 'South Wind'],
  Dragons: ['Red Dragon', 'Green Dragon', 'White Dragon'],
  Special: ['Flower', 'Joker']
};

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_mahjong_key') || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [rack, setRack] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [activeTab, setActiveTab] = useState('suggester');
  const [showCameraModal, setShowCameraModal] = useState(false);
  
  // Camera State
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [cameraDiagnostics, setCameraDiagnostics] = useState('');

  // Auto-save Key
  useEffect(() => {
    localStorage.setItem('gemini_mahjong_key', apiKey);
  }, [apiKey]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Play a simple retro browser sound if supported (for UI feedback)
  const playClickSound = (freq = 440, type = 'sine', duration = 0.08) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio context might be blocked or unsupported
    }
  };

  // CAMERA CONTROLS
  const startCamera = async () => {
    setCameraDiagnostics('Initializing camera stream...');
    setScanError(null);
    setShowCameraModal(true);
    
    // Fallback options to support older Android systems or complex Pixel camera setups
    const constraintsOptions = [
      { video: { facingMode: { exact: "environment" } } }, // Primary Rear Lens
      { video: { facingMode: "environment" } },           // Fallback Rear Lens
      { video: true }                                     // Any available device lens
    ];

    let lastError = null;

    for (let i = 0; i < constraintsOptions.length; i++) {
      try {
        setCameraDiagnostics(`Trying Camera Configuration ${i + 1}...`);
        const stream = await navigator.mediaDevices.getUserMedia(constraintsOptions[i]);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraDiagnostics('Camera successfully started!');
          return; // Success
        }
      } catch (err) {
        lastError = err;
      }
    }

    setCameraDiagnostics(`Camera error: ${lastError?.message || 'Access Denied'}`);
    setScanError(`Unable to start native video stream. Please close other camera apps or try using the "Upload Direct Snap" instead!`);
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCameraModal(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    playClickSound(587.33, 'triangle', 0.15); // "Camera Snap" chime
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    
    const base64Image = canvas.toDataURL('image/jpeg', 0.85);
    stopCamera();
    analyzeTiles(base64Image);
  };

  // FILE UPLOAD BYPASS
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    playClickSound(440, 'sine', 0.1);
    const reader = new FileReader();
    reader.onload = () => {
      analyzeTiles(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // SEND IMAGE TO GEMINI API FOR RECOGNITION
  const analyzeTiles = async (base64Data) => {
    if (!apiKey) {
      setScanError("Please enter your Gemini API Key in the Settings drawer before scanning physical tiles.");
      return;
    }

    setIsScanning(true);
    setScanError(null);

    try {
      // Remove metadata prefix (e.g. "data:image/jpeg;base64,")
      const base64Clean = base64Data.split(',')[1];

      const systemPrompt = `You are an expert Mahjong Tile Recognition scanner. Analyze the image and output a clean JSON array representing all the physical Mahjong tiles you detect in the rack. 
      Only return titles matching this strict vocabulary:
      - Dots: "1-Dot", "2-Dot", "3-Dot", "4-Dot", "5-Dot", "6-Dot", "7-Dot", "8-Dot", "9-Dot"
      - Bams: "1-Bam", "2-Bam", "3-Bam", "4-Bam", "5-Bam", "6-Bam", "7-Bam", "8-Bam", "9-Bam"
      - Craks: "1-Crak", "2-Crak", "3-Crak", "4-Crak", "5-Crak", "6-Crak", "7-Crak", "8-Crak", "9-Crak"
      - Winds: "North Wind", "East Wind", "West Wind", "South Wind"
      - Dragons: "Red Dragon", "Green Dragon", "White Dragon" (Note: Soap counts as White Dragon!)
      - Specials: "Flower", "Joker"

      Return ONLY the JSON array of strings, for example: ["1-Dot", "White Dragon", "6-Bam", "Flower", "Joker"]. Do not include markdown codeblocks or descriptions.`;

      // API Endpoint for Gemini 2.5 Flash
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: "Identify the Mahjong tiles shown in this rack image." },
                {
                  inlineData: {
                    mimeType: "image/jpeg",
                    data: base64Clean
                  }
                }
              ]
            }
          ],
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API returned Status Code ${response.status}`);
      }

      const result = await response.json();
      const textResult = result.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textResult) {
        throw new Error("Could not extract any tile data from the AI analysis.");
      }

      const parsedTiles = JSON.parse(textResult);
      if (Array.isArray(parsedTiles)) {
        setRack(prev => [...prev, ...parsedTiles].slice(0, 14)); // NMJL max hand size is typically 14
        playClickSound(880, 'triangle', 0.25); // Success fan-fare sound
      } else {
        throw new Error("Invalid output format returned by AI.");
      }

    } catch (err) {
      console.error(err);
      setScanError(`Scanning Failed: ${err.message}. Ensure your API key is valid and you're connected to the internet.`);
    } finally {
      setIsScanning(false);
    }
  };

  // ADD TILE MANUALLY
  const addTile = (tileName) => {
    if (rack.length >= 14) return;
    playClickSound(659.25, 'sine', 0.05); // High wooden pitch tap
    setRack([...rack, tileName]);
  };

  // REMOVE TILE FROM RACK
  const removeTile = (index) => {
    playClickSound(329.63, 'sine', 0.05); // Low wood block sound
    const updated = [...rack];
    updated.splice(index, 1);
    setRack(updated);
  };

  const clearRack = () => {
    playClickSound(220, 'sawtooth', 0.15);
    setRack([]);
  };

  // SMART SUGGESTION ENGINE (WITH JOKER INTEGRATION)
  const calculateHandMatches = () => {
    // Tally up what tiles the player currently holds
    const heldCounts = {};
    let jokersAvailable = 0;

    rack.forEach(tile => {
      if (tile === 'Joker') {
        jokersAvailable++;
      } else {
        heldCounts[tile] = (heldCounts[tile] || 0) + 1;
      }
    });

    return MOCK_2026_CARD.map(hand => {
      let matchedTiles = [];
      let missingTiles = [];
      let currentJokers = jokersAvailable;

      // Scan required tiles for this specific hand
      Object.entries(hand.required).forEach(([reqTile, countNeeded]) => {
        // NMJL strict rule check: Singles and pairs cannot contain Jokers
        const canUseJokers = countNeeded >= 3; 

        const currentCount = heldCounts[reqTile] || 0;

        if (currentCount >= countNeeded) {
          // Player holds enough of this tile natively
          matchedTiles.push({ tile: reqTile, count: countNeeded, isJoker: false });
        } else {
          // Player is short. Fill with jokers if allowed
          const deficit = countNeeded - currentCount;
          
          if (canUseJokers && currentJokers >= deficit) {
            currentJokers -= deficit;
            matchedTiles.push({ tile: reqTile, count: currentCount, isJoker: false });
            matchedTiles.push({ tile: 'Joker', count: deficit, isJoker: true });
          } else {
            // Not enough jokers, or jokers not allowed for pairs/singles
            if (currentCount > 0) {
              matchedTiles.push({ tile: reqTile, count: currentCount, isJoker: false });
            }
            missingTiles.push({ tile: reqTile, count: deficit });
          }
        }
      });

      // Calculate matching metrics
      const totalRequired = Object.values(hand.required).reduce((a, b) => a + b, 0);
      const totalMatchedCount = matchedTiles.reduce((sum, item) => sum + item.count, 0);
      const percent = Math.min(Math.round((totalMatchedCount / totalRequired) * 100), 100);

      // Determine recommended discards from player's hand that DO NOT belong in this hand
      const discardCandidates = rack.filter(tile => {
        if (tile === 'Joker') return false; // Never discard a Joker!
        return !hand.required[tile];
      });

      return {
        ...hand,
        matchPercent: percent,
        matchedTiles,
        missingTiles,
        discards: [...new Set(discardCandidates)]
      };
    }).sort((a, b) => b.matchPercent - a.matchPercent); // High percentage matches first
  };

  const suggestions = calculateHandMatches();

  // Helper styles for tile text & borders based on suits
  const getTileColorClasses = (tile) => {
    if (tile.includes('Dot')) return 'text-blue-500 border-blue-200 bg-sky-50';
    if (tile.includes('Bam')) return 'text-emerald-600 border-emerald-200 bg-emerald-50';
    if (tile.includes('Crak')) return 'text-rose-600 border-rose-200 bg-rose-50';
    if (tile.includes('Wind')) return 'text-indigo-800 border-indigo-200 bg-indigo-50';
    if (tile.includes('Dragon')) {
      if (tile.includes('Red')) return 'text-red-600 border-red-200 bg-red-50';
      if (tile.includes('Green')) return 'text-emerald-700 border-emerald-200 bg-emerald-50';
      return 'text-slate-700 border-slate-300 bg-slate-50'; // White / Soap
    }
    if (tile === 'Flower') return 'text-fuchsia-600 border-fuchsia-200 bg-fuchsia-50';
    if (tile === 'Joker') return 'text-amber-600 border-amber-300 bg-amber-50 font-bold animate-pulse';
    return 'text-slate-800 border-slate-200 bg-white';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none pb-12">
      
      {/* HEADER SECTION */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-4 sticky top-0 z-40 shadow-xl">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/20">
              <svg className="w-6 h-6 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
                MAHJONG 2026 <span className="text-xs bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase">NMJL Guide</span>
              </h1>
              <p className="text-xs text-slate-400">Tactile scanner & active hand suggestion analyzer</p>
            </div>
          </div>

          {/* Quick-Action Controls */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowApiKey(!showApiKey)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                apiKey ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-rose-500/30 bg-rose-500/10 text-rose-400 animate-pulse'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              {apiKey ? 'API Key Saved' : 'Enter API Key'}
            </button>
            
            <button
              onClick={() => { clearRack(); playClickSound(300, 'sine', 0.2); }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 transition"
            >
              Clear Rack
            </button>
          </div>
        </div>
      </header>

      {/* EXPANDABLE SETTINGS TRAY */}
      {showApiKey && (
        <div className="bg-slate-900 border-b border-slate-800 p-4 animate-fadeIn">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200">Gemini Key Setup</h3>
              <button onClick={() => setShowApiKey(false)} className="text-xs text-slate-400 hover:text-white">✕ Close</button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              To utilize physical tile scanning with your phone's camera, please paste your free Gemini API Key from Google AI Studio. The key is saved locally inside your web browser.
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="AIzaSy..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm w-full font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
              />
              <button 
                onClick={() => { setShowApiKey(false); playClickSound(600, 'sine', 0.1); }}
                className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-bold text-slate-950 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CORE BODY WRAPPER */}
      <main className="max-w-6xl mx-auto px-4 py-6 flex-1 w-full flex flex-col gap-6">

        {/* SECTION 1: SCANNER & ACTIVE USER RACK */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800/80 p-5 shadow-lg">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-100">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                Mahjong Tile Deck
              </h2>
              <p className="text-xs text-slate-400">Current tile count: <span className="font-bold text-emerald-400">{rack.length}</span> / 14 max</p>
            </div>

            {/* Scanning Controls */}
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <button
                onClick={startCamera}
                className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm transition shadow-lg shadow-emerald-600/15"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Launch Pixel Scanner
              </button>

              <button
                onClick={() => fileInputRef.current.click()}
                className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-4 py-2.5 rounded-xl text-sm transition border border-slate-700"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload Photo File
              </button>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          {/* VISUAL RACK DISPENSE BAR */}
          <div className="bg-slate-950/80 rounded-xl p-5 border border-slate-800/50 relative overflow-hidden min-h-[120px] flex flex-col justify-between">
            {/* Wooden shelf border styling */}
            <div className="absolute inset-x-0 bottom-0 h-3 bg-amber-950/40 rounded-b-xl border-t border-amber-900/40"></div>

            {rack.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-slate-500 space-y-2 z-10">
                <span className="text-3xl">🀄</span>
                <p className="text-xs text-center font-medium">Your tile rack is empty. Use the Pixel Scanner, upload a snap, or tap the Manual Drawer below to add tiles!</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5 pb-3 z-10">
                {rack.map((tile, idx) => (
                  <button
                    key={idx}
                    onClick={() => removeTile(idx)}
                    className={`relative w-12 h-16 rounded-xl border-2 flex flex-col justify-between items-center p-1.5 shadow-xl font-bold transition-transform hover:-translate-y-2 active:translate-y-0 cursor-pointer ${getTileColorClasses(tile)}`}
                    title="Tap to discard"
                  >
                    {/* Corner Accent */}
                    <span className="text-[9px] self-start leading-none opacity-60">
                      {tile.split('-')[0].replace(' Wind', '').replace(' Dragon', '')}
                    </span>
                    {/* Visual Icon / Tile Symbol */}
                    <span className="text-lg leading-tight">
                      {tile.includes('Dot') ? '🔵' :
                       tile.includes('Bam') ? '🎋' :
                       tile.includes('Crak') ? '🀄' :
                       tile.includes('Wind') ? '💨' :
                       tile.includes('Red Dragon') ? '🏮' :
                       tile.includes('Green Dragon') ? '🐉' :
                       tile.includes('White Dragon') ? '🧼' :
                       tile === 'Flower' ? '🌸' : '🤡'}
                    </span>
                    {/* Tag/Suit short text */}
                    <span className="text-[8px] tracking-tighter uppercase leading-none opacity-80">
                      {tile.includes('Wind') ? 'Wind' : tile.split('-')[1] || tile}
                    </span>

                    {/* Discard indicator overlay on hover */}
                    <div className="absolute inset-0 bg-rose-900/90 text-white flex items-center justify-center rounded-xl opacity-0 hover:opacity-100 transition-opacity text-xs font-black">
                      DISCARD
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* SCANNING ACTIVE INDICATOR */}
          {isScanning && (
            <div className="mt-4 flex items-center justify-center gap-3 bg-slate-950/80 rounded-xl p-4 border border-emerald-500/20 text-emerald-400">
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-semibold">Gemini AI is analyzing your Mahjong tile layout. Just a second...</p>
            </div>
          )}

          {/* STATUS & SCAN ERRORS */}
          {scanError && (
            <div className="mt-4 bg-rose-950/35 text-rose-400 text-xs p-3 rounded-xl border border-rose-900/30">
              <p className="font-bold flex items-center gap-1.5">
                <span>⚠️</span> Diagnostics Notice
              </p>
              <p className="mt-1 leading-relaxed opacity-90">{scanError}</p>
            </div>
          )}

        </div>

        {/* TAB CONTROLS */}
        <div className="flex bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => { setActiveTab('suggester'); playClickSound(500, 'sine', 0.05); }}
            className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'suggester' ? 'bg-emerald-600 text-slate-950 shadow-md shadow-emerald-600/10' : 'text-slate-400 hover:text-white'
            }`}
          >
            📋 Hand Suggester Suggestions
          </button>
          <button
            onClick={() => { setActiveTab('drawer'); playClickSound(500, 'sine', 0.05); }}
            className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'drawer' ? 'bg-emerald-600 text-slate-950 shadow-md shadow-emerald-600/10' : 'text-slate-400 hover:text-white'
            }`}
          >
            🗃️ Manual Tile Drawer
          </button>
          <button
            onClick={() => { setActiveTab('card'); playClickSound(500, 'sine', 0.05); }}
            className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'card' ? 'bg-emerald-600 text-slate-950 shadow-md shadow-emerald-600/10' : 'text-slate-400 hover:text-white'
            }`}
          >
            📚 2026 Card Explorer
          </button>
        </div>

        {/* TAB CONTENT: SUGGESTER SUGGESTIONS */}
        {activeTab === 'suggester' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>🏆</span> Suggested Hands Matching Your Deck
              </h3>
              <p className="text-xs text-slate-400">Analysis run automatically with every action</p>
            </div>

            {suggestions.length === 0 || rack.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-500">
                <span className="text-4xl block mb-3">🃏</span>
                <p className="font-bold text-slate-300">Add tiles to find active matches</p>
                <p className="text-xs max-w-md mx-auto mt-1 leading-relaxed">
                  As you scan, tap, or load tiles in your rack, this engine will automatically cross-reference rules and suggest patterns on the 2026 NMJL Hand Card.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suggestions.map((hand) => (
                  <div key={hand.id} className="bg-slate-900 rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between hover:border-slate-700 transition relative overflow-hidden">
                    
                    {/* Hand Header info */}
                    <div>
                      <div className="flex justify-between items-start gap-4 mb-2">
                        <div>
                          <span className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 px-2.5 py-1 rounded-md">
                            {HAND_CATEGORIES.find(cat => cat.id === hand.category)?.name}
                          </span>
                          <h4 className="text-lg font-black text-slate-200 mt-2 font-mono tracking-tight">{hand.display}</h4>
                        </div>
                        
                        {/* Circle Progress Tracker */}
                        <div className="text-right">
                          <span className={`text-xl font-black ${
                            hand.matchPercent >= 75 ? 'text-emerald-400' :
                            hand.matchPercent >= 40 ? 'text-amber-400' : 'text-slate-500'
                          }`}>
                            {hand.matchPercent}%
                          </span>
                          <p className="text-[9px] text-slate-500 uppercase font-black">Matched</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-400 mb-4 leading-relaxed">{hand.description}</p>
                      
                      {/* Matching Progress Bar */}
                      <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden mb-4">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${
                            hand.matchPercent >= 75 ? 'bg-emerald-500' :
                            hand.matchPercent >= 40 ? 'bg-amber-500' : 'bg-slate-600'
                          }`}
                          style={{ width: `${hand.matchPercent}%` }}
                        ></div>
                      </div>

                      {/* Matching Breakdown */}
                      <div className="space-y-3">
                        {/* What we have in matching list */}
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Tiles Accounted For:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {hand.matchedTiles.length === 0 ? (
                              <span className="text-xs text-slate-500">None matched yet.</span>
                            ) : (
                              hand.matchedTiles.map((m, idx) => (
                                <span 
                                  key={idx} 
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                    m.isJoker ? 'bg-amber-500/25 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300'
                                  }`}
                                >
                                  {m.count}x {m.tile}
                                </span>
                              ))
                            )}
                          </div>
                        </div>

                        {/* What we still need to collect */}
                        {hand.missingTiles.length > 0 && (
                          <div>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400">Needed To Complete:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {hand.missingTiles.map((m, idx) => (
                                <span key={idx} className="text-[10px] font-bold bg-rose-500/10 text-rose-300 border border-rose-500/10 px-2 py-0.5 rounded">
                                  {m.count}x {m.tile}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Discard Advisor Footer */}
                    <div className="mt-5 pt-3 border-t border-slate-800/80 flex justify-between items-center text-xs">
                      <div>
                        {hand.discards.length > 0 ? (
                          <span className="text-slate-500">
                            Suggested Discard: <strong className="text-rose-400 font-bold">{hand.discards[0]}</strong>
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-bold">✓ Full hand matching structure!</span>
                        )}
                      </div>
                      <span className="font-mono text-slate-500 font-bold">{hand.score} Points</span>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: MANUAL DRAWER */}
        {activeTab === 'drawer' && (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-200">Manual Tile Selector</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                If the camera scanner misreads any physical tiles or you just want to experiment, tap any tile below to manually add it straight to your rack.
              </p>
            </div>

            {Object.entries(TILE_REGISTRY).map(([category, tiles]) => (
              <div key={category} className="space-y-2">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">{category}</span>
                <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 gap-2">
                  {tiles.map((tile) => (
                    <button
                      key={tile}
                      onClick={() => addTile(tile)}
                      disabled={rack.length >= 14}
                      className="bg-slate-950 border border-slate-800 hover:border-emerald-500 rounded-lg p-2 flex flex-col items-center justify-center gap-1 transition disabled:opacity-30 disabled:cursor-not-allowed group cursor-pointer"
                    >
                      <span className="text-lg">
                        {tile.includes('Dot') ? '🔵' :
                         tile.includes('Bam') ? '🎋' :
                         tile.includes('Crak') ? '🀄' :
                         tile.includes('Wind') ? '💨' :
                         tile.includes('Red Dragon') ? '🏮' :
                         tile.includes('Green Dragon') ? '🐉' :
                         tile.includes('White Dragon') ? '🧼' :
                         tile === 'Flower' ? '🌸' : '🤡'}
                      </span>
                      <span className="text-[10px] text-slate-300 font-semibold truncate max-w-full group-hover:text-emerald-400">
                        {tile.replace('-Dot', '').replace('-Bam', '').replace('-Crak', '')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB CONTENT: CARD EXPLORER */}
        {activeTab === 'card' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-200">2026 Simulated NMJL Card Reference</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Browse official simulated hand patterns and sequences required for winning scores in the mock 2026 tournament directory.
              </p>
            </div>

            <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden divide-y divide-slate-800">
              {MOCK_2026_CARD.map((hand) => (
                <div key={hand.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-950/40 transition">
                  <div>
                    <span className="text-[9px] font-bold bg-slate-800 text-emerald-400 px-2 py-0.5 rounded uppercase">
                      {HAND_CATEGORIES.find(cat => cat.id === hand.category)?.name}
                    </span>
                    <h4 className="text-base font-black font-mono mt-1 text-slate-100">{hand.display}</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{hand.description}</p>
                  </div>
                  <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t border-slate-800/50 sm:border-t-0 pt-2 sm:pt-0">
                    <span className="text-xs text-slate-500 font-medium">Standard Win</span>
                    <span className="text-sm font-extrabold text-emerald-400">{hand.score} Pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-12 text-center text-xs text-slate-500 border-t border-slate-900 pt-8 px-4 max-w-6xl mx-auto w-full">
        <p>© 2026 Mahjong AI Assist Suggester. Developed for seamless high-performance mobile and desktop rendering.</p>
        <p className="mt-1 opacity-60">This utility is a strategic companion helper for planning tile arrays and structures.</p>
      </footer>

      {/* CAMERA VIEWER MODAL */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 w-full max-w-lg p-5 flex flex-col space-y-4">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-black">Live Video Scanner</h3>
                <p className="text-[10px] text-slate-400">Position physical tile rack cleanly in center view</p>
              </div>
              <button 
                onClick={stopCamera} 
                className="bg-slate-800 hover:bg-slate-700 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs transition font-black"
              >
                ✕
              </button>
            </div>

            {/* Diagnostic Console Bar */}
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 text-[10px] font-mono text-emerald-400 truncate">
              {cameraDiagnostics}
            </div>

            {/* Live Camera Feed Screen Frame */}
            <div className="relative aspect-[4/3] bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              {/* Scan Reticle Guides */}
              <div className="absolute inset-x-8 inset-y-12 border border-emerald-500/40 rounded-xl pointer-events-none flex items-center justify-center">
                <div className="text-[10px] bg-emerald-500/25 text-emerald-300 font-bold px-2 py-1 rounded backdrop-blur-sm">
                  Align tiles along this line
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={stopCamera}
                className="flex-1 bg-slate-800 hover:bg-slate-700 font-bold py-3 rounded-xl text-sm transition"
              >
                Cancel
              </button>
              
              <button
                onClick={capturePhoto}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-extrabold py-3 rounded-xl text-sm transition shadow-lg shadow-emerald-600/15"
              >
                📸 Capture & Scan
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}