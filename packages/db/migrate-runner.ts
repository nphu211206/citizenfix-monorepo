/******************************************************************************
 * CitizenFix Database Migration Runner (Fixed)
 *****************************************************************************/

import * as sql from 'mssql';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv'; // Import dotenv properly

// Load environment variables
const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
    require('dotenv').config({ path: envPath });
} else {
    require('dotenv').config();
}

// Configuration
const TARGET_DATABASE = process.env.DB_NAME || 'citizenfix';

const config = {
    server: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '14330', 10),
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'YourStrong!Passw0rd',
    database: 'master', // Start with master
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
        enableArithAbort: true,
        connectTimeout: 30000,
        requestTimeout: 120000,
    },
    pool: {
        min: 1,
        max: 5,
        idleTimeoutMillis: 30000,
    },
};

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

// Console Colors
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
};

function log(msg: string, color: string = colors.reset) {
    console.log(`${color}${msg}${colors.reset}`);
}

function logSuccess(msg: string) { log(`✅ ${msg}`, colors.green); }
function logError(msg: string) { log(`❌ ${msg}`, colors.red); }
function logWarning(msg: string) { log(`⚠️  ${msg}`, colors.yellow); }
function logInfo(msg: string) { log(`ℹ️  ${msg}`, colors.cyan); }

// Migration Interface
interface Migration {
    id?: number;
    name: string;
    filePath: string;
    checksum: string;
    executed: boolean;
}

// Main Execution
export async function migrate() {
    log('============================================================', colors.bright);
    log('  CitizenFix Database Migration Runner', colors.bright);
    log('============================================================', colors.bright);

    let pool: sql.ConnectionPool | null = null;

    try {
        logInfo(`Connecting to master at ${config.server}:${config.port}...`);
        pool = await new sql.ConnectionPool(config as any).connect();
        logSuccess('Connected to SQL Server (master)!');

        // Check/Create Database
        logInfo(`Checking database '${TARGET_DATABASE}'...`);
        const dbCheck = await pool.request().query(`SELECT name FROM sys.databases WHERE name = '${TARGET_DATABASE}'`);

        if (dbCheck.recordset.length === 0) {
            logInfo(`Creating database '${TARGET_DATABASE}'...`);
            await pool.request().query(`CREATE DATABASE [${TARGET_DATABASE}]`);
            logSuccess(`Database created!`);
            // Wait for DB to be ready
            await new Promise(r => setTimeout(r, 2000));
        } else {
            logInfo(`Database already exists.`);
        }

        // Switch to Target DB
        await pool.close();
        logInfo(`Switching to '${TARGET_DATABASE}'...`);

        const targetConfig = { ...config, database: TARGET_DATABASE };
        pool = await new sql.ConnectionPool(targetConfig as any).connect();
        logSuccess(`Connected to '${TARGET_DATABASE}'!`);

        // Check Migrations Table
        const tableCheck = await pool.request().query("SELECT * FROM sys.tables WHERE name = '__migrations'");
        if (tableCheck.recordset.length === 0) {
            logInfo('Creating __migrations table...');
            await pool.request().query(`
                CREATE TABLE __migrations (
                    id INT IDENTITY(1,1) PRIMARY KEY,
                    migration_name NVARCHAR(255) NOT NULL UNIQUE,
                    checksum NVARCHAR(32) NOT NULL,
                    execution_time INT NOT NULL,
                    executed_at DATETIME DEFAULT GETDATE()
                )
            `);
            logSuccess('__migrations table created.');
        }

        // Load Executed Migrations
        const executedRows = await pool.request().query('SELECT migration_name, checksum FROM __migrations');
        const executedMap = new Map<string, string>();
        executedRows.recordset.forEach((row: any) => executedMap.set(row.migration_name, row.checksum));

        // Get File Migrations
        if (!fs.existsSync(MIGRATIONS_DIR)) fs.mkdirSync(MIGRATIONS_DIR, { recursive: true });
        const files = fs.readdirSync(MIGRATIONS_DIR).filter(f => f.endsWith('.sql')).sort();

        logInfo(`Found ${files.length} migration files.`);

        let pendingCount = 0;

        for (const file of files) {
            const name = path.parse(file).name;
            const filePath = path.join(MIGRATIONS_DIR, file);
            const content = fs.readFileSync(filePath, 'utf-8');
            const checksum = crypto.createHash('md5').update(content).digest('hex');

            if (executedMap.has(name)) {
                if (executedMap.get(name) !== checksum) {
                    logWarning(`Hash mismatch for ${name}! File changed since execution.`);
                }
                continue;
            }

            pendingCount++;
            logInfo(`Running ${name}...`);
            const start = Date.now();

            // Run Batches
            const batches = content.split(/^\s*GO\s*$/gmi).filter(b => b.trim());
            for (const batch of batches) {
                if (batch.trim()) await pool.request().query(batch);
            }

            const duration = Date.now() - start;

            // Record Execution using safe parameters
            const req = pool.request();
            req.input('name', sql.NVarChar, name);
            req.input('checksum', sql.NVarChar, checksum);
            req.input('duration', sql.Int, duration);
            await req.query('INSERT INTO __migrations (migration_name, checksum, execution_time) VALUES (@name, @checksum, @duration)');

            logSuccess(`Executed ${name} in ${duration}ms`);
        }

        if (pendingCount === 0) {
            logSuccess('Database is up to date.');
        } else {
            logSuccess(`All ${pendingCount} migrations executed successfully.`);
        }

    } catch (err: any) {
        logError('Migration Failed!');
        console.error(err);
        process.exit(1);
    } finally {
        if (pool) await pool.close();
    }
}

// Auto-run if script
if (require.main === module) {
    migrate().catch(err => {
        console.error(err);
        process.exit(1);
    });
}
