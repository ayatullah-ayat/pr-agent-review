const { Octokit } = require('@octokit/rest');
const { createAppAuth } = require('@octokit/auth-app');

/**
 * Creates an authenticated Octokit instance for a specific installation.
 * @param {number} installationId - The GitHub App installation ID.
 * @returns {Octokit}
 */
function getOctokit(installationId) {
  const privateKey = process.env.GITHUB_PRIVATE_KEY.replace(/\\n/g, '\n');
  
  return new Octokit({
    authStrategy: createAppAuth,
    auth: {
      appId: process.env.GITHUB_APP_ID,
      privateKey: privateKey,
      installationId: installationId,
    },
  });
}

/**
 * Fetches the files and their patches for a given PR.
 * @param {Octokit} octokit - Authenticated Octokit instance.
 * @param {string} owner - Repository owner.
 * @param {string} repo - Repository name.
 * @param {number} pull_number - PR number.
 * @returns {Promise<Array>} - Array of file objects with patches.
 */
async function fetchPRFiles(octokit, owner, repo, pull_number) {
  const { data: files } = await octokit.pulls.listFiles({
    owner,
    repo,
    pull_number,
    per_page: 100, // Should be enough for an MVP
  });

  return files.filter(file => {
    // Ignore deleted files (no patch)
    if (!file.patch) return false;
    
    // Ignore files > 5000 lines (requirement)
    if (file.additions + file.deletions > 5000) {
      console.log(`Skipping ${file.filename} due to size (> 5000 lines)`);
      return false;
    }

    // Ignore non-code files (images, binary, lock files)
    const ignoredExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.lock', '.ico', '.pdf'];
    if (ignoredExtensions.some(ext => file.filename.endsWith(ext))) {
      console.log(`Skipping non-code file: ${file.filename}`);
      return false;
    }

    return true;
  });
}

/**
 * Posts a comment to the PR.
 * @param {Octokit} octokit - Authenticated Octokit instance.
 * @param {string} owner - Repository owner.
 * @param {string} repo - Repository name.
 * @param {number} pull_number - PR number.
 * @param {string} body - Comment body (markdown).
 */
async function postPRComment(octokit, owner, repo, pull_number, body) {
  await octokit.issues.createComment({
    owner,
    repo,
    issue_number: pull_number,
    body,
  });
}

module.exports = {
  getOctokit,
  fetchPRFiles,
  postPRComment,
};
