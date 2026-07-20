// Cap.16 — full documented lifecycle: AVAILABLE → ASSIGNED → EXECUTING → COMPLETED → AVAILABLE.
// AVAILABLE → COMPLETED directly is explicitly rejected by the doc.

const transitions = {
  AVAILABLE: [{ command: 'Assign', nextState: 'ASSIGNED' }],
  ASSIGNED: [
    { command: 'Execute', nextState: 'EXECUTING' },
    { command: 'Release', nextState: 'AVAILABLE' },
  ],
  EXECUTING: [{ command: 'Complete', nextState: 'COMPLETED' }],
  COMPLETED: [{ command: 'Reset', nextState: 'AVAILABLE' }],
};

export const allowedCommands = (status) => transitions[status] || [];

export const canTransition = (status, command) => allowedCommands(status).some((t) => t.command === command);
