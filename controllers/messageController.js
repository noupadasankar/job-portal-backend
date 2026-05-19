import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Message } from "../models/messageSchema.js";
import { User } from "../models/userSchema.js";

export const sendMessage = catchAsyncErrors(async (req, res, next) => {
  const { receiverId, content } = req.body;

  if (!receiverId || !content) {
    return next(new ErrorHandler("Receiver and message content are required.", 400));
  }

  const receiver = await User.findById(receiverId);

  if (!receiver) {
    return next(new ErrorHandler("Receiver not found.", 404));
  }

  if (receiverId.toString() === req.user._id.toString()) {
    return next(new ErrorHandler("You cannot send message to yourself.", 400));
  }

  const message = await Message.create({
    sender: req.user._id,
    receiver: receiverId,
    content,
  });

  const populatedMessage = await Message.findById(message._id)
    .populate("sender", "name email role avatar")
    .populate("receiver", "name email role avatar");

  res.status(201).json({
    success: true,
    message: "Message sent successfully.",
    data: populatedMessage,
  });
});

export const getMessagesWithUser = catchAsyncErrors(async (req, res, next) => {
  const { userId } = req.params;

  const otherUser = await User.findById(userId);

  if (!otherUser) {
    return next(new ErrorHandler("User not found.", 404));
  }

  const messages = await Message.find({
    $or: [
      { sender: req.user._id, receiver: userId },
      { sender: userId, receiver: req.user._id },
    ],
  })
    .populate("sender", "name email role avatar")
    .populate("receiver", "name email role avatar")
    .sort("createdAt");

  await Message.updateMany(
    { sender: userId, receiver: req.user._id, isRead: false },
    { isRead: true }
  );

  res.status(200).json({
    success: true,
    messages,
  });
});

export const getConversations = catchAsyncErrors(async (req, res) => {
  const messages = await Message.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  })
    .populate("sender", "name email role avatar")
    .populate("receiver", "name email role avatar")
    .sort("-createdAt");

  const conversationMap = new Map();

  messages.forEach((msg) => {
    const otherUser =
      msg.sender._id.toString() === req.user._id.toString()
        ? msg.receiver
        : msg.sender;

    const key = otherUser._id.toString();

    if (!conversationMap.has(key)) {
      conversationMap.set(key, {
        user: otherUser,
        lastMessage: msg,
        unreadCount: 0,
      });
    }

    if (
      msg.receiver._id.toString() === req.user._id.toString() &&
      !msg.isRead
    ) {
      conversationMap.get(key).unreadCount += 1;
    }
  });

  const conversations = Array.from(conversationMap.values());

  res.status(200).json({
    success: true,
    conversations,
  });
});