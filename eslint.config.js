const { defineConfig } = require('eslint/config')
const expo = require('eslint-config-expo/flat')

module.exports = defineConfig([expo, { ignores: ['dist/*', 'android/*', 'ios/*'] }, {
  rules: {
    // Advice for React Compiler, which this app does not use.
    'react-hooks/purity': 'off', 'react-hooks/refs': 'off', 'react-hooks/set-state-in-effect': 'off',
    // Misreads enums re-exported by expo-notifications; TypeScript checks these.
    'import/namespace': 'off',
  },
}])
