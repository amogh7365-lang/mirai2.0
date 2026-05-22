"use client"

import { useState, useEffect } from "react"
import { Terminal, Lightbulb, Code2, Sparkles, ChevronRight, Loader2 } from "lucide-react"
import { getGroqChatCompletion } from "@/lib/groq"

const FACTS = [
  "The first programmer was Ada Lovelace. She wrote an algorithm for the Analytical Engine in the 1840s.",
  "Margaret Hamilton's Apollo 11 code was literally as tall as she was when stacked on paper.",
  "The first computer bug was an actual moth found trapped in a relay of the Harvard Mark II in 1947.",
  "A single typo in a Unix command once deleted the entire Toy Story 2 movie during production. Backups saved it!",
  "JavaScript was created in just 10 days by Brendan Eich in 1995."
]

const CHALLENGES = [
  { title: "Regex Golf", desc: "Write a regex that matches 'foo' but not 'barfoo'." },
  { title: "Code Golf", desc: "Write a function to reverse a string in under 20 bytes." },
  { title: "CSS Art", desc: "Draw a perfect circle using only one HTML div and CSS." },
  { title: "One-Liner", desc: "Write a one-line Python script to start a local HTTP server." }
]

const FALLBACK_FACTS_POOL = [
  "The first programmer was Ada Lovelace. She wrote an algorithm for the Analytical Engine in the 1840s.",
  "Margaret Hamilton's Apollo 11 code was literally as tall as she was when stacked on paper.",
  "The first computer bug was an actual moth found trapped in a relay of the Harvard Mark II in 1947.",
  "A single typo in a Unix command once deleted the entire Toy Story 2 movie during production. Backups saved it!",
  "JavaScript was created in just 10 days by Brendan Eich in 1995.",
  "The first computer mouse was made of wood in 1964 by Doug Engelbart.",
  "PHP originally stood for Personal Home Page; it now stands for PHP: Hypertext Preprocessor.",
  "Python was named after the British comedy group Monty Python, not the snake.",
  "The QWERTY keyboard layout was designed to slow down typing to prevent mechanical typewriter jams.",
  "About 90% of the world's currency exists only on computers today.",
  "The first commercial website went online in 1991, hosted on a NeXT computer by Tim Berners-Lee.",
  "A 'jiffy' is an actual unit of time in physics and computer science (often 1/100th of a second).",
  "Linux runs 100% of the world's top 500 supercomputers.",
  "The word 'algorithm' comes from the Persian mathematician Al-Khwarizmi in the 9th century.",
  "The first domain name ever registered was Symbolics.com on March 15, 1985.",
  "Git was created by Linus Torvalds in 2005 because he was unhappy with existing version control systems.",
  "The first hard drive, the IBM 350, was created in 1956 and could hold only 5MB of data.",
  "Originally, Windows was going to be called 'Interface Manager' until marketing renamed it.",
  "The term 'bug' was coined by Thomas Edison, but the first physical bug was found by Grace Hopper.",
  "Fortran, developed in 1957, is the oldest programming language still in active use today."
]

// 10 seconds per fact transition
const CYCLE_INTERVAL = 10000

function cleanJSONString(text: string): string {
  let result = "";
  let insideString = false;
  let escaped = false;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    
    if (insideString) {
      if (escaped) {
        const code = char.charCodeAt(0);
        if (code < 32) {
          if (char === '\n') {
            result += 'n';
          } else if (char === '\r') {
            result += 'r';
          } else if (char === '\t') {
            result += 't';
          } else {
            result = result.slice(0, -1) + '\\u' + code.toString(16).padStart(4, '0');
          }
        } else {
          result += char;
        }
        escaped = false;
      } else if (char === '\\') {
        result += char;
        escaped = true;
      } else if (char === '"') {
        result += char;
        insideString = false;
      } else {
        const code = char.charCodeAt(0);
        if (code < 32) {
          if (char === '\n') result += '\\n';
          else if (char === '\r') result += '\\r';
          else if (char === '\t') result += '\\t';
          else {
            result += '\\u' + code.toString(16).padStart(4, '0');
          }
        } else {
          result += char;
        }
      }
    } else {
      if (char === '"') {
        insideString = true;
      }
      result += char;
    }
  }
  
  return result;
}

function parseJSONFacts(text: string): string[] | null {
  try {
    let cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    // Extract JSON array boundaries to ignore conversational text
    const startIdx = cleanText.indexOf("[");
    const endIdx = cleanText.lastIndexOf("]");
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      cleanText = cleanText.substring(startIdx, endIdx + 1);
    }
    
    cleanText = cleanJSONString(cleanText);

    // Remove trailing commas in arrays/objects
    cleanText = cleanText.replace(/,\s*\]/g, ']').replace(/,\s*\}/g, '}');

    const parsed = JSON.parse(cleanText);
    if (Array.isArray(parsed) && parsed.length === 5) {
      return parsed.map(item => String(item).trim());
    }
  } catch (e) {
    console.error("Failed to parse facts JSON:", e);
  }
  return null;
}

const shuffleFallback = (currentFacts: string[]): string[] => {
  const filtered = FALLBACK_FACTS_POOL.filter(f => !currentFacts.includes(f));
  const shuffled = [...filtered].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 5);
  if (selected.length < 5) {
    return FACTS;
  }
  return selected;
};

export default function GeekWidget() {
  const [facts, setFacts] = useState<string[]>(FACTS)
  const [factIndex, setFactIndex] = useState(0)
  const [challengeIndex, setChallengeIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [history, setHistory] = useState<string[]>([...FACTS])

  const fetchNewFacts = async (currentFacts: string[]) => {
    setIsLoading(true)
    try {
      const response = await getGroqChatCompletion([
        {
          role: "system",
          content: "You are a tech historian and trivia expert. Your job is to return highly engaging, lesser-known computer science, programming, or software engineering fun facts."
        },
        {
          role: "user",
          content: `Generate exactly 5 interesting, verified programming or technology fun facts.
They must be concise (1-2 sentences), engaging, and different from these facts that were already shown:\n${history.map(f => `- ${f}`).join("\n")}

Format the response strictly as a JSON array of strings:
[
  "Fact 1...",
  "Fact 2...",
  "Fact 3...",
  "Fact 4...",
  "Fact 5..."
]

Do not include any Markdown blocks, explanation text, or other characters outside the JSON.`
        }
      ]);

      const content = response.choices?.[0]?.message?.content || "";
      const parsed = parseJSONFacts(content);
      if (parsed && parsed.length === 5) {
        setFacts(parsed);
        setFactIndex(0);
        setHistory(prev => {
          const nextHist = [...prev, ...parsed];
          if (nextHist.length > 30) {
            return nextHist.slice(nextHist.length - 30);
          }
          return nextHist;
        });
      } else {
        console.warn("Invalid format from LLM, using fallback logic");
        const fallback = shuffleFallback(currentFacts);
        setFacts(fallback);
        setFactIndex(0);
      }
    } catch (err) {
      console.error("Error generating facts:", err);
      const fallback = shuffleFallback(currentFacts);
      setFacts(fallback);
      setFactIndex(0);
    } finally {
      setIsLoading(false)
    }
  };

  useEffect(() => {
    if (isLoading) return;

    const interval = setInterval(() => {
      setFactIndex((prev) => {
        if (prev === facts.length - 1) {
          fetchNewFacts(facts);
          return prev;
        }
        return prev + 1;
      });
    }, CYCLE_INTERVAL);

    return () => clearInterval(interval);
  }, [facts, isLoading]);

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Fun Fact Card */}
      <div className="flex-1 neural-cell p-6 border-white/5 bg-slate-900/50 hover:bg-slate-900/80 transition-colors group relative overflow-hidden bento-card">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Lightbulb className="h-24 w-24 text-yellow-400" />
        </div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-yellow-400 text-[10px] font-black uppercase tracking-[0.3em]">
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-yellow-400" />
            ) : (
              <Lightbulb className="h-4 w-4" />
            )}
            Did you know?
          </div>
          {isLoading && (
            <span className="text-[9px] text-yellow-400/80 font-mono tracking-wider animate-pulse">
              [ GENERATING FACTS... ]
            </span>
          )}
        </div>
        <p 
          key={`${facts[factIndex]}`}
          className="text-slate-300 text-sm leading-relaxed font-data-mono min-h-[60px] animate-fade-in"
        >
          {facts[factIndex]}
        </p>
        <div className="mt-4 flex gap-1">
          {facts.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                isLoading 
                  ? 'bg-yellow-400/20 animate-pulse' 
                  : i === factIndex 
                    ? 'bg-yellow-400' 
                    : 'bg-white/10'
              }`} 
            />
          ))}
        </div>
      </div>

      {/* Mini Challenge Card */}
      <div className="flex-1 neural-cell p-6 border-white/5 bg-slate-900/50 hover:bg-slate-900/80 transition-colors group relative overflow-hidden bento-card">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Code2 className="h-24 w-24 text-primary-fixed-dim" />
        </div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-primary-fixed-dim text-[10px] font-black uppercase tracking-[0.3em]">
            <Sparkles className="h-4 w-4" />
            Mini Challenge
          </div>
          <button 
            onClick={() => setChallengeIndex((prev) => (prev + 1) % CHALLENGES.length)}
            className="text-white/30 hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <h3 className="text-white font-bold mb-2">{CHALLENGES[challengeIndex].title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-4">
          {CHALLENGES[challengeIndex].desc}
        </p>
        <button className="w-full py-2 bg-primary-fixed-dim/10 hover:bg-primary-fixed-dim/20 text-primary-fixed-dim rounded-lg text-xs font-bold tracking-widest uppercase transition-colors flex items-center justify-center gap-2">
          <Terminal className="h-3 w-3" /> Try it in Studio
        </button>
      </div>
    </div>
  )
}
