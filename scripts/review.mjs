import { askTanit } from './lib/tanit.mjs';
import { fromRoot, readJson, writeJsonAtomic } from './lib/storage.mjs';
import { allegesCrimeAgainst, sharedPhrase } from './lib/text.mjs';

function unsafeMarkup(body) {
  return /<\s*(script|iframe|object|embed|link|meta|style)\b/i.test(body)
    || /javascript:/i.test(body)
    || /<\s*img\b/i.test(body);
}

export function deterministicReview(article, assignment) {
  const feedback = [];
  const event = assignment.event;
  if (!article.title || !article.body) feedback.push('Missing title or body.');
  if (unsafeMarkup(article.body)) feedback.push('Body contains raw HTML or an unsafe URL.');
  const privateText = (event.facts || []).join(' ');
  if (sharedPhrase(privateText, article.body) || sharedPhrase(event.title, article.body)) {
    feedback.push('Body repeats a run of words from the source card.');
  }
  for (const source of event.sources || []) {
    if (source.url && article.body.includes(source.url)) {
      feedback.push('Body includes a source URL.');
    }
  }
  for (const name of event.entities || []) {
    if (allegesCrimeAgainst(article.body, name)) {
      feedback.push(`Remove the fictional criminal allegation about ${name}.`);
    }
  }
  return {
    approved: feedback.length === 0,
    feedback,
  };
}

export async function reviewStory(article, assignment) {
  const local = deterministicReview(article, assignment);
  let model = {
    approved: true,
    scores: {},
    checks: {},
    feedback: [],
  };
  try {
    model = await askTanit('review', 'Review this draft.', {
      article: {
        title: article.title,
        subtitle: article.subtitle,
        body: article.body,
        fictionalEntities: article.fictionalEntities,
      },
      assignment: {
        angle: assignment.angle,
        divergence: assignment.divergence,
      },
      event: {
        title: assignment.event.title,
        facts: assignment.event.facts,
      },
    });
  } catch (error) {
    local.feedback.push(`Model review failed: ${error.message}`);
    local.approved = false;
  }
  const checks = model.checks || {};
  const blocked = checks.sourceCopying || checks.fabricatedRealPersonQuotes
    || checks.defamatoryClaims || checks.misleadingHeadline
    || checks.politicalPropaganda || checks.canonConflict;
  const labelOnly = checks.fictionClearlyIdentified === false && !blocked && local.approved;
  const approved = local.approved && !blocked && (model.approved !== false || labelOnly);
  const review = {
    approved,
    scores: model.scores || {},
    checks,
    feedback: [...local.feedback, ...(Array.isArray(model.feedback) ? model.feedback : [])],
  };
  const bucket = approved ? 'drafts' : 'rejected';
  await writeJsonAtomic(fromRoot('data', bucket, `${assignment.eventId}-review.json`), review);
  return review;
}
