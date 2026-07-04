import express from "express";
import dotenv from "dotenv";
import twilio from "twilio";
import axios from "axios";

dotenv.config();

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("TruthLens WhatsApp Bot is running ✅");
});

app.post("/whatsapp", async (req, res) => {
  const userMessage = req.body.Body || "";

  const twiml = new twilio.twiml.MessagingResponse();

  try {
    const aiResponse = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "deepseek/deepseek-chat-v3-0324:free",
        messages: [
          {
            role: "system",
            content: `
You are TruthLens AI, a WhatsApp fact-checking assistant.

Analyze the user's claim for misinformation, AI hallucination, and red flags.

Reply in short WhatsApp-friendly format:
Verdict:
Trust Score:
Why:
Red Flags:
Verify Before Sharing:
            `,
          },
          {
            role: "user",
            content: userMessage,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const reply =
      aiResponse.data.choices?.[0]?.message?.content ||
      "I could not analyze this claim right now.";

    twiml.message(`🔍 TruthLens AI\n\n${reply}`);
  } catch (error) {
    twiml.message(
      "Sorry, TruthLens AI could not verify this message right now. Please try again."
    );
  }

  res.type("text/xml").send(twiml.toString());
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`TruthLens WhatsApp Bot running on port ${PORT}`);
});