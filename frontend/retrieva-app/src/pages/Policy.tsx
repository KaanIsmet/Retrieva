import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function Policy() {
  return (
    <div className="container mx-auto">
      <Navbar />
      <main>
        <h1 className="text-4xl font-bold">Privacy Policy</h1>
        <p className="text-sm text-[var(--text-muted)]">Last updated: December 16, 2026</p>
        <p>
          This Privacy Policy describes how Retrieva (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) collects, uses, and shares information when you use our application (the &ldquo;App&rdquo;). Retrieva is operated by an individual (Kaan Ismet Okul) based in the United States. Contact:{' '}
          <a href="mailto:ismet.kaan.okul@gmail.com">ismet.kaan.okul@gmail.com</a>.
        </p>
        <p>
          By using the App, you agree to the collection and use of information in accordance with this policy.
        </p>

        <h2>Information We Collect</h2>
        <p>We collect only the following personal information:</p>
        <ul className="mb-4 list-disc pl-6">
          <li>Username</li>
          <li>Email address</li>
        </ul>
        <p>This information is required to create and manage your account.</p>
        <p>
          We do not collect any other personal information directly. We do not knowingly collect personal information from children under the age of 13. If we become aware that a child under 13 has provided us with personal information, we will delete it.
        </p>

        <h2>User Content</h2>
        <p>
          When you use the App, you may upload documents (such as resumes or other files) and interact with public GitHub repository data. The content of files you upload is processed solely to provide the App&rsquo;s features (indexing and generating responses based on your content). We do not use uploaded content for any other purpose.
        </p>

        <h2>How We Use Information</h2>
        <p>We use the information we collect to:</p>
        <ul className="mb-4 list-disc pl-6">
          <li>Create and manage your account</li>
          <li>Provide, operate, and maintain the App</li>
          <li>Communicate with you about your account or the App</li>
          <li>Process payments (via Stripe)</li>
        </ul>

        <h2>Analytics</h2>
        <p>
          We use Cloudflare Web Analytics to understand traffic and usage of the App. Cloudflare&rsquo;s handling of any related data is governed by their{' '}
          <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>.
        </p>

        <h2>Third-Party Services</h2>
        <ul className="mb-4 list-disc pl-6">
          <li>
            <strong>Stripe</strong> &ndash; Used for payment processing. Payment information is handled by Stripe and is subject to{' '}
            <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">
              Stripe&rsquo;s Privacy Policy
            </a>.
          </li>
          <li>
            <strong>GitHub API</strong> &ndash; Used to look up public GitHub usernames and repository information (such as READMEs). GitHub&rsquo;s handling of data is governed by the{' '}
            <a
              href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub General Privacy Statement
            </a>.
          </li>
        </ul>
        <p>We do not sell your personal information.</p>

        <h2>Data Security</h2>
        <p>
          We take reasonable measures to protect the information we collect. However, no method of transmission or storage is 100% secure.
        </p>

        <h2>Your Rights and Choices</h2>
        <p>
          Depending on your location, you may have rights to access, correct, or delete your personal information. To make a request, contact us at{' '}
          <a href="mailto:ismet.kaan.okul@gmail.com">ismet.kaan.okul@gmail.com</a>.
        </p>

        <h2>Changes to This Privacy Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. The updated version will be indicated by an updated &ldquo;Last updated&rdquo; date and will be effective when posted.
        </p>

        <h2>Contact Us</h2>
        <p>If you have any questions about this Privacy Policy, contact us at:</p>
        <ul className="mb-4 list-disc pl-6">
          <li>
            Email: <a href="mailto:ismet.kaan.okul@gmail.com">ismet.kaan.okul@gmail.com</a>
          </li>
          <li>Country: United States</li>
        </ul>
      </main>
      <Footer />
    </div>
  )
}
