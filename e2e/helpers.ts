/** An amount as the Italian pages write it: the space before the euro sign is a non-breaking one. */
export const price = (amount: string) => `${amount}\u00a0€`
