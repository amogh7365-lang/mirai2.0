import * as acorn from 'acorn';
import * as estraverse from 'estraverse';
import { generate } from 'astring';

export interface TraceSnapshot {
  step: number;
  line: number;
  variables: Record<string, any>;
  type?: string;
}

export class Tracer {
  private static parse(code: string): acorn.Node {
    return acorn.parse(code, {
      ecmaVersion: 'latest',
      locations: true,
      sourceType: 'script',
    });
  }

  public static instrument(code: string): string {
    const ast = this.parse(code);
    
    // We'll track variables by scope
    // For simplicity in this implementation, we'll collect all declared variables 
    // and pass them to __getVars. In a more complex version, we'd do true block-scoping.
    const allDeclaredVars = new Set<string>();

    estraverse.traverse(ast as any, {
      enter: (node: any) => {
        if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier') {
          allDeclaredVars.add(node.id.name);
        }
        if (node.type === 'FunctionDeclaration' && node.id) {
          allDeclaredVars.add(node.id.name);
        }
      }
    });

    const createTraceCall = (line: number, type: string): any => {
      return {
        type: 'ExpressionStatement',
        expression: {
          type: 'CallExpression',
          callee: { type: 'Identifier', name: '__trace' },
          arguments: [
            {
              type: 'ObjectExpression',
              properties: [
                { type: 'Property', key: { type: 'Identifier', name: 'line' }, value: { type: 'Literal', value: line }, kind: 'init' },
                { type: 'Property', key: { type: 'Identifier', name: 'type' }, value: { type: 'Literal', value: type }, kind: 'init' },
                {
                  type: 'Property',
                  key: { type: 'Identifier', name: 'vars' },
                  value: {
                    type: 'CallExpression',
                    callee: { type: 'Identifier', name: '__getVars' },
                    arguments: [
                      {
                        type: 'ArrayExpression',
                        elements: Array.from(allDeclaredVars).map(v => ({ type: 'Literal', value: v }))
                      }
                    ]
                  },
                  kind: 'init'
                }
              ]
            }
          ]
        }
      };
    };

    const wrapInBlock = (node: any) => {
      if (node.type === 'BlockStatement') return node;
      return { type: 'BlockStatement', body: [node], loc: node.loc };
    };

    const instrumentedAst = estraverse.replace(ast as any, {
      leave: (node: any) => {
        // 1. Handle Blocks (Program or BlockStatement)
        if (node.type === 'BlockStatement' || node.type === 'Program') {
          const newBody: any[] = [];
          for (const stmt of node.body) {
            newBody.push(stmt);
            
            // Trace after these
            if (stmt.type === 'VariableDeclaration' || 
                (stmt.type === 'ExpressionStatement' && (stmt.expression.type === 'AssignmentExpression' || stmt.expression.type === 'UpdateExpression'))) {
              newBody.push(createTraceCall(stmt.loc.start.line, stmt.type));
            }
          }
          return { ...node, body: newBody };
        }

        // 2. Handle Loops - ensure body is a block and inject trace at start
        if (node.type === 'ForStatement' || node.type === 'WhileStatement' || node.type === 'DoWhileStatement') {
          const body = wrapInBlock(node.body);
          body.body.unshift(createTraceCall(node.loc.start.line, 'loop-iteration'));
          return { ...node, body };
        }

        // 3. Handle IfStatement - ensure consequent/alternate are blocks
        if (node.type === 'IfStatement') {
          const consequent = wrapInBlock(node.consequent);
          consequent.body.unshift(createTraceCall(node.loc.start.line, 'if-consequent'));
          
          let alternate = node.alternate;
          if (alternate) {
            alternate = wrapInBlock(alternate);
            alternate.body.unshift(createTraceCall(node.loc.start.line, 'if-alternate'));
          }
          
          return { ...node, consequent, alternate };
        }

        return node;
      }
    });

    return generate(instrumentedAst);
  }
}
