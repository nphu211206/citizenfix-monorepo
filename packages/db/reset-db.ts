
import * as sql from 'mssql';
import * as path from 'path';

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const config = {
    server: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '14330', 10),
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'YourStrong!Passw0rd',
    database: 'master',
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 30000
    }
};

async function reset() {
    let pool = null;
    try {
        pool = await new sql.ConnectionPool(config as any).connect();
        console.log('Connected to master.');
        console.log('Dropping database citizenfix...');
        await pool.request().query("IF EXISTS (SELECT * FROM sys.databases WHERE name = 'citizenfix') ALTER DATABASE [citizenfix] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [citizenfix]");
        console.log('Database dropped.');
    } catch (err) {
        console.error(err);
    } finally {
        if (pool) await pool.close();
    }
}

reset();
