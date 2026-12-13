export const ALLOWED_STATUS = ['Pending', 'In Progress', 'Completed'];

export function validateCreateOrder(body) {
  const errors = [];
  const productName = typeof body.productName === 'string' ? body.productName.trim() : '';
  const quantity = Number(body.quantity);
  const dueDate = typeof body.dueDate === 'string' ? body.dueDate : '';

  if (!productName) errors.push('Product name is required');
  if (!Number.isInteger(quantity) || quantity <= 0) errors.push('Quantity must be a positive integer');

  const parsedDueDate = /^\d{4}-\d{2}-\d{2}$/.test(dueDate)
    ? new Date(`${dueDate}T00:00:00Z`)
    : null;
  const isValidDate = parsedDueDate && !Number.isNaN(parsedDueDate.getTime())
    && parsedDueDate.toISOString().slice(0, 10) === dueDate;
  if (!isValidDate) errors.push('Due date must be a valid date');

  return errors.length ? { errors } : { value: { productName, quantity, dueDate } };
}

export function validateStatus(status) {
  if (!ALLOWED_STATUS.includes(status)) {
    return { errors: ['Status must be Pending, In Progress, or Completed'] };
  }
  return { value: status };
}
