// Cap.17 — expands each allowed command into concrete, parameterized candidates. Never ranks or optimizes.

const expand = (command) => {
  if (command.type === 'AssignRunner') {
    return command.eligibleRunners.map((runnerId) => ({
      candidateId: `cand-runner-${runnerId}`,
      command: { type: 'AssignRunner', parameters: { runnerId } },
    }));
  }
  return [{ candidateId: `cand-${command.type.toLowerCase()}`, command: { type: command.type, parameters: {} } }];
};

export const generate = (allowedCommands) => allowedCommands.flatMap(expand);
