/******************************************************************************
 * CitizenFix Backend - Database Connection Pool
 * 
 * Manages MSSQL connection pool with:
 *   - Connection pooling for performance
 *   - Automatic reconnection
 *   - Health check functionality
 *   - Query helpers with error handling
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import * as sql from 'mssql';
import { logger } from '../utils/logger';

// =============================================================================
// CONFIGURATION
// =============================================================================

const config: sql.config = {
    server: 'localhost',
    port: 14330, // Hardcoded to match Docker
    user: 'sa',
    password: 'YourStrong!Passw0rd',
    database: 'citizenfix',
    options: {
        encrypt: false, // Localhost doesn't usually use SSL
        trustServerCertificate: true,
        enableArithAbort: true,
    },
    pool: {
        min: 2,
        max: 10,
        idleTimeoutMillis: 30000,
    },
    requestTimeout: 30000,
    connectionTimeout: 15000,
};

// =============================================================================
// CONNECTION POOL
// =============================================================================

let pool: sql.ConnectionPool | null = null;
let isConnecting = false;

/**
 * Get or create the database connection pool
 */
export async function getPool(): Promise<sql.ConnectionPool> {
    if (pool && pool.connected) {
        return pool;
    }

    if (isConnecting) {
        // Wait for existing connection attempt
        await new Promise((resolve) => setTimeout(resolve, 100));
        return getPool();
    }

    isConnecting = true;

    try {
        logger.info('Connecting to SQL Server...', {
            server: config.server,
            port: config.port,
            database: config.database,
        });

        pool = await sql.connect(config);

        pool.on('error', (err) => {
            logger.error('SQL Server connection error:', err);
            pool = null;
        });

        logger.info('✅ Connected to SQL Server successfully');
        isConnecting = false;
        return pool;
    } catch (error) {
        isConnecting = false;
        logger.error('Failed to connect to SQL Server:', error);
        throw error;
    }
}

/**
 * Close the database connection pool
 */
export async function closePool(): Promise<void> {
    if (pool) {
        try {
            await pool.close();
            pool = null;
            logger.info('Database connection pool closed');
        } catch (error) {
            logger.error('Error closing database pool:', error);
        }
    }
}

/**
 * Check database health
 */
export async function checkHealth(): Promise<{
    status: 'healthy' | 'unhealthy';
    latency?: number;
    error?: string;
}> {
    const startTime = Date.now();

    try {
        const dbPool = await getPool();
        await dbPool.request().query('SELECT 1 as health');

        return {
            status: 'healthy',
            latency: Date.now() - startTime,
        };
    } catch (error: any) {
        return {
            status: 'unhealthy',
            error: error.message,
        };
    }
}

// =============================================================================
// QUERY HELPERS
// =============================================================================

/**
 * Execute a SQL query with parameters
 */
export async function query<T = any>(
    sqlQuery: string,
    params?: Record<string, { type: any; value: any }>
): Promise<sql.IResult<T>> {
    const dbPool = await getPool();
    const request = dbPool.request();

    // Add parameters if provided
    if (params) {
        for (const [name, param] of Object.entries(params)) {
            request.input(name, param.type, param.value);
        }
    }

    try {
        return await request.query<T>(sqlQuery);
    } catch (error: any) {
        logger.error('Query execution error:', {
            query: sqlQuery.substring(0, 200),
            error: error.message,
        });
        throw error;
    }
}

/**
 * Execute a query and return single record
 */
export async function queryOne<T = any>(
    sqlQuery: string,
    params?: Record<string, { type: any; value: any }>
): Promise<T | null> {
    const result = await query<T>(sqlQuery, params);
    return result.recordset[0] || null;
}

/**
 * Execute a query and return all records
 */
export async function queryMany<T = any>(
    sqlQuery: string,
    params?: Record<string, { type: any; value: any }>
): Promise<T[]> {
    const result = await query<T>(sqlQuery, params);
    return result.recordset;
}

/**
 * Execute a stored procedure
 */
export async function executeProcedure<T = any>(
    procedureName: string,
    params?: Record<string, { type: any; value: any }>
): Promise<sql.IProcedureResult<T>> {
    const dbPool = await getPool();
    const request = dbPool.request();

    if (params) {
        for (const [name, param] of Object.entries(params)) {
            request.input(name, param.type, param.value);
        }
    }

    try {
        return await request.execute<T>(procedureName);
    } catch (error: any) {
        logger.error('Procedure execution error:', {
            procedure: procedureName,
            error: error.message,
        });
        throw error;
    }
}

/**
 * Begin a transaction
 */
export async function beginTransaction(): Promise<sql.Transaction> {
    const dbPool = await getPool();
    const transaction = new sql.Transaction(dbPool);
    await transaction.begin();
    return transaction;
}

/**
 * Create a request within a transaction
 */
export function transactionRequest(transaction: sql.Transaction): sql.Request {
    return new sql.Request(transaction);
}

// =============================================================================
// SIMPLE QUERY HELPERS (auto-infer types)
// =============================================================================

/**
 * Infer SQL type from JavaScript value
 */
function inferSqlType(value: any): any {
    if (value === null || value === undefined) {
        return sql.NVarChar;
    }
    if (typeof value === 'string') {
        return sql.NVarChar(Math.max(value.length * 2, 255));
    }
    if (typeof value === 'number') {
        return Number.isInteger(value) ? sql.Int : sql.Float;
    }
    if (typeof value === 'boolean') {
        return sql.Bit;
    }
    if (value instanceof Date) {
        return sql.DateTime2;
    }
    return sql.NVarChar;
}

/**
 * Execute a SQL query with auto-typed parameters
 * This is a convenience wrapper that infers SQL types from JavaScript values
 */
export async function queryRaw<T = any>(
    sqlQuery: string,
    params?: Record<string, any>
): Promise<sql.IResult<T>> {
    const dbPool = await getPool();
    const request = dbPool.request();

    if (params) {
        for (const [name, value] of Object.entries(params)) {
            const sqlType = inferSqlType(value);
            request.input(name, sqlType, value);
        }
    }

    try {
        return await request.query<T>(sqlQuery);
    } catch (error: any) {
        logger.error('Query execution error:', {
            query: sqlQuery.substring(0, 200),
            error: error.message,
        });
        throw error;
    }
}

/**
 * Execute a query and return single record (auto-typed params)
 */
export async function queryOneRaw<T = any>(
    sqlQuery: string,
    params?: Record<string, any>
): Promise<T | null> {
    const result = await queryRaw<T>(sqlQuery, params);
    return result.recordset[0] || null;
}

/**
 * Execute a query and return all records (auto-typed params)
 */
export async function queryManyRaw<T = any>(
    sqlQuery: string,
    params?: Record<string, any>
): Promise<T[]> {
    const result = await queryRaw<T>(sqlQuery, params);
    return result.recordset;
}

// =============================================================================
// SQL TYPE HELPERS (for convenience)
// =============================================================================

export const SqlTypes = {
    Int: sql.Int,
    BigInt: sql.BigInt,
    NVarChar: sql.NVarChar,
    VarChar: sql.VarChar,
    DateTime: sql.DateTime,
    DateTime2: sql.DateTime2,
    Bit: sql.Bit,
    UniqueIdentifier: sql.UniqueIdentifier,
    Decimal: sql.Decimal,
    Float: sql.Float,
    Text: sql.Text,
    NText: sql.NText,
};

// Export sql module for direct access when needed
export { sql };

