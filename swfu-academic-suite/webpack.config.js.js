const path = require('path');

module.exports = {
  entry: './src/index.ts',
  target: 'node',
  mode: 'production',
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/
      }
    ]
  },
  resolve: {
    extensions: ['.ts', '.js']
  },
  output: {
    filename: 'swfu-academic-suite.js',
    path: path.resolve(__dirname, 'build/addon/chrome/content'),
    library: {
      type: 'commonjs2'
    }
  },
  externals: {
    'zotero-plugin-toolkit': 'commonjs2 zotero-plugin-toolkit'
  }
};