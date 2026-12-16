import Card from "./Cards";


export function Example_Left() {
    return (
        <Card className="bg-[#F4F2EA]">
            <h3>src/train.py</h3>
            <p>Shows the TF-IDF and logistic regression pipeline in Python.</p>
        </Card>
    )
}

export function Example_Right() {
    return (
        <Card className="bg-[#F4F2EA]">
            <h3>notebooks/baseline.ipynb</h3>
            <p>Shows how held-out predictions were evaluated with accuracy and a confusion matrix.</p>
        </Card>
    )
}

export function Evidence() {
    return (
        <Card className="w-1/2 mx-auto bg-[#ECEEE4]">
            <p>Evidence check: The sources show how the model was evaluated, not how much it improved.</p>
        </Card>
    )
}

export function Resume() {
    return (
        <Card className="bg-[#F4F2EA]">
            <p>Built a Python text-classification pipeline with TF-IDF and logistic regression, then evaluated held-out predictions using accuracy and a confusion matrix. [1] [2]</p>
        </Card>
    )
}

export function Situation() {
    return (
        <Card className="bg-[#F4F2EA]">
            <h3>Situation</h3>
            <p>“For a class project, we wanted a way to group open-ended campus feedback.”</p>
        </Card>
    )
}

export function Task() {
    return (
        <Card className="bg-[#F4F2EA]">
            <h3>Task</h3>
            <p>“My part was to build and evaluate the text classifier.”</p>
        </Card>
    )
}

export function Action() {
    return (
        <Card className="bg-[#ECEEE4]">
            <h3>Action</h3>
            <p>“I built a Python pipeline with TF-IDF and logistic regression.”</p>
        </Card>
    )
}

export function Result() {
    return (
        <Card className="bg-[#ECEEE4]">
            <h3>Result</h3>
            <p>“I evaluated held-out predictions with an accuracy score and a confusion matrix.”</p>
        </Card>
    )
}
