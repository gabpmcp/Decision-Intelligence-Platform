export const domainError = (type, message, details = {}) =>
  Object.assign(new Error(message), { type, details });

export const isDomainError = (error, type) => error?.type === type;
