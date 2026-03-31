const express = require('express');

const pool = require ('./db');
const e = require('express');

const app = express();

const port = 3000;

app.use(express.json());

app.get('/usuarios', async (req, res) =>{
    console.log('Buscando todos os usuarios');
    try{
        const [results] = await pool.query('SELECT * FROM usuarios');

        res.json({
            mensagem: "Lista de usuarios recuperada com sucesso",
            data: results,
            total: results.length
        })
    } catch (error) {
        console.error ("Erro ao Listar Usuarios");
        res.status(500).json({mensagem: "Erro Interno do Servivor", error: true});
    }
});

app.get('/usuarios/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    console.log(`GET /usuarios/${id} - Buscando usuário específico`);
    
    try {
        // Usando '?' para evitar SQL Injection (Prepared Statement)
        const [results] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [id]);
        
        const usuario = results[0]; 
        
        if (!usuario) {
            return res.status(404).json({ mensagem: "Usuário não encontrado", error: true });
        }
        
        res.json({
            mensagem: "Usuário encontrado com sucesso",
            data: usuario
        });
    } catch (error) {
        console.error(`Erro no GET /usuarios/${id}:`, error);
        res.status(500).json({ mensagem: "Erro interno do servidor", error: true });
    }
});
    
app.post('/usuarios', async (req, res) => {
    console.log('Cadastrando Novo Usuario');
    const {nome, email} = req.body;

    if(!nome || !email){
        return res.status(400).json({mensagem: 'Nome e Email são Obrigatórios', error: true});
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO usuarios (nome, email) VALUES (?, ?)',
            [nome, email]
        );

        const novoUsuario =   {id: result.insertId, nome, email};

        res.status(201).json({
            mensagem: 'Usuario Criado com Sucesso',
            data: novoUsuario
        });
    }catch(error){
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({mensagem:'Email ja Cadastrado', error: true});
        }
        console.error("Erro no Post /Usuarios:", error);
        res.status(500).json({mensagem: "Erro interno do Servidor", error: true});
    }

});
 
app.put('/usuarios/:id', async(req, res) => {
    
    const id = parseInt(req.params.id);

    console.log(`PUT /usuarios/${id} -Atualizando usuário específico`);

    const {nome, email} = req.body;

    if(!nome || !email) {
        return res.status(400).json({mensagem: "Nome e email são Obrigatorios", error:true});
    }

    try {
        const [result] = await pool.query(
            'UPDATE usuarios SET nome = ?, email = ? WHERE id = ?',
            [nome, email, id]
        );

     if(result.affectedRows === 0){
        return res.status(404).json({mensagem: "Usuário não encontrado", error:true});
      }
      
      const usuarioAtualizado = {id, nome, email};

      res.json({mensagem: "Usuário Atualizado com Sucesso!"});
    } catch (error){
        console.log(`Erro no PUT/ Usuarios/ ${id}:`, error);
        res.status(500).json({mensagem: "Erro Interno do Servidor",error:true});
    }

});

app.listen(port, () => {
    console.log(`Servidor Rodando em http://localhost:${port}`);
    console.log(`Rotas de Usuarios: /usuarios`);
});
