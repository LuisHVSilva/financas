import tseslint from 'typescript-eslint';
export default [
    { ignores: ['**/dist/**', '**/node_modules/**'] },
    {
        files: ['**/*.ts', '**/*.tsx'],
        languageOptions: { parser: tseslint.parser },
        plugins: { '@typescript-eslint': tseslint.plugin },
        rules: {
            curly: ['error', 'all'],
            '@typescript-eslint/no-explicit-any': 'error'
        }
    }
];
