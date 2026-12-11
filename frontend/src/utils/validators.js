export function validateJsFunction(code, variable) {
    const trimmed = code?.trim() || '';

    const headerRegex = /^(async\s+)?function\s+\w+\s*\\([^)]*\\)\s*\{[\s\S]*\}$/;
    if (!headerRegex.test(trimmed)) {
        throw new SyntaxError(`La variable ${variable} debe ser una función JavaScript con formato: function nombre(params) {...}`);
    }

    try {
        new Function(trimmed);
    } catch (err) {
        throw new SyntaxError(`Error de sintaxis en ${variable}: ${err.message}`, { cause: err });
    }
} 