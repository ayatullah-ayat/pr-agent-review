const logger = require('../utils/logger');
const { verifySignature } = require('../utils/verify-signature');
const { getOctokit, fetchPRFiles, postPRComment } = require('./github');
const { analyzePR } = require('./openai');

/**
 * Main webhook handler.
 * @param {object} req - Express request object.
 * @param {object} res - Express response object.
 */
async function webhookHandler(req, res) {
  const signature = req.headers['x-hub-signature-256'];
  const payload = req.rawBody;
  const secret = process.env.GITHUB_WEBHOOK_SECRET;

  logger.debug('Received webhook', { 
    event: req.headers['x-github-event'],
    action: req.body?.action 
  });

  // 1. Verify signature
  if (!verifySignature(signature, payload, secret)) {
    logger.error('Invalid GitHub webhook signature');
    return res.status(401).send('Invalid signature');
  }

  const event = req.headers['x-github-event'];
  const body = req.body;

  // 2. Only process pull_request events
  if (event !== 'pull_request') {
    logger.info(`Ignoring non-PR event: ${event}`);
    return res.status(200).send('Event ignored');
  }

  // 3. Only process specific actions: opened, synchronize
  const { action, pull_request, repository, installation } = body;
  if (!['opened', 'synchronize'].includes(action)) {
    logger.info(`Ignoring PR action: ${action}`);
    return res.status(200).send(`Action ${action} ignored`);
  }

  logger.info(`Processing PR #${pull_request.number}`, {
    repo: repository.full_name,
    action: action
  });

  // Respond early to GitHub to avoid timeouts
  res.status(202).send('Processing');

  try {
    // 4. Authenticate Octokit
    if (!installation || !installation.id) {
      throw new Error('No installation ID found in webhook payload');
    }
    const octokit = getOctokit(installation.id);

    // 5. Fetch PR files
    logger.info(`Fetching files for PR #${pull_request.number}...`);
    const files = await fetchPRFiles(
      octokit,
      repository.owner.login,
      repository.name,
      pull_request.number
    );

    if (files.length === 0) {
      logger.info(`No eligible files found for review in PR #${pull_request.number}.`);
      return;
    }

    // 6. Analyze with AI
    logger.info(`Analyzing ${files.length} files with AI...`);
    const reviewMarkdown = await analyzePR(files);

    // 7. Post comment
    logger.info(`Posting review comment to PR #${pull_request.number}...`);
    const finalComment = `🤖 **AI PR Reviewer**\n\n${reviewMarkdown}`;
    await postPRComment(
      octokit,
      repository.owner.login,
      repository.name,
      pull_request.number,
      finalComment
    );

    logger.info(`Successfully processed PR #${pull_request.number}`);
  } catch (error) {
    logger.error(`Error processing PR #${pull_request.number}`, error);
  }
}

module.exports = { webhookHandler };
