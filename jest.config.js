module.exports = {
  preset: 'jest-expo', setupFiles: ['./jest.setup.js'], testMatch: ['**/__tests__/**/*.test.ts?(x)'], moduleNameMapper: { '^lucide-react-native/icons/(.*)$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js', '^@/(.*)$': '<rootDir>/src/$1' },
  transformIgnorePatterns: ['node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|lucide-react-native|react-native-.*|@tanstack/.*)/?)'],
}
