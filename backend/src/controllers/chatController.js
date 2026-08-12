import crypto from "crypto";
import ChatMessage from "../models/ChatMessage.js";
import { chatWithAssistant } from "../services/aiService.js";

export const sendMessage = async (req, res, next) => {
  try {
    const { message, sessionId } = req.body;
    if (!message) return res.status(400).json({ message: "Message is required" });

    const activeSession = sessionId || crypto.randomUUID();

    const history = await ChatMessage.find({ user: req.user._id, sessionId: activeSession })
      .sort({ createdAt: 1 })
      .limit(20);

    await ChatMessage.create({
      user: req.user._id,
      role: "user",
      content: message,
      sessionId: activeSession
    });

    const reply = await chatWithAssistant(history, message);

    await ChatMessage.create({
      user: req.user._id,
      role: "assistant",
      content: reply,
      sessionId: activeSession
    });

    res.json({ reply, sessionId: activeSession });
  } catch (err) {
    next(err);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const messages = await ChatMessage.find({ user: req.user._id, sessionId }).sort({
      createdAt: 1
    });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
};

export const listSessions = async (req, res, next) => {
  try {
    const sessions = await ChatMessage.aggregate([
      { $match: { user: req.user._id } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$sessionId",
          lastMessage: { $first: "$content" },
          lastAt: { $first: "$createdAt" }
        }
      },
      { $sort: { lastAt: -1 } }
    ]);
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};
