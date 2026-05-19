import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Notification } from "../models/notificationSchema.js";

export const getNotifications = catchAsyncErrors(async (req, res, next) => {
  const { _id } = req.user;

  const notifications = await Notification.find({ user: _id })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({ user: _id, isRead: false });

  res.status(200).json({
    success: true,
    notifications,
    unreadCount,
  });
});

export const markAsRead = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const { _id } = req.user;

  const notification = await Notification.findOne({ _id: id, user: _id });

  if (!notification) {
    return next(new ErrorHandler("Notification not found", 404));
  }

  notification.isRead = true;
  await notification.save();

  res.status(200).json({
    success: true,
    message: "Notification marked as read",
  });
});

export const markAllAsRead = catchAsyncErrors(async (req, res, next) => {
  const { _id } = req.user;

  await Notification.updateMany({ user: _id, isRead: false }, { isRead: true });

  res.status(200).json({
    success: true,
    message: "All notifications marked as read",
  });
});
