/**
 * Converts markdown formatted text to WhatsApp formatted text
 * @param {string} text - The markdown text to convert
 * @returns {string} - The WhatsApp formatted text
 */
export const markdownToWhatsApp = (text) => {
  if (!text || typeof text !== 'string') {
    return '';
  }

  let converted = text;

  // First, handle code blocks with any number of backticks (protect them from other replacements)
  const codeBlocks = [];
  converted = converted.replace(/`{3,}(\w+)?\n?([\s\S]*?)`{3,}/g, (match, lang, code) => {
    const placeholder = `<!CODEBLOCK_${codeBlocks.length}>`;
    codeBlocks.push(`\`\`\`${code.trim()}\`\`\``);
    return placeholder;
  });

  // Protect inline code before other replacements
  const inlineCodes = [];
  converted = converted.replace(/`([^`\n]+?)`/g, (match, code) => {
    const placeholder = `<!INLINECODE_${inlineCodes.length}>`;
    inlineCodes.push(`\`\`\`${code}\`\`\``);
    return placeholder;
  });

  // Convert headers to bold with line breaks
  converted = converted.replace(/^#{1,6}\s+(.+)$/gm, '*$1*');

  // Convert bold: **text** or __text__ to *text* (but not if already single *)
  converted = converted.replace(/\*\*([^*]+?)\*\*/g, '*$1*');
  converted = converted.replace(/__([^_]+?)__/g, '*$1*');

  // Convert italic: _text_ or *text* to _text_ (handle carefully to avoid bold)
  // Match single asterisks or underscores that are NOT part of bold
  converted = converted.replace(/(?<!\*)\*(?!\*)([^*]+?)\*(?!\*)/g, '_$1_');
  converted = converted.replace(/(?<!_)_(?!_)([^_]+?)_(?!_)/g, '_$1_');

  // Convert strikethrough: ~~text~~ to ~text~
  converted = converted.replace(/~~([^~]+?)~~/g, '~$1~');

  // Convert bullet points to WhatsApp format (• is already correct, but handle * - +)
  converted = converted.replace(/^[*\-+]\s+(.+)$/gm, '• $1');

  // Convert numbered lists (already in correct format, just clean up spacing)
  converted = converted.replace(/^(\d+)\.\s+(.+)$/gm, '$1. $2');

  // Convert links: [text](url) to text (url)
  converted = converted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)');

  // Convert blockquotes: > text to | text
  converted = converted.replace(/^>\s+(.+)$/gm, '| $1');

  // Restore inline code
  inlineCodes.forEach((code, index) => {
    converted = converted.replace(`<!INLINECODE_${index}>`, code);
  });

  // Restore code blocks
  codeBlocks.forEach((block, index) => {
    converted = converted.replace(`<!CODEBLOCK_${index}>`, `\n${block}\n`);
  });

  // Clean up excessive line breaks (more than 2)
  converted = converted.replace(/\n{3,}/g, '\n\n');

  // Clean up excessive spaces
  converted = converted.replace(/ {2,}/g, ' ');

  return converted.trim();
};

/**
 * Converts WhatsApp formatted text back to markdown
 * @param {string} text - The WhatsApp formatted text
 * @returns {string} - The markdown formatted text
 */
export const whatsAppToMarkdown = (text) => {
  if (!text || typeof text !== 'string') {
    return '';
  }

  let converted = text;

  // Convert bold: *text* to **text**
  converted = converted.replace(/\*([^*]+?)\*/g, '**$1**');

  // Convert italic: _text_ to *text*
  converted = converted.replace(/_([^_]+?)_/g, '*$1*');

  // Convert strikethrough: ~text~ to ~~text~~
  converted = converted.replace(/~([^~]+?)~/g, '~~$1~~');

  // Convert monospace: ```text``` to `text`
  converted = converted.replace(/```([^`]+?)```/g, '`$1`');

  // Convert bullet points back
  converted = converted.replace(/^•\s+(.+)$/gm, '* $1');

  // Convert blockquotes back
  converted = converted.replace(/^\|\s+(.+)$/gm, '> $1');

  return converted.trim();
};

/**
 * Escapes WhatsApp special characters
 * @param {string} text - The text to escape
 * @returns {string} - The escaped text
 */
export const escapeWhatsAppFormat = (text) => {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text
    .replace(/\*/g, '\\*')
    .replace(/_/g, '\\_')
    .replace(/~/g, '\\~')
    .replace(/`/g, '\\`');
};

/**
 * Removes all formatting from text
 * @param {string} text - The formatted text
 * @returns {string} - Plain text without formatting
 */
export const stripFormatting = (text) => {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text
    .replace(/[*_~`]/g, '')
    .trim();
};
