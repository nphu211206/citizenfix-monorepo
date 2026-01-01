/******************************************************************************
 * CitizenFix Database Migration Runner
 * 
 * This script handles database migrations for the CitizenFix platform.
 * It reads SQL files from the migrations directory and executes them in order.
 * 
 * Features:
 *   - Tracks executed migrations in __migrations table
 *   - Supports checksum verification
 *   - Provides status, rollback commands
 *   - Connection pooling with retry logic
 *   - Colorful console output
 * 
 * Usage:
 *   npm run migrate              # Run pending migrations
 *   npm run migrate:status       # Show migration status
 *   npm run migrate:rollback     # Rollback last migration (if supported)
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import * as sql from 'mssql';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv';

// Load environment variables from root .env if exists
const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
} else {
    // Try local .env
    dotenv.config();
}

// =============================================================================
// CONFIGURATION
// =============================================================================

interface MigrationConfig {
    server: string;
    port: number;
    user: string;
    password: string;
    database: string;
    options: {
        encrypt: boolean;
        trustServerCertificate: boolean;
        enableArithAbort: boolean;
        connectTimeout: number;
        requestTimeout: number;
    };
    pool: {
        min: number;
        max: number;
        idleTimeoutMillis: number;
    };
}

const config: MigrationConfig = {
    server: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'Nphu211206@',
    database: process.env.DB_NAME || 'master', // Connect to master first for DB creation
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
        enableArithAbort: true,
        connectTimeout: 30000,
        requestTimeout: 120000, // 2 minutes for long migrations
    },
    pool: {
        min: 1,
        max: 5,
        idleTimeoutMillis: 30000,
    },
};

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const TARGET_DATABASE = process.env.DB_NAME || 'citizenfix';

// =============================================================================
// CONSOLE COLORS
// =============================================================================

const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',

    // Foreground
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',

    // Background
    bgGreen: '\x1b[42m',
    bgRed: '\x1b[41m',
    bgYellow: '\x1b[43m',
};

function log(message: string, color: string = colors.white): void {
    console.log(`${color}${message}${colors.reset}`);
}

function logSuccess(message: string): void {
    log(`✅ ${message}`, colors.green);
}

function logError(message: string): void {
    log(`❌ ${message}`, colors.red);
}

function logWarning(message: string): void {
    log(`⚠️  ${message}`, colors.yellow);
}

function logInfo(message: string): void {
    log(`ℹ️  ${message}`, colors.cyan);
}

function logHeader(message: string): void {
    console.log();
    log('═'.repeat(60), colors.magenta);
    log(`  ${message}`, colors.bright + colors.magenta);
    log('═'.repeat(60), colors.magenta);
    console.log();
}

// =============================================================================
// MIGRATION INTERFACE
// =============================================================================

interface Migration {
    id?: number;
    name: string;
    filePath: string;
    checksum: string;
    executed: boolean;
    executedAt?: Date;
    executionTime?: number;
}

// =============================================================================
// DATABASE UTILITIES
// =============================================================================

async function waitForDatabase(pool: sql.ConnectionPool, maxRetries = 10): Promise<boolean> {
    for (let i = 0; i < maxRetries; i++) {
        try {
            await pool.request().query('SELECT 1');
            return true;
        } catch (error) {
            logWarning(`Database not ready, retrying... (${i + 1}/${maxRetries})`);
            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }
    return false;
}

async function ensureDatabaseExists(pool: sql.ConnectionPool): Promise<void> {
    logInfo(`Checking if database '${TARGET_DATABASE}' exists...`);

    const result = await pool.request()
        .input('dbName', sql.NVarChar, TARGET_DATABASE)
        .query(`
      SELECT name FROM sys.databases WHERE name = @dbName
    `);

    if (result.recordset.length === 0) {
        logInfo(`Creating database '${TARGET_DATABASE}'...`);
        await pool.request().query(`CREATE DATABASE [${TARGET_DATABASE}]`);
        logSuccess(`Database '${TARGET_DATABASE}' created!`);

        // Wait for database to be ready
        await new Promise(resolve => setTimeout(resolve, 2000));
    } else {
        logInfo(`Database '${TARGET_DATABASE}' already exists.`);
    }
}

async function switchToTargetDatabase(pool: sql.ConnectionPool): Promise<sql.ConnectionPool> {
    // Close current connection and reconnect to target database
    await pool.close();

    const targetConfig = {
        ...config,
        database: TARGET_DATABASE,
    };

    const newPool = await sql.connect(targetConfig);
    return newPool;
}

// =============================================================================
// MIGRATION FUNCTIONS
// =============================================================================

function calculateChecksum(content: string): string {
    return crypto.createHash('md5').update(content).digest('hex');
}

function getMigrationFiles(): string[] {
    if (!fs.existsSync(MIGRATIONS_DIR)) {
        fs.mkdirSync(MIGRATIONS_DIR, { recursive: true });
        return [];
    }

    return fs.readdirSync(MIGRATIONS_DIR)
        .filter(file => file.endsWith('.sql'))
        .sort(); // Sort alphabetically to ensure order
}

async function getExecutedMigrations(pool: sql.ConnectionPool): Promise<Map<string, Migration>> {
    const migrations = new Map<string, Migration>();

    try {
        // Check if __migrations table exists
        const tableCheck = await pool.request().query(`
      SELECT * FROM sys.tables WHERE name = '__migrations'
    `);

        if (tableCheck.recordset.length === 0) {
            return migrations; // Table doesn't exist yet
        }

        const result = await pool.request().query(`
      SELECT id, migration_name, executed_at, checksum, execution_time
      FROM __migrations
      ORDER BY id
    `);

        for (const row of result.recordset) {
            migrations.set(row.migration_name, {
                id: row.id,
                name: row.migration_name,
                filePath: '',
                checksum: row.checksum,
                executed: true,
                executedAt: row.executed_at,
                executionTime: row.execution_time,
            });
        }
    } catch (error) {
        // Table doesn't exist, return empty map
    }

    return migrations;
}

async function runMigration(
    pool: sql.ConnectionPool,
    migration: Migration
): Promise<void> {
    const startTime = Date.now();

    logInfo(`Running migration: ${colors.bright}${migration.name}${colors.reset}`);

    const content = fs.readFileSync(migration.filePath, 'utf-8');

    // Split by GO statements and execute each batch
    const batches = content.split(/^\s*GO\s*$/gmi).filter(batch => batch.trim());

    for (let i = 0; i < batches.length; i++) {
        const batch = batches[i]?.trim() ?? '';
        if (batch) {
            try {
                await pool.request().query(batch);
            } catch (error: any) {
                logError(`Error in batch ${i + 1} of ${migration.name}:`);
                logError(error.message);
                throw error;
            }
        }
    }

    const executionTime = Date.now() - startTime;

    // Record successful migration (skip if it's already recorded by the migration itself)
    try {
        const existing = await pool.request()
            .input('name', sql.NVarChar, migration.name)
            .query(`SELECT * FROM __migrations WHERE migration_name = @name`);

        if (existing.recordset.length === 0) {
            await pool.request()
                .input('name', sql.NVarChar, migration.name)
                .input('checksum', sql.NVarChar, migration.checksum)
                .input('executionTime', sql.Int, executionTime)
                .query(`
          INSERT INTO __migrations (migration_name, checksum, execution_time)
          VALUES (@name, @checksum, @executionTime)
        `);
        }
    } catch (error) {
        // __migrations table might not exist for the very first migration
        // The first migration should create this table
    }

    logSuccess(`Completed ${migration.name} in ${executionTime}ms`);
}

async function showStatus(pool: sql.ConnectionPool): Promise<void> {
    logHeader('Migration Status');

    const files = getMigrationFiles();
    const executed = await getExecutedMigrations(pool);

    if (files.length === 0) {
        logWarning('No migration files found.');
        return;
    }

    console.log();
    log(`${'Migration'.padEnd(40)} ${'Status'.padEnd(12)} ${'Executed At'.padEnd(25)} Duration`, colors.bright);
    log('-'.repeat(90), colors.dim);

    for (const file of files) {
        const name = path.parse(file).name;
        const migration = executed.get(name);

        if (migration?.executed) {
            const date = migration.executedAt
                ? new Date(migration.executedAt).toLocaleString()
                : 'Unknown';
            const time = migration.executionTime
                ? `${migration.executionTime}ms`
                : '-';

            log(
                `${name.padEnd(40)} ${colors.green}${'✅ Applied'.padEnd(12)}${colors.reset} ${date.padEnd(25)} ${time}`,
                colors.reset
            );
        } else {
            log(
                `${name.padEnd(40)} ${colors.yellow}${'⏳ Pending'.padEnd(12)}${colors.reset} ${''.padEnd(25)} -`,
                colors.reset
            );
        }
    }

    console.log();

    const pending = files.filter(f => !executed.has(path.parse(f).name));
    if (pending.length > 0) {
        logInfo(`${pending.length} pending migration(s) to run.`);
    } else {
        logSuccess('All migrations are up to date!');
    }
}

// =============================================================================
// MAIN EXECUTION
// =============================================================================

async function main(): Promise<void> {
    const args = process.argv.slice(2);
    const showStatusOnly = args.includes('--status');
    const rollback = args.includes('--rollback');

    logHeader('CitizenFix Database Migration Runner');

    logInfo(`Connecting to SQL Server at ${config.server}:${config.port}...`);

    let pool: sql.ConnectionPool;

    try {
        // Connect to master database first
        pool = await sql.connect(config);
        logSuccess('Connected to SQL Server!');

        // Wait for database to be fully ready
        const ready = await waitForDatabase(pool);
        if (!ready) {
            throw new Error('Database did not become ready in time');
        }

        // Ensure target database exists
        await ensureDatabaseExists(pool);

        // Switch to target database
        pool = await switchToTargetDatabase(pool);
        logSuccess(`Connected to database '${TARGET_DATABASE}'`);

        if (showStatusOnly) {
            await showStatus(pool);
            await pool.close();
            return;
        }

        if (rollback) {
            logWarning('Rollback not yet implemented. Please manually revert changes.');
            await pool.close();
            return;
        }

        // Get migration files and executed migrations
        const files = getMigrationFiles();
        const executed = await getExecutedMigrations(pool);

        if (files.length === 0) {
            logWarning('No migration files found in: ' + MIGRATIONS_DIR);
            await pool.close();
            return;
        }

        logInfo(`Found ${files.length} migration file(s)`);

        // Find pending migrations
        const pending: Migration[] = [];

        for (const file of files) {
            const name = path.parse(file).name;
            const filePath = path.join(MIGRATIONS_DIR, file);
            const content = fs.readFileSync(filePath, 'utf-8');
            const checksum = calculateChecksum(content);

            const existingMigration = executed.get(name);

            if (!existingMigration) {
                pending.push({
                    name,
                    filePath,
                    checksum,
                    executed: false,
                });
            } else if (existingMigration.checksum !== checksum) {
                logWarning(`Migration ${name} has been modified since last execution!`);
                logWarning(`Expected: ${existingMigration.checksum}`);
                logWarning(`Current:  ${checksum}`);
            }
        }

        if (pending.length === 0) {
            logSuccess('No pending migrations. Database is up to date!');
            await pool.close();
            return;
        }

        logInfo(`Running ${pending.length} pending migration(s)...`);
        console.log();

        // Run pending migrations in order
        for (const migration of pending) {
            await runMigration(pool, migration);
        }

        console.log();
        logHeader('Migration Complete!');
        logSuccess(`Successfully executed ${pending.length} migration(s)`);

        await pool.close();

    } catch (error: any) {
        logError('Migration failed!');
        logError(error.message);

        if (error.code === 'ESOCKET' || error.code === 'ECONNREFUSED') {
            logWarning('');
            logWarning('Cannot connect to SQL Server. Please ensure:');
            logWarning('  1. Docker container is running: docker ps');
            logWarning('  2. SQL Server is accepting connections on port 1433');
            logWarning('  3. Environment variables are correctly set');
            logWarning('');
            logWarning('Try running: npm run db:up');
        }

        process.exit(1);
    }
}

// Run the migration
main().catch(console.error);
