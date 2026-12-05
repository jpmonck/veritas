/**
 * Theological Content Generation Engine
 * Generates blog posts, emails, podcasts, social media content, and more
 * 
 * Now queries historical texts database FIRST for faster, more accurate results
 */

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

export interface ContentOptions {
  topic: string;
  audience?: 'general' | 'scholars' | 'youth' | 'children' | 'pastors' | 'students';
  length?: 'short' | 'medium' | 'long' | 'comprehensive';
  style?: 'academic' | 'accessible' | 'devotional' | 'practical';
  includeScripture?: boolean;
  includeApplication?: boolean;
}

export interface BlogPostOptions extends ContentOptions {
  wordCount?: number;
  format?: 'article' | 'list' | 'qa' | 'narrative';
}

export interface PodcastOptions extends ContentOptions {
  duration?: '5' | '15' | '30' | '60';
  format?: 'solo' | 'interview' | 'conversation';
  includeShowNotes?: boolean;
}

export interface EmailOptions extends ContentOptions {
  type?: 'newsletter' | 'devotional' | 'announcement' | 'follow-up';
  personalization?: Record<string, string>;
}

export interface SocialContentOptions {
  platform: 'instagram' | 'twitter' | 'facebook' | 'linkedin' | 'tiktok';
  contentType: 'verse' | 'quote' | 'thread' | 'story' | 'reel';
  passage?: string;
  topic?: string;
}

/**
 * The email generators below take a topic, not a passage, and no Scripture text
 * is fetched for them. A model asked for a "Scripture-focused" devotional will
 * otherwise reproduce a verse from memory and let a reader assume it is the
 * wording of a real edition. This clause states the constraint plainly: with no
 * text supplied, references only, no quotations, no edition attributed.
 */
const SCRIPTURE_HANDLING = `SCRIPTURE HANDLING:
- No Scripture text has been retrieved for this request. Do not print verse quotations and do not attribute wording to any named translation (ESV, NIV, NASB, KJV, CSB, NLT).
- Name passages by reference only. If you paraphrase a passage, mark it as a paraphrase rather than a quotation.`;

export class TheologicalContentEngine {
  /**
   * Generate a comprehensive blog post
   * Now queries historical texts database FIRST for relevant context
   */
  async generateBlogPost(options: BlogPostOptions): Promise<string> {
    const {
      topic,
      audience = 'general',
      length = 'medium',
      style = 'accessible',
      includeScripture = true,
      includeApplication = true,
      wordCount,
      format = 'article',
    } = options;
    
    // Query historical texts FIRST (fast, local database)
    const historicalContext = await this.getHistoricalContext(topic);

    const targetWords = wordCount || 
      (length === 'short' ? 800 : 
       length === 'medium' ? 1200 :
       length === 'long' ? 2000 : 3000);

    const systemPrompt = `You are an expert theological content writer creating ${length} blog posts for ${audience}.

WRITING GUIDELINES:
- Theologically sound and biblically grounded
- ${style === 'academic' ? 'Scholarly depth with citations' : style === 'accessible' ? 'Clear and engaging for general readers' : style === 'devotional' ? 'Warm, personal, spiritually enriching' : 'Practical, actionable, life-application focused'}
- ${includeScripture ? 'Richly reference Scripture throughout' : 'Use Scripture where appropriate'}
- ${includeApplication ? 'Include practical applications and takeaways' : 'Focus on explanation and understanding'}

AUDIENCE-SPECIFIC ADAPTATION:
${audience === 'scholars' ? '- Engage with scholarly debates\n- Technical language acceptable\n- Cite sources and traditions' : ''}
${audience === 'youth' ? '- Relevant to teenage concerns\n- Engaging and interactive\n- Clear applications to their world' : ''}
${audience === 'children' ? '- Simple, concrete language\n- Stories and examples\n- Age-appropriate concepts' : ''}
${audience === 'pastors' ? '- Practical for ministry application\n- Theological depth with pastoral wisdom\n- Ready-to-use insights' : ''}
${audience === 'students' ? '- Educational and clear\n- Builds theological understanding\n- Good for learning' : ''}
${audience === 'general' ? '- Accessible to mixed audience\n- Clear explanations of technical terms\n- Balance depth and clarity' : ''}

FORMAT GUIDELINES:
${format === 'article' ? '- Traditional article structure with introduction, body, conclusion' : ''}
${format === 'list' ? '- Numbered or bulleted list format\n- Each point is clear and distinct' : ''}
${format === 'qa' ? '- Question-and-answer format\n- Address common questions about the topic' : ''}
${format === 'narrative' ? '- Story-driven approach\n- Use narrative to illustrate truth' : ''}

Target length: ~${targetWords} words. Make every word count.`;

    const userPrompt = `Write a ${length} blog post about "${topic}".

FORMAT: ${format}
TARGET LENGTH: ~${targetWords} words

${includeScripture ? 'Include relevant Scripture references throughout.' : ''}
${includeApplication ? 'End with practical applications.' : ''}
${historicalContext ? historicalContext + '\n\nIMPORTANT: Incorporate insights from the historical theology context provided above when relevant.' : ''}

Provide a complete, ready-to-publish blog post.`;

    return await this.callDeepSeek(systemPrompt, userPrompt);
  }

  /**
   * Generate a complete podcast script with show notes
   */
  async generatePodcastScript(options: PodcastOptions): Promise<{ script: string; showNotes: string }> {
    const {
      topic,
      audience = 'general',
      duration = '30',
      format = 'solo',
      includeShowNotes = true,
      style = 'accessible',
    } = options;

    const systemPrompt = `You are an expert podcast producer creating ${duration}-minute podcast content for ${audience}.

PODCAST STRUCTURE:
1. **Hook** (30-60 seconds) - Compelling opening that draws listeners in
2. **Introduction** (1-2 min) - Welcome, topic introduction, context setting
3. **Main Content** - ${duration === '5' ? '3-4 minutes of focused content' : duration === '15' ? '12-13 minutes of content with 2-3 key points' : duration === '30' ? '25-27 minutes with multiple segments' : '55-58 minutes with comprehensive coverage'}
4. **Transition Elements** - Smooth transitions, music cues (marked as [MUSIC])
5. **Conclusion** - Summary and call to action
6. **Outro** - Thank listeners, subscribe reminder, next episode tease

FORMAT-SPECIFIC:
${format === 'solo' ? '- Host speaking directly to audience\n- Clear, conversational tone\n- Natural pacing and pauses marked' : ''}
${format === 'interview' ? '- Host introduction\n- Interview questions for guest\n- Guest response prompts\n- Follow-up questions' : ''}
${format === 'conversation' ? '- Multiple hosts discussing\n- Natural dialogue flow\n- Mark speakers clearly' : ''}

STYLE:
- ${style === 'accessible' ? 'Conversational and engaging' : style === 'academic' ? 'Intellectual but not dry' : style === 'devotional' ? 'Warm and personal' : 'Practical and actionable'}
- Natural speech patterns
- Pacing markers: [PAUSE], [SLOW DOWN], [EMPHASIZE]
- Music cues: [MUSIC: Upbeat] or [MUSIC: Transition]`;

    const userPrompt = `Create a ${duration}-minute ${format} podcast script about "${topic}".

${includeShowNotes ? 'Also create detailed show notes including:\n- Key points (bullet list)\n- Scripture references\n- Resources mentioned\n- Call to action\n- Next steps for listeners' : ''}

Make it engaging, theologically sound, and perfectly timed for ${duration} minutes.`;

    const response = await this.callDeepSeek(systemPrompt, userPrompt);
    
    // Try to extract show notes if they're in the response
    const showNotesMatch = response.match(/SHOW NOTES?[\s\S]*$/i) || response.match(/##? Show Notes[\s\S]*$/i);
    const script = showNotesMatch ? response.substring(0, showNotesMatch.index) : response;
    const showNotes = includeShowNotes && showNotesMatch 
      ? showNotesMatch[0].replace(/^(SHOW NOTES?|##? Show Notes)[:\s]*/i, '').trim()
      : '';

    return { script, showNotes: showNotes || (includeShowNotes ? this.generateDefaultShowNotes(topic, duration) : '') };
  }

  /**
   * Generate email content
   */
  async generateEmail(options: EmailOptions): Promise<string> {
    const {
      topic,
      type = 'newsletter',
      audience = 'general',
      length = 'medium',
      personalization,
    } = options;

    const systemPrompt = `You are an expert email copywriter creating ${type} emails for ${audience}.

EMAIL BEST PRACTICES:
- Clear subject line suggestions (provide 3 options)
- Compelling opening hook
- Well-structured with short paragraphs
- Clear call to action
- Appropriate tone for ${type}
- ${length === 'short' ? 'Concise - get to the point quickly' : length === 'medium' ? 'Balanced - enough detail but not overwhelming' : 'Comprehensive - thorough but still scannable'}

TYPE-SPECIFIC GUIDELINES:
${type === 'newsletter' ? '- Church update format\n- Multiple sections (announcements, devotional, upcoming events)\n- Friendly, community-building tone' : ''}
${type === 'devotional' ? '- Personal, encouraging tone\n- Scripture-focused\n- Brief reflection and application\n- Prayer included' : ''}
${type === 'announcement' ? '- Clear, direct information\n- Important details highlighted\n- Action items clear' : ''}
${type === 'follow-up' ? '- Reference previous sermon/event\n- Deepen engagement\n- Encourage next steps' : ''}

${SCRIPTURE_HANDLING}

${personalization ? `PERSONALIZATION TOKENS:\n${Object.entries(personalization).map(([key, value]) => `- ${key}: ${value}`).join('\n')}` : ''}`;

    const userPrompt = `Create a ${type} email about "${topic}" for ${audience}.

Length: ${length}
${personalization ? `Include personalized elements: ${Object.keys(personalization).join(', ')}` : ''}

Provide the complete email including subject line options.`;

    return await this.callDeepSeek(systemPrompt, userPrompt);
  }

  /**
   * Generate social media content
   */
  async generateSocialContent(options: SocialContentOptions): Promise<string> {
    const { platform, contentType, passage, topic } = options;

    const systemPrompt = `You are a social media content creator specializing in theological content for ${platform}.

PLATFORM-SPECIFIC GUIDELINES:
${platform === 'instagram' ? '- Visual-first thinking\n- Hashtag strategy\n- Engaging captions\n- Story sequence ideas' : ''}
${platform === 'twitter' ? '- Concise, punchy\n- Thread format for longer content\n- Engaging hooks\n- Retweet-worthy' : ''}
${platform === 'facebook' ? '- Community-focused\n- Encouraging engagement\n- Longer-form acceptable\n- Group-friendly' : ''}
${platform === 'linkedin' ? '- Professional faith integration\n- Thought leadership\n- Longer posts welcome\n- Career + faith connections' : ''}
${platform === 'tiktok' ? '- Ultra-concise (under 60 seconds)\n- Hook in first 3 seconds\n- Trend-aware\n- Gen Z language' : ''}

CONTENT TYPE:
${contentType === 'verse' ? 'Create engaging caption for Scripture image\n- Short, powerful reflection\n- Hashtags\n- Call to engagement' : ''}
${contentType === 'quote' ? 'Theologian or biblical quote with context\n- Attribution\n- Brief explanation\n- Modern application' : ''}
${contentType === 'thread' ? 'Multi-tweet thread (Twitter/X)\n- Numbered sequence\n- Each tweet standalone but builds\n- Strong opener and closer' : ''}
${contentType === 'story' ? 'Instagram/Facebook story sequence\n- 5-7 slides\n- Visual-first\n- Swipe-up call to action' : ''}
${contentType === 'reel' ? 'TikTok/Instagram Reel script\n- Hook (first 3 seconds)\n- Main content\n- Closing\n- Caption and hashtags' : ''}`;

    const userPrompt = `Create ${contentType} content for ${platform}${passage ? ` about ${passage}` : topic ? ` about ${topic}` : ''}.

Make it engaging, shareable, and authentic to ${platform}'s culture.`;

    return await this.callDeepSeek(systemPrompt, userPrompt);
  }

  /**
   * Convert sermon transcript into multiple content pieces
   */
  async sermonToContent(sermonText: string, passage: string): Promise<{
    blogPost: string;
    email: string;
    socialPosts: string[];
    podcastScript: string;
  }> {
    const systemPrompt = `You are a content strategist repurposing a sermon into multiple content formats.

Your task: Take this sermon on ${passage} and create:
1. A blog post (800-1000 words) - expanded treatment of sermon theme
2. A follow-up email - encouraging congregation to apply the message
3. 5 social media posts (Instagram/Twitter) - key takeaways, quotes, applications
4. A 15-minute podcast script - audio-friendly version of the sermon

Maintain theological accuracy and pastoral warmth across all formats.`;

    const response = await this.callDeepSeek(
      systemPrompt,
      `Sermon on ${passage}:\n\n${sermonText}\n\n\nCreate all content formats. Clearly separate each section with headers.`
    );

    // Parse the response into different content types
    const sections = {
      blogPost: this.extractSection(response, ['blog', 'article']),
      email: this.extractSection(response, ['email', 'newsletter', 'follow-up']),
      podcastScript: this.extractSection(response, ['podcast', 'audio', 'script']),
      socialPosts: this.extractSocialPosts(response),
    };

    return sections;
  }

  // Helper methods
  private async callDeepSeek(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!DEEPSEEK_API_KEY) {
      throw new Error('DeepSeek API key not configured');
    }

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`DeepSeek error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content ?? '';
  }

  // NOTE: a second `extractSection` used to be declared here. Duplicate class
  // methods are legal JavaScript and the later declaration wins, so this one was
  // dead code and every caller already ran the implementation further down the
  // class. It was removed rather than renamed to keep runtime behaviour identical.

  private extractSocialPosts(text: string): string[] {
    const posts: string[] = [];
    
    // Look for numbered posts or list format
    const numberedMatches = text.matchAll(/^\d+[\.\)]\s*(.+)$/gm);
    for (const match of numberedMatches) {
      if (match[1].length < 280) posts.push(match[1]);
      if (posts.length >= 5) break;
    }
    
    // Fallback: extract quotes or key points
    if (posts.length === 0) {
      const quoteMatches = text.matchAll(/"([^"]{20,200})"/g);
      for (const match of quoteMatches) {
        posts.push(match[1]);
        if (posts.length >= 5) break;
      }
    }
    
    // No fallback list: placeholders such as "Key takeaway" are not posts the
    // model wrote. An empty list is rendered as an honest empty state.
    return posts;
  }

  private generateDefaultShowNotes(topic: string, duration: string): string {
    // This used to return bracketed placeholders ("[Scripture references will
    // be added]") that were rendered as if they were the episode's notes. The
    // honest fallback is a notice, not invented notes.
    return `## Show Notes: ${topic}

The script was generated, but no show-notes section came back with it. The requested run time was ${duration} minutes; the script on the other tab is the complete output.`;
  }

  /**
   * Generate a weekly content bundle (blog + email + multiple social posts)
   */
  async generateWeeklyContentBundle(options: {
    theme: string;
    passage?: string;
    audience?: string;
  }): Promise<{
    blogPost: string;
    email: string;
    socialPosts: string[];
    podcastScript?: string;
  }> {
    const { theme, passage, audience = 'general' } = options;

    // Generate all content in parallel where possible
    const [blogPost, email, socialContent] = await Promise.all([
      this.generateBlogPost({
        topic: passage ? `${theme} - ${passage}` : theme,
        audience: audience as any,
        length: 'medium',
        style: 'accessible',
        includeScripture: true,
        includeApplication: true,
      }),
      this.generateEmail({
        topic: theme,
        type: 'newsletter',
        audience: audience as any,
        length: 'medium',
      }),
      this.generateSocialContent({
        platform: 'instagram',
        contentType: 'verse',
        passage: passage || undefined,
        topic: passage ? undefined : theme,
      }),
    ]);

    // Generate additional social posts
    const socialPosts: string[] = [socialContent];
    
    // Generate 4 more social posts for different platforms
    const additionalSocial = await Promise.all([
      this.generateSocialContent({ platform: 'twitter', contentType: 'thread', topic: theme }),
      this.generateSocialContent({ platform: 'facebook', contentType: 'quote', topic: theme }),
      this.generateSocialContent({ platform: 'linkedin', contentType: 'quote', topic: theme }),
      this.generateSocialContent({ platform: 'instagram', contentType: 'story', topic: theme }),
    ]);

    socialPosts.push(...additionalSocial);

    return {
      blogPost,
      email,
      socialPosts,
    };
  }

  /**
   * Generate crisis response content
   */
  async generateCrisisResponse(options: {
    situation: string;
    biblicalPerspective: string;
    audience?: string;
  }): Promise<{
    pastoralMessage: string;
    blogPost: string;
    email: string;
    socialPost: string;
    prayer: string;
  }> {
    const { situation, biblicalPerspective, audience = 'general' } = options;

    const systemPrompt = `You are a pastoral care specialist responding to a crisis situation with biblical wisdom and theological depth.

SITUATION: ${situation}
BIBLICAL PERSPECTIVE NEEDED: ${biblicalPerspective}

Create content that is:
- Theologically grounded
- Pastoral and compassionate
- Biblically faithful
- Appropriate for ${audience}
- Hopeful but realistic
- Actionable

Provide multiple formats for different communication channels.`;

    const userPrompt = `Create crisis response content for: ${situation}

I need:
1. A pastoral message (for Sunday service or video)
2. A blog post (for website, 800-1000 words)
3. An email to congregation (newsletter format)
4. A social media post (compassionate, appropriate)
5. A prayer (for public or private use)

All content should address ${biblicalPerspective} from Scripture and provide comfort, guidance, and hope.

Format each section clearly with headers.`;

    const response = await this.callDeepSeek(systemPrompt, userPrompt);

    // Parse response into sections
    return {
      pastoralMessage: this.extractSection(response, ['pastoral', 'message', 'service']),
      blogPost: this.extractSection(response, ['blog', 'article', 'post']),
      email: this.extractSection(response, ['email', 'newsletter', 'congregation']),
      socialPost: this.extractSection(response, ['social', 'instagram', 'twitter', 'facebook']),
      prayer: this.extractSection(response, ['prayer']),
    };
  }

  /**
   * Generate an email series (e.g., 7-day devotional course)
   */
  async generateEmailSeries(options: {
    topic: string;
    numberOfEmails: number;
    seriesType: 'devotional' | 'welcome' | 'teaching' | 'seasonal';
    audience?: string;
  }): Promise<Array<{ day: number; subject: string; content: string }>> {
    const { topic, numberOfEmails, seriesType, audience = 'general' } = options;

    const systemPrompt = `You are creating a ${numberOfEmails}-email ${seriesType} series about "${topic}" for ${audience}.

SERIES STRUCTURE:
- Each email should build on the previous one
- Progressive revelation/teaching
- Consistent theme throughout
- Clear daily progression
- Engaging and not repetitive

TYPE-SPECIFIC GUIDELINES:
${seriesType === 'devotional' ? '- Each email: Scripture, reflection, application, prayer\n- Spiritual growth focus\n- Personal and encouraging' : ''}
${seriesType === 'welcome' ? '- Warm introductions\n- Church information\n- Getting started guides\n- Community building\n- Progressive engagement' : ''}
${seriesType === 'teaching' ? '- Educational progression\n- Theological depth building\n- Each email adds new concepts\n- Practical applications\n- Study questions' : ''}
${seriesType === 'seasonal' ? '- Aligned with church calendar (Advent, Lent, etc.)\n- Thematic consistency\n- Appropriate tone for season\n- Historical and theological depth' : ''}

${SCRIPTURE_HANDLING}`;

    const userPrompt = `Create a complete ${numberOfEmails}-email ${seriesType} series about "${topic}".

For each email, provide:
- Subject line (compelling, clear)
- Opening greeting
- Main content (progressively building)
- Call to action or reflection
- Closing

Number each email clearly (Email 1, Email 2, etc.)`;

    const response = await this.callDeepSeek(systemPrompt, userPrompt);

    // Parse into individual emails
    const emails: Array<{ day: number; subject: string; content: string }> = [];
    
    // Try to extract numbered emails
    const emailMatches = response.matchAll(/(?:Email|Day)\s*(\d+)[\s\S]*?(?=(?:Email|Day)\s*\d+|$)/gi);
    for (const match of emailMatches) {
      const dayNum = parseInt(match[1]);
      const content = match[0];
      
      // Extract subject line (look for "Subject:" or first line in quotes)
      const subjectMatch = content.match(/(?:Subject|Subject Line)[:\s]+(.+?)(?:\n|$)/i) || 
                          content.match(/^"([^"]+)"\s*\n/) ||
                          content.match(/^#\s*(.+?)(?:\n|$)/);
      
      emails.push({
        day: dayNum,
        subject: subjectMatch ? subjectMatch[1].trim() : `${seriesType} ${dayNum}: ${topic}`,
        content: content.replace(/^(?:Subject|Subject Line)[:\s]+.+?\n/gi, '').trim(),
      });
    }

    // If parsing failed, split by clear separators
    if (emails.length === 0) {
      const sections = response.split(/(?:^|\n)##?\s*Email|\n##?\s*Day|\n---/i);
      sections.forEach((section, idx) => {
        if (section.trim()) {
          emails.push({
            day: idx + 1,
            subject: `${seriesType} ${idx + 1}: ${topic}`,
            content: section.trim(),
          });
        }
      });
    }

    // Ensure we have the right number
    while (emails.length < numberOfEmails) {
      emails.push({
        day: emails.length + 1,
        subject: `${seriesType} ${emails.length + 1}: ${topic}`,
        content: `[Content for ${seriesType} email ${emails.length + 1}]`,
      });
    }

    return emails.slice(0, numberOfEmails);
  }

  /**
   * Extract a section from AI response
   */
  private extractSection(response: string, keywords: string[]): string {
    const lowerResponse = response.toLowerCase();
    
    for (const keyword of keywords) {
      const regex = new RegExp(`(?:##?\\s*)?(?:${keyword}[^]*?)(.*?)(?=##?\\s*[A-Z]|$)`, 'is');
      const match = response.match(regex);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    
    // Fallback: return a portion if no specific section found
    return response.substring(0, Math.min(1000, response.length));
  }

  /**
   * Generate a content calendar for a year/month
   */
  async generateContentCalendar(options: {
    period: 'month' | 'quarter' | 'year';
    startDate: string; // YYYY-MM-DD
    themes?: string[];
    includeSermonSeries?: boolean;
    includeSeasonal?: boolean;
  }): Promise<{
    period: string;
    startDate: string;
    calendar: Array<{
      date: string;
      dayOfWeek: string;
      suggestedContent: string[];
      themes: string[];
      notes?: string;
    }>;
    summary: string;
  }> {
    const { period, startDate, themes = [], includeSermonSeries = true, includeSeasonal = true } = options;

    const systemPrompt = `You are a content strategist for a church or theological organization. Create a comprehensive content calendar that balances:

- Theological depth and accessibility
- Seasonal church calendar (Advent, Lent, Easter, Pentecost, Ordinary Time)
- Sermon series themes
- Weekly content variety (blog, social, email, podcast)
- Special events and holidays
- Consistent engagement without overwhelming

Create a ${period}ly content calendar starting ${startDate}.`;

    const userPrompt = `Create a ${period} content calendar starting ${startDate}.

${themes.length > 0 ? `PRIORITY THEMES:\n${themes.map(t => `- ${t}`).join('\n')}\n\n` : ''}
REQUIREMENTS:
- ${period === 'month' ? '30 days' : period === 'quarter' ? '90 days' : '365 days'} of content planning
- For each day/week, suggest:
  * Primary content type (blog, social, email, podcast)
  * Theme or topic
  * Suggested passage or theological concept
  * Any special notes (seasonal, sermon series connection, etc.)
${includeSeasonal ? '- Align with church calendar seasons (Advent, Lent, etc.)\n' : ''}
${includeSermonSeries ? '- Include sermon series themes and follow-up content\n' : ''}

Format as a structured calendar with dates, content suggestions, and thematic connections.`;

    const response = await this.callDeepSeek(systemPrompt, userPrompt);

    // Parse the calendar from response
    const calendar: Array<{ date: string; dayOfWeek: string; suggestedContent: string[]; themes: string[]; notes?: string }> = [];
    
    // Try to extract structured calendar data
    const dateMatches = response.matchAll(/(?:^|\n)(?:##?\s*)?(\d{4}-\d{2}-\d{2}|[A-Za-z]+\s+\d{1,2})[^]*?(?=(?:^|\n)(?:##?\s*)?(?:\d{4}-\d{2}-\d{2}|[A-Za-z]+\s+\d{1,2})|$)/gi);
    for (const match of dateMatches) {
      const content = match[0].trim();
      const dateMatch = content.match(/(\d{4}-\d{2}-\d{2}|[A-Za-z]+\s+\d{1,2})/);
      if (dateMatch) {
        const dateStr = dateMatch[1];
        const date = new Date(dateStr);
        calendar.push({
          date: dateStr,
          dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'long' }),
          suggestedContent: this.extractContentTypes(content),
          themes: this.extractThemes(content),
          notes: this.extractNotes(content),
        });
      }
    }

    // If parsing failed, create a basic structure
    if (calendar.length === 0) {
      const start = new Date(startDate);
      const days = period === 'month' ? 30 : period === 'quarter' ? 90 : 365;
      
      for (let i = 0; i < days; i += 7) {
        const date = new Date(start);
        date.setDate(date.getDate() + i);
        calendar.push({
          date: date.toISOString().split('T')[0],
          dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'long' }),
          suggestedContent: ['Weekly blog post', 'Social media content', 'Email newsletter'],
          themes: ['Biblical reflection', 'Practical application'],
        });
      }
    }

    return {
      period,
      startDate,
      calendar: calendar.slice(0, period === 'month' ? 30 : period === 'quarter' ? 90 : 365),
      summary: this.extractSection(response, ['summary', 'overview', 'plan']),
    };
  }

  private extractContentTypes(text: string): string[] {
    const types: string[] = [];
    const contentKeywords = ['blog', 'social', 'email', 'podcast', 'video', 'devotional', 'newsletter'];
    contentKeywords.forEach(keyword => {
      if (text.toLowerCase().includes(keyword)) {
        types.push(keyword.charAt(0).toUpperCase() + keyword.slice(1));
      }
    });
    return types.length > 0 ? types : ['Content'];
  }

  private extractThemes(text: string): string[] {
    const themes: string[] = [];
    const themeMatch = text.match(/(?:theme|topic)[:\s]+(.*?)(?:\n|$)/i);
    if (themeMatch) {
      themes.push(themeMatch[1].trim());
    }
    return themes.length > 0 ? themes : ['Theological reflection'];
  }

  private extractNotes(text: string): string | undefined {
    const noteMatch = text.match(/(?:note|note s|special)[:\s]+(.*?)(?:\n|$)/i);
    return noteMatch ? noteMatch[1].trim() : undefined;
  }

  /**
   * Generate a complete church newsletter
   */
  async generateNewsletter(options: {
    month: string;
    year: number;
    sermonSeries?: string;
    events?: string[];
    themes?: string[];
    includeDevotional?: boolean;
  }): Promise<{
    month: string;
    year: number;
    header: string;
    welcomeMessage: string;
    sermonSeries: string;
    articles: Array<{ title: string; content: string; author?: string }>;
    events: Array<{ date: string; title: string; description: string }>;
    devotional?: string;
    closing: string;
  }> {
    const { month, year, sermonSeries, events = [], themes = [], includeDevotional = true } = options;

    const systemPrompt = `You are creating a monthly church newsletter that:

- Welcomes and connects the congregation
- Highlights upcoming events and opportunities
- Shares sermon series themes and takeaways
- Provides practical spiritual guidance
- Celebrates community life
- Maintains warm, pastoral tone

Create a complete newsletter for ${month} ${year}.`;

    const userPrompt = `Create a complete church newsletter for ${month} ${year}.

${sermonSeries ? `CURRENT SERMON SERIES: ${sermonSeries}\n\n` : ''}
${themes.length > 0 ? `THEMES TO HIGHLIGHT:\n${themes.map(t => `- ${t}`).join('\n')}\n\n` : ''}
${events.length > 0 ? `UPCOMING EVENTS:\n${events.map(e => `- ${e}`).join('\n')}\n\n` : ''}

NEWSLETTER STRUCTURE:
1. Header with month/year and welcoming greeting
2. Welcome message from pastor/leadership (warm, encouraging)
3. Current sermon series highlight (theme, key insights, reflection questions)
4. 2-3 articles:
   - Pastoral article (theological reflection or practical guidance)
   - Ministry spotlight (highlight a ministry or volunteer)
   - Community update (celebrations, needs, prayer requests)
5. Upcoming events calendar
${includeDevotional ? '6. Monthly devotional (Scripture, reflection, application)\n' : ''}
7. Closing message with encouragement and call to action

Make it warm, engaging, and spiritually nourishing.`;

    const response = await this.callDeepSeek(systemPrompt, userPrompt);

    // Parse newsletter sections
    return {
      month,
      year,
      header: this.extractSection(response, ['header', 'title', 'greeting']),
      welcomeMessage: this.extractSection(response, ['welcome', 'greeting', 'pastor']),
      sermonSeries: sermonSeries || this.extractSection(response, ['sermon', 'series']),
      articles: this.extractArticles(response),
      events: this.parseEvents(response, events),
      devotional: includeDevotional ? this.extractSection(response, ['devotional', 'reflection']) : undefined,
      closing: this.extractSection(response, ['closing', 'conclusion', 'final']),
    };
  }

  private extractArticles(response: string): Array<{ title: string; content: string; author?: string }> {
    const articles: Array<{ title: string; content: string; author?: string }> = [];
    
    // Try to find article sections
    const articleMatches = response.matchAll(/(?:##?\s*)?(?:Article|Feature|Spotlight)\s*\d*[:\s]*(.*?)(?=(?:##?\s*)?(?:Article|Feature|Spotlight|\n---|$))/gi);
    for (const match of articleMatches) {
      const content = match[0];
      const titleMatch = content.match(/(?:title|heading)[:\s]+(.+?)(?:\n|$)/i) || content.match(/^##?\s*(.+?)(?:\n|$)/);
      if (titleMatch) {
        articles.push({
          title: titleMatch[1].trim(),
          content: content.replace(/^##?[^]*?title[^]*?\n/gi, '').trim(),
        });
      }
    }

    // Fallback: create articles from sections
    if (articles.length === 0) {
      const sections = response.split(/(?:^|\n)##?\s+/);
      sections.slice(1, 4).forEach(section => {
        const titleMatch = section.match(/^(.+?)(?:\n|$)/);
        if (titleMatch) {
          articles.push({
            title: titleMatch[1].trim(),
            content: section.replace(/^.+?\n/, '').trim(),
          });
        }
      });
    }

    return articles.length > 0 ? articles : [
      { title: 'Pastoral Reflection', content: 'Monthly reflection from leadership' },
      { title: 'Ministry Spotlight', content: 'Highlight of a ministry or volunteer' },
    ];
  }

  private parseEvents(response: string, providedEvents: string[]): Array<{ date: string; title: string; description: string }> {
    const events: Array<{ date: string; title: string; description: string }> = [];
    
    // Use provided events if available
    if (providedEvents.length > 0) {
      providedEvents.forEach(event => {
        const dateMatch = event.match(/(\d{1,2}\/\d{1,2}|\d{4}-\d{2}-\d{2})/);
        events.push({
          date: dateMatch ? dateMatch[1] : 'TBD',
          title: event.replace(/\d{1,2}\/\d{1,2}|\d{4}-\d{2}-\d{2}/, '').trim(),
          description: `Church event: ${event}`,
        });
      });
    }

    // Extract from response if not provided
    if (events.length === 0) {
      const eventMatches = response.matchAll(/(?:event|calendar)[:\s]+(.*?)(?:\n|$)/gi);
      for (const match of eventMatches) {
        const eventText = match[1].trim();
        if (eventText) {
          events.push({
            date: 'TBD',
            title: eventText,
            description: 'Church event',
          });
        }
      }
    }

    return events.length > 0 ? events : [
      { date: 'First Sunday', title: 'Sunday Service', description: 'Weekly worship service' },
    ];
  }

  /**
   * Query historical texts database for relevant quotes/excerpts
   */
  private async getHistoricalContext(topic: string, passage?: string, author?: string): Promise<string> {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        return '';
      }

      const supabase = createClient(supabaseUrl, supabaseKey);
      
      // Build query
      let query = supabase
        .from('historical_texts')
        .select('author, work_title, excerpt, full_text, century, era')
        .limit(5);
      
      // Search by topic/keywords
      if (topic) {
        query = query.or(`full_text.ilike.%${topic}%,topics.cs.{${topic}}`);
      }
      
      // Filter by specific author if provided
      if (author) {
        query = query.ilike('author', `%${author}%`);
      }
      
      const { data, error } = await query;
      
      if (error || !data || data.length === 0) {
        return '';
      }
      
      // Format as context for prompt
      const quotes = data.map((text: any) => {
        const excerpt = text.excerpt || text.full_text?.substring(0, 300) + '...';
        return `- ${text.author} (${text.century}th century, ${text.era}): "${excerpt}" [From: ${text.work_title}]`;
      }).join('\n');
      
      return `\n\nHISTORICAL THEOLOGY CONTEXT (from database):\n${quotes}\n\nUse these insights to inform your writing.`;
    } catch (error) {
      console.warn('Error fetching historical context:', error);
      return '';
    }
  }

  /**
   * Generate academic content (abstract, proposal, commentary)
   * Now queries historical texts database FIRST for relevant quotes
   */
  async generateAcademicContent(options: {
    type: 'abstract' | 'proposal' | 'commentary' | 'paper';
    topic: string;
    passage?: string;
    context?: string;
    requirements?: string;
  }): Promise<{
    type: string;
    topic: string;
    content: string;
    structured?: any;
  }> {
    const { type, topic, passage, context, requirements } = options;
    
    // Query historical texts FIRST (fast, local database)
    const historicalContext = await this.getHistoricalContext(topic, passage);

    const systemPrompts = {
      abstract: `You are an academic theologian writing a compelling conference abstract or journal article abstract.
      
Create an abstract that:
- Clearly states the research question or thesis
- Summarizes methodology and approach
- Highlights key findings or arguments
- Shows significance for the field
- Is concise (150-300 words typically)
- Uses appropriate academic language`,

      proposal: `You are writing a research proposal or book proposal for theological work.

Create a proposal that includes:
- Clear thesis statement or research question
- Literature review and positioning
- Methodology and approach
- Expected contributions to the field
- Outline of chapters/sections
- Timeline and resources needed
- Significance and impact`,

      commentary: `You are writing verse-by-verse biblical commentary.

Create commentary that:
- Provides exegetical analysis
- Explores original language insights
- Addresses historical context
- Discusses theological significance
- Engages with scholarly debates
- Offers practical application
- Maintains academic rigor`,

      paper: `You are writing an academic theological paper.

Create a paper that:
- Has clear thesis and structure
- Engages with primary and secondary sources
- Uses proper academic citation
- Demonstrates critical thinking
- Makes original contribution
- Follows academic writing conventions`,
    };

    const userPrompt = `Create a ${type} on the topic: ${topic}

${passage ? `PRIMARY PASSAGE: ${passage}\n\n` : ''}
${context ? `CONTEXT: ${context}\n\n` : ''}
${requirements ? `SPECIFIC REQUIREMENTS:\n${requirements}\n\n` : ''}
${historicalContext ? historicalContext : ''}

${type === 'abstract' ? 'Keep it to 150-300 words, compelling and clear.\n' : ''}
${type === 'proposal' ? 'Include all standard proposal sections with detailed outline.\n' : ''}
${type === 'commentary' ? 'Provide verse-by-verse analysis with theological depth.\n' : ''}
${type === 'paper' ? 'Write a complete academic paper with proper structure and citations.\n' : ''}

${historicalContext ? 'IMPORTANT: Incorporate insights from the historical theology context provided above. Cite specific theologians when referencing their work.' : ''}

Format professionally and ready for academic use.`;

    const content = await this.callDeepSeek(systemPrompts[type], userPrompt);

    return {
      type,
      topic,
      content,
    };
  }
}

