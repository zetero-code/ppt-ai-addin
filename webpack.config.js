const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = (env, argv) => {
  const isDev = argv.mode === 'development';

  return {
    entry: './src/index.tsx',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle.[contenthash].js',
      clean: true,
    },
    resolve: {
      extensions: ['.ts', '.tsx', '.js', '.jsx'],
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader'],
        },
        {
          test: /\.(png|jpg|gif|svg)$/,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: './public/index.html',
        inject: true,
      }),
      new CopyWebpackPlugin({
        patterns: [
          { from: 'manifest.xml', to: '.' },
          { from: 'assets', to: 'assets', globOptions: { ignore: ['**/*.pptx'] }, noErrorOnMissing: true },
        ],
      }),
    ],
    devServer: {
      static: './dist',
      server: 'https',
      port: 3000,
      hot: false,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    },
  };
};
