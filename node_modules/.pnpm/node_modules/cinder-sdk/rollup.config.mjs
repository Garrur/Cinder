import typescript from '@rollup/plugin-typescript';
import { terser } from 'rollup-plugin-terser';
import dts from 'rollup-plugin-dts';

const input = 'src/index.ts';

export default [
  {
    input,
    output: [
      {
        file: 'dist/cinder-sdk.cjs.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'dist/cinder-sdk.esm.js',
        format: 'esm',
        sourcemap: true,
      },
      {
        file: 'dist/cinder-sdk.iife.js',
        format: 'iife',
        name: 'CinderSDK',
        sourcemap: true,
      },
    ],
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
      terser({
        compress: { passes: 2 },
        mangle: { toplevel: true },
      }),
    ],
  },
  {
    input,
    output: { file: 'dist/index.d.ts', format: 'esm' },
    plugins: [dts()],
  },
];
