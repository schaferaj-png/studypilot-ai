// ids.ts — makes a random id like "k3j9x0qa" for each new item.
export const newId = (): string => Math.random().toString(36).slice(2, 10);
