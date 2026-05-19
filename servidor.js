var http = require('http');
var express = require('express');
var bodyParser = require('body-parser');
var mongodb = require('mongodb');

var app = express();
app.use(express.static('./public'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.set('view engine', 'ejs');
app.set('views', './views');

const MongoClient = mongodb.MongoClient;
const ObjectId = mongodb.ObjectId;

const uri = "mongodb+srv://vitormoraes0308_db_user:z8OqTHoyhp5D5Wjh@tarefa.ujvrwd4.mongodb.net/carros_bd?retryWrites=true&w=majority";

const client = new MongoClient(uri, { useNewUrlParser: true });

var usuarios;
var carros;

client.connect(function (err) {
    if (err) {
        console.log('Erro ao conectar ao banco de dados:', err);
        return;
    }

    console.log('Conectado ao MongoDB!');

    var dbo = client.db("carros_bd");
    usuarios = dbo.collection("usuarios");
    carros = dbo.collection("carros");

    var server = http.createServer(app);
    server.listen(80, function () {
        console.log('Servidor rodando na porta 80...');
    });
});

app.get('/', function (req, res) {
    res.redirect('/projects.html');
});

app.post('/cadastrar_usuario', function (req, res) {
    var data = { nome: req.body.nome, login: req.body.login, senha: req.body.senha };
    usuarios.insertOne(data, function (err) {
        if (err) {
            res.render('resposta', { mensagem: 'Erro ao cadastrar usuário!' });
        } else {
            res.render('resposta', { mensagem: 'Usuário cadastrado com sucesso!' });
        }
    });
});

app.post('/logar_usuario', function (req, res) {
    var query = { login: req.body.login, senha: req.body.senha };
    usuarios.find(query).toArray(function (err, items) {
        if (items.length === 0) {
            res.render('resposta', { mensagem: 'Login ou senha incorretos!' });
        } else {
            res.render('resposta', { mensagem: 'Bem-vindo, ' + items[0].nome + '!' });
        }
    });
});

app.get('/lista_carros', function (req, res) {
    carros.find({}).toArray(function (err, items) {
        if (err) {
            res.render('resposta', { mensagem: 'Erro ao carregar lista de carros!' });
        } else {
            res.render('lista_carros', { carros: items });
        }
    });
});

app.get('/gerencia_carros', function (req, res) {
    carros.find({}).toArray(function (err, items) {
        if (err) {
            res.render('resposta', { mensagem: 'Erro ao carregar carros!' });
        } else {
            res.render('gerencia_carros', { carros: items });
        }
    });
});

app.post('/cadastrar_carro', function (req, res) {
    var data = {
        marca: req.body.marca,
        modelo: req.body.modelo,
        ano: req.body.ano,
        qtde_disponivel: parseInt(req.body.qtde)
    };
    carros.insertOne(data, function (err) {
        if (err) {
            res.render('resposta', { mensagem: 'Erro ao cadastrar carro!' });
        } else {
            res.redirect('/gerencia_carros');
        }
    });
});

app.post('/atualizar_carro', function (req, res) {
    var id = new ObjectId(req.body.id);
    var novosDados = {
        $set: {
            marca: req.body.marca,
            modelo: req.body.modelo,
            ano: req.body.ano,
            qtde_disponivel: parseInt(req.body.qtde)
        }
    };
    carros.updateOne({ _id: id }, novosDados, function (err) {
        if (err) {
            res.render('resposta', { mensagem: 'Erro ao atualizar carro!' });
        } else {
            res.redirect('/gerencia_carros');
        }
    });
});

app.post('/remover_carro', function (req, res) {
    var id = new ObjectId(req.body.id);
    carros.deleteOne({ _id: id }, function (err) {
        if (err) {
            res.render('resposta', { mensagem: 'Erro ao remover carro!' });
        } else {
            res.redirect('/gerencia_carros');
        }
    });
});

app.post('/vender_carro', function (req, res) {
    var id = new ObjectId(req.body.id);
    carros.findOne({ _id: id }, function (err, item) {
        if (!item) {
            res.render('resposta', { mensagem: 'Carro não encontrado!' });
        } else if (item.qtde_disponivel <= 0) {
            res.render('resposta', { mensagem: 'Carro esgotado! Não há unidades disponíveis.' });
        } else {
            carros.updateOne({ _id: id }, { $inc: { qtde_disponivel: -1 } }, function (err) {
                if (err) {
                    res.render('resposta', { mensagem: 'Erro ao realizar a venda!' });
                } else {
                    res.redirect('/gerencia_carros');
                }
            });
        }
    });
});
