import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load environment variables dynamically based on active node execution mode
const nodeEnv = process.env.NODE_ENV || 'development';
const envFile = nodeEnv === 'production' ? '.env.production' : '.env.development';
const envPath = path.join(__dirname, '..', envFile);

if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  // Graceful fallback to standard .env
  dotenv.config();
}

const fastify = Fastify({
  logger: true,
});

// Configure CORS to allow frontend connections
fastify.register(cors, {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
});

// Create PostgreSQL connection pool bound to the configured target database
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'kreo_studio_2',
});

// Verify database pool connection on startup
pool.on('connect', () => {
  fastify.log.info('[Database] New client connection established to PostgreSQL pool.');
});

pool.on('error', (err) => {
  fastify.log.error('[Database] Unexpected error on idle client:', err);
});

// Database existence check and auto-creation
const ensureDatabaseExists = async () => {
  const defaultDbName = 'postgres';
  const targetDbName = process.env.DB_NAME || 'kreo_studio_2';

  // Create a temporary pool connected to 'postgres'
  const tempPool = new Pool({
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: defaultDbName,
  });

  try {
    // Check if database exists
    const checkQuery = `SELECT 1 FROM pg_database WHERE datname = $1;`;
    const { rows } = await tempPool.query(checkQuery, [targetDbName]);

    if (rows.length === 0) {
      fastify.log.info(`[Database] Target database "${targetDbName}" not found. Creating database natively...`);
      await tempPool.query(`CREATE DATABASE ${targetDbName};`);
      fastify.log.info(`[Database] Target database "${targetDbName}" created successfully.`);
    } else {
      fastify.log.info(`[Database] Target database "${targetDbName}" already exists.`);
    }
  } catch (error) {
    fastify.log.error('Error verifying/creating target database:', error);
  } finally {
    await tempPool.end();
  }
};

/* 
=========================================
          CLIENTS DIRECTORY API
=========================================
*/

// GET all clients
fastify.get('/api/clients', async (request, reply) => {
  try {
    const query = 'SELECT * FROM clients ORDER BY created_at DESC;';
    const { rows } = await pool.query(query);
    
    // Map database snake_case columns to frontend camelCase
    const formattedClients = rows.map((client) => ({
      id: client.id,
      name: client.name,
      email: client.email,
      primaryPhone: client.primary_phone || '',
      secondaryPhone: client.secondary_phone || '',
      addressLine1: client.address_line1 || '',
      addressLine2: client.address_line2 || '',
      province: client.province || '',
      district: client.district || '',
      remarks: client.remarks || '',
    }));
    
    return formattedClients;
  } catch (error: any) {
    fastify.log.error(error, 'Error fetching clients');
    reply.status(500).send({ error: 'Database error fetching client records.', details: error.message });
  }
});

// POST a new client
fastify.post('/api/clients', async (request, reply) => {
  try {
    const {
      name,
      email,
      primaryPhone,
      secondaryPhone,
      addressLine1,
      addressLine2,
      province,
      district,
      remarks,
    } = request.body as {
      name: string;
      email: string;
      primaryPhone?: string;
      secondaryPhone?: string;
      addressLine1?: string;
      addressLine2?: string;
      province?: string;
      district?: string;
      remarks?: string;
    };

    if (!name || !email) {
      return reply.status(400).send({ error: 'Name and Email are required parameters.' });
    }

    const query = `
      INSERT INTO clients (
        name, email, primary_phone, secondary_phone, 
        address_line1, address_line2, province, district, remarks
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;
    const values = [
      name,
      email,
      primaryPhone || null,
      secondaryPhone || null,
      addressLine1 || null,
      addressLine2 || null,
      province || null,
      district || null,
      remarks || null,
    ];

    const { rows } = await pool.query(query, values);
    fastify.log.info(`[Database] Registered client: ${name} with UUID: ${rows[0].id}`);

    const newClient = rows[0];
    return reply.status(201).send({
      id: newClient.id,
      name: newClient.name,
      email: newClient.email,
      primaryPhone: newClient.primary_phone || '',
      secondaryPhone: newClient.secondary_phone || '',
      addressLine1: newClient.address_line1 || '',
      addressLine2: newClient.address_line2 || '',
      province: newClient.province || '',
      district: newClient.district || '',
      remarks: newClient.remarks || '',
    });
  } catch (error: any) {
    if (error.code === '23505') {
      return reply.status(409).send({ error: 'A client profile with this email address already exists.' });
    }
    fastify.log.error('Error creating client:', error);
    reply.status(500).send({ error: 'Database error inserting client profile.', details: error.message });
  }
});

// PUT (update) an existing client
fastify.put('/api/clients/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const {
      name,
      email,
      primaryPhone,
      secondaryPhone,
      addressLine1,
      addressLine2,
      province,
      district,
      remarks,
    } = request.body as {
      name: string;
      email: string;
      primaryPhone?: string;
      secondaryPhone?: string;
      addressLine1?: string;
      addressLine2?: string;
      province?: string;
      district?: string;
      remarks?: string;
    };

    if (!name || !email) {
      return reply.status(400).send({ error: 'Name and Email are required parameters.' });
    }

    const query = `
      UPDATE clients
      SET name = $1, email = $2, primary_phone = $3, secondary_phone = $4, 
          address_line1 = $5, address_line2 = $6, province = $7, district = $8, remarks = $9
      WHERE id = $10
      RETURNING *;
    `;
    const values = [
      name,
      email,
      primaryPhone || null,
      secondaryPhone || null,
      addressLine1 || null,
      addressLine2 || null,
      province || null,
      district || null,
      remarks || null,
      id,
    ];

    const { rows } = await pool.query(query, values);

    if (rows.length === 0) {
      return reply.status(404).send({ error: 'Client record not found.' });
    }

    fastify.log.info(`[Database] Updated client: ${name} with UUID: ${id}`);
    
    const updatedClient = rows[0];
    return {
      id: updatedClient.id,
      name: updatedClient.name,
      email: updatedClient.email,
      primaryPhone: updatedClient.primary_phone || '',
      secondaryPhone: updatedClient.secondary_phone || '',
      addressLine1: updatedClient.address_line1 || '',
      addressLine2: updatedClient.address_line2 || '',
      province: updatedClient.province || '',
      district: updatedClient.district || '',
      remarks: updatedClient.remarks || '',
    };
  } catch (error: any) {
    if (error.code === '23505') {
      return reply.status(409).send({ error: 'A client profile with this email address already exists.' });
    }
    fastify.log.error('Error updating client:', error);
    reply.status(500).send({ error: 'Database error updating client profile.', details: error.message });
  }
});

// DELETE a client
fastify.delete('/api/clients/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const query = 'DELETE FROM clients WHERE id = $1 RETURNING *;';
    const { rows } = await pool.query(query, [id]);

    if (rows.length === 0) {
      return reply.status(404).send({ error: 'Client record not found.' });
    }

    fastify.log.info(`[Database] Deleted client: ${rows[0].name} with UUID: ${id}`);
    return { message: 'Client record deleted successfully.', client: rows[0] };
  } catch (error: any) {
    fastify.log.error('Error deleting client:', error);
    reply.status(500).send({ error: 'Database error deleting client profile.', details: error.message });
  }
});

/* 
=========================================
          PROJECT STUDIO API
=========================================
*/

// GET all projects
fastify.get('/api/projects', async (request, reply) => {
  try {
    const query = 'SELECT * FROM projects ORDER BY created_at DESC;';
    const { rows } = await pool.query(query);
    
    // Map database snake_case columns to frontend camelCase
    const formattedProjects = rows.map((proj) => {
      const formatDate = (dateVal: any) => {
        if (!dateVal) return '';
        const d = new Date(dateVal);
        return isNaN(d.getTime()) ? String(dateVal) : d.toISOString().split('T')[0];
      };
      
      return {
        id: proj.id,
        name: proj.name,
        title: proj.title,
        status: proj.status,
        budget: proj.budget,
        startDate: formatDate(proj.start_date),
        endDate: formatDate(proj.end_date),
        primaryPhone: proj.primary_phone || '',
        secondaryPhone: proj.secondary_phone || '',
        addressLine1: proj.address_line1 || '',
        addressLine2: proj.address_line2 || '',
        province: proj.province || '',
        district: proj.district || '',
        remarks: proj.remarks || '',
      };
    });
    return formattedProjects;
  } catch (error: any) {
    fastify.log.error(error, 'Error fetching projects');
    reply.status(500).send({ error: 'Database error fetching project records.', details: error.message });
  }
});

// POST a new project
fastify.post('/api/projects', async (request, reply) => {
  try {
    const {
      name,
      title,
      status,
      budget,
      startDate,
      endDate,
      primaryPhone,
      secondaryPhone,
      addressLine1,
      addressLine2,
      province,
      district,
      remarks,
    } = request.body as {
      name: string;
      title: string;
      status: string;
      budget: string;
      startDate: string;
      endDate: string;
      primaryPhone?: string;
      secondaryPhone?: string;
      addressLine1?: string;
      addressLine2?: string;
      province?: string;
      district?: string;
      remarks?: string;
    };

    if (!name || !title || !status || !budget || !startDate || !endDate) {
      return reply.status(400).send({ error: 'All project parameters are required.' });
    }

    const numericBudget = parseFloat(budget.replace(/[^0-9.]/g, '')) || 0;

    const query = `
      INSERT INTO projects (
        name, title, status, budget, start_date, end_date, 
        primary_phone, secondary_phone, address_line1, address_line2, province, district, remarks
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *;
    `;
    const values = [
      name,
      title,
      status,
      numericBudget,
      startDate,
      endDate,
      primaryPhone || null,
      secondaryPhone || null,
      addressLine1 || null,
      addressLine2 || null,
      province || null,
      district || null,
      remarks || null,
    ];

    const { rows } = await pool.query(query, values);
    fastify.log.info(`[Database] Cataloged project: ${name} with UUID: ${rows[0].id}`);

    const newProj = rows[0];
    return reply.status(201).send({
      id: newProj.id,
      name: newProj.name,
      title: newProj.title,
      status: newProj.status,
      budget: newProj.budget,
      startDate: newProj.start_date ? new Date(newProj.start_date).toISOString().split('T')[0] : '',
      endDate: newProj.end_date ? new Date(newProj.end_date).toISOString().split('T')[0] : '',
      primaryPhone: newProj.primary_phone || '',
      secondaryPhone: newProj.secondary_phone || '',
      addressLine1: newProj.address_line1 || '',
      addressLine2: newProj.address_line2 || '',
      province: newProj.province || '',
      district: newProj.district || '',
      remarks: newProj.remarks || '',
    });
  } catch (error: any) {
    fastify.log.error(error, 'Error creating project');
    reply.status(500).send({ error: 'Database error registering project specs.', details: error.message });
  }
});

// PUT (update) an existing project
fastify.put('/api/projects/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const {
      name,
      title,
      status,
      budget,
      startDate,
      endDate,
      primaryPhone,
      secondaryPhone,
      addressLine1,
      addressLine2,
      province,
      district,
      remarks,
    } = request.body as {
      name: string;
      title: string;
      status: string;
      budget: string;
      startDate: string;
      endDate: string;
      primaryPhone?: string;
      secondaryPhone?: string;
      addressLine1?: string;
      addressLine2?: string;
      province?: string;
      district?: string;
      remarks?: string;
    };

    if (!name || !title || !status || !budget || !startDate || !endDate) {
      return reply.status(400).send({ error: 'All project parameters are required.' });
    }

    const numericBudget = parseFloat(budget.replace(/[^0-9.]/g, '')) || 0;

    const query = `
      UPDATE projects
      SET name = $1, title = $2, status = $3, budget = $4, start_date = $5, end_date = $6, 
          primary_phone = $7, secondary_phone = $8, address_line1 = $9, address_line2 = $10, province = $11, district = $12, remarks = $13
      WHERE id = $14
      RETURNING *;
    `;
    const values = [
      name,
      title,
      status,
      numericBudget,
      startDate,
      endDate,
      primaryPhone || null,
      secondaryPhone || null,
      addressLine1 || null,
      addressLine2 || null,
      province || null,
      district || null,
      remarks || null,
      id,
    ];

    const { rows } = await pool.query(query, values);

    if (rows.length === 0) {
      return reply.status(404).send({ error: 'Project record not found.' });
    }

    fastify.log.info(`[Database] Updated project: ${name} with UUID: ${id}`);
    
    const updatedProj = rows[0];
    return {
      id: updatedProj.id,
      name: updatedProj.name,
      title: updatedProj.title,
      status: updatedProj.status,
      budget: updatedProj.budget,
      startDate: updatedProj.start_date ? new Date(updatedProj.start_date).toISOString().split('T')[0] : '',
      endDate: updatedProj.end_date ? new Date(updatedProj.end_date).toISOString().split('T')[0] : '',
      primaryPhone: updatedProj.primary_phone || '',
      secondaryPhone: updatedProj.secondary_phone || '',
      addressLine1: updatedProj.address_line1 || '',
      addressLine2: updatedProj.address_line2 || '',
      province: updatedProj.province || '',
      district: updatedProj.district || '',
      remarks: updatedProj.remarks || '',
    };
  } catch (error: any) {
    fastify.log.error('Error updating project:', error);
    reply.status(500).send({ error: 'Database error updating project specs.', details: error.message });
  }
});

// DELETE a project
fastify.delete('/api/projects/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const query = 'DELETE FROM projects WHERE id = $1 RETURNING *;';
    const { rows } = await pool.query(query, [id]);

    if (rows.length === 0) {
      return reply.status(404).send({ error: 'Project record not found.' });
    }

    fastify.log.info(`[Database] Deleted project: ${rows[0].name} with UUID: ${id}`);
    return { message: 'Project record deleted successfully.', project: rows[0] };
  } catch (error: any) {
    fastify.log.error('Error deleting project:', error);
    reply.status(500).send({ error: 'Database error deleting project specs.', details: error.message });
  }
});

// Server bootstrapper
const start = async () => {
  try {
    // 1. Ensure the target database exists (kreo_studio_2)
    await ensureDatabaseExists();

    // 2. Attempt database pool probe
    const client = await pool.connect();
    fastify.log.info('[Database] Connection verified. Connection pool is active and ready.');
    client.release();

    // 3. Automatically run migrations (Ensure tables exist from schema.sql DDL)
    const schemaPath = path.join(__dirname, '../schema.sql');
    if (fs.existsSync(schemaPath)) {
      fastify.log.info('[Database] Reading schema DDL from schema.sql...');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schemaSql);
      fastify.log.info('[Database] Database tables verification/creation completed successfully.');
    } else {
      fastify.log.warn(`[Database] schema.sql not found at path: ${schemaPath}`);
    }

    const port = parseInt(process.env.PORT || '3000');
    await fastify.listen({ port, host: '0.0.0.0' });
    fastify.log.info(`[Server] Atelier API Server actively listening on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err, 'Fatal error starting server');
    process.exit(1);
  }
};

// Graceful exit handling
const cleanup = async () => {
  fastify.log.info('Closing database pool and shutting down server...');
  await pool.end();
  await fastify.close();
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

start();
