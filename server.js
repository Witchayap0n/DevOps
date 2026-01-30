const express = require('express')
const app = express()
const db = require('./db/knex')
const port = 7000

app.use(express.json())
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.get('/health', (req, res) => {
    console.log(req.query)
    res.send({
        status: 'OK',
        data: req.query
    })
})

app.get('/api/list', async (req, res) => {
    console.log('1].code:', req.query);
    const { code } = req.query;
    // let data =await db.select('*').from('users')
    // let data =await db('users')
    // let [data] = await db.raw('SELECT code,name_th FROM vocational_categories WHERE code = "CAT08"');
    // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = '"+ code +"'"");
    // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = ? ", [code]);
    // let [data] = await db.raw(`SELECT code, name_th FROM vocational_categories WHERE code = '${code}'`);
    const [data] = await db('vocational_categories')
        .select('code', 'name_th')
        // .where( 'code', code );
        .where({ code: code });
    console.log('2]data=>', data)
    res.json({
        message: 'list Data endpoint',
        data: data
    })
})

app.get('/api/users-dep', async (req, res) => {
    // const data = await db.raw('SELECT u.name_th AS users ,d.name_th AS departments FROM users u, departments d WHERE u.department_id = d.id');
    const data = await db('users as u')
        .join('departments as d', 'u.department_id', 'd.id')
        .select('u.name_th as users', 'd.name_th as departments');
    console.log('Users-Departments Data:', data[0]);
    res.send({
        status: 'Users-Departments endpoint',
        data: data
    })
})




app.get('/api/active-users', async (req, res) => {
    // const { status } = req.query;
    // let data =await db.select('*').from('users')
    // let data =await db('users')
    // let [data] = await db.raw('SELECT code,name_th FROM vocational_categories WHERE code = "CAT08"');
    // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = '"+ code +"'"");
    // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = ? ", [code]);
    // let [data] = await db.raw(`SELECT code, name_th FROM vocational_categories WHERE code = '${code}'`);
    const data = await db('users')
        .select('*')
        // .where( 'code', code );
        .where({ 'status': 'active' });
    res.json({
        message: 'Active Users endpoint',
        data: data
    })
})

app.get('/api/evaluatee-users', async (req, res) => {
    // const { role } = req.query;
    // let data =await db.select('*').from('users')
    // let data =await db('users')
    // let [data] = await db.raw('SELECT code,name_th FROM vocational_categories WHERE code = "CAT08"');
    // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = '"+ code +"'"");
    // let [data] = await db.raw("SELECT code, name_th FROM vocational_categories WHERE code = ? ", [code]);
    // let [data] = await db.raw(`SELECT code, name_th FROM vocational_categories WHERE code = '${code}'`);
    const data = await db('users')
        .select('*')
        // .where( 'code', code );
        .where({ 'role': 'evaluatee' });
    res.json({
        message: 'Evaluatee Users endpoint',
        data: data
    })
})



// http://localhost:7000/api/create 
app.post('/api/create', async (req, res) => {
    //INSERT INTO users (`id`, `email`, `password_hash`, `name_th`, `role`, `status`, `department_id`, `org_group_id`, `created_at`, `updated_at`) VALUES (NULL, 'e52568@ctc.com', '$2b$10$dkxE/QAd6Y9O86LDNGsdhOL.Taa15XdRtQesO7MZKZU4AdzMNUmVW', 'e2it', 'evaluator', 'active', '2', '3', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
    console.log('Request Body:', req.body);
    const { email, password_hash, name_th, role = "evaluatee", department_id, org_group_id } = req.body;
    console.log('Create Data:', req.body);
    try {
        const [data] = await db('users').insert({
            email,
            password_hash,
            name_th,
            role,
            status: 'active',
            department_id,
            org_group_id
        });
        console.log('Inserted Data ID:', data);
        res.send({
            status: 'Create endpoint',
            id: data
        })
    } catch (error) {
        res.status(500).json({
            status: 'Error',
            message: error.message
        });
    }

})

app.put('/api/update/:id', async (req, res) => {
    console.log(req.params.id);
    //UPDATE users SET email = 'oak44@it.com', name_th = 'alonkorn2', role = 'admin' WHERE `users`.`id` = 10;
    try {
        // const {email, name_th, role,status} = req.body;
        const data = req.body;
        console.log('Update Data:', data);
        const id = req.params.id;
        const updateData = await db('users')
            .where({ id: id })
            .update({
                email: data.email,
                name_th: data.name_th,
                role: data.role,
                status: data.status
            });
        console.log('Updated Data Result:', updateData);
        res.status(200).json({
            status: 'Update endpoint',
            id: req.params.id,
            data: updateData
        })
    } catch (error) {
        res.status(500).json({
            status: 'Error',
            message: error.message
        });
    }
})

app.delete('/api/delete/:id', async (req, res) => {

    try {
        console.log(req.params.id);
        //DELETE FROM users WHERE `users`.`id` = 11;
        const id = req.params.id;
        const deleteData = await db('users')
            .where({ id: id })
            .del();
        console.log('Deleted Data Result:', deleteData);
        res.status(200).json({
            status: 'Delete endpoint',
            id: req.params.id,
            data: deleteData
        })
    } catch (error) {
        res.status(500).json({
            status: 'Error',
            message: error.message
        });
    }
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
