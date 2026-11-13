import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Code, Key, Zap } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

// Same document as `/api-access/details`. That page is the one linked from the
// API catalogue, so it stays canonical and this route points at it.
export const metadata: Metadata = pageMetadata({
  title: "Sermon Generator API — Veritas ex omnia",
  description:
    "Request parameters, response shape, rate limits, and error codes for the Sermon Generator endpoint.",
  path: "/api-access/details",
})

export default function SermonGeneratorAPIDocs() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link
          href="/api-access"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to API Access
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">Sermon Generator API</h1>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 text-sm">
                  <div>
                    <strong>Endpoint:</strong> POST /api/sermon/generate
                  </div>
                  <div>
                    <strong>Authentication:</strong> API Key Required
                  </div>
                </div>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Overview</h2>
            <p className="text-muted-foreground leading-relaxed">
              The Sermon Generator API allows you to create complete, theologically sound sermons programmatically based
              on Scripture passages, topics, or themes. This powerful tool can generate sermons in various styles,
              lengths, and for different audiences while maintaining exegetical accuracy.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Quick Start</h2>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <pre className="text-sm overflow-x-auto">
                  <code className="text-foreground">
                    {`// Generate a 30-minute expository sermon on John 3:16
const response = await fetch('https://veritasapp.vercel.app/api/sermon/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: JSON.stringify({
    passage: 'John 3:16',
    duration: 30,
    style: 'expository'
  })
});

const sermon = await response.json();
console.log(sermon.title); // "God's Unfathomable Love"`}
                  </code>
                </pre>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Request Parameters</h2>
            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">Parameter</th>
                    <th className="border border-border p-2 text-left">Type</th>
                    <th className="border border-border p-2 text-left">Required</th>
                    <th className="border border-border p-2 text-left">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2 font-mono text-sm">passage</td>
                    <td className="border border-border p-2">string</td>
                    <td className="border border-border p-2">Yes</td>
                    <td className="border border-border p-2">
                      Bible passage reference (e.g., &quot;John 3:16&quot;, &quot;Romans 8:28-39&quot;)
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-mono text-sm">duration</td>
                    <td className="border border-border p-2">number</td>
                    <td className="border border-border p-2">Yes</td>
                    <td className="border border-border p-2">Sermon length in minutes (15, 30, 45, 60)</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-mono text-sm">style</td>
                    <td className="border border-border p-2">string</td>
                    <td className="border border-border p-2">No</td>
                    <td className="border border-border p-2">
                      &quot;expository&quot;, &quot;topical&quot;, &quot;narrative&quot;, &quot;thematic&quot;
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-mono text-sm">audience</td>
                    <td className="border border-border p-2">string</td>
                    <td className="border border-border p-2">No</td>
                    <td className="border border-border p-2">
                      &quot;congregation&quot;, &quot;academic&quot;, &quot;youth&quot;, &quot;multicultural&quot;
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-mono text-sm">includeApplications</td>
                    <td className="border border-border p-2">boolean</td>
                    <td className="border border-border p-2">No</td>
                    <td className="border border-border p-2">Include practical life applications</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-mono text-sm">includeIllustrations</td>
                    <td className="border border-border p-2">boolean</td>
                    <td className="border border-border p-2">No</td>
                    <td className="border border-border p-2">Include stories and examples</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-mono text-sm">denominationalContext</td>
                    <td className="border border-border p-2">string</td>
                    <td className="border border-border p-2">No</td>
                    <td className="border border-border p-2">
                      &quot;interdenominational&quot;, &quot;reformed&quot;, &quot;methodist&quot;, &quot;baptist&quot;,
                      etc.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Response Format</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The API returns a comprehensive sermon object with the following structure:
            </p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <pre className="text-xs overflow-x-auto">
                  <code className="text-foreground">
                    {`{
  "sermon": {
    "id": "sermon_abc123",
    "title": "God's Unfathomable Love",
    "passage": "John 3:16",
    "duration": 30,
    "wordCount": 4500,
    "estimatedDeliveryTime": "28-32 minutes",
    "structure": {
      "introduction": {
        "text": "In a world searching for love...",
        "estimatedTime": "3 minutes"
      },
      "points": [
        {
          "point": "The Scope of God's Love",
          "explanation": "For God so loved the world...",
          "scripture": "1 John 4:7-12",
          "application": "How this truth transforms...",
          "illustration": "Story of adoptive parents...",
          "estimatedTime": "8 minutes"
        }
      ],
      "conclusion": {
        "text": "As we've seen today...",
        "estimatedTime": "4 minutes"
      }
    },
    "fullText": "Complete sermon manuscript...",
    "keyThemes": ["love", "salvation", "sacrifice"],
    "crossReferences": ["Romans 5:8", "Ephesians 2:4-5"],
    "originalLanguageInsights": [
      {
        "word": "ἀγάπη",
        "transliteration": "agapē",
        "definition": "Self-sacrificial love",
        "significance": "Different from other Greek words..."
      }
    ],
    "generatedAt": "2024-01-15T10:30:00Z",
    "apiVersion": "1.2.0"
  },
  "metadata": {
    "processingTime": "4.2 seconds",
    "modelVersion": "deepseek-theology-2.1",
    "confidenceScore": 0.94
  }
}`}
                  </code>
                </pre>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Code Examples</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Python Example</h3>
            <Card className="bg-muted mb-4">
              <CardContent className="p-6">
                <pre className="text-sm overflow-x-auto">
                  <code className="text-foreground">
                    {`import requests

def generate_sermon(api_key, passage, duration=30):
    url = "https://veritasapp.vercel.app/api/sermon/generate"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }
    data = {
        "passage": passage,
        "duration": duration,
        "style": "expository",
        "includeApplications": True,
        "includeIllustrations": True
    }
    
    response = requests.post(url, headers=headers, json=data)
    
    if response.status_code == 200:
        return response.json()
    else:
        raise Exception(f"API Error: {response.status_code}")

# Usage
sermon = generate_sermon("your_api_key", "John 3:16", 30)
print(f"Sermon Title: {sermon['sermon']['title']}")`}
                  </code>
                </pre>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3">Node.js Example</h3>
            <Card className="bg-muted mb-4">
              <CardContent className="p-6">
                <pre className="text-sm overflow-x-auto">
                  <code className="text-foreground">
                    {`const generateSermon = async (passage, duration = 30) => {
  const response = await fetch(
    'https://veritasapp.vercel.app/api/sermon/generate',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_API_KEY'
      },
      body: JSON.stringify({
        passage,
        duration,
        style: 'expository',
        audience: 'congregation',
        includeApplications: true,
        includeIllustrations: true
      })
    }
  );
  
  if (!response.ok) {
    throw new Error(\`HTTP error! status: \${response.status}\`);
  }
  
  return await response.json();
};

// Usage with error handling
generateSermon('Romans 8:28-30', 45)
  .then(sermon => {
    console.log('Generated sermon:', sermon.sermon.title);
  })
  .catch(error => {
    console.error('Error generating sermon:', error);
  });`}
                  </code>
                </pre>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Error Handling</h2>
            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">HTTP Status</th>
                    <th className="border border-border p-2 text-left">Error Code</th>
                    <th className="border border-border p-2 text-left">Description</th>
                    <th className="border border-border p-2 text-left">Solution</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2">400</td>
                    <td className="border border-border p-2 font-mono text-sm">INVALID_PASSAGE</td>
                    <td className="border border-border p-2">Unable to parse Bible reference</td>
                    <td className="border border-border p-2">Use standard book/chapter/verse format</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">401</td>
                    <td className="border border-border p-2 font-mono text-sm">UNAUTHORIZED</td>
                    <td className="border border-border p-2">Invalid or missing API key</td>
                    <td className="border border-border p-2">Check your API key and authentication</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">429</td>
                    <td className="border border-border p-2 font-mono text-sm">RATE_LIMIT_EXCEEDED</td>
                    <td className="border border-border p-2">Too many requests</td>
                    <td className="border border-border p-2">Wait or upgrade your plan</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">500</td>
                    <td className="border border-border p-2 font-mono text-sm">INTERNAL_ERROR</td>
                    <td className="border border-border p-2">Server-side issue</td>
                    <td className="border border-border p-2">Retry with exponential backoff</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Rate Limits</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="font-semibold text-foreground mb-2">Free Tier</h4>
                  <p className="text-2xl text-accent mb-2">50</p>
                  <p className="text-muted-foreground text-sm">requests/day</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="font-semibold text-foreground mb-2">Basic</h4>
                  <p className="text-2xl text-accent mb-2">500</p>
                  <p className="text-muted-foreground text-sm">requests/day</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="font-semibold text-foreground mb-2">Professional</h4>
                  <p className="text-2xl text-accent mb-2">5,000</p>
                  <p className="text-muted-foreground text-sm">requests/day</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <h4 className="font-mono text-foreground mb-2">Enterprise</h4>
                  <p className="text-lg text-accent mb-2">Custom</p>
                  <p className="text-muted-foreground text-sm">unlimited</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Best Practices</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Validate passages first:</strong> Use the /api/passage/validate endpoint before generating
                    sermons
                  </li>
                  <li>
                    <strong>Cache responses:</strong> Sermons for the same passage/style can be cached for 24 hours
                  </li>
                  <li>
                    <strong>Handle rate limits:</strong> Implement exponential backoff for retries
                  </li>
                  <li>
                    <strong>Customize generated content:</strong> Always review and adapt sermons for your specific
                    context
                  </li>
                  <li>
                    <strong>Monitor usage:</strong> Track your API calls to avoid unexpected limits
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Use Cases</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Church Management Systems</h4>
                  <p className="text-muted-foreground">
                    Integrate sermon preparation directly into your church software for pastors and ministry teams.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Bible Study Apps</h4>
                  <p className="text-muted-foreground">
                    Provide sermon outlines and teaching materials for small group leaders.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Theological Education</h4>
                  <p className="text-muted-foreground">
                    Help seminary students learn sermon construction and exegetical preaching.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Content Platforms</h4>
                  <p className="text-muted-foreground">
                    Generate biblical content for blogs, podcasts, and social media.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Ready to Get Started?</h3>
              <p className="text-muted-foreground mb-4">
                Get your API key and start integrating sermon generation into your applications today.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button className="bg-primary text-primary-foreground">
                  <Key className="w-4 h-4 mr-2" />
                  Get API Key
                </Button>
                <Button variant="outline">
                  <Code className="w-4 h-4 mr-2" />
                  View API Playground
                </Button>
                <Button variant="outline">
                  <Zap className="w-4 h-4 mr-2" />
                  Download SDK
                </Button>
              </div>
            </CardContent>
          </Card>
        </article>
      </div>
    </div>
  )
}

