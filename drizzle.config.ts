import { defineConfig } from 'drizzle-kit';

/** `npx drizzle-kit generate` writes the migrations of the device's database to `drizzle/`, bundled for Expo. */
export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: './src/infrastructure/persistence/schema.ts',
  out: './drizzle',
});
