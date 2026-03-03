// importaciones
const express = require('express');
const multer = require('multer');
const { parse } = require('csv-parse');
const { Pool } = require('pg');
const fs = require('fs');
const { MongoClient } = require('mongodb');

// configuraciones
const app = express();
const upload = multer({ dest: 'uploads/' });

// conexiÃ³n pool
const pool = new Pool({
  user: 'user_andrescortes',
  host: '157.180.40.190',
  database: 'db_kevin_c',
  password: 'scORHWprCvp26Gz1zwPQgSsokHyPC2',
  port: 5432,
});
const uri = 'mongodb://admin:scORHWprCvp26Gz1zwPQgSsokHyPC2@157.180.40.190:27017/?authSource=admin';
const client = new MongoClient(uri);

let logsCollection;
async function connectDB() {
    try {
        await client.connect();
        console.log('MongoDB conectado ');
        const db = client.db('kevin_prueba');
        logsCollection = db.collection('logs');
        console.log('Colección logs lista ');
    } catch (error) {
        console.log('Error MongoDB:', error);
    }
}
connectDB();

// función de auditoría
async function saveLog(action, tabla, detalle) {
    try {
        await logsCollection.insertOne({
            action,
            tabla,
            detalle,
            created_at: new Date()
        });
        console.log(`Log guardado: ${action} en ${tabla}`);
    } catch (error) {
        console.log('Error guardando log:', error);
    }
}
//SELECT setval('author_author_id_seq', (SELECT MAX(author_id) FROM author));
app.use(express.json());
function toPostgresDate(dateStr) {
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month}-${day}`;
}

// endpoint
app.post('/upload', upload.single('archivo'), (req, res) => {
  const rows = [];
  fs.createReadStream(req.file.path)
    .pipe(parse({ columns: true, trim: true }))
    .on('data', row => rows.push(row))
    .on('end', async () => {
      try {
        if (rows.length) {
          const values = rows.map(r => `(${r.id},'${r.unit_price}',${r.quantity},${r.transaction_id})`).join(',');
          console.log(rows[0]);
          await pool.query(`INSERT INTO details (id,unit_price,quantity,transaction_id) VALUES ${values}`);
        }
        res.json({ ok: true, total: rows.length });
      } catch (error){
        res.status(500).json({ error: 'Error insertando datos' });
        console.log(error)
      }
    });
});


//create
app.get('/api/customers', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT * FROM  customers
        `);
        saveLog('SELECT', 'customers', `resgistros ingresados`);
        res.json({ ok: true, data: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener préstamos' });
    }
});

// CREATE customer
app.post('/api/customers', async (req, res) => {
    try {
        const {customer_name, customer_email, customer_address, customer_phone } = req.body;

        const result = await pool.query(
            `INSERT INTO customers (customer_name, customer_email, customer_address, customer_phone)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [customer_name, customer_email, customer_address, customer_phone]
        );

        await saveLog('INSERT', 'customers', `Cliente creado ID ${result.rows[0].id}`);

        res.json({ ok: true, data: result.rows[0] });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creando cliente' });
    }
});


// DELETE customer
app.delete('/api/customers/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM customers WHERE id = $1 RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Cliente no encontrado' });
        }

        await saveLog('DELETE', 'customers', `Eliminado ID ${id}`);

        res.json({ ok: true, message: 'Cliente eliminado' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error eliminando cliente' });
    }
});

app.get('/logs', async (req, res) => {
    try {
        const logs = await logsCollection
            .find()
            .sort({ created_at: -1 })
            .toArray();
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo logs' });
    }
});

app.listen(3001, () => {
    console.log('abriendo direccion: http://localhost:3001')
});