// Allure 3 report configuration (used by: npm run allure:generate)
// singleFile -> the whole report is ONE index.html that opens offline
//               (easy to zip and submit)
import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Adactin Hotel App + Restful-Booker API - Automation Report',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        singleFile: true,
        reportLanguage: 'en',
        groupBy: ['parentSuite', 'suite', 'subSuite'],
      },
    },
  },
});
