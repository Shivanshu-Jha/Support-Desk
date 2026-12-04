import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { Author } from '../models/Author'
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const MONGO_URI = process.env.MONGODB_URI;

async function seedDB() {
    try {
        await mongoose.connect(MONGO_URI!);
        console.log('Connected to MongoDB for seeding...');

        const filePath = path.join(process.cwd(), 'support_desk_sample_data.json');
        const rawData = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(rawData);

        await Author.deleteMany({});

        const hashedDefaultPassword = await bcrypt.hash('password123', 10);

        const authorsWithAuth = data.authors.map((author: any) => ({
            ...author,
            password: hashedDefaultPassword,
        }));

        await Author.insertMany(authorsWithAuth);
        console.log(`Successfully seeded ${authorsWithAuth.length} authors into MongoDB!`);

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seedDB();