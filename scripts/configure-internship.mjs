import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import { createInterface } from 'node:readline/promises';
import { MongoClient } from 'mongodb';
import { chmod, open, stat } from 'node:fs/promises';

const scrypt = promisify(scryptCallback);
const target = new URL('../.env.local', import.meta.url);
const terminal = createInterface({ input: process.stdin, output: process.stdout });
const secret = async label => {
  process.stdout.write(`${label}: `);
  const write = terminal._writeToOutput;
  terminal._writeToOutput = () => {};
  try { return await terminal.question(''); }
  finally { terminal._writeToOutput = write; process.stdout.write('\n'); }
};

let client;
try {
  const existing = await stat(target).then(() => true, () => false);
  if (existing) throw new Error('A .env.local already exists. Keep it and add/update the internship settings manually; this script will not overwrite it.');

  const email = (await terminal.question('Standalone internship admin email: ')).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid admin email.');
  const password = await secret('New admin password (12+ characters; do not reuse a chat password)');
  if (password.length < 12) throw new Error('Choose an admin password with at least 12 characters.');
  const uri = await secret('MongoDB Atlas URI (replace <db_password>; special password characters must be URL-encoded)');
  if (!/^mongodb(?:\+srv)?:\/\//.test(uri) || /[<>\s]/.test(uri)) throw new Error('Enter a complete MongoDB URI without placeholder brackets or spaces.');

  process.stdout.write('Checking the dedicated internship database…\n');
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 2 });
  await client.connect();
  const db = client.db('oriviancampus_internship');
  await db.command({ ping: 1 });
  const applications = db.collection('internship_applications');
  await Promise.all([
    applications.createIndex({ referenceId: 1 }, { unique: true }),
    applications.createIndex({ intakeKey: 1 }, { unique: true }),
    applications.createIndex({ createdAt: -1 }),
    applications.createIndex({ status: 1 }),
  ]);
  const salt = randomBytes(16).toString('hex');
  const digest = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const sessionSecret = randomBytes(48).toString('base64url');
  const values = {
    INTERNSHIP_MONGODB_URI_B64: Buffer.from(uri, 'utf8').toString('base64'),
    INTERNSHIP_ADMIN_EMAIL: email,
    INTERNSHIP_ADMIN_PASSWORD_HASH: `scrypt:${salt}:${Buffer.from(digest).toString('hex')}`,
    INTERNSHIP_SESSION_SECRET: sessionSecret,
  };
  const contents = `${Object.entries(values).map(([key, value]) => `${key}=${value}`).join('\n')}\n`;
  const file = await open(target, 'wx', 0o600);
  try { await file.writeFile(contents, 'utf8'); await file.chmod(0o600); }
  finally { await file.close(); }
  await chmod(target, 0o600);
  process.stdout.write('\nMongoDB connection verified. Private local settings saved to .env.local (permissions 600). No credentials were printed.\nRestart the Orivian Campus app on port 4183 to load them.\n');
} catch (error) {
  process.stderr.write(`${error?.message?.startsWith('A .env.local') || error?.message?.startsWith('Enter ') || error?.message?.startsWith('Choose ') ? error.message : 'Could not verify MongoDB access or save local settings. Check the exact database user password, Atlas network access, and database permissions; credentials were not printed.'}\n`);
  process.exitCode = 1;
} finally {
  await client?.close().catch(() => {});
  terminal.close();
}
