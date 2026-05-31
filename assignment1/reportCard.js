class Student {
    constructor(name, scores) {
        this.name = name;
        this.scores = scores;
    }

    getAverage() {
        let sum = 0;

        for (let score of this.scores) {
            sum += score;
        }

        return sum / this.scores.length;
    }

    getLetterGrade() {
        const avg = this.getAverage();

        
        if (avg >= 90) return "A";
        else if (avg >= 80) return "B";
        else if (avg >= 70) return "C";
        else if (avg >= 60) return "D";
        else return "F";
    }

    summary() {
        let highest = this.scores[0];
        let lowest = this.scores[0];

        for (let score of this.scores) {
            if (score > highest) highest = score;
            if (score < lowest) lowest = score;
        }

        return { highest, lowest };
    }
}

function getRemark(grade) {
    switch (grade) {
        case "A":
            return "Excellent";
        case "B":
            return "Good";
        case "C":
            return "Average";
        case "D":
            return "Needs Improvement";
        default:
            return "Failing";
    }
}

const name = process.argv[2];
const scores = process.argv.slice(3).map(Number);

if (!name || scores.length < 3) {
    console.log("Please provide a name and at least 3 scores.");
    process.exit(1);
}

const student = new Student(name, scores);

const average = student.getAverage();
const grade = student.getLetterGrade();
const { highest, lowest } = student.summary();

const status = average >= 60 ? "PASS" : "FAIL";

const [score1, score2, ...remaining] = scores;

console.log(`
===== STUDENT REPORT CARD =====
Name: ${student.name}
Scores: ${scores.join(", ")}

Average: ${average.toFixed(1)}
Grade: ${grade}
Status: ${status}
Remark: ${getRemark(grade)}

Highest Score: ${highest}
Lowest Score: ${lowest}

Score Breakdown:
Score 1: ${score1}
Score 2: ${score2}
Remaining Scores: ${remaining.join(", ")}
`);
