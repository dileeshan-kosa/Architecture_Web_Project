import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env
dotenv.config();

const fastify = Fastify({
  logger: true,
});


// Configure CORS to allow frontend connections
fastify.register(cors, {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
});

// Create PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'postgres',
});

// Verify database pool connection on startup
pool.on('connect', () => {
  fastify.log.info('[Database] New client connection established to PostgreSQL pool.');
});

pool.on('error', (err) => {
  fastify.log.error('[Database] Unexpected error on idle client:', err);
});

/* 
=========================================
          CLIENTS DIRECTORY API
=========================================
*/

// GET all clients
fastify.get('/api/clients', async (request, reply) => {
  try {
    const query = 'SELECT * FROM clients;';
    const { rows } = await pool.query(query);
    return rows;
  } catch (error: any) {
    fastify.log.error(error, 'Error fetching clients');
    reply.status(500).send({ error: 'Database error fetching client records.', details: error.message });
  }
});

// POST a new client (UUID is generated natively by Postgres DEFAULT gen_random_uuid())
fastify.post('/api/clients', async (request, reply) => {
  try {
    const { name, email, phone, notes } = request.body as {
      name: string;
      email: string;
      phone?: string;
      notes?: string;
    };

    if (!name || !email) {
      return reply.status(400).send({ error: 'Name and Email are required parameters.' });
    }

    const query = `
      INSERT INTO clients (name, email, phone, notes)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const values = [name, email, phone || null, notes || null];

    const { rows } = await pool.query(query, values);
    fastify.log.info(`[Database] Registered client: ${name} with UUID: ${rows[0].id}`);

    return reply.status(201).send(rows[0]);
  } catch (error: any) {
    // Handle uniqueness violation (pg error code 23505)
    if (error.code === '23505') {
      return reply.status(409).send({ error: 'A client profile with this email address already exists.' });
    }

    fastify.log.error('Error creating client:', error);
    reply.status(500).send({ error: 'Database error inserting client profile.', details: error.message });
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
    const query = 'SELECT * FROM projects;';
    const { rows } = await pool.query(query);
    
    // Map database snake_case columns (start_date, end_date) to frontend camelCase (startDate, endDate)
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
      };
    });
    return formattedProjects;
  } catch (error: any) {
    fastify.log.error(error, 'Error fetching projects');
    reply.status(500).send({ error: 'Database error fetching project records.', details: error.message });
  }
});

// POST a new project (UUID is generated natively by Postgres DEFAULT gen_random_uuid())
fastify.post('/api/projects', async (request, reply) => {
  try {
    const { name, title, status, budget, startDate, endDate } = request.body as {
      name: string;
      title: string;
      status: string;
      budget: string;
      startDate: string;
      endDate: string;
    };

    if (!name || !title || !status || !budget || !startDate || !endDate) {
      return reply.status(400).send({ error: 'All project parameters are required.' });
    }

    // Convert formatted currency strings (e.g., "$3,800,000") to numeric decimals for PostgreSQL compatibility
    const numericBudget = parseFloat(budget.replace(/[^0-9.]/g, '')) || 0;

    const query = `
      INSERT INTO projects (name, title, status, budget, start_date, end_date)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    // Map JSON camelCase variables to Database snake_case columns
    const values = [name, title, status, numericBudget, startDate, endDate];

    const { rows } = await pool.query(query, values);
    fastify.log.info(`[Database] Cataloged project: ${name} with UUID: ${rows[0].id}`);

    return reply.status(201).send({
      id: rows[0].id,
      name: rows[0].name,
      title: rows[0].title,
      status: rows[0].status,
      budget: rows[0].budget,
      startDate: rows[0].start_date ? new Date(rows[0].start_date).toISOString().split('T')[0] : '',
      endDate: rows[0].end_date ? new Date(rows[0].end_date).toISOString().split('T')[0] : '',
    });
  } catch (error: any) {
    fastify.log.error(error, 'Error creating project');
    reply.status(500).send({ error: 'Database error registering project specs.', details: error.message });
  }
});

// Server bootstrapper
const start = async () => {
  try {
    // Attempt database pool probe
    const client = await pool.connect();
    fastify.log.info('[Database] Connection verified. Connection pool is active and ready.');
    client.release();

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
