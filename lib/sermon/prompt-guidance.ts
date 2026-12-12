/**
 * The prompt guidance each sermon style and audience contributes, server-side.
 *
 * This is deliberately **not** import-free-shared like `lib/sermon/options.ts`.
 * The labels there are rendered in the reader's browser; these strings are
 * model instructions and belong only to the route. Keeping them in a separate
 * server module keeps the prompt text out of the client bundle.
 *
 * The records are exhaustive by type. `Record<SermonStyle, string>` makes a
 * style added to `SERMON_STYLES` a **compile error** here rather than a prompt
 * with the `STYLE-SPECIFIC GUIDELINES:` heading and no guidance after it. The
 * route previously branched on literal `style === 'expository' ? … : ''`
 * ternaries, which accepted a fifth style from Zod and the form and silently
 * sent the model no instruction for it.
 *
 * The strings are copied byte-for-byte from those ternaries; changing one
 * changes what the model is told.
 */
import {
  SERMON_AUDIENCE_VALUES,
  SERMON_STYLE_VALUES,
  type SermonAudience,
  type SermonStyle,
} from './options'

export const SERMON_STYLE_GUIDANCE: Record<SermonStyle, string> = {
  expository:
    '- Follow the structure of the text itself\n- Let the passage determine your points\n- Stay close to the biblical author\'s flow and logic',
  topical:
    '- Organize around a theme or topic\n- Draw from multiple related passages\n- Show how this passage contributes to the theme',
  narrative:
    '- Tell the story engagingly\n- Highlight key moments and characters\n- Draw out the narrative arc and resolution',
  thematic:
    '- Explore a theological theme\n- Show how this passage fits the broader biblical witness\n- Connect to other passages that develop the theme',
}

export const SERMON_AUDIENCE_GUIDANCE: Record<SermonAudience, string> = {
  general:
    '- Accessible to mixed congregation\n- Clear explanations of technical terms\n- Practical applications\n- Balance of depth and clarity',
  youth:
    '- Use relevant illustrations\n- Address issues they face\n- Interactive and engaging language\n- Application to their world',
  children:
    '- Simple, clear language\n- Visual illustrations and stories\n- Concrete applications\n- Interactive elements',
  scholars:
    '- Deeper theological nuance\n- Engage with scholarly debates\n- More technical language acceptable\n- Academic rigor',
}

/**
 * The order the audience ternaries were written in: `general` was the last
 * branch, although it is the first row of `SERMON_AUDIENCES`. The prompt keeps
 * that order so the rendered text stays byte-identical to the old template,
 * which emitted one line per audience and therefore left blank lines above the
 * selected one. The record is exhaustive, so a fifth audience added to
 * `SERMON_AUDIENCES` is a compile error here as well as in the guidance record.
 */
const AUDIENCE_PROMPT_ORDER: Record<SermonAudience, number> = {
  youth: 0,
  children: 1,
  scholars: 2,
  general: 3,
}

const AUDIENCE_PROMPT_VALUES = [...SERMON_AUDIENCE_VALUES].sort(
  (a, b) => AUDIENCE_PROMPT_ORDER[a] - AUDIENCE_PROMPT_ORDER[b],
)

/**
 * The style section of the system prompt.
 *
 * It renders one line per style — the selected one carrying its guidance, the
 * others empty — because that is the layout the old ternary chain produced and
 * the prompt is pinned byte-for-byte. A style added to `SERMON_STYLES` is
 * emitted automatically and, if its guidance is missing, fails to compile.
 */
export function sermonStyleGuidanceBlock(style: SermonStyle): string {
  return SERMON_STYLE_VALUES.map((value) =>
    value === style ? SERMON_STYLE_GUIDANCE[value] : '',
  ).join('\n')
}

/** The audience section of the system prompt; see `sermonStyleGuidanceBlock`. */
export function sermonAudienceGuidanceBlock(audience: SermonAudience): string {
  return AUDIENCE_PROMPT_VALUES.map((value) =>
    value === audience ? SERMON_AUDIENCE_GUIDANCE[value] : '',
  ).join('\n')
}
