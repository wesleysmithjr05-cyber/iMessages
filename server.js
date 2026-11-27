const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.json({
    status: "online",
    application: "iMessages X",
    message: "Servidor a funcionar."
  });
});

app.post("/api/send", async (req, res) => {
  try {
    const apiKey = process.env.ESMS_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Chave API não configurada no servidor."
      });
    }

    const { to, text } = req.body;

    if (!to || !text) {
      return res.status(400).json({
        error: "Número e mensagem são obrigatórios."
      });
    }

    if (typeof to !== "string" || !/^\+[1-9]\d{7,14}$/.test(to)) {
      return res.status(400).json({
        error: "Número inválido."
      });
    }

    if (typeof text !== "string" || text.length < 1 || text.length > 1600) {
      return res.status(400).json({
        error: "A mensagem deve ter entre 1 e 1600 caracteres."
      });
    }

    const response = await fetch(
      "https://sms.esmsafrica.io/api/messages/send",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          to,
          text,
          sender_id: "iMessagesX"
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "A eSMS Africa não aceitou o envio.",
        details: result
      });
    }

    return res.json({
      success: true,
      message: "Pedido de envio recebido.",
      result
    });

  } catch (error) {
    console.error("Erro no envio:", error);

    return res.status(500).json({
      error: "Erro interno do servidor."
    });
  }
});

app.listen(PORT, () => {
  console.log(`iMessages X server running on port ${PORT}`);
});
