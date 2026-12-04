import { promises as fs } from 'fs';
import path from 'path';
import { cache } from 'react';

export interface AppConfig {
  databaseUrl: string;
  isInstalled: boolean;
}

const configPath = path.resolve(process.cwd(), 'installer.config.json');

// React-এর cache ব্যবহার করে প্রতি রিকোয়েস্টে শুধু একবার ফাইলটি পড়া হবে
export const getConfig = cache(async (): Promise<AppConfig | null> => {
  try {
    const fileContent = await fs.readFile(configPath, 'utf-8');
    const config = JSON.parse(fileContent) as AppConfig;
    return config.isInstalled ? config : null;
  } catch (error) {
    // যদি ফাইলটি না পাওয়া যায়, তার মানে অ্যাপ্লিকেশনটি এখনও ইন্সটল করা হয়নি
    return null;
  }
});