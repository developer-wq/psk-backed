// utils/getFormattedDate.js

// GET CURRENT FORMATTED DATE AND TIME, (09-Oct-2025, 12:52:47 PM)
const getFormattedDateTime = () => {
  const currentTime = new Date();
  const formattedDate = currentTime.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return formattedDate;
};

export { getFormattedDateTime };
