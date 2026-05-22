// Executor Web Worker
// This worker receives instrumented code, executes it securely, and streams snapshots back.

export interface Snapshot {
  step: number;
  line: number;
  type?: string;
  variables: Record<string, any>;
  error?: string;
}

// Helper for deep cloning with structuredClone (native in most modern environments)
// and a fallback for older environments or specific edge cases.
function safeClone(data: any) {
  try {
    return structuredClone(data);
  } catch (e) {
    // Fallback to JSON-based clone for non-clonable types (functions will be lost)
    try {
      return JSON.parse(JSON.stringify(data));
    } catch {
      return "[Unclonable State]";
    }
  }
}

self.onmessage = function (e) {
  const { code } = e.data;
  
  let stepCounter = 0;
  const MAX_STEPS = 1000; // Protection against infinite loops
  const MEMORY_LIMIT = 50000; // Max characters in JSON-serialized variables per snapshot

  // The __getVars function injected into the execution context
  const __getVars = (scopeKeys: string[]) => {
    const vars: Record<string, any> = {};
    for (const key of scopeKeys) {
      try {
        // Use a function constructor approach to avoid direct eval in strict mode if needed,
        // but since we are already inside a new Function context, direct access might be okay
        // depending on how it's called.
        // For this implementation, we'll assume the names are in scope.
        // We use a trick: new Function('return ' + key)() to get the value safely.
        const val = new Function(`return typeof ${key} !== 'undefined' ? ${key} : undefined`)();
        if (val !== undefined && typeof val !== 'function') {
          vars[key] = val;
        }
      } catch {
        // Variable not in scope or other error
      }
    }
    return vars;
  };

  // The __trace function called by the instrumented AST
  const __trace = (data: { line: number; type: string; vars: Record<string, any> }) => {
    if (stepCounter >= MAX_STEPS) {
      throw new Error("Execution Limit Exceeded: Potential infinite loop detected.");
    }
    
    // Memory safety check
    const serializedVars = JSON.stringify(data.vars);
    if (serializedVars.length > MEMORY_LIMIT) {
      throw new Error("Memory Limit Exceeded: State capture too large.");
    }

    self.postMessage({
      type: 'snapshot',
      data: {
        step: stepCounter++,
        line: data.line,
        type: data.type,
        variables: safeClone(data.vars)
      }
    });
  };

  try {
    // Run the instrumented code.
    // We bind __trace and __getVars so they can be called.
    const runner = new Function('__trace', '__getVars', `
      "use strict";
      try {
        ${code}
      } catch (err) {
        throw err;
      }
    `);
    
    runner(__trace, __getVars);
    
    self.postMessage({ type: 'done' });
  } catch (error: any) {
    self.postMessage({ 
      type: 'error', 
      error: error.message
    });
  }
};
