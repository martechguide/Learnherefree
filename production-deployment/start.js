#!/usr/bin/env node

// Production startup script for CloudPanel Node.js deployment
import { spawn } from 'child_process';
import { existsSync } from 'fs';

console.log('Starting Educational Platform Production Server...');
console.log('Environment:', process.env.NODE_ENV || 'production');
console.log('Port:', process.env.PORT || 5000);

// Check if required files exist
if (!existsSync('./index.js')) {
    console.error('Error: index.js not found. Make sure the application is properly built.');
    process.exit(1);
}

// Set production environment
process.env.NODE_ENV = 'production';

// Start the Node.js application
const server = spawn('node', ['index.js'], {
    stdio: 'inherit',
    env: process.env
});

server.on('close', (code) => {
    console.log(`Educational platform process exited with code ${code}`);
});

server.on('error', (err) => {
    console.error('Failed to start educational platform:', err);
});