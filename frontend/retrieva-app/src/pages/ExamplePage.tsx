import Navbar from "../components/Navbar";
import { Example_Left, Example_Right, Evidence, Resume, Situation, Task, Action, Result } from "../components/cards/Examples";
import Footer from "../components/Footer";
export default function ExamplePage() {
    
    return (
        <div className="container mx-auto">
            <Navbar />
            <div className="flex flex-col items-start justify-start gap-4 py-16">
                <h1 className="text-4xl font-bold py-16 text-start">From class project
                to career story.</h1>
                <p className="text-lg text-gray-500">
                Follow one sample GitHub project through Retrieva. See what the AI finds, what you add, and how the same evidence becomes a resume bullet and an interview answer.
                </p>
                <h1 className="text-4xl font-bold py-16 text-left">See what Retrieva finds.</h1>
                <p>After connecting GitHub, select campus-feedback. Retrieva surfaces the parts of the project you can cite.</p>
                <div className="grid grid-cols-2 gap-4 w-full">
                    <Example_Left />
                    <Example_Right />
                    <Evidence />
                </div>
                <div className="flex flex-row gap-4 py-16">
                    <div>
                        <h3>Turn evidence into a resume bullet.</h3>
                        <p>After the evidence check, you can add a resume bullet for each piece of evidence.</p>
                    </div>
                    <Resume />
                </div>
                <h1 className="text-4xl font-bold py-16 text-start">Tell the same story in an interview.</h1>
                <p>Choose Generate STAR method drafts. Add what only you know: the problem you were solving and the part you owned.</p>
                <div className="grid grid-cols-2 gap-4">
                    <Situation/>
                    <Task/>
                    <Action/>
                    <Result/>
                </div>
                <p className="w-full">The sample adds no improvement percentage: the evidence doesn't support one.</p>
            </div>
            <Footer />
        </div>
    )
}