var path = require('path');
var nodeExternals = require('webpack-node-externals');
const { DefinePlugin } = require('webpack');
require('dotenv').config();

module.exports = {
  target: 'node',
  externals: [nodeExternals()],
  mode: 'development',
  entry: './server.js',
  output: {
    path: path.resolve(__dirname, 'public'),
    filename: 'emerture.js',
  },

  module: {
    rules: [
      {
        exclude: /node_modules/,
      },
    ],
  },
  plugins: [
    new DefinePlugin({
      'process.env.DB_HOST': JSON.stringify(process.env.DB_HOST),
      'process.env.DB_USER': JSON.stringify(process.env.DB_USER),
      'process.env.DB_PASS': JSON.stringify(process.env.DB_PASS),
      'process.env.DB_NAME': JSON.stringify(process.env.DB_NAME),
      'process.env.DB_PORT': JSON.stringify(process.env.DB_PORT),
      'process.env.JWT_SECRET': JSON.stringify(process.env.JWT_SECRET),
    }),
  ],
};
