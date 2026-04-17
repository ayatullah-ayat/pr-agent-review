const { OpenAI } = require('openai');

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

/**
 * Truncates a string to a maximum length.
 * @param {string} str - Content to truncate.
 * @param {number} maxLength - Maximum character count.
 * @returns {string} truncated string.
 */
function truncateContent(str, maxLength = 40000) {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '\n... [Diff truncated due to size]';
}

/**
 * Analyzes a PR diff and returns a review.
 * @param {Array} files - Array of file objects from GitHub API.
 * @returns {Promise<string>} - Review comment in markdown.
 */
async function analyzePR(files) {
  let combinedDiff = '';
  files.forEach(file => {
    combinedDiff += `File: ${file.filename}\nDiff:\n${file.patch}\n\n`;
  });

  const truncatedDiff = truncateContent(combinedDiff);

  const prompt = `You are a senior software engineer reviewing a pull request.
Analyze the following code diff and identify:
- bugs
- performance issues
- security risks
- bad practices

Provide output in markdown format with sections:
- Summary
- Issues (bulleted)
- Suggestions (bulleted)

---
${truncatedDiff}`;

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Error calling OpenRouter:', error.message);
    throw new Error('Failed to get review from AI');
  }
}

module.exports = { analyzePR };
