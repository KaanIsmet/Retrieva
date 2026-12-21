import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ServicePage() {
    return (
        <div>
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 py-8">
                <h1 className="text-2xl font-bold">Retrieva Terms of Service</h1>
                <p className="text-sm text-gray-500">Last updated: December 16, 2026</p>
                <p>These Terms of Service (“Terms”) govern your access to and use of Retrieva, the web application and related services available at the site linked from the project repository at [github.com/KaanIsmet/Retrieva](https://github.com/KaanIsmet/Retrieva) (the “Service”). The Service is operated by Kaan Ismet Okul (“we,” “us,” or “our”).</p>
                <p>By creating an account, uploading content, using AI features, making a purchase, or otherwise accessing the Service, you agree to these Terms and our Privacy Policy. If you do not agree, do not use the Service.</p>

                <h3 className="text-lg font-bold">1. Description of the Service</h3>
                <p>Retrieva lets signed-in users upload documents (such as resumes or other text/PDF files) and combine them with public GitHub repository information (for example, a README) to generate cited resume bullets, STAR interview stories, and coaching answers. The backend indexes your uploaded files into chunks, creates embeddings, and retrieves relevant context to produce AI-assisted outputs. The Service is currently a web application built with a React frontend and FastAPI backend, as described in the repository.</p>
                <p>The Service may evolve and may include additional features such as image uploads or expanded AI capabilities.</p>
                <h3 className="text-lg font-bold">2. User Accounts</h3>
                <ul className="list-disc list-inside">
                    <li>You must create an account with a unique username, email address, and password (minimum 8 characters) to use core features such as document upload and AI generation.</li>
                    <li>You are responsible for maintaining the confidentiality of your credentials and for all activity under your account. Sessions use HTTP-only cookies that expire after 30 days.</li>
                    <li>You must provide accurate information and keep it up to date. We may refuse or suspend accounts that violate these Terms or that we reasonably believe are fraudulent or abusive.</li>
                    <li>You may delete your account by contacting us; upon deletion we will remove or anonymize your personal data and stored files in accordance with our Privacy Policy and applicable law, subject to any legal retention requirements.</li>
                    <li>Accounts are personal. You may not share, sell, or transfer your account.</li>
                </ul>
                <h3 className="text-lg font-bold">3. User Content (Text, Images, and Uploads)</h3>
                <p>“User Content” means any text, images, documents (PDF or plain text), or other materials you upload, create, or submit through the Service.</p>
                <ul className="list-disc list-inside">
                    <li>You retain ownership of your User Content. By uploading it, you grant us a limited, worldwide, non-exclusive, royalty-free license to host, store, process, chunk, embed, index, and use it solely to provide and improve the Service for you (including retrieval and AI generation features).</li>
                    <li>You represent that you have all necessary rights to the User Content and that it does not infringe any third-party rights, contain malware, or violate law.</li>
                    <li>We do not claim ownership of your User Content. We store extracted text and embeddings associated with your account; raw file bytes are not persistently written to disk beyond processing.</li>
                    <li>You are solely responsible for the content you upload. We may remove User Content that violates these Terms or applicable law.</li>
                    <li>Images (when supported) are treated as User Content under the same rules.</li>
                </ul>
                <h3 className="text-lg font-bold">4. AI Features and Usage</h3>
                <p>The Service includes AI-powered features such as a coach/chat interface, generation of resume bullets, STAR stories, and other responses. These features use retrieval-augmented generation: your indexed documents (and, when selected, public GitHub README text) are retrieved via embeddings and provided as context to third-party models (currently OpenAI embeddings and chat models).</p>
                <ul className="list-disc list-inside">
                    <li>AI outputs are generated based on the context you supply and are provided for informational and drafting assistance only. They may contain inaccuracies, omissions, or hallucinations. Always review and verify any AI-generated content before using it (for example, on a resume or in an interview).</li>
                    <li>You own the AI-generated content produced for you, subject to any rights held by the underlying model provider and any third-party materials (such as public GitHub content) included in the context.</li>
                    <li>We do not guarantee the accuracy, completeness, or suitability of any AI output. Citations and source excerpts are provided where available to help you verify.</li>
                    <li>Conversation history is not currently persisted; each request is handled independently.</li>
                </ul>
                <h3 className="text-lg font-bold">5. AI Training and Data Usage</h3>
                <ul className="list-disc list-inside">
                    <li>Your User Content and prompts are processed by third-party AI providers (currently OpenAI) to generate responses and embeddings. Those providers' terms and privacy policies apply to their processing. We do not use your User Content or prompts to train our own foundation models.</li>
                    <li>We may use aggregated, de-identified, or anonymized data derived from Service usage to improve features, performance, and security.</li>
                    <li>You may request deletion of your data; we will honor such requests consistent with our Privacy Policy and technical limitations (for example, data already processed by a third-party provider).</li>
                    <li>Do not upload sensitive personal data, confidential information, or data you are not authorized to process if you do not want it sent to AI providers.</li>
                </ul>
                <h3 className="text-lg font-bold">6. In-App Purchases and Monthly Subscriptions</h3>
                <p>The Service may offer free tiers and paid features, including one-time in-app purchases and recurring monthly subscriptions.</p>
                <ul className="list-disc list-inside">
                    <li>Prices, features, and billing cycles will be disclosed at the time of purchase. Subscriptions renew automatically unless cancelled before the renewal date.</li>
                    <li>Payments are processed by third-party payment providers. You agree to their terms. You are responsible for any applicable taxes.</li>
                    <li>You may cancel a subscription at any time through your account settings or by contacting us. Cancellation stops future charges; you generally retain access through the end of the current paid period.</li>
                    <li>Except where required by law, purchases and subscription fees are non-refundable. We may offer refunds or credits at our discretion.</li>
                    <li>We may change pricing or features with reasonable notice. Continued use after a change constitutes acceptance.</li>
                    <li>Failure to pay may result in suspension or termination of paid features.</li>
                </ul>
                <h3 className="text-lg font-bold">7. Intellectual Property</h3>
                <p>The Service, including its software, design, trademarks, and documentation (available under the MIT license in the repository), is owned by us or our licensors. You receive a limited, non-exclusive, non-transferable license to use the Service for personal or internal business purposes in accordance with these Terms. You may not copy, modify, reverse-engineer, or commercially exploit the Service except as permitted by the MIT license for the open-source portions or with our prior written consent.</p>
                <h3 className="text-lg font-bold">8. Prohibited Conduct</h3>
                <p>You agree not to:</p>
                <ul className="list-disc list-inside">
                    <li>Violate any law or third-party rights.</li>
                    <li>Upload illegal, harmful, infringing, or malicious content.</li>
                    <li>Attempt to gain unauthorized access, disrupt the Service, or scrape data.</li>
                    <li>Use the Service to generate content for spam, fraud, or harassment.</li>
                    <li>Misrepresent AI-generated content as solely human-authored when required by platform rules or law.</li>
                    <li>Resell or sublicense access to the Service without permission.</li>
                </ul>
                <h3 className="text-lg font-bold">9. Termination</h3>
                <p>We may suspend or terminate your access for violation of these Terms, non-payment, or other legitimate reasons. You may stop using the Service at any time. Upon termination, your right to use the Service ends, and we may delete your account and User Content, subject to the data-retention provisions above.</p>
                <h3 className="text-lg font-bold">10. Disclaimers and Limitation of Liability</h3>
                <p>THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE.” WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE OR AI OUTPUTS WILL BE UNINTERRUPTED, ERROR-FREE, OR ACCURATE.</p>
                <p>TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE ARE NOT LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, DATA, OR GOODWILL, ARISING FROM YOUR USE OF THE SERVICE. OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE TWELVE MONTHS PRECEDING THE CLAIM (OR $100 IF YOU HAVE NOT MADE A PURCHASE).</p>
                <h3 className="text-lg font-bold">11. Changes to These Terms</h3>
                <p>We may update these Terms. We will post the revised version and update the “Last updated” date. Material changes will be notified through the Service or by email where practicable. Continued use after changes take effect constitutes acceptance.</p>
                <h3 className="text-lg font-bold">12. Governing Law and Contact</h3>
                <p>These Terms are governed by the laws of the United States without regard to conflict of law principles. Any disputes arising under or relating to these Terms will be resolved through binding arbitration, except for matters that may be brought in small claims court. You may contact us at [kaan.okul@gmail.com](mailto:kaan.okul@gmail.com) for questions or concerns.</p>
            </div>
            <Footer />
        </div>
    )
}