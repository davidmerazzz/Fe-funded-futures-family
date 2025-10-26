export const handleKeyPress = (e) => {
  const char = e.key;
  // Allow only English letters, numbers, and basic punctuation
  if (!/[a-zA-Z0-9\s.,!?]/.test(char)) {
    e.preventDefault();
  }
};
