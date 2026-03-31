const mysql = require('mysql2/promise');

const dbConfig = {
    host : 'localhost',
    user: 'root',
    password: 'senac',
    database: 'api_usuarios',
    port: 3307,
    waitForConnetions: true,
    connectionLimit: 10,
    queueLimit:0
}

const pool = mysql.createPool(dbConfig);

pool.getConnection()
    .then(connection => {
        console.log("Conexão com Mysql Estabelecida com Sucesso");
        connection.release();
    })
    .catch(err =>{
        console.log("Falha ao Conectar com Mysql, verifique suas credenciais");
        console.error(err.message);
    });

    module.exports = pool;