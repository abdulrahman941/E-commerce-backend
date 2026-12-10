const path = require('path');

module.exports = {
  mode: 'production',
  target: 'node',
  entry: './src/main.ts',
  experiments: { outputModule: true },
  output: {
    path: path.resolve(__dirname, 'dist-bundle'),
    filename: 'main.mjs',
    library: { type: 'module' },
    chunkFormat: 'module',
  },
  resolve: {
    extensions: ['.ts', '.js'],
    extensionAlias: { '.js': ['.ts', '.js'] },
  },
  module: {
    rules: [{ test: /\.ts$/, loader: 'ts-loader', options: { transpileOnly: true } }],
  },
  optimization: { minimize: false },
  externals: {
    '@nestjs/microservices': 'commonjs @nestjs/microservices',
    '@nestjs/websockets/socket-module': 'commonjs @nestjs/websockets/socket-module',
    'class-validator': 'commonjs class-validator',
    'class-transformer': 'commonjs class-transformer',
  },
};