import { describe, expect, it } from 'vitest'

import {
  SERMON_AUDIENCE_GUIDANCE,
  SERMON_STYLE_GUIDANCE,
  sermonAudienceGuidanceBlock,
  sermonStyleGuidanceBlock,
} from '@/lib/sermon/prompt-guidance'
import { SERMON_AUDIENCE_VALUES, SERMON_STYLE_VALUES } from '@/lib/sermon/options'

/**
 * These eight strings are the model instructions the route used to emit from
 * literal `style === '…' ? '…' : ''` ternaries. They are pinned here because a
 * missing or edited block is a prompt change, not an implementation detail:
 * the old chain silently sent the `STYLE-SPECIFIC GUIDELINES:` heading with no
 * guidance for a style it did not list, and a test that only checked "some
 * text" would not notice the same regression in the record.
 *
 * The block assertions cover the surrounding blank lines. They existed because
 * the old template printed one line per option (the chosen one filled, the
 * rest empty), and the prompt is kept byte-identical to that layout.
 */
const OLD_STYLE_GUIDANCE = {
  expository:
    '- Follow the structure of the text itself\n- Let the passage determine your points\n- Stay close to the biblical author\'s flow and logic',
  topical:
    '- Organize around a theme or topic\n- Draw from multiple related passages\n- Show how this passage contributes to the theme',
  narrative:
    '- Tell the story engagingly\n- Highlight key moments and characters\n- Draw out the narrative arc and resolution',
  thematic:
    '- Explore a theological theme\n- Show how this passage fits the broader biblical witness\n- Connect to other passages that develop the theme',
} as const

const OLD_AUDIENCE_GUIDANCE = {
  general:
    '- Accessible to mixed congregation\n- Clear explanations of technical terms\n- Practical applications\n- Balance of depth and clarity',
  youth:
    '- Use relevant illustrations\n- Address issues they face\n- Interactive and engaging language\n- Application to their world',
  children:
    '- Simple, clear language\n- Visual illustrations and stories\n- Concrete applications\n- Interactive elements',
  scholars:
    '- Deeper theological nuance\n- Engage with scholarly debates\n- More technical language acceptable\n- Academic rigor',
} as const

describe('sermon prompt guidance', () => {
  it('is byte-identical to the eight old prompt strings', () => {
    for (const style of SERMON_STYLE_VALUES) {
      expect(SERMON_STYLE_GUIDANCE[style]).toBe(OLD_STYLE_GUIDANCE[style])
    }
    for (const audience of SERMON_AUDIENCE_VALUES) {
      expect(SERMON_AUDIENCE_GUIDANCE[audience]).toBe(OLD_AUDIENCE_GUIDANCE[audience])
    }
  })

  it('gives every accepted value a non-empty block', () => {
    for (const style of SERMON_STYLE_VALUES) {
      expect(SERMON_STYLE_GUIDANCE[style].length).toBeGreaterThan(0)
    }
    for (const audience of SERMON_AUDIENCE_VALUES) {
      expect(SERMON_AUDIENCE_GUIDANCE[audience].length).toBeGreaterThan(0)
    }
  })

  it('renders the style block in the old one-line-per-style layout', () => {
    expect(sermonStyleGuidanceBlock('expository')).toBe(
      OLD_STYLE_GUIDANCE.expository + '\n\n\n',
    )
    expect(sermonStyleGuidanceBlock('topical')).toBe(
      '\n' + OLD_STYLE_GUIDANCE.topical + '\n\n',
    )
    expect(sermonStyleGuidanceBlock('narrative')).toBe(
      '\n\n' + OLD_STYLE_GUIDANCE.narrative + '\n',
    )
    expect(sermonStyleGuidanceBlock('thematic')).toBe(
      '\n\n\n' + OLD_STYLE_GUIDANCE.thematic,
    )
  })

  it('renders the audience block in the old one-line-per-audience layout', () => {
    expect(sermonAudienceGuidanceBlock('youth')).toBe(
      OLD_AUDIENCE_GUIDANCE.youth + '\n\n\n',
    )
    expect(sermonAudienceGuidanceBlock('children')).toBe(
      '\n' + OLD_AUDIENCE_GUIDANCE.children + '\n\n',
    )
    expect(sermonAudienceGuidanceBlock('scholars')).toBe(
      '\n\n' + OLD_AUDIENCE_GUIDANCE.scholars + '\n',
    )
    expect(sermonAudienceGuidanceBlock('general')).toBe(
      '\n\n\n' + OLD_AUDIENCE_GUIDANCE.general,
    )
  })
})
