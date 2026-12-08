
import { useState, useEffect } from 'react'
import './App.css'

function App()
{
    const [url, setUrl] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)
    const [results, setResults] = useState(null)

    const [history, setHistory] = useState(() => {
    try {
        const savedHistory = localStorage.getItem('accessScanHistory')
        return savedHistory ? JSON.parse(savedHistory) : []
    }
    catch (error) {
        console.error('Unable to load scan history:', error)
        return []
    }
})

    useEffect(() => {
        localStorage.setItem(
            'accessScanHistory',
            JSON.stringify(history)
        )
    }, [history])

    const handleScan = async (e) => {
        e.preventDefault()

        if (!url.trim()) {
            setMessage('Please enter a website URL.')
            return
        }

        let parsedUrl

        try {
            parsedUrl = new URL(
                url.startsWith('http') ? url : `https://${url}`
            )

            if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
                throw new Error()
            }
        } catch {
            setMessage('Please enter a valid website URL.')
            return
        }

        setUrl(parsedUrl.href)
        setLoading(true)
        setMessage('Scanning website for accessibility issues...')
        setResults(null)

        try {
            const response = await fetch('http://localhost:5000/api/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    url: parsedUrl.href
                })
            })

            const data = await response.json()

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Scanning failed.')
            }

            const scan = {
                ...data,
                date: new Date().toLocaleString()
            }

            setResults(scan)
            setHistory((previous) => [scan, ...previous])
            setMessage('Accessibility scan completed successfully!')
        } catch (error) {
            setMessage(`Scan failed: ${error.message}`)
        } finally {
            setLoading(false)
        }
    }

    // Calculate accessibility score
    const calculateScore = (violations) => {
        const deductions = {
            critical: 20,
            serious: 10,
            moderate: 5,
            minor: 2
        }

        const totalDeduction = violations.reduce(
            (total, issue) => total + (deductions[issue.impact] || 0),
            0
        )

        return Math.max(0, 100 - totalDeduction)
    }

    const averageScore = results
        ? calculateScore(results.violations)
        : 0

    // Accessibility explanations and suggested fixes
   
const getIssueGuidance = (issue) => {
    const guidance = {
        'landmark-one-main': {
            explanation: 'The webpage does not have a main landmark. A main landmark identifies the primary content of the page.',
            importance: 'Screen reader users use landmarks to navigate directly to the main content.',
            fix: 'Wrap the primary page content inside a main element.',
            example: '<main>\n    <h1>Welcome to my website</h1>\n    <p>Main page content goes here.</p>\n</main>'
        },

        'page-has-heading-one': {
            explanation: 'The webpage does not contain a level-one heading (H1).',
            importance: 'An H1 helps users, especially screen reader users, understand the main topic of the page.',
            fix: 'Add a meaningful H1 heading describing the page.',
            example: '<h1>Welcome to my website</h1>'
        },

        'region': {
            explanation: 'Some page content is not contained within a landmark region.',
            importance: 'Landmarks help assistive technology users navigate different sections of a webpage.',
            fix: 'Place page content inside appropriate semantic HTML elements such as header, nav, main, and footer.',
            example: '<header>Website Header</header>\n<nav>Navigation Links</nav>\n<main>Main Content</main>\n<footer>Website Footer</footer>'
        },

        'image-alt': {
            explanation: 'One or more images do not have alternative text. Alternative text describes the image to users who cannot see it.',
            importance: 'Screen reader users depend on alternative text to understand the information conveyed by images.',
            fix: 'Add a meaningful alt attribute describing the image. If the image is purely decorative, use an empty alt attribute.',
            example: '<img src="flower.jpg" alt="A red flower in a garden">\n\n<!-- Decorative image -->\n<img src="decoration.png" alt="">'
        },

        'label-content-name-mismatch': {
            explanation: 'The visible text of an interactive element does not match or is not included in its accessible name.',
            importance: 'Users of speech recognition software may find it difficult to activate controls when their accessible names do not include the visible text.',
            fix: 'Make sure the accessible name contains the visible text of the button, link, or other interactive element.',
            example: '<button aria-label="Search website">Search</button>'
        },
        'landmark-unique': {
    explanation: 'The webpage contains multiple landmarks with the same role and accessible name.',
    importance: 'Unique landmarks help screen reader users identify and navigate different sections of a webpage.',
    fix: 'Give each landmark a unique accessible name using aria-label or aria-labelledby.',
    example: '<nav aria-label="Main navigation">\n    ...\n</nav>\n\n<nav aria-label="Footer navigation">\n    ...\n</nav>'
},

'meta-refresh': {
    explanation: 'The webpage automatically refreshes after a delay. Unexpected page refreshes can interrupt users while they are reading or interacting with the website.',
    importance: 'Users with disabilities may need more time to read content or complete tasks. Unexpected refreshes can cause them to lose their progress.',
    fix: 'Avoid automatic page refreshes. Allow users to control when the page reloads.',
    example: '<!-- Avoid using delayed meta refresh -->\n\n<!-- Provide a manual refresh option instead -->\n<button onclick="location.reload()">Refresh Page</button>'
}

        
    }

    return guidance[issue.id] || {
        explanation: issue.description,
        importance: 'This issue may make the website more difficult to use for people with disabilities.',
        fix: issue.help,
        example: 'Refer to the suggested fix and documentation below.'
    }
}

    // Download accessibility report
    const handleDownloadReport = () => {
        if (!results) return

        const report = {
            project: 'AccessScan',
            reportTitle: 'Website Accessibility Scan Report',
            website: results.url,
            scanDate: results.date,
            accessibilityScore: averageScore,
            totalViolations: results.totalIssues,
            severitySummary: {
                critical: results.violations.filter(
                    (issue) => issue.impact === 'critical'
                ).length,
                serious: results.violations.filter(
                    (issue) => issue.impact === 'serious'
                ).length,
                moderate: results.violations.filter(
                    (issue) => issue.impact === 'moderate'
                ).length,
                minor: results.violations.filter(
                    (issue) => issue.impact === 'minor'
                ).length
            },
            violations: results.violations
        }

        const blob = new Blob(
            [JSON.stringify(report, null, 2)],
            { type: 'application/json' }
        )

        const downloadUrl = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.href = downloadUrl
        link.download = 'AccessScan-Report.json'

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        URL.revokeObjectURL(downloadUrl)
    }

    // Clear scan history
    const handleClearHistory = () => {
        const confirmed = window.confirm(
            'Are you sure you want to clear all scan history?'
        )

        if (confirmed) {
            setHistory([])
            setResults(null)
            localStorage.removeItem('accessScanHistory')
        }
    }

    const totalScans = history.length

    const criticalIssues = history.reduce(
        (total, scan) =>
            total + scan.violations.filter(
                (issue) => issue.impact === 'critical'
            ).length,
        0
    )

    const uniqueWebsites = new Set(
        history.map((scan) => scan.url)
    ).size

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">A</div>
                    <span>AccessScan</span>
                </div>

                <div className="nav-label">WORKSPACE</div>

                <nav>
                    <a className="nav-item active" href="#overview">
                        <span>▦</span> Overview
                    </a>
                    <a className="nav-item" href="#scanner">
                        <span>⌕</span> New Scan
                    </a>
                    <a className="nav-item" href="#history">
                        <span>◷</span> Scan History
                    </a>
                    <a className="nav-item" href="#reports">
                        <span>▤</span> Reports
                    </a>
                </nav>

                <div className="sidebar-bottom">
                    <div className="help-card">
                        <div className="help-icon">?</div>
                        <h3>Need help?</h3>
                        <p>Learn how to make your website accessible.</p>
                        <a
                            href="https://www.w3.org/WAI/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Accessibility guide →
                        </a>
                    </div>

                    <div className="profile">
                        <div className="avatar">KS</div>
                        <div>
                            <strong>Workspace</strong>
                            <small>Free Plan</small>
                        </div>
                        <span className="profile-menu">•••</span>
                    </div>
                </div>
            </aside>

            <main className="main-content" id="overview">
                <header className="topbar">
                    <div>
                        <span className="breadcrumb">Workspace /</span>
                        <strong> Overview</strong>
                    </div>
                    <div className="topbar-right">
                        <span className="status-dot"></span>
                        <span>System operational</span>
                        <div className="top-avatar">KS</div>
                    </div>
                </header>

                <div className="content">
                    <section className="welcome">
                        <div>
                            <p className="eyebrow">ACCESSIBILITY WORKSPACE</p>
                            <h1>Make the web accessible.</h1>
                            <p className="welcome-text">
                                Discover accessibility issues, understand their impact,
                                and make your website better for everyone.
                            </p>
                        </div>
                        <div className="welcome-art">
                            <div className="art-circle">✳</div>
                            <div className="art-ring"></div>
                        </div>
                    </section>

                    <section className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Total scans</span>
                                <span className="stat-icon purple">⌕</span>
                            </div>
                            <h2>{totalScans}</h2>
                            <p>Your scan activity</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Critical issues</span>
                                <span className="stat-icon red">!</span>
                            </div>
                            <h2>{criticalIssues}</h2>
                            <p>Issues requiring attention</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Latest scan score</span>
                                <span className="stat-icon green">◎</span>
                            </div>
                            <h2>{results ? `${averageScore}/100` : '—'}</h2>
                            <p>Estimated accessibility score</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Websites scanned</span>
                                <span className="stat-icon blue">⌘</span>
                            </div>
                            <h2>{uniqueWebsites}</h2>
                            <p>Unique websites analyzed</p>
                        </div>
                    </section>

                    <section className="scan-section" id="scanner">
                        <div className="section-heading">
                            <div>
                                <h2>Start a new scan</h2>
                                <p>Enter a website URL to analyze its accessibility.</p>
                            </div>
                            <span className="scan-tag">WCAG ANALYSIS</span>
                        </div>

                        <form className="scan-form" onSubmit={handleScan}>
                            <div className="url-input">
                                <span>⌕</span>
                                <input
                                    type="text"
                                    placeholder="https://example.com"
                                    value={url}
                                    disabled={loading}
                                    onChange={(e) => {
                                        setUrl(e.target.value)
                                        setMessage('')
                                    }}
                                />
                            </div>

                            <button type="submit" disabled={loading}>
                                {loading ? 'Scanning...' : 'Start scanning →'}
                            </button>
                        </form>

                        {message && (
                            <p className="scan-message">{message}</p>
                        )}

                        <div className="scan-note">
                            <span>ⓘ</span>
                            We'll analyze your website for common accessibility barriers.
                        </div>
                    </section>

                    {results && (
                        <section className="history-section" id="reports">
                            <div className="section-heading">
                                <div>
                                    <h2>Scan Results</h2>
                                    <p>{results.url}</p>
                                </div>

                                <div>
                                    <button
                                        className="view-all"
                                        type="button"
                                        onClick={handleDownloadReport}
                                    >
                                        ↓ Download Report
                                    </button>
                                    <span className="scan-tag">COMPLETED</span>
                                </div>
                            </div>

                            <div className="stats-grid">
                                <div className="stat-card">
                                    <span>Total violations</span>
                                    <h2>{results.totalIssues}</h2>
                                </div>

                                <div className="stat-card">
                                    <span>Critical</span>
                                    <h2>
                                        {results.violations.filter(
                                            (issue) => issue.impact === 'critical'
                                        ).length}
                                    </h2>
                                </div>

                                <div className="stat-card">
                                    <span>Serious</span>
                                    <h2>
                                        {results.violations.filter(
                                            (issue) => issue.impact === 'serious'
                                        ).length}
                                    </h2>
                                </div>

                                <div className="stat-card">
                                    <span>Moderate</span>
                                    <h2>
                                        {results.violations.filter(
                                            (issue) => issue.impact === 'moderate'
                                        ).length}
                                    </h2>
                                </div>
                            </div>

                            <div className="stat-card">
                                <span>Minor</span>
                                <h2>
                                    {results.violations.filter(
                                        (issue) => issue.impact === 'minor'
                                    ).length}
                                </h2>
                            </div>

                            <div className="stat-card">
                                <h3>Estimated Accessibility Score</h3>
                                <h2>{averageScore}/100</h2>
                                <p>
                                    This is an estimated score based on detected violations,
                                    not an official WCAG compliance rating.
                                </p>
                            </div>

                            {results.violations.length === 0 ? (
                                <div className="empty-state">
                                    <h3>No violations detected!</h3>
                                    <p>No issues were detected by this scan.</p>
                                </div>
                            ) : (
                                <div className="violations-list">
                                    {results.violations.map((issue) => (
                                        <div className="stat-card" key={issue.id}>
                                            <div className="section-heading">
                                                <h3>{issue.help}</h3>
                                                <span className={`severity-tag ${issue.impact}`}>
                                                    {issue.impact}
                                                </span>
                                            </div>

                                            {(() => {
                                                const guidance = getIssueGuidance(issue)

                                                return (
                                                    <div className="issue-guidance">
                                                        <h4>What does this issue mean?</h4>
                                                        <p>{guidance.explanation}</p>

                                                        <h4>Why is this important?</h4>
                                                        <p>{guidance.importance}</p>

                                                        <h4>How to fix it</h4>
                                                        <p>{guidance.fix}</p>

                                                        <h4>Suggested code</h4>
                                                        <pre>
                                                            <code>{guidance.example}</code>
                                                        </pre>
                                                    </div>
                                                )
                                            })()}

                                            <p>Elements affected: {issue.elementsAffected}</p>

                                            <a
                                                href={issue.helpUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Learn how to fix →
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    <section className="history-section" id="history">
                        <div className="section-heading">
                            <div>
                                <h2>Recent scans</h2>
                                <p>Track your website accessibility reports.</p>
                            </div>

                            {history.length > 0 && (
                                <button
                                    className="view-all"
                                    type="button"
                                    onClick={handleClearHistory}
                                >
                                    Clear History
                                </button>
                            )}
                        </div>

                        {history.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">⌕</div>
                                <h3>No scans yet</h3>
                                <p>Your completed website scans will appear here.</p>
                                <a href="#scanner">Start your first scan →</a>
                            </div>
                        ) : (
                            <div className="violations-list">
                                {history.map((scan, index) => {
                                    const score = calculateScore(scan.violations)

                                    const critical = scan.violations.filter(
                                        (issue) => issue.impact === 'critical'
                                    ).length

                                    const serious = scan.violations.filter(
                                        (issue) => issue.impact === 'serious'
                                    ).length

                                    return (
                                        <div
                                            className="stat-card"
                                            key={`${scan.url}-${index}`}
                                            onClick={() => setResults(scan)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <h3>{scan.url}</h3>
                                            <p>Scanned: {scan.date}</p>
                                            <p>Violations found: {scan.totalIssues}</p>
                                            <p>Accessibility score: {score}/100</p>
                                            <p>Critical issues: {critical}</p>
                                            <p>Serious issues: {serious}</p>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </section>

                    <footer>
                        <span>AccessScan © 2026</span>
                        <span>Building a more accessible web, one scan at a time.</span>
                    </footer>
                </div>
            </main>
        </div>
    )
}

export default App
