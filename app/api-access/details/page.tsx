import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { ArrowLeft, Code, FileText } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Sermon Generator API — Veritas ex omnia",
  description:
    "Request parameters, response shape, rate limits, and error codes for the Sermon Generator endpoint.",
  path: "/api-access/details",
})

const apiDocs = {
  sermon: {
    endpoint: "POST /api/sermon/generate",
    description: "Generate complete sermons based on Scripture passages, topics, or themes",
    authentication: "Requires API key in Authorization header: `Bearer YOUR_API_KEY`",
    requestBody: {
      passage: { type: "string", required: true, example: "John 3:16", description: "Bible passage reference" },
      duration: {
        type: "number",
        required: true,
        example: 30,
        description: "Sermon length in minutes (15, 30, 45, 60)",
      },
      style: {
        type: "string",
        required: false,
        example: "expository",
        options: ["expository", "topical", "narrative", "thematic"],
        description: "Sermon style",
      },
      audience: {
        type: "string",
        required: false,
        example: "general",
        options: ["general", "youth", "children", "scholars"],
        description: "Target audience",
      },
      includeIllustrations: {
        type: "boolean",
        required: false,
        example: true,
        description: "Include stories and examples",
      },
      includeApplication: {
        type: "boolean",
        required: false,
        example: true,
        description: "Include practical applications",
      },
      personalAnecdotes: {
        type: "string",
        required: false,
        example: "A time when I struggled with forgiveness...",
        description: "Personal stories to weave into the sermon",
      },
    },
    response: {
      success: true,
      sermon: {
        passage: "John 3:16",
        duration: "30",
        style: "expository",
        audience: "general",
        content: "Complete sermon text...",
        mainPoint: "God's love is demonstrated through the gift of His Son",
        targetWordCount: 4500,
        actualWordCount: 4523,
      },
    },
    examples: {
      javascript: `async function generateSermon() {
  const response = await fetch('/api/sermon/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_API_KEY'
    },
    body: JSON.stringify({
      passage: 'John 3:16',
      duration: 30,
      style: 'expository',
      audience: 'general',
      includeIllustrations: true,
      includeApplication: true
    })
  });
  
  const result = await response.json();
  return result.sermon;
}`,
      python: `import requests

def generate_sermon():
    response = requests.post(
        'https://veritasapp.vercel.app/api/sermon/generate',
        headers={
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_API_KEY'
        },
        json={
            'passage': 'John 3:16',
            'duration': 30,
            'style': 'expository',
            'audience': 'general',
            'includeIllustrations': True,
            'includeApplication': True
        }
    )
    return response.json()`,
    },
    rateLimits: "Free tier: 50 requests/day | Basic: 500/day | Professional: 5,000/day",
    errorCodes: {
      400: "Invalid request parameters",
      401: "Unauthorized - invalid API key",
      429: "Rate limit exceeded",
      500: "Internal server error",
    },
  },
}

export default function APIDetailsPage() {
  const doc = apiDocs.sermon

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <Link href="/api-access" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to API Access
        </Link>

        <header className="mb-12">
          <h1 className="text-4xl font-serif text-foreground mb-4">Sermon Generator API</h1>
          <p className="text-xl text-muted-foreground">{doc.description}</p>
        </header>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Endpoint</CardTitle>
            </CardHeader>
            <CardContent>
              <code className="text-lg font-mono bg-muted px-4 py-2 rounded">{doc.endpoint}</code>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Authentication</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{doc.authentication}</p>
              <code className="block bg-muted px-4 py-2 rounded font-mono text-sm">
                Authorization: Bearer YOUR_API_KEY
              </code>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Request Parameters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(doc.requestBody).map(([key, param]: [string, any]) => (
                  <div key={key} className="border-l-4 border-accent pl-4">
                    <div className="flex items-start justify-between mb-2">
                      <code className="font-mono font-semibold text-foreground">{key}</code>
                      <span className="text-xs bg-muted px-2 py-1 rounded">
                        {param.type} {param.required ? "(required)" : "(optional)"}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm mb-2">{param.description}</p>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Example: </span>
                      <code className="bg-muted px-2 py-1 rounded">{param.example?.toString()}</code>
                      {param.options && (
                        <div className="mt-2">
                          <span className="text-muted-foreground">Options: </span>
                          <code className="bg-muted px-2 py-1 rounded">{param.options.join(", ")}</code>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Response Format</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded overflow-x-auto text-sm">
                <code>{JSON.stringify(doc.response, null, 2)}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Code Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="javascript" className="w-full">
                <TabsList>
                  <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                  <TabsTrigger value="python">Python</TabsTrigger>
                </TabsList>
                <TabsContent value="javascript" className="mt-4">
                  <pre className="bg-muted p-4 rounded overflow-x-auto">
                    <code className="text-sm">{doc.examples.javascript}</code>
                  </pre>
                </TabsContent>
                <TabsContent value="python" className="mt-4">
                  <pre className="bg-muted p-4 rounded overflow-x-auto">
                    <code className="text-sm">{doc.examples.python}</code>
                  </pre>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Rate Limits & Error Codes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Rate Limits</h4>
                  <p className="text-muted-foreground text-sm">{doc.rateLimits}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Error Codes</h4>
                  <div className="space-y-2">
                    {Object.entries(doc.errorCodes).map(([code, message]) => (
                      <div key={code} className="flex gap-4">
                        <code className="text-red-600 font-mono w-12">{code}</code>
                        <span className="text-muted-foreground text-sm">{message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-accent/10 border-accent/20">
            <CardContent className="p-6">
              <h3 className="font-semibold text-foreground mb-3">Best Practices</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Always validate passage references before sending</li>
                <li>• Cache responses when possible to reduce API calls</li>
                <li>• Handle rate limit responses gracefully with exponential backoff</li>
                <li>• Review and customize generated content for your specific context</li>
                <li>• Use personal anecdotes parameter to add authentic personal touch</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

