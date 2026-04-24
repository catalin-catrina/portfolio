import type { Config } from 'jest';
import { createCjsPreset } from 'jest-preset-angular/presets';

export default {
  ...createCjsPreset(),
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  verbose: false,
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './reports/jest',
        filename: 'index.html',
        expand: true,
        openReport: true,
        pageTitle: 'Unit Tests',
      },
    ],
  ],
} satisfies Config;
