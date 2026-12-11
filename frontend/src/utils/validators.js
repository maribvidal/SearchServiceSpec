export function validateJsFunction(code, field) {
    const trimmed = code?.trim() || '';

    const headerRegex = /^(async\s+)?function\s+\w+\s*\([^)]*\)\s*\{[\s\S]*\};?$/;
    if (!headerRegex.test(trimmed)) {
        throw new SyntaxError(`El campo ${field} debe ser una función JavaScript con formato: function nombre(params) {...}`);
    }

    try {
        new Function(trimmed);
    } catch (err) {
        throw new SyntaxError(`Error de sintaxis en ${field}: ${err.message}`, { cause: err });
    }
} 