// ids.ts — makes a new unique id (a "UUID") for each new item,
// in the same format the database uses.
export const newId = (): string => crypto.randomUUID();
