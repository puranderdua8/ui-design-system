// A boolean attribute that is present reads "" (the attribute types say so), and
// React sets that "" as a property, where plain truthiness would turn it off.
export const isOn = (value: unknown) => value === "" || Boolean(value);
