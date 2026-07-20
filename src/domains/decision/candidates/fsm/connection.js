// Cap.16 — FSM answers "can this state transition exist?", not "should it?".

const transitions = {
  AT_RISK: [
    { command: 'AssignRunner', nextState: 'PROTECTED' },
    { command: 'PrioritizeBaggage', nextState: 'PROTECTED' },
  ],
};

export const allowedCommands = (status) => transitions[status] || [];

export const canTransition = (status, command) => allowedCommands(status).some((t) => t.command === command);
