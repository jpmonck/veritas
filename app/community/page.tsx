import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageSquare, TrendingUp, Users, Calendar, BookOpen, ThumbsUp, Eye } from "lucide-react"
import Link from "next/link"

const forums = [
  {
    name: "Research & Exegesis",
    description: "Discuss original language analysis, hermeneutics, and biblical interpretation",
    threads: "1.2k",
    members: "4.5k",
    featured: {
      title: "How do we interpret Genesis 1 in light of modern science?",
      author: "Dr. Sarah Chen, Theology Professor",
      replies: 142,
      views: "2.4k",
      latestReply:
        "I've found the framework interpretation helpful for maintaining biblical authority while acknowledging scientific evidence. The text seems more concerned with theological truths about God's sovereignty and human purpose than scientific mechanics.",
      latestAuthor: "Pastor Mark Johnson",
    },
  },
  {
    name: "Content Creation",
    description: "Share sermon ideas, blog posts, and discuss content generation strategies",
    threads: "890",
    members: "3.2k",
    featured: {
      title: "Best practices for using AI in sermon preparation",
      author: "Rev. Emily Rodriguez",
      replies: 89,
      views: "1.8k",
      latestReply:
        "The key is using AI for research and structure while maintaining your pastoral voice. I use it for background research and illustration ideas, but always write my own applications.",
      latestAuthor: "Pastor James Wilson",
    },
  },
  {
    name: "Theological Discussion",
    description: "Deep conversations about doctrine, church history, and systematic theology",
    threads: "2.1k",
    members: "6.8k",
  },
  {
    name: "Technical Support",
    description: "Get help with platform features, API integration, and technical questions",
    threads: "456",
    members: "2.1k",
  },
  {
    name: "Feature Requests",
    description: "Suggest new tools and improvements for Veritas ex omnia",
    threads: "234",
    members: "5.7k",
    featured: {
      title: "Add Coptic and Syriac language support",
      status: "Under Review",
      votes: 324,
      description: "Early church fathers wrote extensively in these languages. This would enhance historical theology research.",
    },
  },
  {
    name: "Academic Collaboration",
    description: "Connect with scholars for research projects and paper collaboration",
    threads: "123",
    members: "1.8k",
    featured: {
      title: "Research Project: Pauline Use of Old Testament",
      lead: "Dr. Michael Thompson",
      needs: "Greek language specialists, statistical analysts",
      goal: "Comprehensive analysis of Paul's citation methods",
    },
  },
]

const events = [
  {
    title: "Live Q&A: AI and Theological Education",
    date: "January 25, 2024",
    time: "2:00 PM EST",
    hosts: "Platform developers and theology professors",
    type: "Live Event",
  },
  {
    title: "Webinar: Advanced Greek Parsing Techniques",
    date: "February 2, 2024",
    presenter: "Dr. Sarah Johnson, Greek language expert",
    focus: "Middle voice and its exegetical significance",
    type: "Webinar",
  },
]

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">Community</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join theologians, pastors, students, and researchers in collaborative theological exploration
          </p>
        </header>

        {/* Trending Topics */}
        <section id="trending" className="mb-16 scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-serif text-foreground">🔥 Trending Topics</h2>
          </div>

          {/* Discussion 1: Genesis 1 */}
          <Card className="mb-6 hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between mb-2">
                <CardTitle className="text-xl font-serif">
                  <Link href="/community/discussion/genesis-1-science" className="hover:text-accent transition-colors">
                    How do we interpret Genesis 1 in light of modern science?
                  </Link>
                </CardTitle>
                <span className="bg-accent/20 text-accent px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                  Hot Topic
                </span>
              </div>
              <p className="text-muted-foreground">
                Exploring different hermeneutical approaches to creation narratives while maintaining biblical authority.
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    142 replies
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    2.4k views
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-foreground">Dr. Sarah Chen</div>
                  <div className="text-xs">Theology Professor</div>
                </div>
              </div>

              {/* Latest Replies Preview */}
              <div className="space-y-3 mb-4">
                <Card className="bg-muted">
                  <CardContent className="p-4">
                    <p className="text-foreground mb-2 text-sm">
                      &quot;I&apos;ve found the framework interpretation helpful for maintaining biblical authority while
                      acknowledging scientific evidence. The text seems more concerned with theological truths about
                      God&apos;s sovereignty and human purpose than scientific mechanics.&quot;
                    </p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-accent font-semibold">Pastor Mark Johnson</span>
                      <span className="text-muted-foreground">2 hours ago</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-muted">
                  <CardContent className="p-4">
                    <p className="text-foreground mb-2 text-sm">
                      &quot;As an astrophysicist and Christian, I appreciate the literary approach that recognizes Genesis
                      1 as theological poetry rather than scientific textbook. This doesn&apos;t diminish its truth claims but
                      understands them in their ancient context.&quot;
                    </p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-accent font-semibold">Dr. Rebecca Lin</span>
                      <span className="text-muted-foreground">4 hours ago</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                  <ThumbsUp className="w-4 h-4" />
                  24 upvotes
                </Button>
                <Button size="sm" className="ml-auto">
                  Join Discussion
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Discussion 2: AI in Sermon Prep */}
          <Card className="mb-6 hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between mb-2">
                <CardTitle className="text-xl font-serif">
                  <Link
                    href="/community/discussion/ai-sermon-preparation"
                    className="hover:text-accent transition-colors"
                  >
                    Best practices for using AI in sermon preparation
                  </Link>
                </CardTitle>
                <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                  Active
                </span>
              </div>
              <p className="text-muted-foreground">
                Balancing technological assistance with pastoral authenticity and theological integrity.
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-4">
                  <span>89 replies</span>
                  <span>1.8k views</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-foreground">Rev. Emily Rodriguez</div>
                  <div className="text-xs">Church Planter</div>
                </div>
              </div>

              {/* Discussion Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <Card className="bg-accent/10 border-accent/20">
                  <CardContent className="p-3">
                    <h4 className="font-semibold text-accent text-sm mb-1">Key Insight</h4>
                    <p className="text-muted-foreground text-sm">
                      &quot;Use AI for research and illustration gathering, but maintain your pastoral voice in
                      application and delivery.&quot;
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-accent/10 border-accent/20">
                  <CardContent className="p-3">
                    <h4 className="font-semibold text-accent text-sm mb-1">Ethical Consideration</h4>
                    <p className="text-muted-foreground text-sm">
                      &quot;Always disclose AI assistance to your congregation to maintain trust and transparency.&quot;
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                  <ThumbsUp className="w-4 h-4" />
                  67 upvotes
                </Button>
                <Button size="sm" className="ml-auto">
                  Join Discussion
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Forums Grid */}
        <section className="mb-16">
          <h2 className="text-2xl font-serif text-foreground mb-6">Discussion Forums</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forums.map((forum) => (
              <Card key={forum.name} className="hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle className="text-xl font-serif">{forum.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4 text-sm">{forum.description}</p>
                  <div className="flex justify-between text-sm text-muted-foreground mb-4">
                    <span>{forum.threads} threads</span>
                    <span>{forum.members} members</span>
                  </div>
                  <Button className="w-full bg-primary text-primary-foreground">Join Discussion</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Study Groups */}
        <section id="study-groups" className="mb-16 scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <BookOpen className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-serif text-foreground">📚 Active Study Groups</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="font-serif">Greek Reading Group - John&apos;s Gospel</CardTitle>
                  <span className="bg-accent/20 text-accent px-2 py-1 rounded-full text-xs font-semibold">
                    47 members
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      <strong>Current Passage:</strong> John 1:1-18
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <strong>This Week&apos;s Focus:</strong> The significance of &quot;λόγος&quot; in verse 1 and its
                      theological implications
                    </p>
                  </div>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-foreground mb-2 text-sm">Member Insights</h4>
                      <p className="text-muted-foreground text-sm mb-2">
                        &quot;Notice how John uses the imperfect tense &apos;ἦν&apos; to indicate the Word&apos;s
                        eternal existence rather than a point in time. This contrasts with &apos;ἐγένετο&apos; in verse
                        3 for creation events.&quot;
                      </p>
                      <div className="text-right text-xs text-muted-foreground">- David Kim, PhD Student</div>
                    </CardContent>
                  </Card>
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="text-sm text-muted-foreground">Next meeting: Jan 20, 7:00 PM EST</div>
                    <Button size="sm">Join Group</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="font-serif">Systematic Theology - Doctrine of Scripture</CardTitle>
                  <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full text-xs font-semibold">
                    32 members
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      <strong>Current Reading:</strong> B.B. Warfield&apos;s &quot;The Inspiration and Authority of the
                      Bible&quot;
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <strong>Meeting:</strong> Weekly video discussion every Thursday
                    </p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">This Week:</span>
                      <span className="font-semibold text-foreground">Inerrancy and Illumination</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Next Week:</span>
                      <span className="font-semibold text-foreground">Canon Formation</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="text-sm text-muted-foreground">Led by: Dr. Michael Thompson</div>
                    <Button size="sm">Join Group</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Upcoming Events */}
        <section id="events" className="mb-12 scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-serif text-foreground">📅 Upcoming Events</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <Card key={event.title}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="font-serif text-lg">{event.title}</CardTitle>
                    <span className="bg-accent/20 text-accent px-2 py-1 rounded text-xs">
                      {event.type}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      <span className="font-semibold">Date:</span> {event.date} at {event.time}
                    </p>
                    {event.hosts && (
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Hosts:</span> {event.hosts}
                      </p>
                    )}
                    {event.presenter && (
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Presenter:</span> {event.presenter}
                      </p>
                    )}
                    {event.focus && (
                      <p className="text-muted-foreground">
                        <span className="font-semibold">Focus:</span> {event.focus}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Community Guidelines */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="font-serif">Community Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-foreground mb-4">Our Commitment</h3>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Respectful dialogue across theological traditions</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Academic rigor with pastoral sensitivity</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Evidence-based discussion with proper citation</span>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-4">Community Values</h3>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Collaboration over competition</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Truth-seeking with humility</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-accent mr-2">•</span>
                    <span>Building up the global Church</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <h3 className="text-2xl font-serif text-foreground mb-4">Ready to Join?</h3>
          <p className="text-muted-foreground mb-6">
            Create your account and start connecting with the theological community.
          </p>
          <div className="flex justify-center gap-4">
            <Button className="bg-primary text-primary-foreground">Sign Up Free</Button>
            <Button variant="outline">Browse as Guest</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
