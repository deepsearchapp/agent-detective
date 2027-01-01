// Writers and agents type curly quotes and long dashes. Keys and RFC text files use the plain forms.
export const plain = s => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/[—―]/g, '--').replace(/[‐-–−]/g, '-')
