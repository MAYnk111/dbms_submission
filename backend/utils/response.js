export const sendResponse = (res, statusCode, success, message, data = null) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
  });
};

export const toINR = (value) => {
  const amount = Number(value || 0);
  return {
    amount: Number(amount.toFixed(2)),
    currency: "INR",
    display: `\u20b9${amount.toFixed(2)}`,
  };
};
