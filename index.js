const express = require('express');

const app = express();
const port = process.env.PORT || 3000;


let feedbacks = [];

app.use(express.urlencoded({ extended: true }));


function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}


app.get('/', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Sistema de Feedback</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 50px auto;
          padding: 20px;
        }
        form {
          background: #f5f5f5;
          padding: 20px;
          border-radius: 5px;
        }
        label {
          display: block;
          margin-top: 15px;
          font-weight: bold;
        }
        input, textarea {
          width: 100%;
          padding: 8px;
          margin-top: 5px;
          box-sizing: border-box;
          border: 1px solid #ddd;
          border-radius: 3px;
        }
        button {
          margin-top: 15px;
          padding: 10px 20px;
          background: #0066cc;
          color: white;
          border: none;
          border-radius: 3px;
          cursor: pointer;
        }
        button:hover {
          background: #0052a3;
        }
        a {
          color: #0066cc;
          text-decoration: none;
        }
        .link-section {
          margin-top: 20px;
        }
      </style>
    </head>
    <body>
      <h1>Feedback do Curso</h1>
      <form action="/feedbacks/enviar" method="POST">
        <label for="nome">Seu nome:</label>
        <input type="text" id="nome" name="nome" required>

        <label for="comentario">Deixe seu comentário:</label>
        <textarea id="comentario" name="comentario" rows="5" required></textarea>

        <button type="submit">Enviar</button>
      </form>
      <div class="link-section">
        <p><a href="/feedbacks/lista">Ver todos os feedbacks</a></p>
      </div>
    </body>
    </html>
  `;
  res.send(html);
});


app.post('/feedbacks/enviar', (req, res) => {
  const { nome, comentario } = req.body;
  
  if (nome && comentario) {
    feedbacks.push({
      id: Date.now().toString(),
      nome: nome,
      comentario: comentario
    });
  }
  
  res.redirect('/feedbacks/lista');
});


app.get('/feedbacks/lista', (req, res) => {
  let conteudoFeedbacks = '';
  
  if (feedbacks.length > 0) {
    conteudoFeedbacks = feedbacks.map(item => {
      return `
        <div class="feedback-item">
          <strong>${escapeHtml(item.nome)}</strong>
          <p>${escapeHtml(item.comentario)}</p>
          <form action="/feedbacks/remover" method="POST" class="form-remover">
            <input type="hidden" name="id" value="${item.id}">
            <button type="submit">Remover</button>
          </form>
        </div>
      `;
    }).join('');
  } else {
    conteudoFeedbacks = '<p>Nenhum feedback ainda</p>';
  }

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Feedbacks</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 50px auto;
          padding: 20px;
        }
        .header {
          margin-bottom: 30px;
        }
        .feedback-item {
          background: #f9f9f9;
          padding: 15px;
          margin-bottom: 15px;
          border-left: 4px solid #0066cc;
          border-radius: 3px;
        }
        .feedback-item strong {
          display: block;
          margin-bottom: 8px;
          color: #333;
        }
        .feedback-item p {
          margin: 10px 0;
          color: #666;
        }
        .form-remover {
          margin-top: 10px;
        }
        button {
          padding: 6px 12px;
          background: #cc0000;
          color: white;
          border: none;
          border-radius: 3px;
          cursor: pointer;
        }
        button:hover {
          background: #990000;
        }
        a {
          color: #0066cc;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Feedbacks Recebidos</h1>
        <p><a href="/">← Voltar</a></p>
      </div>
      <div>
        ${conteudoFeedbacks}
      </div>
    </body>
    </html>
  `;
  
  res.send(html);
});


app.post('/feedbacks/remover', (req, res) => {
  const id = req.body.id;
  const indice = feedbacks.findIndex(f => f.id === id);
  
  if (indice !== -1) {
    feedbacks.splice(indice, 1);
  }
  
  res.redirect('/feedbacks/lista');
});


app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
