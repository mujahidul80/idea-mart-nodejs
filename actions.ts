'use server';

import { z } from 'zod';
import { promises as fs } from 'fs';
import path from 'path';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import util from 'util';
import bcrypt from 'bcryptjs';

const execAsync = util.promisify(exec);

async function testConnection(connectionString: string) {
  console.log(`Testing connection to: ${connectionString}`);
  
  // নতুন কানেকশন স্ট্রিং দিয়ে টেম্পোরারি PrismaClient তৈরি
  const prisma = new PrismaClient({ datasources: { db: { url: connectionString } } });
  
  try {
    // ডাটাবেসে কানেক্ট করার চেষ্টা করবে
    await prisma.$connect();
  } catch (error) {
    throw new Error("Database connection failed. Please check your credentials.");
  } finally {
    await prisma.$disconnect();
  }
  return true;
}

async function runMigrations(connectionString: string) {
    console.log("Running migrations...");
    try {
        // Prisma-এর db push কমান্ডটি সার্ভারে রান করবে যা ডাটাবেস টেবিলগুলো তৈরি করবে
        await execAsync('npx prisma db push --accept-data-loss', {
            env: {
                ...process.env,
                DATABASE_URL: connectionString
            }
        });
    } catch (error) {
        console.error("Migration failed:", error);
        throw new Error("Failed to create database tables. Ensure npx and prisma are available.");
    }
}

async function createAdminUser(connectionString: string, email: string, pass: string) {
    console.log(`Creating admin user ${email}...`);
    const prisma = new PrismaClient({ datasources: { db: { url: connectionString } } });
    try {
        const hashedPassword = await bcrypt.hash(pass, 10);
        await prisma.user.create({ data: { email, password: hashedPassword, role: 'ADMIN' } });
        console.log("Admin user insertion triggered.");
    } finally {
        await prisma.$disconnect();
    }
}

const configPath = path.resolve(process.cwd(), 'installer.config.json');

const FormSchema = z.object({
  dbHost: z.string().min(1, 'Host is required'),
  dbPort: z.coerce.number().min(1, 'Port is required'),
  dbUser: z.string().min(1, 'User is required'),
  dbPassword: z.string().optional(),
  dbName: z.string().min(1, 'Database name is required'),
  adminEmail: z.string().email('Invalid email address'),
  adminPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

export type InstallState = {
  errors?: { [key: string]: string[] | undefined };
  message?: string | null;
  success?: boolean;
} | null;

export async function handleInstall(prevState: InstallState, formData: FormData): Promise<InstallState> {
  try {
    const fileContent = await fs.readFile(configPath, 'utf-8');
    if (JSON.parse(fileContent).isInstalled) {
        return { message: 'Application is already installed.', success: false };
    }
  } catch (error) { /* ফাইল না থাকলে সমস্যা নেই, এগিয়ে যান */ }

  const validatedFields = FormSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid form data. Please check the fields.',
      success: false,
    };
  }

  const { dbHost, dbPort, dbUser, dbPassword, dbName, adminEmail, adminPassword } = validatedFields.data;
  
  // আপনার ডাটাবেস অনুযায়ী কানেকশন স্ট্রিং পরিবর্তন করুন (যেমন: postgresql://, mongodb://)
  const databaseUrl = `mysql://${dbUser}:${dbPassword || ''}@${dbHost}:${dbPort}/${dbName}`;

  try {
    await testConnection(databaseUrl);
  } catch (error) {
    return { message: 'Could not connect to the database. Please check your credentials.', success: false };
  }

  try {
    const newConfig = { databaseUrl, isInstalled: true };
    await fs.writeFile(configPath, JSON.stringify(newConfig, null, 2));
    
    // ১. .env ফাইলে DATABASE_URL আপডেট করা 
    const envPath = path.resolve(process.cwd(), '.env');
    try {
      let envContent = await fs.readFile(envPath, 'utf-8');
      envContent = envContent.replace(/^DATABASE_URL=.*$/gm, ''); // আগে কোনো URL থাকলে মুছে ফেলবে
      await fs.writeFile(envPath, envContent + `\nDATABASE_URL="${databaseUrl}"\n`);
    } catch (err) {
      await fs.writeFile(envPath, `DATABASE_URL="${databaseUrl}"\n`);
    }
    
    // ২. বর্তমান চলমান সার্ভারের মেমোরিতে URL আপডেট করে দেওয়া (যাতে রিস্টার্ট ছাড়া কাজ করে)
    process.env.DATABASE_URL = databaseUrl;
    
    await runMigrations(databaseUrl);
    await createAdminUser(databaseUrl, adminEmail, adminPassword);

    // ইন্সটল সম্পন্ন হলে ব্রাউজারের কুকিতে স্ট্যাটাস সেভ করে রাখুন
    const cookieStore = await cookies();
    cookieStore.set('site_installed', 'true', { path: '/' });

  } catch (error: any) {
    console.error('Installation failed:', error);
    try { await fs.unlink(configPath); } catch (e) { /* ignore cleanup error */ }
    return { message: `An error occurred during setup: ${error.message}`, success: false };
  }

  // পাথ revalidate করে ক্যাশ ক্লিয়ার করুন
  revalidatePath('/', 'layout');
  
  // সফলভাবে ইন্সটল হলে হোম পেজে রিডাইরেক্ট করুন
  redirect('/');
}