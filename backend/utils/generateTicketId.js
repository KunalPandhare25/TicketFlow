
import crypto from "node:crypto";

const generateTicketId = () => {
  const randomId = crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase();

  return `TF-${randomId}`;
};

export default generateTicketId;
