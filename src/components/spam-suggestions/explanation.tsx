import React from 'react'

import SectionHeading from '@components/ui/section-heading'
import { SpamExplanation, SpamExplanationOutcome, SpamSensitivity } from '@types'

// Each sign the inbound service can report, in plain words. They describe what its spam-score.ts checks.
const SIGNS: ReadonlyMap<string, string> = new Map([
  ['ses-fail', 'It failed our spam or virus scan when it arrived.'],
  ['ses-gray', "Our spam scan wasn't sure about it."],
  ['dmarc-fail', "We couldn't confirm it came from the address it shows."],
  ['display-name-mismatch', "Replies go to an address that doesn't match the sender's name."],
  ['spf-fail', "It came through a mail server the sender's domain doesn't approve."],
  ['dkim-fail', "Its digital signature didn't check out, so it may be forged or altered."],
  ['zero-width-domain', 'It hides invisible characters in or beside your domain name.'],
  ['merge-tag', 'It has a blank meant for a name, such as {{First Name}}, or greets someone by email address.'],
  ['reply-opt-out', 'It tells you how to stop hearing from the sender, such as “reply STOP”.'],
  ['whatsapp', 'It gives a WhatsApp contact or asks you to use WhatsApp.'],
  ['fake-reply', "Its subject starts with “Re:” or “Reminder”, but it doesn't answer an earlier email."],
  ['self-addressed', "It's addressed to the sender, which hides who else got it."],
  ['pitch-vocab', 'It uses phrases common in sales pitches.'],
])

const OUTCOMES: ReadonlySet<unknown> = new Set<SpamExplanationOutcome>(['belowThreshold', 'trusted', 'caughtNow'])

const SENSITIVITY_LABELS: Readonly<Record<SpamSensitivity, string>> = { high: 'High', low: 'Low', medium: 'Medium' }

// The API's explanation, or undefined when it is missing, malformed or has an outcome we don't know. The dialog then
// works as it does for an email with no recorded result.
export const parseExplanation = (value: unknown): SpamExplanation | undefined => {
  const candidate = value as Partial<Record<keyof SpamExplanation, unknown>> | null | undefined
  return OUTCOMES.has(candidate?.outcome) &&
    typeof candidate?.sensitivity === 'string' &&
    Object.hasOwn(SENSITIVITY_LABELS, candidate.sensitivity) &&
    Array.isArray(candidate.signals) &&
    candidate.signals.every((signal) => typeof signal === 'string')
    ? (candidate as SpamExplanation)
    : undefined
}

const caughtNowSentence = (signals: string[]): string =>
  signals.includes('ses-fail')
    ? 'Mail that fails our spam or virus scan always goes to Spam. You may have moved this email out of Spam before.'
    : 'With your current settings, mail like this already goes to Spam. Your settings may have changed since it arrived, or you may have moved it out of Spam before.'

const reasonSentence = (
  { outcome, sensitivity, signals }: SpamExplanation,
  { hasSuggestions, needsRemoval, offersRaise }: Omit<ExplanationProps, 'explanation'>,
): string => {
  const nothingSuspicious = signals.length === 0
  switch (outcome) {
    case 'trusted':
      return [
        // Mail can pass on its server's check alone, so with that sign, "verify it" would contradict the list below.
        signals.includes('dmarc-fail')
          ? 'You trust this sender, and we verified the server that sent this email, so your spam filter let it through.'
          : 'You trust this sender, so your spam filter lets their mail through when we can verify it.',
        ...(needsRemoval
          ? [
              'Any other change here will catch mail like it only if you also remove every trusted entry for this sender.',
            ]
          : []),
        ...(offersRaise
          ? [`Removing the sender alone won't catch mail like it at ${SENSITIVITY_LABELS[sensitivity]} sensitivity.`]
          : []),
        ...(nothingSuspicious ? ['Nothing about the email looked suspicious.'] : []),
      ].join(' ')
    case 'caughtNow':
      return [
        caughtNowSentence(signals),
        ...(hasSuggestions ? ["You don't need to change anything. The changes below would catch more mail."] : []),
      ].join(' ')
    default:
      return nothingSuspicious
        ? 'Nothing about this email looked suspicious to your spam filter.'
        : `This email looked suspicious, but not enough to go to Spam at ${SENSITIVITY_LABELS[sensitivity]} sensitivity.`
  }
}

export interface ExplanationProps {
  explanation: SpamExplanation
  hasSuggestions: boolean
  // Whether the dialog offers changes that do nothing while the sender is trusted.
  needsRemoval: boolean
  // Whether the dialog offers to raise sensitivity. For a trusted sender the API does so only when removing them would not
  // be enough.
  offersRaise: boolean
}

const Explanation = ({ explanation, ...offered }: ExplanationProps): React.ReactNode => {
  // Signs we have no words for are left out.
  const signs = explanation.signals.flatMap((signal) => SIGNS.get(signal) ?? [])
  return (
    <div className="mb-4 mt-3">
      <SectionHeading as="h3" tone="strong">
        Why it got through
      </SectionHeading>
      <p className="mt-0.5" style={{ color: 'var(--text-paper)' }}>
        {reasonSentence(explanation, offered)}
      </p>
      {signs.length > 0 && (
        <>
          <p className="mt-2">What looked suspicious:</p>
          <ul className="list-disc pl-5">
            {signs.map((sign) => (
              <li key={sign}>{sign}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export default Explanation
